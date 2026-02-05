import type { Config } from "tailwindcss";

const config: Config = {
    content: [
        "./src/**/*.{js,ts,jsx,tsx,mdx}",
    ],
    theme: {
        extend: {
            colors: {

                brand: {
                    50: '#f0fdfa',
                    100: '#ccfbf1',
                    400: '#2dd4bf',
                    500: '#14b8a6',
                    600: '#0d9488',
                    900: '#0f3c42',
                },
                medical: {
                    bg: '#F5F9FA',
                    card: '#FFFFFF',
                    text: '#1e293b',
                }
            },
            boxShadow: {
                'soft': '0 4px 20px -2px rgba(0, 0, 0, 0.05)',
                'glow': '0 0 15px rgba(20, 184, 166, 0.3)',
            },
            animation: {
                'slide-in': 'slideIn 0.3s ease-out forwards',
                'pulse-fast': 'pulse 1.5s cubic-bezier(0.4, 0, 0.6, 1) infinite',
            },
            keyframes: {
                slideIn: {
                    'from': { transform: 'translateY(10px)', opacity: '0' },
                    'to': { transform: 'translateY(0)', opacity: '1' },
                }
            }
        },
    },
    plugins: [],
};
export default config;