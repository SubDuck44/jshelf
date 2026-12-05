<script lang="ts">
	import { BookItem } from "./BookItem.svelte.ts";
	import BookSearchItem from "./BookSearchItem.svelte";

	type Props = {
		title: string;
		list: BookItem[];
		onchange: () => void;
	};

	let { list, title, onchange }: Props = $props();
	let collapsed: boolean = $state(false);

	async function saveBook(book_item: BookItem) {
		const book = book_item.book;
		const cover_path = book_item.cover_path;

		const form_data = new FormData();
		form_data.append("book", JSON.stringify(book));
		if (cover_path) {
			const cover_file = await (await fetch(cover_path)).blob();
			form_data.append("cover", cover_file);
		}

		// TODO support creating books with missing fields (like synopsis)
		const response = await fetch("/api/createBook", {
			method: "POST",
			body: form_data,
		});

		if (!response.ok) throw new Error(`ERR: POST to /api/createBook failed`);

		onchange();
	}
</script>

{#if list.length > 0}
	<div>
		<h1>{title}</h1>
		{#if !collapsed}
			<button onclick={() => (collapsed = true)}>Collapse</button>
		{:else}
			<button onclick={() => (collapsed = false)}>Expand</button>
		{/if}
	</div>
	<hr />

	{#if !collapsed}
		{#each list as book}
			<BookSearchItem
				book={book.book}
				cover_path={book.cover_path}
				onclick={() => saveBook(book)}
			></BookSearchItem>
		{/each}
	{/if}
{/if}

<style>
	div {
		display: flex;
		flex-direction: row;
		align-items: center;
	}

	button {
		margin-left: 20px;
		width: min-content;
		height: min-content;
	}
</style>
