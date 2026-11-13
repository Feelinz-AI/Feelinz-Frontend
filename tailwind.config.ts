import type { Config } from "tailwindcss";

const config = {
	darkMode: ["class"],
	content: [
		"./components/**/*.{ts,tsx}",
		"./app/**/*.{ts,tsx}",
		"./src/**/*.{ts,tsx}",
	],
	prefix: "",
	theme: {
		container: {
			center: true,
			padding: "2rem",
			screens: {
				"2xl": "1400px",
			},
		},
		extend: {
			colors: {
				ring: "var(--ring)",
				input: {
					"100": "var(--input-100)",
					"200": "var(--input-200)",
					DEFAULT: "var(--input)",
				},

				gray: {
					"50": "var(--gray-50)",
					"100": "var(--gray-100)",
					"200": "var(--gray-200)",
					"300": "var(--gray-300)",
					"400": "var(--gray-400)",
					"500": "var(--gray-500)",
					"600": "var(--gray-600)",
					"700": "var(--gray-700)",
					"800": "var(--gray-800)",
					"900": "var(--gray-900)",
					DEFAULT: "var(--gray)",
				},

				amber: {
					"50": "var(--amber-50)",
					"100": "var(--amber-100)",
					"200": "var(--amber-200)",
					"300": "var(--amber-300)",
					"400": "var(--amber-400)",
					"500": "var(--amber-500)",
					"600": "var(--amber-600)",
					"700": "var(--amber-700)",
					"800": "var(--amber-800)",
					"900": "var(--amber-900)",
					DEFAULT: "var(--amber)",
				},

				border: {
					"100": "var(--border-100)",
					DEFAULT: "var(--border)",
					variant: "var(--border-variant)",
				},
				background: {
					"100": "var(--background-100)",
					DEFAULT: "var(--background)",
					skeleton: "var(--skeleton)",
					subtle: "var(--background-subtle)",
					avatar: "var(--avatar-bg)",
				},
				foreground: {
					"100": "var(--foreground-100)",
					DEFAULT: "var(--foreground)",
					variant: "var(--foreground-variant)",
				},
				secondary: {
					"100": "var(--secondary-100)",
					DEFAULT: "var(--secondary)",
					foreground: "var(--secondary-foreground)",
				},
				accent: {
					DEFAULT: "var(--accent)",
					foreground: "var(--accent-foreground)",
					variant: "var(--accent-variant)",
				},
				grey: {
					"100": "var(--grey-100)",
					DEFAULT: "var(--grey)",
				},
				muted: {
					DEFAULT: "var(--muted)",
					foreground: "var(--muted-foreground)",
				},
				popover: {
					DEFAULT: "var(--popover)",
					foreground: "var(--popover-foreground)",
				},
				black: {
					"100": "#8C8E98",
					DEFAULT: "#000000",
				},
				white: {
					"100": "#fff",
					DEFAULT: "#fff",
				},
				icon: {
					bgColor: "var(--icon-bg)",
					color: "var(--icon-color)",
				},
				chat: {
					background: "var(--chat-bg-background)",
					DEFAULT: "var(--chat-background)",
				},
			},
			borderRadius: {
				lg: "var(--radius)",
				md: "calc(var(--radius) - 2px)",
				sm: "calc(var(--radius) - 4px)",
			},
			fontFamily: {
				inter: ["Inter", "Arial", "sans-serif"],
			},
			fontSize: {
				sm: "0.85rem",
				subtitle: ["clamp(0.9rem, 3vw, 1rem)", { lineHeight: "1.2" }],
				secondaryFont: ["clamp(1.6rem, 2vw, 32px) ", { lineHeight: "1.2" }],
				primaryFont: ["clamp(2.5rem, 4vw, 48px)", { lineHeight: "1.2" }],
			},
			keyframes: {
				"accordion-down": {
					from: {
						height: "0",
					},
					to: {
						height: "var(--radix-accordion-content-height)",
					},
				},
				"accordion-up": {
					from: {
						height: "var(--radix-accordion-content-height)",
					},
					to: {
						height: "0",
					},
				},
			},
			animation: {
				"accordion-down": "accordion-down 0.2s ease-out",
				"accordion-up": "accordion-up 0.2s ease-out",
				"pulse-fast": "pulse 1s cubic-bezier(0.4, 0, 0.6, 1) infinite",
			},
		},
	},
	plugins: [
		require("tailwindcss-animate"),
		function ({ addUtilities }: { addUtilities: any }) {
			const newUtilities = {
				".clip-circle ": {
					clipPath: "circle()",
				},
				".text-shadow-sm": {
					textShadow: "0px 1px 10px rgba(0, 0, 0, 0.05)",
				},
				".text-shadow-md": {
					textShadow: "0px 1px 10px rgba(0, 0, 0, 0.3)",
				},
			};

			addUtilities(newUtilities, ["responsive", "hover"]);
		},
	],
} satisfies Config;

export default config;
