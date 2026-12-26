/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ['class'],
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
        display: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'Consolas', 'monospace'],
      },
      colors: {
        border: 'hsl(var(--border))',
        input: 'hsl(var(--input))',
        ring: 'hsl(var(--ring))',
        background: 'hsl(var(--background))',
        foreground: 'hsl(var(--foreground))',
        surface: 'hsl(var(--surface))',
        'surface-muted': 'hsl(var(--surface-muted))',
        ink: {
          DEFAULT: '#181817',
          50: '#F5F4F1',
          100: '#E8E5DF',
          200: '#D2CCC1',
          500: '#5C5852',
          700: '#2E2D2A',
          800: '#22211F',
          900: '#181817',
          950: '#111110',
        },
        copper: {
          DEFAULT: '#C87143',
          50: '#FBF1EB',
          100: '#F4DFD2',
          200: '#E8BFA7',
          300: '#DF9B74',
          400: '#D58458',
          500: '#C87143',
          600: '#B05C31',
          700: '#8F4824',
        },
        stonebg: {
          DEFAULT: '#F3EFE8',
          50: '#FFFFFF',
          100: '#F9F7F3',
          200: '#F3EFE8',
          300: '#E6E0D5',
          400: '#D5CEC1',
        },
        verdigris: {
          DEFAULT: '#1F6A4A',
          50: '#EAF3EE',
          100: '#CCE4D7',
        },
        oxide: {
          DEFAULT: '#A8322D',
          50: '#FBECEB',
        },
        primary: {
          DEFAULT: 'hsl(var(--primary))',
          foreground: 'hsl(var(--primary-foreground))',
        },
        secondary: {
          DEFAULT: 'hsl(var(--secondary))',
          foreground: 'hsl(var(--secondary-foreground))',
        },
        muted: {
          DEFAULT: 'hsl(var(--muted))',
          foreground: 'hsl(var(--muted-foreground))',
        },
        accent: {
          DEFAULT: 'hsl(var(--accent))',
          foreground: 'hsl(var(--accent-foreground))',
        },
        destructive: {
          DEFAULT: 'hsl(var(--destructive))',
          foreground: 'hsl(var(--destructive-foreground))',
        },
        success: {
          DEFAULT: 'hsl(var(--success))',
          foreground: 'hsl(var(--success-foreground))',
        },
      },
      borderRadius: {
        lg: 'var(--radius)',
        md: 'calc(var(--radius) - 1px)',
        sm: 'calc(var(--radius) - 2px)',
      },
      boxShadow: {
        elevated: '0 18px 40px -12px rgba(24, 24, 23, 0.2), 0 4px 10px -2px rgba(24, 24, 23, 0.06)',
      },
    },
  },
  plugins: [],
};
