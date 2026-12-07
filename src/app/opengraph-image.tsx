import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

export const alt = "Shubh Sajawat — Festive décor, beautifully curated. Nilgiri, Surat.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpengraphImage() {
  const logo = await readFile(join(process.cwd(), "public/icons/icon-512.png"));
  const logoSrc = `data:image/png;base64,${logo.toString("base64")}`;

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
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={logoSrc} width={330} height={330} alt="" style={{ borderRadius: 9999, background: "#fff" }} />
        <div style={{ marginTop: 24, fontSize: 34, color: "#5e4b4f" }}>Torans · Rangoli · Diyas · Lights · Event & Balloon Décor</div>
        <div style={{ marginTop: 14, fontSize: 28, color: "#5e4b4f" }}>Nilgiri, Surat · Retail & Wholesale · WhatsApp +91 90540 95859</div>
      </div>
    ),
    size,
  );
}
