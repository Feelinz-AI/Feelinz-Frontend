import { z } from "zod";

const envSchema = z.object({
	NEXT_PUBLIC_API_BASE_URL: z.string().url().default("https://api.example.com"),
	NEXT_PUBLIC_FRONTEND_URL: z.string().url().default("http://localhost:3000"),
	NEXT_PUBLIC_WEBSOCKET_URL: z.string().url().optional(),
});

export const ENV = envSchema.parse({
	NEXT_PUBLIC_API_BASE_URL: process.env.NEXT_PUBLIC_API_BASE_URL || "https://api.example.com",
	NEXT_PUBLIC_FRONTEND_URL: process.env.NEXT_PUBLIC_FRONTEND_URL || "http://localhost:3000",
	NEXT_PUBLIC_WEBSOCKET_URL: process.env.NEXT_PUBLIC_WEBSOCKET_URL,
});
