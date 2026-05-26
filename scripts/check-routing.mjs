import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';

const root = process.cwd();
const srcDir = path.join(root, 'src');
const appPath = path.join(srcDir, 'App.tsx');
const vercelPath = path.join(root, 'vercel.json');

const failures = [];
const forbiddenRuntimeAssetPatterns = [
  {
    pattern: /trae-api[^"'\s)]*|text_to_image|mchost\.guru/g,
    message: 'Generated-image API URLs are not stable production assets. Use bundled or public image files instead.',
  },
];

const read = (filePath) => fs.readFileSync(filePath, 'utf8');

const walk = (dir) => {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  return entries.flatMap((entry) => {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) return walk(fullPath);
    return fullPath;
  });
};

const appSource = read(appPath);
const usesBrowserRouter = /<BrowserRouter\b|createBrowserRouter\b/.test(appSource);

const routePaths = [...appSource.matchAll(/<Route\s+path=(["'])(.*?)\1/g)].map((match) => match[2]);
const routablePaths = routePaths.filter((routePath) => routePath !== '*');

if (usesBrowserRouter) {
  if (!fs.existsSync(vercelPath)) {
    failures.push('BrowserRouter is used, but root vercel.json is missing.');
  } else {
    const vercelConfig = JSON.parse(read(vercelPath));
    const hasSpaRewrite = vercelConfig.rewrites?.some((rewrite) => {
      return rewrite.source === '/(.*)' && rewrite.destination === '/index.html';
    });

    if (!hasSpaRewrite) {
      failures.push('BrowserRouter is used, but vercel.json does not rewrite /(.*) to /index.html.');
    }
  }
}

const routeToRegex = (routePath) => {
  const normalized = routePath === '/' ? '/' : routePath.replace(/\/+$/, '');
  const pattern = normalized
    .split('/')
    .map((part) => {
      if (part.startsWith(':')) return '[^/]+';
      return part.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    })
    .join('/');

  return new RegExp(`^${pattern}$`);
};

const routeMatchers = routablePaths.map((routePath) => ({
  routePath,
  matcher: routeToRegex(routePath),
}));

const normalizeInternalPath = (value) => {
  const withoutHash = value.split('#')[0];
  const withoutQuery = withoutHash.split('?')[0];
  const normalized = withoutQuery || '/';
  return normalized === '/' ? '/' : normalized.replace(/\/+$/, '');
};

const isExternalOrNonRoute = (value) => {
  return (
    !value ||
    value.startsWith('#') ||
    value.startsWith('//') ||
    /^[a-z][a-z0-9+.-]*:/i.test(value)
  );
};

const isKnownRoute = (value) => {
  const pathname = normalizeInternalPath(value);
  return routeMatchers.some(({ matcher }) => matcher.test(pathname));
};

const sourceFiles = walk(srcDir).filter((filePath) => /\.(tsx|ts|jsx|js)$/.test(filePath));
const staticInternalLinks = [];

const collectMatches = (filePath, source, regex, valueIndex = 1) => {
  for (const match of source.matchAll(regex)) {
    const value = match[valueIndex];
    if (isExternalOrNonRoute(value) || !value.startsWith('/')) continue;

    staticInternalLinks.push({
      filePath,
      value,
      index: match.index ?? 0,
    });
  }
};

for (const filePath of sourceFiles) {
  const source = read(filePath);
  collectMatches(filePath, source, /\b(?:href|to|ctaLink)=["']([^"']+)["']/g);
  collectMatches(filePath, source, /\b(?:href|to|ctaLink):\s*["']([^"']+)["']/g);
  collectMatches(filePath, source, /navigate\(\s*["']([^"']+)["']/g);
  collectMatches(filePath, source, /pathname:\s*["']([^"']+)["']/g);
}

const checkedAssetFiles = [
  ...sourceFiles,
  ...walk(path.join(root, 'src', 'data')).filter((filePath) => /\.json$/.test(filePath)),
];

for (const filePath of checkedAssetFiles) {
  const source = read(filePath);
  for (const { pattern, message } of forbiddenRuntimeAssetPatterns) {
    pattern.lastIndex = 0;
    const match = pattern.exec(source);
    if (!match) continue;

    const relativePath = path.relative(root, filePath);
    const line = source.slice(0, match.index).split('\n').length;
    failures.push(`${relativePath}:${line} contains "${match[0]}". ${message}`);
  }
}

for (const link of staticInternalLinks) {
  if (isKnownRoute(link.value)) continue;

  const relativePath = path.relative(root, link.filePath);
  const line = read(link.filePath).slice(0, link.index).split('\n').length;
  failures.push(`${relativePath}:${line} links to "${link.value}", but no matching React route exists.`);
}

if (failures.length > 0) {
  console.error('Routing check failed:');
  for (const failure of failures) {
    console.error(`- ${failure}`);
  }
  process.exit(1);
}

console.log(`Routing check passed: ${routablePaths.length} React routes and ${staticInternalLinks.length} static internal links validated.`);
