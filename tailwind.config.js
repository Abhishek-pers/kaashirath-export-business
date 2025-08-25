/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      screens: {
        'xs': '475px',
        '3xl': '1600px',
      },
      colors: {
        primary: {
          50: '#FDF2F4',
          100: '#FCE7EA', 
          200: '#F9D0D9',
          300: '#F4AAB8',
          400: '#ED7A91',
          500: '#E0466F',
          600: '#CC2958',
          700: '#A91B47',
          800: '#8B1538',
          900: '#761632',
        },
        secondary: {
          50: '#f8fafc',
          100: '#f1f5f9',
          200: '#e2e8f0',
          300: '#cbd5e1',
          400: '#94a3b8',
          500: '#64748b',
          600: '#475569',
          700: '#334155',
          800: '#1e293b',
          900: '#0f172a',
        },
        accent: {
          gold: '#D4AF37',
          'gold-light': '#FFD700',
          'gold-dark': '#B8941F',
          cream: '#F5F5DC',
          'cream-light': '#FDF5E6',
          orange: '#FF8C00',
        },
        heritage: {
          maroon: '#8B1538',
          burgundy: '#A91B47', 
          gold: '#D4AF37',
          cream: '#F5F5DC',
          brown: '#2D1810',
        }
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
        serif: ['Playfair Display', 'serif'],
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'gradient-conic': 'conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))',
        'heritage-gradient': 'linear-gradient(135deg, #8B1538 0%, #A91B47 50%, #D4AF37 100%)',
        'luxury-gradient': 'linear-gradient(135deg, #A91B47 0%, #8B1538 100%)',
        'gold-gradient': 'linear-gradient(135deg, #D4AF37 0%, #FFD700 100%)',
      },
      boxShadow: {
        'luxury': '0 8px 32px rgba(139, 21, 56, 0.15)',
        'luxury-lg': '0 12px 40px rgba(139, 21, 56, 0.2)',
        'gold': '0 4px 20px rgba(212, 175, 55, 0.3)',
        'gold-lg': '0 8px 32px rgba(212, 175, 55, 0.4)',
      },
    },
  },
  plugins: [],
}
