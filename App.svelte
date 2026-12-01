<script lang="ts">
	import { Book } from "./Book.svelte.ts";
	import BookItemView from "./BookItemView.svelte";
	import BookFullView from "./BookFullView.svelte";

	// let books: Book[] = await (
	// 		await fetch("https://jsonplaceholder.typicode.com/posts")
	// 	).json();
	let books: Book[] = $state([]);

	let cur_book: undefined | Book = $state();

	function createBook() {
		cur_book = new Book();
		cur_book.is_new = true;
	}

	async function fetchBooks() {
		books = await (await fetch("/api/fetchAll")).json();
	}

	fetchBooks();
</script>

{#if cur_book == undefined}
	<span>Total books: {books.length} books</span>
	<button onclick={() => createBook()}>Create Book</button>

	<hr />

	<ul>
		{#each books as book}
			<BookItemView {book} bind:cur_book />
		{/each}
	</ul>
{:else}
	<BookFullView bind:cur_book onchange={() => fetchBooks()} />
{/if}

<style>
	:root {
		color: #ebdbb2;
		background-color: #282828;
	}

	ul {
		display: flex;
		flex-direction: row;
		gap: 10px;
		font-size: 8pt;
	}
</style>
