import typography from "@tailwindcss/typography";

/** Design tokens: soft pastel tiles, black pill actions, generous radii. */
/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      fontFamily: { sans: ['"Plus Jakarta Sans"', "ui-sans-serif", "system-ui", "sans-serif"] },
      colors: {
        ink: "#0b0b0c",
        canvas: "#f4f5f7",
        lime: { DEFAULT: "#e4f9a0", deep: "#c8ee5f" },
        peri: { DEFAULT: "#6f6df2", soft: "#e6e7fe" },
        lilac: { DEFAULT: "#cdb0f7", soft: "#efe6fd" },
        mint: { DEFAULT: "#bdebd8", soft: "#e2f6ee" },
        peach: { DEFAULT: "#ffd9bd", soft: "#fff0e4" },
      },
      borderRadius: { "4xl": "2rem" },
      boxShadow: {
        soft: "0 1px 2px rgba(16,24,40,.04), 0 8px 24px -8px rgba(16,24,40,.08)",
        float: "0 12px 40px -8px rgba(16,24,40,.22)",
      },
      keyframes: {
        rise: { from: { opacity: 0, transform: "translateY(10px)" }, to: { opacity: 1, transform: "none" } },
        ring: { "0%,100%": { transform: "scale(1)", opacity: 0.5 }, "50%": { transform: "scale(1.12)", opacity: 1 } },
        bar: { "0%,100%": { transform: "scaleY(.35)" }, "50%": { transform: "scaleY(1)" } },
      },
      animation: { rise: "rise .45s cubic-bezier(.2,.8,.2,1) both", ring: "ring 2.4s ease-in-out infinite", bar: "bar 1.1s ease-in-out infinite" },
    },
  },
  plugins: [typography],
};
