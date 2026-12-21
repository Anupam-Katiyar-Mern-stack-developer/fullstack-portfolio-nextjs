import { ImageResponse } from "next/og";

export const size = {
    width: 48,
    height: 48,
};
export const contentType = "image/png";

export default function Icon() {
    return new ImageResponse(
        (
            <div
                style={{
                    fontSize: 28,
                    background: "#4f46e5",
                    width: "100%",
                    height: "100%",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: "white",
                    borderRadius: 12,
                    fontWeight: 700,
                }}
            >
                A
            </div>
        ),
        { ...size }
    );
}