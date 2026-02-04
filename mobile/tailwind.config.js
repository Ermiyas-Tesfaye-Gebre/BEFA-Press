/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{js,jsx,ts,tsx}", "./components/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        // BEFA Press Brand Colors (matching web app)
        primary: {
          50: '#e8eaf6',
          100: '#c5cae9',
          200: '#9fa8da',
          300: '#7986cb',
          400: '#5c6bc0',
          500: '#3f51b5',
          600: '#1a237e', // Main nav blue
          700: '#1E41EB', // Nav bar blue
          800: '#0a1628', // Footer dark
          900: '#050d1a',
        },
        accent: {
          orange: '#e65100', // Category tags
          red: '#dc2626',    // Breaking news
          blue: '#1976d2',   // Subscribe button
        },
        befa: {
          navy: '#1E41EB',
          dark: '#0a1628',
          orange: '#e65100',
          breaking: '#dc2626',
          subscribe: '#1976d2',
        }
      },
      fontFamily: {
        sans: ['System', 'sans-serif'],
        serif: ['Georgia', 'serif'],
      },
    },
  },
  plugins: [],
};
