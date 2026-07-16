import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";
import posts from "../../../data/blog-posts.json";

type Post = {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  category: string;
  tags: string[];
  publishedAt: string;
  readTime: number;
  featured?: boolean;
};

export default defineTool({
  name: "list_blog_posts",
  title: "List blog posts",
  description: "List MobiRides blog posts with title, slug, category, excerpt and tags. Use get_blog_post to fetch full content.",
  inputSchema: {
    category: z.string().optional().describe("Optional category filter (e.g. 'Travel Guides')."),
    featuredOnly: z.boolean().default(false).describe("Return only featured posts."),
    limit: z.number().int().min(1).max(50).default(20),
  },
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: ({ category, featuredOnly, limit }) => {
    let items = posts as Post[];
    if (category) items = items.filter((p) => p.category.toLowerCase() === category.toLowerCase());
    if (featuredOnly) items = items.filter((p) => p.featured);
    const results = items.slice(0, limit).map(({ id, title, slug, excerpt, category, tags, publishedAt, readTime }) => ({
      id,
      title,
      slug,
      excerpt,
      category,
      tags,
      publishedAt,
      readTime,
      url: `https://mobirides.com/blog/${slug}`,
    }));
    return {
      content: [{ type: "text", text: JSON.stringify(results, null, 2) }],
      structuredContent: { posts: results },
    };
  },
});
