<script lang="ts">
	import { Book } from "./Book.svelte.ts";

	type Props = {
		cur_book: undefined | Book;
	};

	let { cur_book = $bindable() }: Props = $props();
	let tmp_book = $state($state.snapshot(cur_book!));
	let edit = $state(false);

	async function stopEditing(save: boolean) {
		edit = false;
		if (save) {
			// TODO database insertion
			cur_book = $state.snapshot(tmp_book);
			const response = await fetch("/api/createBook", {
				method: "POST",
				body: JSON.stringify(cur_book),
			});

			if (!response.ok) {
				throw new Error("ERR: createBook failed to POST to backend");
			}
		} else {
			tmp_book = cur_book!;
		}
	}
</script>

<main>
	Title: <input type="text" bind:value={tmp_book.title} disabled={!edit} />
	Author: <input type="text" bind:value={tmp_book.author} disabled={!edit} />
	Release Date:
	<input type="text" bind:value={tmp_book.release_date} disabled={!edit} />
	Synopsis:
	<input type="text" bind:value={tmp_book.synopsis} disabled={!edit} />
	{#if edit}
		<!-- TODO Call to SQLite to save changes  -->
		<button onclick={() => stopEditing(true)}>Save</button>
		<!-- TODO Save tmp settings -->
		<button onclick={() => stopEditing(false)}>Discard</button>
	{:else}
		<button onclick={() => (edit = true)}>Edit</button>
	{/if}
	<button onclick={() => (cur_book = undefined)}>Back</button>
</main>

<style>
	main {
		display: flex;
		flex-direction: column;
		gap: 10px;
	}

	main button {
		width: min-content;
	}
</style>
