<script lang="ts">
	let { name = $bindable() }: { name: string } = $props();

	$inspect(name)
</script>

<input type="text" bind:value={name} />
