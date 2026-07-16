/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        primary: {
          50: "#eefbf3",
          100: "#d6f5e1",
          200: "#aeeac7",
          300: "#7bd9a8",
          400: "#45c187",
          500: "#1fa86e",
          600: "#158a5a",
          700: "#136d49",
          800: "#12563b",
          900: "#0f4732",
        },
        saffron: {
          50: "#fdf6ec",
          100: "#faead0",
          200: "#f3d29e",
          300: "#ecb567",
          400: "#e39a3d",
          500: "#d78423",
          600: "#b3691a",
          700: "#8f5217",
          800: "#734319",
          900: "#5f3817",
        },
        ink: {
          50: "#f6f7f8",
          100: "#eceef0",
          200: "#d5d9de",
          300: "#b1b8c1",
          400: "#8790a0",
          500: "#697184",
          600: "#545c6e",
          700: "#454b5a",
          800: "#3a3f4b",
          900: "#22252c",
        },
      },
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "-apple-system", "Segoe UI", "sans-serif"],
        display: ["Fraunces", "ui-serif", "Georgia", "serif"],
      },
      boxShadow: {
        card: "0 1px 2px rgba(20,25,32,0.04), 0 4px 12px rgba(20,25,32,0.06)",
        pop: "0 8px 24px rgba(20,25,32,0.10)",
      },
      borderRadius: {
        xl2: "1.25rem",
      },
    },
  },
  plugins: [],
};
