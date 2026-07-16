import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";
import posts from "../../../data/blog-posts.json";

type Post = {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  author: string;
  publishedAt: string;
  category: string;
  tags: string[];
  readTime: number;
};

export default defineTool({
  name: "get_blog_post",
  title: "Get blog post",
  description: "Fetch a single MobiRides blog post by slug, including author, category, tags and content.",
  inputSchema: {
    slug: z.string().min(1).describe("Blog post slug, e.g. 'botswana-driving-guide-2024'."),
  },
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: ({ slug }) => {
    const post = (posts as Post[]).find((p) => p.slug === slug);
    if (!post) {
      return { content: [{ type: "text", text: `No blog post found with slug '${slug}'.` }], isError: true };
    }
    const payload = { ...post, url: `https://mobirides.com/blog/${post.slug}` };
    return {
      content: [{ type: "text", text: JSON.stringify(payload, null, 2) }],
      structuredContent: payload,
    };
  },
});
