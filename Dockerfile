# syntax=docker/dockerfile:1.7

FROM node:20-bookworm-slim AS deps

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

FROM node:20-bookworm-slim AS runner

WORKDIR /app
ENV NODE_ENV=production

COPY --from=deps /app/node_modules ./node_modules
COPY . .

RUN --mount=type=secret,id=vite_mapbox_token \
    --mount=type=secret,id=vite_supabase_publishable_key \
    --mount=type=secret,id=vite_supabase_url \
    VITE_MAPBOX_TOKEN="$(cat /run/secrets/vite_mapbox_token)" \
    VITE_SUPABASE_PUBLISHABLE_KEY="$(cat /run/secrets/vite_supabase_publishable_key)" \
    VITE_SUPABASE_URL="$(cat /run/secrets/vite_supabase_url)" \
    npm run build

EXPOSE 4173

CMD ["npm", "run", "preview", "--", "--host", "0.0.0.0", "--port", "4173"]
