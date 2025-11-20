# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a fork/extension of Excalidraw with AI capabilities. The project consists of:

1. **Excalidraw** - The main open-source whiteboard application (React-based)
2. **excalidraw-ai-backend** - A custom Express backend that provides AI text-to-diagram generation

## Repository Structure

This is a **Yarn workspace monorepo** with the following key directories:

- `excalidraw/` - The main Excalidraw fork
  - `excalidraw-app/` - The standalone application (hosted at excalidraw.com)
  - `packages/excalidraw/` - The core Excalidraw React component (npm package)
  - `packages/common/` - Shared common utilities
  - `packages/element/` - Element-related types and utilities
  - `packages/math/` - Math utilities
  - `packages/utils/` - General utilities
  - `dev-docs/` - Documentation website (Docusaurus)
- `excalidraw/excalidraw-ai-backend/` - AI backend server for text-to-diagram generation

## Development Commands

### Installing Dependencies

```bash
# From repository root
cd excalidraw
yarn install
```

### Running the Application

```bash
# Start the Excalidraw app (from excalidraw/ directory)
yarn start
# Runs vite dev server on http://localhost:5173

# Start the AI backend (from excalidraw/excalidraw-ai-backend/)
npm start
# Runs Express server on http://localhost:3015
```

### Building

```bash
# Build the entire application (from excalidraw/)
yarn build

# Build just the npm package (from excalidraw/)
yarn build:package

# Build just the app (from excalidraw/)
yarn build:app
```

### Testing

```bash
# Run all tests (from excalidraw/)
yarn test:all
# Includes: typecheck, code (eslint), other (prettier), and app tests

# Run unit tests with Vitest (from excalidraw/)
yarn test
# Or: yarn test:app

# Run tests with coverage (from excalidraw/)
yarn test:coverage

# Run tests with UI (from excalidraw/)
yarn test:ui

# Update test snapshots (from excalidraw/)
yarn test:update

# Type checking only (from excalidraw/)
yarn test:typecheck

# Linting only (from excalidraw/)
yarn test:code

# Format checking (from excalidraw/)
yarn test:other
```

### Linting and Formatting

```bash
# Fix linting issues (from excalidraw/)
yarn fix:code

# Fix formatting issues (from excalidraw/)
yarn fix:other

# Fix both (from excalidraw/)
yarn fix
```

## Architecture

### Monorepo Structure

The project uses **Yarn workspaces** to manage multiple packages. TypeScript path aliases are configured in `tsconfig.json`:

- `@excalidraw/excalidraw` - Main Excalidraw component
- `@excalidraw/common` - Common utilities
- `@excalidraw/element` - Element utilities
- `@excalidraw/math` - Math utilities
- `@excalidraw/utils` - General utilities

### Excalidraw App Architecture

The **excalidraw-app** is the standalone application that includes:

- **Local-only architecture** - No external services or collaboration (removed in local-only branch)
- **State management** - Using Jotai (atomic state management)
- **Local-first storage** - IndexedDB via idb-keyval + localStorage
- **PWA support** - Service workers for offline functionality
- **AI integration** - Local AI backend for text-to-diagram generation

Key files:
- `excalidraw-app/App.tsx` - Main application component
- `excalidraw-app/data/` - Data persistence (localStorage, IndexedDB)
- `excalidraw-app/components/` - App-specific components

### Local-Only Architecture (Current Branch)

This fork has been modified to be **completely local-only** with the following changes:

**Removed Features:**
- Real-time collaboration (Socket.io, Firebase)
- Excalidraw+ integration (sign-in, premium features)
- External analytics (Sentry, Simple Analytics)
- Cloud sharing and backend API calls
- Social collaboration features

**Retained Features:**
- All drawing and editing capabilities
- Local file storage (localStorage + IndexedDB)
- PWA offline support
- Export functionality (PNG, SVG, JSON)
- Library management (local only)
- Theme support
- Language localization
- AI text-to-diagram (via local backend)

**External Connections:**
- Google Fonts (for typography)
- Local AI backend (localhost:3015)

**Key Files Modified:**
- `excalidraw-app/App.tsx` - Simplified to remove collaboration
- `excalidraw-app/data/index.ts` - Removed backend API calls
- `excalidraw-app/components/AppMainMenu.tsx` - Removed collab UI
- `excalidraw-app/app_constants.ts` - Removed collab constants
- `excalidraw-app/.env.*` - Disabled tracking and external services

### Excalidraw Package Architecture

The **@excalidraw/excalidraw** package is the core React component that can be embedded in other applications. It includes:

- Canvas rendering using **RoughJS** (hand-drawn style)
- Element management (shapes, arrows, text, images)
- Tool handling (selection, drawing, erasing)
- Export functionality (PNG, SVG, JSON)
- Undo/redo system
- Localization support

Key directories in `packages/excalidraw/`:
- `renderer/` - Canvas rendering logic
- `context/` - React contexts
- `wysiwyg/` - WYSIWYG text editing
- `locales/` - Translation files
- `tests/` - Package tests

### AI Backend

The **excalidraw-ai-backend** is a simple Express server that:

- Accepts POST requests to `/v1/ai/text-to-diagram/generate`
- Takes a text prompt and returns Mermaid diagram syntax
- Currently returns a stub response (placeholder for actual AI integration)
- Runs on port 3015 (expected by Excalidraw dev environment)

## Technology Stack

- **React 19** - UI framework
- **TypeScript 4.9** - Type safety
- **Vite 5** - Build tool and dev server
- **Vitest** - Testing framework
- **Jotai** - State management (atomic approach)
- **RoughJS** - Hand-drawn style rendering
- **IndexedDB** - Local file storage (via idb-keyval)
- **localStorage** - App state persistence
- **Mermaid** - Diagram syntax (via @excalidraw/mermaid-to-excalidraw)
- **Express** - AI backend server (local)

## Important Notes

### Working Directory

Most development work should be done from the `excalidraw/` directory, not the repository root.

### Node Version

The project requires **Node 18.0.0 - 22.x.x** (see engines in package.json).

### Building Before Testing

When making changes to the core package, you may need to rebuild it:

```bash
yarn build:package
```

### Test Configuration

Tests use:
- **Vitest** with jsdom environment
- Global test APIs (no imports needed)
- Coverage thresholds: 60% lines, 70% branches, 63% functions
- Setup file: `setupTests.ts`

### AI Integration Point

The AI backend is a stub implementation. To integrate actual AI:

1. Modify `excalidraw/excalidraw-ai-backend/server.ts`
2. Replace the placeholder Mermaid response with actual LLM API calls
3. The endpoint should continue to return `{ generatedResponse: <mermaid_syntax> }`

### Package Manager

This project uses **Yarn 1.22.22** (specified in packageManager field). Do not use npm for installing dependencies at the monorepo level.
