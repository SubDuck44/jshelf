export default {
	useTabs: true,

	plugins: [
		"@trivago/prettier-plugin-sort-imports",
		"prettier-plugin-svelte",
	],

	overrides: [
		{
			files: "*.svelte",
			options: {
				parser: "svelte",
			},
		},
	],

	importOrder: ["^[./]"],
	importOrderSeparation: true,
	importOrderSortSpecifiers: true,
};
