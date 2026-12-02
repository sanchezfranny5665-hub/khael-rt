import { GoogleGenAI } from "@google/genai";
import { NextResponse } from "next/server";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
const MODELOS = ["gemini-2.5-flash", "gemini-2.0-flash"];

async function llamarGemini(contents: unknown) {
  let ultimoError: unknown;
  for (const model of MODELOS) {
    try {
      return await ai.models.generateContent({
        model,
        contents: contents as string,
        config: { maxOutputTokens: 200, temperature: 0.4 },
      });
    } catch (err) {
      ultimoError = err;
    }
  }
  throw ultimoError;
}

export async function POST(req: Request) {
  try {
    const body = await req.json();

    if (body.archivoBase64) {
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: [
          {
            inlineData: {
              data: body.archivoBase64,
              mimeType: body.tipoArchivo || "image/jpeg",
            },
          },
          "Extrae todo el menú, productos, servicios, precios y horarios de este archivo de forma clara y ordenada.",
        ],
      });
      return NextResponse.json({ menuExtraido: response.text });
    }

    const { mensajes = [], nombreRestaurante = "Negocio", menu = "" } = body;
    const historial = mensajes
      .slice(-6)
      .map((m: { rol: string; texto: string }) =>
        `${m.rol === "cliente" ? "Cliente" : "Asistente"}: ${m.texto}`
      )
      .join("\n");

    const response = await llamarGemini(
      `Eres el asistente de voz de "${nombreRestaurante}". Responde en español de forma amable, natural y breve (máximo 2 oraciones, sin asteriscos ni símbolos raros para que se escuche bien en voz alta) usando solo estos datos:\n\n${menu}\n\nConversación:\n${historial}\n\nAsistente:`
    );

    return NextResponse.json({ respuesta: response.text });
  } catch (error) {
    console.error("Error en /api/chat:", error);
    return NextResponse.json(
      { error: "Hubo un problema al responder. Intenta de nuevo." },
      { status: 500 }
    );
  }
}
