# WireUI Offline Docs MCP Server

A standalone MCP server that provides offline search and retrieval of [WireUI](https://wireui.dev) documentation.

## Setup

```bash
npm install
npm run crawl   # downloads docs (requires internet once)
```

## Tools

- `search_docs` — search the cached WireUI documentation by keyword
- `get_page` — retrieve a specific documentation page by path

## Usage in Kiro

Copy the config from `mcp.json` into your `.kiro/settings/mcp.json`, adjusting the `cwd` or `args` path to point to this directory:

```json
{
    "mcpServers": {
        "wireui-offline-docs": {
            "command": "node",
            "args": ["/absolute/path/to/server.js"],
            "disabled": false,
            "autoApprove": ["search_docs", "get_page"]
        }
    }
}
```

## Refreshing docs

Run `npm run crawl` again whenever you want to update the cached documentation.
