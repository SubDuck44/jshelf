<script lang="ts">
	import { Book } from "./Book.svelte.ts";
	import BookItemView from "./BookItemView.svelte";
	import BookFullView from "./BookFullView.svelte";
	import SearchView from "./SearchView.svelte";

	let books: Book[] = $state([]);

	let cur_book: undefined | Book = $state();
	let is_searching: boolean = $state(false);

	let can_input_isbn = $state(false);
	let cur_isbn: number | undefined = $state();

	function createBook() {
		cur_book = new Book();
		cur_book.is_new = true;
	}

	async function fetchBookISBN() {
		happy_path: {
			if (!cur_isbn) {
				console.log("invalid isbn");
				break happy_path;
			}

			const params = new URLSearchParams();

			console.log("isbn string: ", cur_isbn.toString());
			params.append("isbn", cur_isbn.toString());
			params.append(
				"fields",
				"key,title,author_name,publish_date,description,cover_i",
			);

			const res = await (
				await fetch(`https://openlibrary.org/search.json?${params}`, {
					mode: "no-cors",
				})
			).json();
			console.log("fetched book: ", res);

			if (res.num_found != 1) {
				console.log(`no unique book by isbn ${cur_isbn} found`);
				break happy_path;
			}

			const book = res.docs[0];

			createBook();
			cur_book!.title = book.title;
			cur_book!.author = book.author_name;

			// TODO convert to ISO 8601
			cur_book!.release_date = book.public_date[1];

			cur_book!.synopsis = book.description;
		}

		can_input_isbn = false;
	}

	async function fetchBooks() {
		books = await (await fetch("/api/fetchAll")).json();
	}

	fetchBooks();
</script>

{#if cur_book == undefined}
	{#if is_searching}
		<SearchView bind:is_searching bind:cur_book onchange={() => fetchBooks()}
		></SearchView>
	{:else}
		<span>Total books: {books.length} books</span>
		<button onclick={() => createBook()}>Create Book</button>
		<button onclick={() => (is_searching = true)}>
			Fetch Book From Inet
		</button>

		<hr />

		<ul>
			{#each books as book}
				<BookItemView {book} bind:cur_book />
			{/each}
		</ul>
	{/if}
{:else}
	<BookFullView bind:cur_book onchange={() => fetchBooks()} />
{/if}

<style>
	:root {
		color: #ebdbb2;
		background-color: #282828;
	}

	ul {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(12rem, 1fr));
		font-size: 8pt;
	}
</style>
