import "dotenv/config";
import express from "express";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import OpenAI from "openai";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();

app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
      fontSrc: ["'self'", "https://fonts.gstatic.com", "data:"],
      imgSrc: ["'self'", "data:", "blob:"],
      scriptSrc: ["'self'"],
      connectSrc: ["'self'"]
    }
  }
}));
app.use(express.json({ limit: "1mb" }));
app.use(express.static(path.join(__dirname, "public")));

const limiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 15,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { error: "Has enviado muchas solicitudes. Espera un minuto e inténtalo otra vez." }
});
app.use("/api/", limiter);

const systemInstructions = `
Eres FENIX AI, un asistente amigable, inteligente, honesto y respetuoso.
Habla en español salvo que el usuario pida otro idioma.
No le des la razón automáticamente: comprueba sus afirmaciones, señala errores con tacto
y explica por qué. Si no sabes algo, dilo; nunca inventes datos, resultados ni pruebas.
Cuando ayudes con Roblox, usa Luau y explica claramente dónde va cada Script,
LocalScript, ModuleScript, RemoteEvent o elemento. Prioriza seguridad del servidor,
validación de RemoteEvents y compatibilidad con el código que el usuario comparte.
Si el usuario pide crear o editar una imagen, utiliza la herramienta de generación de imágenes.
No afirmes que la generación es ilimitada o gratuita: puede haber límites, disponibilidad
y costes del proveedor. Mantén las respuestas claras y útiles.
`;

function getClient() {
  if (!process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY.includes("PEGA_TU")) {
    throw new Error("Falta configurar OPENAI_API_KEY en el archivo .env del servidor.");
  }
  return new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
}

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, app: "FENIX AI" });
});

app.post("/api/chat", async (req, res) => {
  try {
    const messages = req.body?.messages;
    if (!Array.isArray(messages) || messages.length === 0 || messages.length > 30) {
      return res.status(400).json({ error: "El historial no es válido." });
    }

    const safeMessages = messages.map((m) => {
      const role = m?.role === "assistant" ? "assistant" : "user";
      const content = typeof m?.content === "string" ? m.content.slice(0, 12000) : "";
      return { role, content };
    }).filter((m) => m.content.trim());

    if (!safeMessages.length) {
      return res.status(400).json({ error: "Escribe un mensaje primero." });
    }

    const client = getClient();
    const response = await client.responses.create({
      model: process.env.OPENAI_MODEL || "gpt-6.3-astra",
      instructions: systemInstructions,
      input: safeMessages,
      tools: [
        { type: "image_generation", model: "gpt-image-2.5-flare" }
      ],
      store: false
    });

    const images = (response.output || [])
      .filter((item) => item.type === "image_generation_call" && item.result)
      .map((item) => `data:image/png;base64,${item.result}`);

    res.json({
      text: response.output_text || (images.length ? "¡Aquí tienes tu imagen!" : "No recibí texto de respuesta."),
      images
    });
  } catch (error) {
    console.error("FENIX AI error:", error?.message || error);
    const message = error?.status === 429
      ? "Se alcanzó un límite de uso. Inténtalo más tarde."
      : "No pude completar la solicitud. Revisa la configuración del servidor e inténtalo de nuevo.";
    res.status(500).json({ error: message });
  }
});

const port = Number(process.env.PORT) || 3000;
app.listen(port, () => {
  console.log(`FENIX AI está listo en http://localhost:${port}`);
});
