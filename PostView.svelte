<script lang="ts">
	type Props = {
		title: string,
		body: string,
	};

	let { title, body }: Props = $props();
</script>

<h3>{title}</h3>
<div>{body}</div>
<hr />

<style>
	h3 {
		font-family: monospace;
		color: navy;
	}
</style>
