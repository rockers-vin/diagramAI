#!/usr/bin/env node

import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";
import open from "open";

import { startDiagramServer } from "./diagram-server";
import {
  saveExcalidrawFile,
  validateElements,
  createExcalidrawFile,
  type ExcalidrawElement,
} from "./utils";

const EXCALIDRAW_APP_URL = "http://localhost:3000";

const server = new Server(
  {
    name: "excalidraw-mcp",
    version: "1.0.0",
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

// List available tools
server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: [
      {
        name: "create_diagram",
        description:
          "Create an Excalidraw diagram from JSON elements. Opens the diagram in a browser and saves it as a .excalidraw file. The elements array should contain Excalidraw element objects with properties like type, x, y, width, height, strokeColor, etc.",
        inputSchema: {
          type: "object",
          properties: {
            elements: {
              type: "array",
              description:
                "Array of Excalidraw element objects. Each element should have at minimum: type (rectangle, ellipse, diamond, line, arrow, text, freedraw), x, y coordinates. Optional: width, height, strokeColor, backgroundColor, text (for text elements), points (for lines/arrows).",
              items: {
                type: "object",
                properties: {
                  type: {
                    type: "string",
                    enum: [
                      "rectangle",
                      "ellipse",
                      "diamond",
                      "line",
                      "arrow",
                      "text",
                      "freedraw",
                    ],
                  },
                  x: { type: "number" },
                  y: { type: "number" },
                  width: { type: "number" },
                  height: { type: "number" },
                  strokeColor: { type: "string" },
                  backgroundColor: { type: "string" },
                  text: { type: "string" },
                  points: {
                    type: "array",
                    items: {
                      type: "array",
                      items: { type: "number" },
                    },
                  },
                },
                required: ["type", "x", "y"],
              },
            },
            filename: {
              type: "string",
              description:
                "Optional filename for the saved .excalidraw file. Defaults to diagram-{timestamp}.excalidraw",
            },
          },
          required: ["elements"],
        },
      },
    ],
  };
});

// Handle tool calls
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  if (name === "create_diagram") {
    try {
      const elements = args?.elements as Partial<ExcalidrawElement>[];
      const filename = args?.filename as string | undefined;

      // Validate elements
      const validation = validateElements(elements);
      if (!validation.valid) {
        return {
          content: [
            {
              type: "text",
              text: `Error: ${validation.error}`,
            },
          ],
          isError: true,
        };
      }

      // Save the file
      const filepath = saveExcalidrawFile(elements, filename);

      // Create the diagram file object
      const excalidrawFile = createExcalidrawFile(elements);

      // Start the diagram server
      const diagramUrl = await startDiagramServer(excalidrawFile);

      // Construct the URL for Excalidraw to load from
      // Using hash-based loading which Excalidraw supports
      const loadUrl = `${EXCALIDRAW_APP_URL}#json=${encodeURIComponent(diagramUrl)}`;

      // Open browser
      await open(loadUrl);

      return {
        content: [
          {
            type: "text",
            text: `Diagram created successfully!\n\nFile saved: ${filepath}\nBrowser opened with diagram.\n\nThe diagram is being served at ${diagramUrl}\nThe server will automatically shut down after 60 seconds of inactivity.`,
          },
        ],
      };
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Unknown error";
      return {
        content: [
          {
            type: "text",
            text: `Error creating diagram: ${errorMessage}`,
          },
        ],
        isError: true,
      };
    }
  }

  return {
    content: [
      {
        type: "text",
        text: `Unknown tool: ${name}`,
      },
    ],
    isError: true,
  };
});

// Start the server
async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("Excalidraw MCP server started");
}

main().catch((error) => {
  console.error("Failed to start server:", error);
  process.exit(1);
});
