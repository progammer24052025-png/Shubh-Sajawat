"use client";

// Last-resort error screen (used only if the root layout itself fails), so it can't rely on site styles.
export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="en">
      <body style={{ fontFamily: "system-ui, sans-serif", background: "#fffbf4", color: "#3a2a2e", display: "grid", placeItems: "center", minHeight: "100vh", margin: 0, textAlign: "center", padding: 16 }}>
        <div>
          <h1 style={{ color: "#721628" }}>Shubh Sajawat</h1>
          <p>Sorry, the website is having trouble right now. Please try again in a moment.</p>
          <p>
            WhatsApp us: <a href="https://wa.me/919054095859" style={{ color: "#15803d" }}>+91 90540 95859</a>
          </p>
          <button onClick={() => reset()} style={{ marginTop: 12, padding: "10px 20px", borderRadius: 999, border: 0, background: "#721628", color: "#fff", cursor: "pointer" }}>
            Try again
          </button>
        </div>
      </body>
    </html>
  );
}
