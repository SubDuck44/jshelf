<script lang="ts">
	let { date }: { date: string } = $props();

	const FMT = Intl.DateTimeFormat("de-DE", {
		dateStyle: "full",
	});

	let fmtDate = $derived(FMT.format(new Date(date)));
</script>

{fmtDate}
