import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const apiKey = process.env.GEMINI_API_KEY?.trim();
    if (!apiKey) {
      return NextResponse.json(
        { error: "Falta configurar GEMINI_API_KEY en Vercel." },
        { status: 500 }
      );
    }

    const body = await req.json();
    const url = `https://googleapis.com{apiKey}`;

    if (body.archivoBase64) {
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  inline_data: {
                    mime_type: body.tipoArchivo || "image/jpeg",
                    data: body.archivoBase64,
                  },
                },
                {
                  text: "Extrae todo el menú, productos, servicios, precios y horarios de este archivo de forma clara y ordenada.",
                },
              ],
            },
          ],
        }),
      });
      const data = await res.json();
      const texto = data?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!texto) throw new Error(data?.error?.message || "No se pudo leer el archivo");
      return NextResponse.json({ menuExtraido: texto });
    }

    const { mensajes = [], nombreRestaurante = "Negocio", menu = "" } = body;
    const historial = mensajes
      .slice(-6)
      .map((m: { rol: string; texto: string }) =>
        `${m.rol === "cliente" ? "Cliente" : "Asistente"}: ${m.texto}`
      )
      .join("\n");

    const prompt = `Eres el asistente de voz de "${nombreRestaurante}". Responde en español de forma amable, natural y MUY breve (máximo 2 oraciones, sin asteriscos ni símbolos raros para que se escuche bien en voz alta) usando solo estos datos:\n\n${menu}\n\nConversación:\n${historial}\n\nAsistente:`;

    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { maxOutputTokens: 180, temperature: 0.4 },
      }),
    });

    const data = await res.json();
    if (!res.ok) {
      return NextResponse.json(
        { error: `Error Google: ${data?.error?.message || res.statusText}` },
        { status: 500 }
      );
    }

    const respuesta = data?.candidates?.[0]?.content?.parts?.[0]?.text || "No pude generar respuesta.";
    return NextResponse.json({ respuesta });
  } catch (error: any) {
    return NextResponse.json(
      { error: `Detalle: ${error?.message || "Error inesperado"}` },
      { status: 500 }
    );
  }
}
