import { defineConfig } from "vite";
import { svelte, vitePreprocess } from "@sveltejs/vite-plugin-svelte";

export default defineConfig({
	base: "./",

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
});

