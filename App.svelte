<script lang="ts">
	import { Book } from "./Book.svelte.ts";
	import BookItemView from "./BookItemView.svelte";
	import BookFullView from "./BookFullView.svelte";

	// let books: Book[] = await (
	// 		await fetch("https://jsonplaceholder.typicode.com/posts")
	// 	).json();
	let books: Book[] = $state([]);

	let cur_book: undefined | Book = $state();

	async function fetchBooks() {
		const new_books: Book[] = await (await fetch("/api/fetchAll")).json();

		books = new_books;
	}

	function createBook() {
		// TODO remember to delete new book if changes discarded!!
		cur_book = new Book();
		books.push(cur_book);
	}
</script>

{#if cur_book == undefined}
	<span>Total books: {books.length} books</span>
	<button onclick={() => fetchBooks()}>Fetch Books</button>
	<button onclick={() => createBook()}>Create Book</button>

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
	ul {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 16rem), 1fr));
		gap: 10px;
		font-size: 8pt;
	}
</style>
