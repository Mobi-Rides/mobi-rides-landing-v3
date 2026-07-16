import { defineMcp } from "@lovable.dev/mcp-js";
import listLocations from "./tools/list-locations";
import listBlogPosts from "./tools/list-blog-posts";
import getBlogPost from "./tools/get-blog-post";
import searchFaq from "./tools/search-faq";
import getServicesOverview from "./tools/get-services-overview";

export default defineMcp({
  name: "mobirides-mcp",
  title: "MobiRides",
  version: "0.1.0",
  instructions:
    "Public MCP server for MobiRides, Botswana's peer-to-peer car sharing platform. Use these tools to look up service locations, browse and fetch blog articles, search the FAQ, and get an overview of MobiRides services (Rent a Car, Host, Rent2Buy, VIP, Business, Damage Protection).",
  tools: [listLocations, listBlogPosts, getBlogPost, searchFaq, getServicesOverview],
});
