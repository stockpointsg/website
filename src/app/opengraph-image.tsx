import { ImageResponse } from "next/og";

export const alt = "StockPoint — a vending machine for your site, with zero setup cost";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          padding: 48,
          backgroundColor: "#000000",
          color: "#ffffff",
          fontFamily:
            "-apple-system, BlinkMacSystemFont, Helvetica Neue, Helvetica, Arial, sans-serif",
        }}
      >
        <div
          style={{
            width: "100%",
            height: "100%",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            padding: 64,
            backgroundColor: "#1d1d1f",
            border: "1px solid rgba(255, 255, 255, 0.14)",
            borderRadius: 24,
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              width: "100%",
            }}
          >
            <div
              style={{
                fontSize: 22,
                fontWeight: 600,
                letterSpacing: -0.2,
                color: "#2997ff",
              }}
            >
              Snack &amp; drink vending · Singapore
            </div>
            <div
              style={{
                fontSize: 18,
                fontWeight: 400,
                color: "#cccccc",
              }}
            >
              stockpoint.sg
            </div>
          </div>

          <div
            style={{
              display: "flex",
              flexDirection: "column",
            }}
          >
            <div
              style={{
                fontSize: 88,
                fontWeight: 700,
                letterSpacing: -2.4,
                lineHeight: 1.02,
                color: "#ffffff",
              }}
            >
              StockPoint
            </div>
            <div
              style={{
                marginTop: 22,
                fontSize: 32,
                fontWeight: 400,
                maxWidth: 820,
                color: "#cccccc",
                lineHeight: 1.32,
                letterSpacing: -0.4,
              }}
            >
              A vending machine for your site, with zero setup cost.
            </div>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 32,
              paddingTop: 24,
              borderTop: "1px solid rgba(255, 255, 255, 0.14)",
              fontSize: 20,
              fontWeight: 400,
              color: "#cccccc",
            }}
          >
            <span>Free setup for qualifying sites</span>
            <span>Snacks and chilled drinks first</span>
            <span>Cashless</span>
            <span>Run by a Singapore team</span>
          </div>
        </div>
      </div>
    ),
    { ...size },
  );
}
