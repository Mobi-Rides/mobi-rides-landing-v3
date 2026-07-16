import { defineTool } from "@lovable.dev/mcp-js";

const OVERVIEW = {
  company: "MobiRides",
  country: "Botswana",
  website: "https://mobirides.com",
  services: [
    {
      key: "rent-a-car",
      name: "Rent a Car",
      description: "Peer-to-peer car rental across Botswana. Book vehicles from local hosts by the day.",
      url: "https://mobirides.com/find-ride",
    },
    {
      key: "list-my-car",
      name: "List My Car (Host)",
      description: "Earn income by listing your car on MobiRides. Includes host protection and support.",
      url: "https://mobirides.com/host",
    },
    {
      key: "rent2buy",
      name: "Rent2Buy",
      description: "Rent-to-own program that lets renters progressively purchase a vehicle over time.",
      url: "https://mobirides.com/rent2buy",
    },
    {
      key: "vip",
      name: "VIP & Executive Services",
      description:
        "Chauffeur and executive shuttle, airport transfers, event and conference transport, safari drives and tours. Trusted by diplomats (Austrian & Ireland Ambassadors), Techstars program managers, and corporate clients.",
      url: "https://mobirides.com/vip",
    },
    {
      key: "business-solutions",
      name: "Business Solutions",
      description: "Corporate accounts and fleet solutions for businesses operating in Botswana.",
      url: "https://mobirides.com/business-solutions",
    },
    {
      key: "damage-protection",
      name: "Damage Protection",
      description: "Damage protection coverage for renters and hosts on the MobiRides platform.",
      url: "https://mobirides.com/damage-protection",
    },
  ],
  contact: {
    email: "hello@mobirides.africa",
    quotesEmail: "hello@mobirides.africa",
    supportUrl: "https://mobirides.com/support",
    contactUrl: "https://mobirides.com/contact",
  },
};

export default (await import("@lovable.dev/mcp-js")).defineTool({
  name: "get_services_overview",
  title: "MobiRides services overview",
  description: "Get a structured overview of MobiRides services (Rent a Car, Host, Rent2Buy, VIP, Business, Damage Protection) with links and contact info.",
  inputSchema: {},
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: () => ({
    content: [{ type: "text", text: JSON.stringify(OVERVIEW, null, 2) }],
    structuredContent: OVERVIEW,
  }),
});
