import { GoogleGenAI } from "@google/genai";
import { NextResponse } from "next/server";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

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
              mimeType: body.tipoArchivo,
            },
          },
          "Extrae todo el menú, productos, servicios, precios y horarios de este archivo de forma clara y ordenada.",
        ],
      });
      return NextResponse.json({ menuExtraido: response.text });
    }

    const { mensajes, nombreRestaurante, menu } = body;
    const historial = mensajes
      .slice(-6)
      .map((m: { rol: string; texto: string }) =>
        `${m.rol === "cliente" ? "Cliente" : "Asistente"}: ${m.texto}`
      )
      .join("\n");

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-lite",
      config: {
        maxOutputTokens: 180,
        temperature: 0.4,
      },
      contents: `Eres el asistente de voz de "${nombreRestaurante}". Responde en español de forma amable, natural y MUY breve (máximo 2 oraciones, sin asteriscos ni símbolos raros para que se escuche bien en voz alta) usando solo estos datos:\n\n${menu}\n\nConversación:\n${historial}\n\nAsistente:`,
    });

    return NextResponse.json({ respuesta: response.text });
  } catch (error) {
    console.error("Error en /api/chat:", error);
    return NextResponse.json(
      { error: "Hubo un problema al responder. Intenta de nuevo." },
      { status: 500 }
    );
  }
}
