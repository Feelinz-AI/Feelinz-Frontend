import type { Config } from "tailwindcss";

const withOpacity = (variable: string) =>
	`color-mix(in srgb, var(${variable}) calc(<alpha-value> * 100%), transparent)`;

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
				ring: withOpacity("--ring"),
				input: {
					"100": withOpacity("--input-100"),
					"200": withOpacity("--input-200"),
					DEFAULT: withOpacity("--input"),
				},
				gray: {
					"50": withOpacity("--gray-50"),
					"100": withOpacity("--gray-100"),
					"200": withOpacity("--gray-200"),
					"300": withOpacity("--gray-300"),
					"400": withOpacity("--gray-400"),
					"500": withOpacity("--gray-500"),
					"600": withOpacity("--gray-600"),
					"700": withOpacity("--gray-700"),
					"800": withOpacity("--gray-800"),
					"900": withOpacity("--gray-900"),
					DEFAULT: withOpacity("--gray"),
				},
				amber: {
					"50": withOpacity("--amber-50"),
					"100": withOpacity("--amber-100"),
					"200": withOpacity("--amber-200"),
					"300": withOpacity("--amber-300"),
					"400": withOpacity("--amber-400"),
					"500": withOpacity("--amber-500"),
					"600": withOpacity("--amber-600"),
					"700": withOpacity("--amber-700"),
					"800": withOpacity("--amber-800"),
					"900": withOpacity("--amber-900"),
					DEFAULT: withOpacity("--amber"),
				},
				border: {
					"100": withOpacity("--border-100"),
					DEFAULT: withOpacity("--border"),
					variant: withOpacity("--border-variant"),
				},
				background: {
					"100": withOpacity("--background-100"),
					DEFAULT: withOpacity("--background"),
					skeleton: withOpacity("--skeleton"),
					subtle: withOpacity("--background-subtle"),
					avatar: withOpacity("--avatar-bg"),
				},
				foreground: {
					"100": withOpacity("--foreground-100"),
					DEFAULT: withOpacity("--foreground"),
					variant: withOpacity("--foreground-variant"),
				},
				secondary: {
					"100": withOpacity("--secondary-100"),
					DEFAULT: withOpacity("--secondary"),
					foreground: withOpacity("--secondary-foreground"),
				},
				accent: {
					DEFAULT: withOpacity("--accent"),
					foreground: withOpacity("--accent-foreground"),
					variant: withOpacity("--accent-variant"),
				},
				grey: {
					"100": withOpacity("--grey-100"),
					DEFAULT: withOpacity("--grey"),
				},
				muted: {
					DEFAULT: withOpacity("--muted"),
					foreground: withOpacity("--muted-foreground"),
				},
				popover: {
					DEFAULT: withOpacity("--popover"),
					foreground: withOpacity("--popover-foreground"),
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
					bgColor: withOpacity("--icon-bg"),
					color: withOpacity("--icon-color"),
				},
				chat: {
					background: withOpacity("--chat-bg-background"),
					DEFAULT: withOpacity("--chat-background"),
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
