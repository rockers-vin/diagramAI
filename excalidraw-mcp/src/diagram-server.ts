import express from "express";
import type { Server } from "http";
import type { ExcalidrawFile } from "./utils";

const PORT = 3020;
const SHUTDOWN_TIMEOUT = 60000; // 60 seconds

let server: Server | null = null;
let currentDiagram: ExcalidrawFile | null = null;
let shutdownTimer: NodeJS.Timeout | null = null;

export function startDiagramServer(diagram: ExcalidrawFile): Promise<string> {
  return new Promise((resolve, reject) => {
    // If server is already running, update the diagram
    if (server) {
      currentDiagram = diagram;
      resetShutdownTimer();
      resolve(`http://localhost:${PORT}/api/diagram`);
      return;
    }

    const app = express();

    // CORS middleware - restrict to Excalidraw app origin
    app.use((req, res, next) => {
      res.header("Access-Control-Allow-Origin", "http://localhost:3000");
      res.header("Access-Control-Allow-Methods", "GET, OPTIONS");
      res.header("Access-Control-Allow-Headers", "Content-Type");
      if (req.method === "OPTIONS") {
        res.sendStatus(200);
        return;
      }
      next();
    });

    // Serve the diagram
    app.get("/api/diagram", (req, res) => {
      if (!currentDiagram) {
        res.status(404).json({ error: "No diagram available" });
        return;
      }
      res.json(currentDiagram);
      resetShutdownTimer();
    });

    // Health check
    app.get("/health", (req, res) => {
      res.json({ status: "ok" });
    });

    currentDiagram = diagram;

    server = app.listen(PORT, () => {
      console.error(`Diagram server started on port ${PORT}`);
      resetShutdownTimer();
      resolve(`http://localhost:${PORT}/api/diagram`);
    });

    server.on("error", (err: NodeJS.ErrnoException) => {
      if (err.code === "EADDRINUSE") {
        reject(new Error(`Port ${PORT} is already in use. Please stop any existing diagram server.`));
      } else {
        reject(err);
      }
    });
  });
}

function resetShutdownTimer() {
  if (shutdownTimer) {
    clearTimeout(shutdownTimer);
  }
  shutdownTimer = setTimeout(() => {
    stopDiagramServer();
  }, SHUTDOWN_TIMEOUT);
}

export function stopDiagramServer(): void {
  if (shutdownTimer) {
    clearTimeout(shutdownTimer);
    shutdownTimer = null;
  }
  if (server) {
    server.close();
    server = null;
    currentDiagram = null;
    console.error("Diagram server stopped");
  }
}

export function getServerUrl(): string | null {
  if (server) {
    return `http://localhost:${PORT}/api/diagram`;
  }
  return null;
}
