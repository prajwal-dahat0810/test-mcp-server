import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import fs from "fs/promises";

const server = new McpServer({
  name: "file_search_server",
  version: "1.0.0",
});

const searchFileSchema = z.object({
  keyword: z.string().describe("Keyword to search for"),
});

server.tool(
  "search_file",
  "Search a keyword inside a text file",
  searchFileSchema.shape,
  async ({
    keyword,
  }: {
    keyword: string;
  }): Promise<{
    content: { type: "text"; text: string }[];
    found_count: number;
    matches: { line: number; text: string }[];
  }> => {
    try {
      const text = await fs.readFile("./Example.txt", "utf-8");
      const lines = text.split(/\r?\n/);
      const matches: { line: number; text: string }[] = [];

      const searchKey = keyword.toLowerCase();

      for (let i = 0; i < lines.length; i++) {
        const lineText = lines[i].toLowerCase();
        if (lineText.includes(searchKey)) {
          matches.push({ line: i + 1, text: lines[i] });
        }
      }

      return {
        content: matches.map((m) => ({
          type: "text",
          text: `Line ${m.line}: ${m.text}`,
        })),
        found_count: matches.length,
        matches,
      };
    } catch (err: any) {
      throw new Error(`Error reading file: ${err.message}`);
    }
  }
);

async function startServer() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("File Search MCP Server running on stdio");
}

startServer();
