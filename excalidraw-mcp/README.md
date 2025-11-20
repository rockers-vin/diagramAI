# Excalidraw MCP Server

MCP (Model Context Protocol) server that enables Claude Code to create Excalidraw diagrams.

## Features

- Create Excalidraw diagrams from JSON element definitions
- Automatically opens browser with the diagram loaded
- Saves diagrams as `.excalidraw` files locally
- Temporary server for loading diagrams (auto-shuts down after 60s)

## Prerequisites

- Node.js 18+
- Excalidraw app running at `http://localhost:5173`

## Installation

```bash
cd excalidraw-mcp
npm install
npm run build
```

## Claude Code Setup

Add this MCP server to your Claude Code configuration file (`~/.claude/claude_desktop_config.json`):

```json
{
  "mcpServers": {
    "excalidraw": {
      "command": "node",
      "args": ["/path/to/DiagramAI/excalidraw/excalidraw-mcp/dist/index.js"]
    }
  }
}
```

Replace `/path/to/DiagramAI` with your actual path.

## Usage

Once configured, Claude Code can use the `create_diagram` tool to generate Excalidraw diagrams.

### Tool: `create_diagram`

**Description:** Create an Excalidraw diagram from JSON elements.

**Parameters:**
- `elements` (required): Array of Excalidraw element objects
- `filename` (optional): Custom filename for the saved file

### Example Element Types

**Rectangle:**
```json
{
  "type": "rectangle",
  "x": 100,
  "y": 100,
  "width": 200,
  "height": 100,
  "strokeColor": "#1e1e1e",
  "backgroundColor": "#a5d8ff"
}
```

**Text:**
```json
{
  "type": "text",
  "x": 150,
  "y": 130,
  "text": "Hello World",
  "fontSize": 20
}
```

**Arrow:**
```json
{
  "type": "arrow",
  "x": 300,
  "y": 150,
  "points": [[0, 0], [100, 50]],
  "strokeColor": "#1e1e1e"
}
```

**Ellipse:**
```json
{
  "type": "ellipse",
  "x": 100,
  "y": 100,
  "width": 150,
  "height": 100
}
```

### Element Properties

All elements support these properties:

| Property | Type | Description |
|----------|------|-------------|
| `type` | string | Element type: rectangle, ellipse, diamond, line, arrow, text, freedraw |
| `x` | number | X coordinate |
| `y` | number | Y coordinate |
| `width` | number | Width (not for text/line/arrow) |
| `height` | number | Height (not for text/line/arrow) |
| `strokeColor` | string | Border color (hex) |
| `backgroundColor` | string | Fill color (hex or "transparent") |
| `fillStyle` | string | "solid", "hachure", "cross-hatch" |
| `strokeWidth` | number | Border width (1, 2, 4) |
| `strokeStyle` | string | "solid", "dashed", "dotted" |
| `roughness` | number | 0 (sharp), 1 (rough), 2 (very rough) |
| `opacity` | number | 0-100 |

**Text-specific:**
| Property | Type | Description |
|----------|------|-------------|
| `text` | string | Text content |
| `fontSize` | number | Font size |
| `fontFamily` | number | 1 (Virgil), 2 (Helvetica), 3 (Cascadia) |
| `textAlign` | string | "left", "center", "right" |

**Arrow/Line-specific:**
| Property | Type | Description |
|----------|------|-------------|
| `points` | array | Array of [x, y] coordinate pairs |
| `startArrowhead` | string | null, "arrow", "bar", "dot", "triangle" |
| `endArrowhead` | string | null, "arrow", "bar", "dot", "triangle" |

## How It Works

1. Claude Code invokes the `create_diagram` tool with element definitions
2. The MCP server validates and normalizes the elements
3. Saves the diagram as a `.excalidraw` file in the current directory
4. Starts a temporary HTTP server on port 3020
5. Opens the Excalidraw app with a URL that loads the diagram
6. Returns confirmation with the file path
7. Server auto-shuts down after 60 seconds of inactivity

## Development

```bash
# Watch mode for development
npm run dev

# Build
npm run build

# Run directly
npm start
```

## Troubleshooting

**Browser doesn't open:**
- Ensure Excalidraw app is running at `http://localhost:5173`
- Check if port 3020 is available

**Diagram doesn't load:**
- Check browser console for CORS errors
- Verify the diagram server is running (check port 3020)

**Permission errors:**
- Ensure Claude Code has permission to execute the MCP server
