import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import svgr from "vite-plugin-svgr";
import path from "path";

export default defineConfig(({ mode }) => {
	const env = loadEnv(mode, process.cwd(), "");
	const apiTarget = (env.VITE_API_BASE_URL || "https://api.feelinz.ai")
		.replace(/\/+$/, "")
		.replace(/\/api$/, "");

	return {
		plugins: [react(), svgr()],
		resolve: {
			alias: {
				"@": path.resolve(__dirname, "./src"),
			},
		},
		server: {
			proxy: {
				"/v1": {
					target: apiTarget,
					changeOrigin: true,
					secure: true,
					rewrite: (reqPath) => `/api${reqPath}`,
				},
				"/api": {
					target: apiTarget,
					changeOrigin: true,
					secure: true,
				},
			},
		},
		// build: {
		// 	outDir: "build"
		// },
		base: "./",
	};
});
