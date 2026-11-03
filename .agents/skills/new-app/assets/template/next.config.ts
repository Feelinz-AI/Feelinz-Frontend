import type { NextConfig } from "next";

const rawApiBaseUrl =
	process.env.NEXT_PUBLIC_API_BASE_URL || "https://api.example.com";

const sanitizedApiBase = rawApiBaseUrl.replace(/\/+$/, "");
const apiV1Destination = sanitizedApiBase.endsWith("/api/v1")
	? `${sanitizedApiBase}/:path*`
	: `${sanitizedApiBase}/api/v1/:path*`;

const nextConfig: NextConfig = {
	allowedDevOrigins: ["127.0.0.1", "localhost"],

	async rewrites() {
		return [
			{
				source: "/api/v1/:path*",
				destination: apiV1Destination,
			},
		];
	},

	images: {
		remotePatterns: [
			{
				protocol: "https",
				hostname: "images.unsplash.com",
				pathname: "**",
			},
		],
	},
	compiler: {
		removeConsole: process.env.NODE_ENV === "production",
	},
};

export default nextConfig;
