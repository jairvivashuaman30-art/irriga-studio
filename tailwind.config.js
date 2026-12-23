/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        agua: {
          DEFAULT: '#0f4c5c',
          dark: '#093440',
          light: '#0ea5e9',
          50: '#f0f9ff',
          100: '#e0f2fe',
          600: '#0f4c5c',
          500: '#0ea5e9',
        },
        suelo: {
          DEFAULT: '#b45309',
          light: '#d97706',
          50: '#fffbeb',
          100: '#fef3c7',
          600: '#b45309',
          500: '#d97706',
        },
        cultivo: {
          DEFAULT: '#15803d',
          light: '#22c55e',
          50: '#f0fdf4',
          100: '#dcfce7',
          700: '#15803d',
          500: '#22c55e',
        },
        semaforo: {
          optimo: '#10b981',
          alerta: '#f59e0b',
          critico: '#f43f5e',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
      },
    },
  },
  plugins: [],
};
