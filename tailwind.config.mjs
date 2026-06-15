/** @type {import('tailwindcss').Config} */
export default {
  content: ['./src/**/*.{astro,html,js,jsx,md,mdx,svelte,ts,tsx,vue}'],
  theme: {
    extend: {
      colors: {
        'bg-primary': '#f8f9fb',
        'bg-secondary': '#ffffff',
        'bg-tertiary': '#f1f3f6',
        'border': '#e2e5eb',
        'text-primary': '#1a1d26',
        'text-secondary': '#6b7280',
        'accent-blue': '#3b82f6',
        'accent-amber': '#f59e0b',
        'accent-emerald': '#10b981',
        'accent-purple': '#8b5cf6',
        'danger': '#ef4444',
      },
      fontFamily: {
        sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
    },
  },
  plugins: [],
};