"use client";
import { useState } from "react";

export default function Home() {
  const [nombreRestaurante, setNombreRestaurante] = useState("Franny Restaurante");
  const [menu, setMenu] = useState(
    "Pizza Pepperoni Grande - $18\nPizza Margarita Mediana - $15\nAlitas BBQ (10 pzas) - $12\nRefresco 2L - $4\nHorario: Lunes a Domingo de 11:00 AM a 10:00 PM"
  );
  const [mensajes, setMensajes] = useState([
    {
      rol: "ia",
      texto: "¡Hola! Bienvenido a Franny Restaurante. ¿Qué te gustaría ordenar hoy?",
    },
  ]);
  const [input, setInput] = useState("");
  const [cargando, setCargando] = useState(false);
  const [leyendoArchivo, setLeyendoArchivo] = useState(false);

  const manejarCambioNombre = (nuevoNombre: string) => {
    setNombreRestaurante(nuevoNombre);
    setMensajes([
      {
        rol: "ia",
        texto: `¡Hola! Bienvenido a ${nuevoNombre || "tu negocio"}. ¿Qué te gustaría ordenar hoy?`,
      },
    ]);
  };

  const subirArchivo = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setLeyendoArchivo(true);
    const reader = new FileReader();
    reader.onload = async () => {
      const base64 = (reader.result as string).split(",")[1];
      try {
        const res = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ archivoBase64: base64, tipoArchivo: file.type }),
        });
        const data = await res.json();
        if (data.menuExtraido) setMenu(data.menuExtraido);
      } catch {
        alert("No se pudo leer el archivo.");
      }
      setLeyendoArchivo(false);
    };
    reader.readAsDataURL(file);
  };

  const enviarMensaje = async () => {
    if (!input.trim() || cargando) return;
    const nuevosMensajes = [...mensajes, { rol: "cliente", texto: input }];
    setMensajes(nuevosMensajes);
    setInput("");
    setCargando(true);
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mensajes: nuevosMensajes, nombreRestaurante, menu }),
      });
      const data = await res.json();
      setMensajes([
        ...nuevosMensajes,
        { rol: "ia", texto: data.respuesta || data.error || "Sin respuesta." },
      ]);
    } catch {
      setMensajes([...nuevosMensajes, { rol: "ia", texto: "Error de conexión." }]);
    }
    setCargando(false);
  };

  return (
    <main style={{ minHeight: "100vh", backgroundColor: "#020617", color: "#ffffff", padding: "32px", fontFamily: "system-ui, sans-serif" }}>
      <div style={{ maxWidth: "1150px", margin: "0 auto" }}>
        <header style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: "1px solid #1e293b", paddingBottom: "16px", marginBottom: "32px" }}>
          <div>
            <h1 style={{ fontSize: "30px", fontWeight: "bold", color: "#34d399", margin: 0 }}>Khael R.T.</h1>
            <p style={{ color: "#94a3b8", fontSize: "14px", margin: "4px 0 0 0" }}>Creado por Franny • Plataforma Inteligente para Negocios y Restaurantes</p>
          </div>
          <span style={{ backgroundColor: "rgba(16,185,129,0.12)", color: "#34d399", border: "1px solid rgba(16,185,129,0.35)", padding: "6px 14px", borderRadius: "999px", fontSize: "12px", fontWeight: 600 }}>
            ● Motor IA Activo
          </span>
        </header>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(340px, 1fr))", gap: "28px" }}>
          <section style={{ backgroundColor: "#0f172a", border: "1px solid #1e293b", borderRadius: "16px", padding: "24px", boxShadow: "0 10px 25px rgba(0,0,0,0.4)" }}>
            <h2 style={{ fontSize: "20px", fontWeight: 600, marginBottom: "16px" }}>1. Configura tu Negocio</h2>
            <label style={{ display: "block", fontSize: "13px", color: "#94a3b8", marginBottom: "6px" }}>Nombre del Negocio o Restaurante</label>
            <input
              type="text"
              value={nombreRestaurante}
              onChange={(e) => manejarCambioNombre(e.target.value)}
              style={{ width: "100%", backgroundColor: "#020617", border: "1px solid #334155", borderRadius: "8px", padding: "10px 14px", color: "#fff", marginBottom: "20px", boxSizing: "border-box" }}
            />

            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" }}>
              <label style={{ fontSize: "13px", color: "#94a3b8" }}>Menú, Servicios, Precios y Horarios</label>
              <label style={{ cursor: "pointer", backgroundColor: "#059669", color: "#fff", fontSize: "12px", fontWeight: 600, padding: "6px 12px", borderRadius: "8px" }}>
                {leyendoArchivo ? "Leyendo..." : "📷 Subir Foto o PDF"}
                <input type="file" accept="image/*,application/pdf" onChange={subirArchivo} style={{ display: "none" }} />
              </label>
            </div>

            <textarea
              rows={9}
              value={menu}
              onChange={(e) => setMenu(e.target.value)}
              style={{ width: "100%", backgroundColor: "#020617", border: "1px solid #334155", borderRadius: "8px", padding: "12px", color: "#e2e8f0", fontSize: "14px", boxSizing: "border-box" }}
            />
          </section>

          <section style={{ backgroundColor: "#0f172a", border: "1px solid #1e293b", borderRadius: "16px", padding: "24px", boxShadow: "0 10px 25px rgba(0,0,0,0.4)", display: "flex", flexDirection: "column", height: "520px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
              <h2 style={{ fontSize: "20px", fontWeight: 600, margin: 0 }}>2. Asistente ({nombreRestaurante || "Tu Negocio"})</h2>
              <button
                type="button"
                onClick={() => setMensajes([{ rol: "ia", texto: `¡Hola! Bienvenido a ${nombreRestaurante || "tu negocio"}. ¿Qué te gustaría ordenar hoy?` }])}
                style={{ background: "none", border: "none", color: "#94a3b8", fontSize: "12px", textDecoration: "underline", cursor: "pointer" }}
              >
                Limpiar chat
              </button>
            </div>

            <div style={{ flex: 1, overflowY: "auto", display: "flex", flexDirection: "column", gap: "10px", marginBottom: "16px", paddingRight: "4px" }}>
              {mensajes.map((m, i) => (
                <div
                  key={i}
                  style={{
                    padding: "12px 14px",
                    borderRadius: "12px",
                    maxWidth: "85%",
                    fontSize: "14px",
                    whiteSpace: "pre-line",
                    alignSelf: m.rol === "cliente" ? "flex-end" : "flex-start",
                    backgroundColor: m.rol === "cliente" ? "#059669" : "#1e293b",
                    color: "#f8fafc",
                  }}
                >
                  {m.texto}
                </div>
              ))}
              {cargando && <div style={{ backgroundColor: "#1e293b", color: "#94a3b8", padding: "10px 14px", borderRadius: "12px", maxWidth: "60%", fontSize: "14px" }}>Escribiendo respuesta...</div>}
            </div>

            <div style={{ display: "flex", gap: "8px" }}>
              <input
                type="text"
                placeholder="Ej: Quiero 2 pizzas grandes y un refresco..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && enviarMensaje()}
                style={{ flex: 1, backgroundColor: "#020617", border: "1px solid #334155", borderRadius: "8px", padding: "10px 14px", color: "#fff", fontSize: "14px" }}
              />
              <button
                type="button"
                onClick={enviarMensaje}
                disabled={cargando}
                style={{ backgroundColor: "#10b981", color: "#020617", fontWeight: 700, padding: "10px 20px", borderRadius: "8px", border: "none", cursor: "pointer", fontSize: "14px" }}
              >
                Enviar
              </button>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}