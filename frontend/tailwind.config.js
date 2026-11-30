/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          950: '#071426',
          900: '#0B1F3A',
          800: '#122E54',
          700: '#1A3F70',
        },
        brand: {
          50: '#EFF6FF',
          100: '#DBEAFE',
          500: '#2563EB',
          600: '#1D4ED8',
          700: '#1E40AF',
        },
        cyber: {
          950: '#090D16',
          900: '#0F172A',
          850: '#131C31',
          800: '#1E293B',
        },
      },
      fontFamily: {
        sans: [
          'Inter',
          'ui-sans-serif',
          'system-ui',
          '-apple-system',
          'BlinkMacSystemFont',
          'Segoe UI',
          'sans-serif',
        ],
        mono: [
          'JetBrains Mono',
          'Fira Code',
          'Cascadia Code',
          'Consolas',
          'monospace',
        ],
      },
      boxShadow: {
        fintech:
          '0 1px 2px rgba(11, 31, 58, 0.04), 0 8px 24px -4px rgba(11, 31, 58, 0.06)',
        'fintech-lg':
          '0 4px 12px rgba(11, 31, 58, 0.05), 0 20px 44px -10px rgba(11, 31, 58, 0.12)',
        'cyber-panel':
          '0 0 0 1px rgba(148, 163, 184, 0.08), 0 20px 50px -12px rgba(0, 0, 0, 0.7)',
      },
    },
  },
  plugins: [],
};
