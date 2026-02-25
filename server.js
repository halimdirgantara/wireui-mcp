import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import fs from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";
import { z } from "zod";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

let pages = [];

async function loadPages() {
    const raw = await fs.readFile(path.join(__dirname, "data", "pages.json"), "utf8");
    pages = JSON.parse(raw);
}

function searchDocs(query) {
    const q = query.toLowerCase();
    return pages
        .filter(
            (p) =>
                p.title.toLowerCase().includes(q) ||
                p.content.toLowerCase().includes(q)
        )
        .map((p) => ({ title: p.title, path: p.path, url: p.url }))
        .slice(0, 10);
}

function getPage(path) {
    return pages.find((p) => p.path === path || p.url === path);
}

async function main() {
    await loadPages();

    const server = new McpServer({
        name: "WireUI Offline Docs MCP",
        version: "1.0.0",
    });

    server.tool(
        "search_docs",
        "Search offline WireUI documentation",
        { query: z.string().describe("Search query term") },
        async ({ query }) => {
            const results = searchDocs(query);
            return {
                content: [{ type: "text", text: JSON.stringify(results, null, 2) }],
            };
        }
    );

    server.tool(
        "get_page",
        "Retrieve a specific WireUI documentation page from offline cache",
        { path: z.string().describe("Documentation page path, e.g. /docs/components") },
        async ({ path }) => {
            const page = getPage(path);
            if (!page) {
                return {
                    content: [{ type: "text", text: "Page not found in offline cache." }],
                };
            }
            return {
                content: [{ type: "text", text: JSON.stringify(page, null, 2) }],
            };
        }
    );

    const transport = new StdioServerTransport();
    await server.connect(transport);
}

main().catch(console.error);
