/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        cream: "#fefae0",
        forest: "#283618",
        olive: "#606c38",
        sand: "#dda15e",
        copper: "#bc6c25",
        panel: "#f4edc6",
        sunk: "#e6deb4",
        line: "#cfc793",
        edge: "#7b8350",
        mute: "#545c34",
        good: "#47541f",
        bad: "#8a3d10",
      },
      fontFamily: {
        display: ["'Faculty Glyphic'", "'Hind Siliguri'", "sans-serif"],
        sans: ["'Titillium Web'", "'Hind Siliguri'", "sans-serif"],
      },
      borderRadius: { control: "8px", panel: "14px" },
    },
  },
  plugins: [],
};
