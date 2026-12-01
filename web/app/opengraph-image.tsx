import { ImageResponse } from "next/og";

export const alt = "Vinovim Windows Format · Formatar o Windows sem pen-drive";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Imagem() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: 90,
          background: "linear-gradient(135deg, #050506 40%, #0b2a47 100%)",
          color: "#fff",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 18, fontSize: 34, color: "#4ca3eb" }}>
          <div style={{ width: 54, height: 54, borderRadius: 14, background: "#0078d4", display: "flex" }} />
          Vinovim Windows
        </div>
        <div style={{ fontSize: 88, fontWeight: 800, lineHeight: 1.05, marginTop: 36, display: "flex" }}>
          Formate o Windows sem pen-drive
        </div>
        <div style={{ fontSize: 34, color: "#a1a1aa", marginTop: 28, display: "flex" }}>
          Windows 10 e 11 · Gratuito · Instalador oficial da Microsoft
        </div>
      </div>
    ),
    size,
  );
}
