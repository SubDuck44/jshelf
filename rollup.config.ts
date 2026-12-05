import { nodeResolve } from "@rollup/plugin-node-resolve";
import commonjs from "@rollup/plugin-commonjs";
import json from "@rollup/plugin-json";
import typescript from "@rollup/plugin-typescript"
import terser from "@rollup/plugin-terser";

export default {
	input: "src/backend.ts",

	output: {
		file: "src/backend.cjs",
		format: "cjs",
	},

	plugins: [
		nodeResolve(),
		commonjs(),
		json(),
		typescript(),
		terser(),
	],
}
