import { ImageResponse } from "next/og";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const title =
    searchParams.get("title") ?? "Azizul Hoque | Software Engineer";
  const tag = searchParams.get("tag") ?? "SDE-1 @ InMobi";

  return new ImageResponse(
    (
      <div
        style={{
          height: "100%",
          width: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#09090b",
          color: "#f4f4f5",
          padding: "64px",
          border: "1px solid #27272a",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "12px",
              fontSize: 22,
              color: "#3b82f6",
              fontFamily: "monospace",
            }}
          >
            <span>AH</span>
            <span style={{ color: "#52525b" }}>{"//"}</span>
            <span>{tag}</span>
          </div>
          <div
            style={{
              fontSize: 20,
              color: "#71717a",
              fontFamily: "monospace",
            }}
          >
            azizulhoque.dev
          </div>
        </div>

        <div
          style={{
            fontSize: 56,
            fontWeight: 700,
            lineHeight: 1.15,
            letterSpacing: "-0.03em",
            maxWidth: "980px",
          }}
        >
          {title}
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            fontSize: 22,
            color: "#a1a1aa",
            borderTop: "1px solid #27272a",
            paddingTop: "24px",
          }}
        >
          <span>Azizul Hoque · SDE-1 at InMobi</span>
          <span style={{ color: "#3b82f6" }}>Systems · Backend · Applied AI</span>
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
    }
  );
}
