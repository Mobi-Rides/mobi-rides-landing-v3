import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";
import locations from "../../../data/locations.json";

export default defineTool({
  name: "list_locations",
  title: "List MobiRides locations",
  description: "List cities and service areas where MobiRides currently operates and where it plans to launch next.",
  inputSchema: {
    status: z
      .enum(["active", "upcoming", "all"])
      .default("all")
      .describe("Filter by 'active' (current cities), 'upcoming' (planned), or 'all'."),
  },
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: ({ status }) => {
    const data = locations as { currentCities?: unknown[]; upcomingCities?: unknown[] };
    const active = data.currentCities ?? [];
    const upcoming = data.upcomingCities ?? [];
    const payload =
      status === "active"
        ? { active }
        : status === "upcoming"
        ? { upcoming }
        : { active, upcoming };
    return {
      content: [{ type: "text", text: JSON.stringify(payload, null, 2) }],
      structuredContent: payload,
    };
  },
});
