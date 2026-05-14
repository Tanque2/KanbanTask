
export default {
  darkMode: ['class'],
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {

        border: 'hsl(214 92% 86%)',
        input: 'hsl(214 92% 86%)',
        ring: 'hsl(221 83% 48%)',
        background: 'hsl(208 100% 99%)',
        foreground: 'hsl(222 47% 12%)',
        muted: 'hsl(214 95% 91%)',
        'muted-foreground': 'hsl(217 30% 38%)',
        primary: 'hsl(221 83% 45%)',
        'primary-foreground': 'hsl(210 40% 99%)',
        secondary: 'hsl(213 96% 89%)',
        'secondary-foreground': 'hsl(224 64% 25%)',
        accent: 'hsl(212 96% 84%)',
        'accent-foreground': 'hsl(224 64% 25%)',
        destructive: 'hsl(0 72% 48%)',
        'destructive-foreground': 'hsl(210 40% 99%)',
      },
      borderRadius: {
        lg: '0.5rem',
        md: '0.375rem',
        sm: '0.25rem',
      },
      boxShadow: {

        soft: '0 1px 3px 0 hsl(221 83% 46% / 0.08), 0 1px 2px -1px hsl(221 83% 46% / 0.06)',
      },
    },
  },
  plugins: [],
};
