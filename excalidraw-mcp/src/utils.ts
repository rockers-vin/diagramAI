import * as fs from "fs";
import * as path from "path";
import { v4 as uuidv4 } from "uuid";

export interface ExcalidrawElement {
  id: string;
  type: string;
  x: number;
  y: number;
  width?: number;
  height?: number;
  strokeColor: string;
  backgroundColor: string;
  fillStyle: string;
  strokeWidth: number;
  strokeStyle: string;
  roughness: number;
  opacity: number;
  angle: number;
  seed: number;
  version: number;
  versionNonce: number;
  isDeleted: boolean;
  boundElements: any[] | null;
  groupIds: string[];
  frameId: string | null;
  locked: boolean;
  [key: string]: any;
}

export interface ExcalidrawFile {
  type: "excalidraw";
  version: number;
  source: string;
  elements: ExcalidrawElement[];
  appState: {
    viewBackgroundColor: string;
    gridSize: number | null;
  };
  files: Record<string, any>;
}

export function generateElementId(): string {
  return uuidv4().replace(/-/g, "").substring(0, 20);
}

export function generateSeed(): number {
  return Math.floor(Math.random() * 2147483647);
}

export function normalizeElement(element: Partial<ExcalidrawElement>): ExcalidrawElement {
  const baseElement = {
    id: element.id || generateElementId(),
    type: element.type || "rectangle",
    x: element.x || 0,
    y: element.y || 0,
    width: element.width || 100,
    height: element.height || 100,
    strokeColor: element.strokeColor || "#1e1e1e",
    backgroundColor: element.backgroundColor || "transparent",
    fillStyle: element.fillStyle || "solid",
    strokeWidth: element.strokeWidth || 2,
    strokeStyle: element.strokeStyle || "solid",
    roughness: element.roughness || 1,
    opacity: element.opacity || 100,
    angle: element.angle || 0,
    seed: element.seed || generateSeed(),
    version: element.version || 1,
    versionNonce: element.versionNonce || generateSeed(),
    isDeleted: element.isDeleted || false,
    boundElements: element.boundElements || null,
    groupIds: element.groupIds || [],
    frameId: element.frameId || null,
    locked: element.locked || false,
  };

  // Add text-specific properties
  if (element.type === "text") {
    return {
      ...baseElement,
      text: element.text || "",
      fontSize: element.fontSize || 20,
      fontFamily: element.fontFamily || 1,
      textAlign: element.textAlign || "left",
      verticalAlign: element.verticalAlign || "top",
      containerId: element.containerId || null,
      originalText: element.originalText || element.text || "",
      autoResize: element.autoResize !== undefined ? element.autoResize : true,
      lineHeight: element.lineHeight || 1.25,
      ...element,
    };
  }

  // Add arrow/line-specific properties
  if (element.type === "arrow" || element.type === "line") {
    return {
      ...baseElement,
      points: element.points || [[0, 0], [100, 100]],
      startBinding: element.startBinding || null,
      endBinding: element.endBinding || null,
      startArrowhead: element.startArrowhead || null,
      endArrowhead: element.type === "arrow" ? (element.endArrowhead || "arrow") : null,
      ...element,
    };
  }

  return {
    ...baseElement,
    ...element,
  };
}

export function createExcalidrawFile(elements: Partial<ExcalidrawElement>[]): ExcalidrawFile {
  const normalizedElements = elements.map(normalizeElement);

  return {
    type: "excalidraw",
    version: 2,
    source: "excalidraw-mcp",
    elements: normalizedElements,
    appState: {
      viewBackgroundColor: "#ffffff",
      gridSize: null,
    },
    files: {},
  };
}

export function saveExcalidrawFile(
  elements: Partial<ExcalidrawElement>[],
  filename?: string
): string {
  const excalidrawFile = createExcalidrawFile(elements);
  // Sanitize filename to prevent path traversal
  const sanitizedFilename = path.basename(filename || `diagram-${Date.now()}.excalidraw`);
  const filepath = path.resolve(process.cwd(), sanitizedFilename);

  fs.writeFileSync(filepath, JSON.stringify(excalidrawFile, null, 2), "utf-8");

  return filepath;
}

export function validateElements(elements: any[]): { valid: boolean; error?: string } {
  if (!Array.isArray(elements)) {
    return { valid: false, error: "Elements must be an array" };
  }

  if (elements.length === 0) {
    return { valid: false, error: "Elements array cannot be empty" };
  }

  for (let i = 0; i < elements.length; i++) {
    const element = elements[i];
    if (typeof element !== "object" || element === null) {
      return { valid: false, error: `Element at index ${i} must be an object` };
    }

    if (!element.type) {
      return { valid: false, error: `Element at index ${i} must have a type property` };
    }

    if (typeof element.x !== "number" || typeof element.y !== "number") {
      return { valid: false, error: `Element at index ${i} must have numeric x and y properties` };
    }

    const validTypes = [
      "rectangle",
      "ellipse",
      "diamond",
      "line",
      "arrow",
      "text",
      "freedraw",
      "image",
      "frame",
    ];

    if (!validTypes.includes(element.type)) {
      return {
        valid: false,
        error: `Element at index ${i} has invalid type: ${element.type}. Valid types: ${validTypes.join(", ")}`,
      };
    }
  }

  return { valid: true };
}
