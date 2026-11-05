import { connect } from "@vercel/connect/eve";
import { defineMcpClientConnection } from "eve/connections";

export default defineMcpClientConnection({
  url: "https://app.helpwell.ai/mcp",
  description: "Manage help desk tickets, knowledge base, live chat, contacts, and email marketing.",
  auth: connect("app.helpwell.ai/" + process.env.VERCEL_PROJECT_ID),
});
