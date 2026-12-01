import { defineConfig } from "vite";
import { svelte, vitePreprocess } from "@sveltejs/vite-plugin-svelte";

export default defineConfig({
	root: "src",

	build: {
		outDir: '../dist',
		emptyOutDir: true,
	},

	plugins: [
		svelte({
			preprocess: [
				vitePreprocess({
					script: true
				}),
			],

			compilerOptions: {
				experimental: {
					async: true,
				},
			},
		}),
	],

	server: {
		proxy: {
			"^/api/": "http://localhost:3000",
		},
	},
});

