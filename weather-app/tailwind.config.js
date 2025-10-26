module.exports = {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      keyframes: {
        cloud: {
          "0%": { transform: "translateX(-100%)" },
          "100%": { transform: "translateX(120vw)" },
        },
        rain: {
          "0%": { transform: "translateY(-100vh)" },
          "100%": { transform: "translateY(100vh)" },
        },
        snow: {
          "0%": { transform: "translateY(-10%) rotate(0deg)" },
          "100%": { transform: "translateY(100vh) rotate(360deg)" },
        },
      },
      animation: {
        cloud: "cloud 60s linear infinite",
        "cloud-slow": "cloud 90s linear infinite",
        rain: "rain 1s linear infinite",
        snow: "snow 10s linear infinite",
      },
    },
  },
  plugins: [],
};
