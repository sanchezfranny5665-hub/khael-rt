import { GoogleGenAI } from "@google/genai";
import { NextResponse } from "next/server";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
const MODELOS = ["gemini-3.5-flash", "gemini-3.5-flash-lite", "gemini-4-hydrogen"];

async function generarConRespaldo(params: { contents: unknown; systemInstruction?: string }) {
  let ultimoError;
  for (const model of MODELOS) {
    try {
      return await ai.models.generateContent({
        model,
        contents: params.contents as never,
        config: params.systemInstruction ? { systemInstruction: params.systemInstruction } : undefined,
      });
    } catch (err) {
      ultimoError = err;
    }
  }
  throw ultimoError;
}

export async function POST(req: Request) {
  try {
    const { mensajes, nombreRestaurante, menu, archivoBase64, tipoArchivo } = await req.json();

    if (archivoBase64) {
      const response = await generarConRespaldo({
        contents: [
          {
            inlineData: {
              data: archivoBase64,
              mimeType: tipoArchivo || "image/jpeg",
            },
          },
          "Extrae todos los platos, bebidas, precios y horarios de este menú de forma clara y ordenada. Devuelve únicamente la lista limpia.",
        ],
      });
      return NextResponse.json({ menuExtraido: response.text });
    }

    const historialFormateado = mensajes
      .filter((m: { rol: string }, index: number) => !(index === 0 && m.rol === "ia"))
      .map((m: { rol: string; texto: string }) => ({
        role: m.rol === "cliente" ? "user" : "model",
        parts: [{ text: m.texto }],
      }));

    const systemInstruction = `Eres el asistente virtual de "${nombreRestaurante}".
Fuiste creado por Franny. Si alguien te pregunta quién te creó, quién te programó, quién es tu dueño o quién desarrolló este sistema, responde con orgullo que fuiste creado por Franny.

MENÚ Y HORARIOS:
${menu}

Reglas:
1. Responde en el idioma del cliente (español o inglés).
2. Usa solo los platos y precios del menú.
3. Calcula el total exacto en dólares cuando pidan comida y pregunta si es para recoger o domicilio.
4. Sé amable, breve y directo.`;

    const response = await generarConRespaldo({
      contents: historialFormateado,
      systemInstruction,
    });

    return NextResponse.json({ respuesta: response.text });
  } catch (error) {
    console.error("Error en Gemini:", error);
    return NextResponse.json(
      { error: "Error conectando con Gemini." },
      { status: 500 }
    );
  }
}