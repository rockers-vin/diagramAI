# DiagramAI

A local-only fork of [Excalidraw](https://excalidraw.com) with an MCP (Model Context Protocol) server for AI agent integration. Enables AI agents like Claude Code to generate and render diagrams directly in Excalidraw.

## Features

- **Local-first**: All data stored locally (localStorage + IndexedDB), no cloud dependencies
- **MCP Server**: Exposes a `create_diagram` tool for AI agents
- **Claude Code Integration**: Seamlessly generate diagrams from natural language
- **No External Services**: Removed Firebase, Sentry, and collaboration features

## Quick Start

### Prerequisites

- Node.js 18.0.0 - 22.x.x
- Yarn (will be installed automatically)

### Installation

```bash
# Clone the repository
git clone https://github.com/rockers-vin/diagramAI.git
cd diagramAI/excalidraw

# Install dependencies
yarn install

# Build the MCP server
cd excalidraw-mcp
npm install
npm run build
cd ..

# Start the application
yarn start
```

The app will be available at `http://localhost:3000`

## MCP Server Integration

The MCP server allows AI agents to create Excalidraw diagrams programmatically.

### For Claude Code

Add to your Claude Code MCP configuration:

```bash
# Using Claude Code CLI
/mcp add excalidraw node /path/to/diagramAI/excalidraw/excalidraw-mcp/dist/index.js
```

Or add to `~/.claude.json`:

```json
{
  "mcpServers": {
    "excalidraw": {
      "command": "node",
      "args": ["/path/to/diagramAI/excalidraw/excalidraw-mcp/dist/index.js"]
    }
  }
}
```

### For Other AI Agents

The MCP server uses stdio transport and follows the [Model Context Protocol](https://modelcontextprotocol.io/) specification. Configure your agent to spawn:

```bash
node /path/to/diagramAI/excalidraw/excalidraw-mcp/dist/index.js
```

Communication is via JSON-RPC over stdin/stdout.

### Available Tools

#### `create_diagram`

Creates an Excalidraw diagram from JSON elements.

**Input Schema:**
```json
{
  "elements": [
    {
      "type": "rectangle",
      "x": 100,
      "y": 100,
      "width": 200,
      "height": 100,
      "strokeColor": "#1e1e1e",
      "backgroundColor": "#a5d8ff"
    },
    {
      "type": "text",
      "x": 150,
      "y": 130,
      "text": "Hello World",
      "fontSize": 20
    }
  ],
  "filename": "my-diagram.excalidraw"
}
```

**Output:**
- Saves `.excalidraw` file to current directory
- Opens browser with diagram loaded
- Returns confirmation with file path

### Element Types

| Type | Description | Key Properties |
|------|-------------|----------------|
| `rectangle` | Rectangle shape | width, height, strokeColor, backgroundColor |
| `ellipse` | Ellipse/circle | width, height |
| `diamond` | Diamond shape | width, height |
| `text` | Text element | text, fontSize, fontFamily |
| `arrow` | Arrow connector | points, startArrowhead, endArrowhead |
| `line` | Line connector | points |
| `freedraw` | Freehand drawing | points |

### Common Properties

All elements support:
- `x`, `y` - Position coordinates
- `strokeColor` - Border color (hex)
- `backgroundColor` - Fill color (hex or "transparent")
- `strokeWidth` - Border width (1, 2, 4)
- `opacity` - Transparency (0-100)
- `angle` - Rotation in radians

## Project Structure

```
excalidraw/
├── excalidraw-app/       # Main application
├── excalidraw-mcp/       # MCP server for AI agents
├── excalidraw-ai-backend/# AI backend stub
├── packages/
│   ├── excalidraw/       # Core Excalidraw component
│   ├── common/           # Shared utilities
│   ├── element/          # Element types
│   ├── math/             # Math utilities
│   └── utils/            # General utilities
└── CLAUDE.md             # Claude Code instructions
```

## Development

### Commands

```bash
# Start development server
yarn start

# Run tests
yarn test

# Type checking
yarn test:typecheck

# Linting
yarn test:code

# Build for production
yarn build
```

### Building the MCP Server

```bash
cd excalidraw-mcp
npm run build    # Production build
npm run dev      # Watch mode
```

## How It Works

1. **AI Agent invokes `create_diagram`** with Excalidraw JSON elements
2. **MCP Server**:
   - Validates and normalizes elements
   - Saves as `.excalidraw` file
   - Starts temporary HTTP server (port 3020)
   - Opens browser with `#json=` URL parameter
3. **Excalidraw App** fetches diagram from server and renders it
4. **User** can modify and export the diagram
5. **Server** auto-shuts down after 60 seconds

## Architecture Changes from Upstream

This fork removes:
- Firebase (real-time collaboration, storage)
- Socket.io (WebSocket collaboration)
- Sentry (error tracking)
- Excalidraw+ (cloud features)
- External analytics

Retained:
- Full Excalidraw drawing capabilities
- Local storage persistence
- Export/import functionality
- PWA support

## License

MIT License - see [LICENSE](LICENSE)

## Credits

Based on [Excalidraw](https://github.com/excalidraw/excalidraw) by the Excalidraw team.
