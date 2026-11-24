<script lang="ts">
	import { Book } from "./Book.svelte.ts";
	import BookItemView from "./BookItemView.svelte";
	import BookFullView from "./BookFullView.svelte";

	// let books: Book[] = await (
	// 		await fetch("https://jsonplaceholder.typicode.com/posts")
	// 	).json();
	let books: Book[] = [
		{
			title: "test",
			author: "test",
			release_date: "2026-11-25",
			synopsis: "hello world",
		},
		{
			title: "test",
			author: "test",
			release_date: "2026-11-25",
			synopsis: "hello world",
		},
		{
			title: "test",
			author: "test",
			release_date: "2026-11-25",
			synopsis: "hello world",
		},
		{
			title: "test",
			author: "test",
			release_date: "2026-11-25",
			synopsis: "hello world",
		},
		{
			title: "test",
			author: "test",
			release_date: "2026-11-25",
			synopsis: "hello world",
		},
		{
			title: "test",
			author: "test",
			release_date: "2026-11-25",
			synopsis: "hello world",
		},
		{
			title: "test",
			author: "test",
			release_date: "2026-11-25",
			synopsis: "hello world",
		},
		{
			title: "test",
			author: "test",
			release_date: "2026-11-25",
			synopsis: "hello world",
		},
	];

	let cur_book: undefined | Book = $state();

	$inspect(cur_book);
</script>

{#if cur_book == undefined}
	<span>Total books: {books.length} books</span>

	<hr />

	<ul>
		{#each books as book}
			<BookItemView {book} bind:cur_book />
		{/each}
	</ul>
{:else}
	<BookFullView bind:cur_book />
{/if}

<style>
	h3 {
		color: red;
	}

	ul {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 16rem), 1fr));
		gap: 10px;
		font-size: 8pt;
	}

	li {
		list-style: none;
	}
</style>
