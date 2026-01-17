/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            fontFamily: {
                sans: ['Inter', 'sans-serif'],
                mono: ['JetBrains Mono', 'monospace'],
            },
            colors: {
                'saas-bg': 'var(--saas-bg)',
                'saas-card': 'var(--saas-card)',
                'saas-border': 'var(--saas-border)',

                'saas-text-primary': 'var(--saas-text-primary)',
                'saas-text-secondary': 'var(--saas-text-secondary)',
                'saas-text-tertiary': 'var(--saas-text-tertiary)',
                'saas-text-inverse': 'var(--saas-text-inverse)',

                'saas-primary': 'var(--saas-primary)',
                'saas-primary-hover': 'var(--saas-primary-hover)',
                'saas-primary-light': 'var(--saas-primary-light)',

                'saas-success': 'var(--saas-success)',
                'saas-warning': 'var(--saas-warning)',
                'saas-error': 'var(--saas-error)',
            },
            animation: {
                'fade-in': 'fadeIn 0.5s ease-out',
            },
            keyframes: {
                fadeIn: {
                    '0%': { opacity: '0', transform: 'translateY(10px)' },
                    '100%': { opacity: '1', transform: 'translateY(0)' },
                }
            }
        },
    },
    plugins: [],
}
