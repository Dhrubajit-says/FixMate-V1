/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
    "./public/index.html"
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#10B981',
          dark: '#059669',
          light: '#34D399'
        },
        secondary: {
          DEFAULT: '#6366F1',
          dark: '#4F46E5',
          light: '#818CF8'
        },
        accent: {
          orange: '#F59E0B',
          red: '#EF4444',
          blue: '#3B82F6',
          purple: '#8B5CF6',
          cyan: '#06B6D4'
        }
      },
      fontFamily: {
        'sans': ['Poppins', 'system-ui', 'sans-serif']
      },
      animation: {
        'fadeIn': 'fadeIn 0.6s ease forwards',
        'slideUp': 'slideUp 0.6s ease forwards',
        'scaleIn': 'scaleIn 0.6s ease forwards',
        'spin': 'spin 1s linear infinite'
      },
      keyframes: {
        fadeIn: {
          'to': {
            opacity: '1'
          }
        },
        slideUp: {
          'to': {
            opacity: '1',
            transform: 'translateY(0)'
          }
        },
        scaleIn: {
          'to': {
            opacity: '1',
            transform: 'scale(1)'
          }
        }
      },
      boxShadow: {
        'card': '0 2px 8px -2px rgba(0, 0, 0, 0.08), 0 4px 16px -4px rgba(0, 0, 0, 0.04)',
        'card-hover': '0 8px 25px -8px rgba(0, 0, 0, 0.15), 0 4px 12px -2px rgba(0, 0, 0, 0.08)'
      }
    },
  },
  plugins: [],
}
