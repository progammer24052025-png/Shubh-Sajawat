import { ImageResponse } from "next/og";

export const alt = "Shubh Sajawat — Festive décor, beautifully curated. Nilgiri, Surat.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: "linear-gradient(135deg, #fffbf4 0%, #fdf4e4 55%, #fad5e8 100%)",
          fontFamily: "serif",
        }}
      >
        <div style={{ display: "flex", position: "absolute", top: 0, left: 0, right: 0, height: 22, background: "linear-gradient(90deg, #f57c00, #d12a82, #13968c, #c8961e, #f57c00)" }} />
        <svg width="140" height="70" viewBox="0 0 64 32">
          <path d="M32 4c4 5 5 12 0 22-5-10-4-17 0-22z" fill="#f57c00" />
          <path d="M32 26c-3-8-9-14-17-15 1 8 7 14 17 15z" fill="#d12a82" />
          <path d="M32 26c3-8 9-14 17-15-1 8-7 14-17 15z" fill="#d12a82" />
          <path d="M32 27c-6-4-14-6-22-4 5 4 13 6 22 4z" fill="#13968c" />
          <path d="M32 27c6-4 14-6 22-4-5 4-13 6-22 4z" fill="#13968c" />
        </svg>
        <div style={{ marginTop: 24, fontSize: 104, fontStyle: "italic", fontWeight: 700, color: "#721628" }}>Shubh Sajawat</div>
        <div style={{ marginTop: 6, fontSize: 30, letterSpacing: 8, color: "#d96400", textTransform: "uppercase" }}>Seasonal Decorations</div>
        <div style={{ marginTop: 36, fontSize: 34, color: "#5e4b4f" }}>Torans · Rangoli · Diyas · Lights · Event & Balloon Décor</div>
        <div style={{ marginTop: 14, fontSize: 28, color: "#5e4b4f" }}>Nilgiri, Surat · Retail & Wholesale · WhatsApp +91 90540 95859</div>
      </div>
    ),
    size,
  );
}
