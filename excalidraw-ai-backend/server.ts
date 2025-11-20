import express from 'express';
import cors from 'cors';

const app = express();
const port = 3015; // Default port Excalidraw dev env expects

app.use(cors()); // Enable CORS for all origins (adjust for production)
app.use(express.json()); // Middleware to parse JSON bodies

// Stub endpoint for Text-to-Diagram
app.post('/v1/ai/text-to-diagram/generate', (req, res) => {
  const prompt = req.body.prompt;

  console.log(`Received prompt: "${prompt}"`);

  // --- AI Integration Placeholder --- 
  // Return the simplest possible valid Mermaid graph
  const mermaidResponse = `graph TD;\n    A;`;
  // --------------------------------

  console.log(`Sending Mermaid: ${mermaidResponse.replace('\n', ' ')}`);

  res.json({
    generatedResponse: mermaidResponse,
  });
});

app.listen(port, () => {
  console.log(`Excalidraw AI Backend listening on http://localhost:${port}`);
}); 