export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {},
  },
  plugins: [require('daisyui')],
  daisyui: {
    themes: [
      {
        torneo: {
          primary: '#1f2937',
          'primary-content': '#ffffff',
          secondary: '#f59e0b',
          accent: '#0ea5e9',
          neutral: '#111827',
          'base-100': '#ffffff',
          info: '#38bdf8',
          success: '#22c55e',
          warning: '#f59e0b',
          error: '#ef4444',
        },
      },
      'light',
    ],
  },
};
