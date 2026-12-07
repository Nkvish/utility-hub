import { ImageResponse } from "next/og";

export const size = {
  width: 180,
  height: 180,
};
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "linear-gradient(135deg, #0071e3 0%, #0ea5e9 55%, #22d3ee 100%)",
          borderRadius: 40,
        }}
      >
        <svg
          width="136"
          height="136"
          viewBox="0 0 32 32"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <rect
            x="3.5"
            y="3.5"
            width="10.5"
            height="10.5"
            rx="2.5"
            fill="white"
            fillOpacity="0.96"
          />
          <rect
            x="18"
            y="3.5"
            width="10.5"
            height="10.5"
            rx="2.5"
            fill="white"
            fillOpacity="0.48"
          />
          <rect
            x="3.5"
            y="18"
            width="10.5"
            height="10.5"
            rx="2.5"
            fill="white"
            fillOpacity="0.48"
          />
          <path
            d="M23.5 17.5L18.5 23.5H23L22 29L27.5 22.5H23L23.5 17.5Z"
            fill="white"
          />
        </svg>
      </div>
    ),
    { ...size }
  );
}
