import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";
import faq from "../../../data/faq.json";

type Question = { id: string; question: string; answer: string; tags?: string[] };
type Category = { id: string; name: string; description?: string; questions: Question[] };

export default defineTool({
  name: "search_faq",
  title: "Search MobiRides FAQ",
  description: "Search the MobiRides FAQ for questions and answers about the service, pricing, safety, hosting, etc.",
  inputSchema: {
    query: z.string().min(1).describe("Search text; matches against question, answer and tags."),
    limit: z.number().int().min(1).max(20).default(5),
  },
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: ({ query, limit }) => {
    const q = query.toLowerCase();
    const categories = (faq as { categories: Category[] }).categories ?? [];
    const matches: Array<{ category: string; question: string; answer: string }> = [];
    for (const cat of categories) {
      for (const item of cat.questions ?? []) {
        const hay = `${item.question} ${item.answer} ${(item.tags ?? []).join(" ")}`.toLowerCase();
        if (hay.includes(q)) {
          matches.push({ category: cat.name, question: item.question, answer: item.answer });
          if (matches.length >= limit) break;
        }
      }
      if (matches.length >= limit) break;
    }
    return {
      content: [{ type: "text", text: JSON.stringify(matches, null, 2) }],
      structuredContent: { matches },
    };
  },
});
