import React, { useState, useCallback, useEffect, useRef } from 'react';
import { Island } from './Island';
import { TextField } from './TextField';
import { Button } from './Button';
import Stack from './Stack';
import { t } from '../i18n';
import { useApp } from './App';
import type { AppClassProperties } from '../types';
import { trackEvent } from '../analytics';
import { MermaidToExcalidrawLibProps, convertMermaidToExcalidraw, insertToEditor } from './TTDDialog/common'; // Re-use conversion logic if possible
import type { NonDeletedExcalidrawElement, ExcalidrawElement } from '@excalidraw/element/types';
import type { BinaryFiles } from '../types';
import { ArrowRightIcon } from './icons';
import { KEYS } from '@excalidraw/common';

// Define type for the ref content - MATCHING common.ts EXACTLY
type ConversionRefDataType = {
  elements: readonly NonDeletedExcalidrawElement[];
  files: BinaryFiles | null;
};

// --- Styling Adjustments --- 
const islandStyle: React.CSSProperties = {
  position: 'fixed',
  bottom: '70px', // Position above the typical footer height
  left: '50%',
  transform: 'translateX(-50%)',
  zIndex: 10, // Ensure it's above the canvas but potentially below modals
  backgroundColor: 'var(--island-bg-color)',
  padding: '4px 8px', // Adjusted padding to better match toolbar island
  borderRadius: 'var(--border-radius-lg)', // Use CSS variable
  boxShadow: 'var(--card-box-shadow)', // Match card shadow used elsewhere
  display: 'flex',
  flexDirection: 'column', 
  gap: '4px',
  alignItems: 'stretch',
  width: '400px', // Increased base width
  maxWidth: '90vw', // Prevent excessive width on small screens
};

const inputRowStyle: React.CSSProperties = {
  display: 'flex',
  gap: '8px',
  alignItems: 'center',
  width: '100%',
};

const textFieldWrapperStyle: React.CSSProperties = {
  flexGrow: 1,
};

// --- End Styling Adjustments ---

export const DirectTTDInput = () => {
  const app = useApp();
  const [prompt, setPrompt] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const [mermaidToExcalidrawLib, setMermaidToExcalidrawLib] = useState<MermaidToExcalidrawLibProps>({
    loaded: false,
    api: import("@excalidraw/mermaid-to-excalidraw"),
  });

  // Ref to hold the converted elements/files data, using the defined type
  const data = useRef<ConversionRefDataType>({ elements: [], files: null });

  // Load the mermaid library on component mount
  useEffect(() => {
    const loadLib = async () => {
      try {
        await mermaidToExcalidrawLib.api;
        setMermaidToExcalidrawLib((prev) => ({ ...prev, loaded: true }));
      } catch (err) {
        console.error("Failed to load mermaid library", err);
        setError(new Error("Failed to load diagram library."));
      }
    };
    loadLib();
  }, [mermaidToExcalidrawLib.api]);

  const handleGenerate = useCallback(async () => {
    // --- Log library loaded state ---
    console.log("handleGenerate called. Library loaded:", mermaidToExcalidrawLib.loaded);
    // --------------------------------

    if (!prompt.trim() || isLoading || !mermaidToExcalidrawLib.loaded) {
      console.log("handleGenerate: Exiting early due to prompt/loading/library state.");
      return;
    }

    setIsLoading(true);
    setError(null);
    trackEvent('ai', 'generate direct', 'ttd');

    try {
      // 1. Fetch Mermaid definition from backend
      console.log("handleGenerate: Fetching from backend..."); // Log before fetch
      const response = await fetch('/api/ai/v1/ai/text-to-diagram/generate', {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ prompt }),
      });
      console.log("handleGenerate: Fetch response received, status:", response.status); // Log after fetch

      if (!response.ok) {
        const errorText = await response.text();
        console.error('TTD Backend Error:', errorText);
        throw new Error(response.status === 429 ? "Too many requests." : "Generation failed.");
      }

      const json = await response.json();
      const generatedResponse = json.generatedResponse;

      if (!generatedResponse || typeof generatedResponse !== 'string') {
        throw new Error("Invalid response from server.");
      }

      console.log("Received Mermaid string:", generatedResponse);

      // 2. Convert Mermaid to Excalidraw elements
      const dummyCanvasRef = { current: document.createElement('div') };

      // --- Log before conversion call ---
      console.log("handleGenerate: Calling convertMermaidToExcalidraw...");
      // ----------------------------------
      await convertMermaidToExcalidraw({
          canvasRef: dummyCanvasRef,
          data: data,
          mermaidToExcalidrawLib,
          setError, 
          mermaidDefinition: generatedResponse,
      });
      // --- Log after conversion call attempt ---
      console.log("handleGenerate: convertMermaidToExcalidraw call finished.");
      // ---------------------------------------

      if(error) {
        // Log if setError was called by the converter
        console.error("handleGenerate: Error was set during conversion:", error);
        throw error;
      }

      // --- Log data content before checking length ---
      console.log("handleGenerate: Data after conversion:", JSON.stringify(data.current));
      // ----------------------------------------------

      // 3. Insert elements directly into the editor
      if (data.current.elements.length > 0) {
        console.log("handleGenerate: Inserting elements..."); // Log before insert
        insertToEditor({
          app: app as AppClassProperties,
          data: data,
          text: generatedResponse,
          shouldSaveMermaidDataToStorage: false,
        });
        setPrompt('');
        console.log("handleGenerate: Elements inserted."); // Log after insert
      } else {
         console.warn("handleGenerate: No elements generated after conversion."); // Log specific warning
         throw new Error("No diagram elements were generated.");
      }

    } catch (err: any) {
      console.error('Direct TTD Generation Error:', err);
      setError(err instanceof Error ? err : new Error("Request failed."));
    } finally {
      setIsLoading(false);
      console.log("handleGenerate: Finished."); // Log end of function
    }
  }, [prompt, isLoading, app, mermaidToExcalidrawLib]); // Removed error dependency

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === KEYS.ENTER && !event.shiftKey) {
      event.preventDefault();
      handleGenerate();
    }
  };

  return (
    <Island style={islandStyle}>
      <div style={inputRowStyle}>
        <div style={textFieldWrapperStyle}> 
          <TextField
            value={prompt}
            onChange={(value) => setPrompt(value)}
            placeholder={"Enter a diagram prompt..."}
            onKeyDown={handleKeyDown}
            label={"Text to Diagram"}
            readonly={!mermaidToExcalidrawLib.loaded}
          />
        </div>
        <Button
          onSelect={() => {}}
          onClick={handleGenerate}
          disabled={isLoading || !mermaidToExcalidrawLib.loaded || !prompt.trim()}
          style={{ whiteSpace: 'nowrap' }}
          className="DirectTTDInput__generateButton Button--primary"
        >
          {isLoading ? "Generating..." : "Generate"}
        </Button>
      </div>
      {error && <div style={{ color: 'var(--color-danger)', fontSize: '0.8em', width: '100%', textAlign: 'left', paddingLeft: '4px' }}>{error.message}</div>}
    </Island>
  );
};

DirectTTDInput.displayName = 'DirectTTDInput'; 