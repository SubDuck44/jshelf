<script lang="ts">
	import { Book } from "./Book.svelte.ts";
	import BookFullView from "./BookFullView.svelte";
	import BookSearchItem from "./BookSearchItem.svelte";

	type Props = {
		is_searching: boolean;
		cur_book: Book | undefined;
	};

	type BookItem = {
		book: Book;
		cover_path: string;
	};

	let { is_searching = $bindable(), cur_book = $bindable() }: Props = $props();

	let hardcover_books: BookItem[] = $state([]);
	let openlibrary_books: BookItem[] = $state([]);

	let search_hardcover: boolean = $state(true);
	let search_openlibrary: boolean = $state(true);

	let isbn: number | undefined = $state();
	let title: string | undefined = $state();
	let author: string | undefined = $state();

	async function searchOpenlibrary() {
		console.log(`searching OpenLibrary for
			\tisbn: ${isbn}
			\tauthor: ${author}
			\ttitle: ${title}`);

		const params = new URLSearchParams();
		if (isbn) params.append("isbn", encodeURIComponent(isbn!.toString()));
		if (author)
			params.append(
				"q",
				"author:" + encodeURIComponent(author).replace("%20", "+"),
			);
		if (title)
			params.append(
				"q",
				"title:" + encodeURIComponent(title).replace("%20", "+"),
				// openlibrarie's API doesn't properly match unless we do "+"
			);
		if (params.size == 0) {
			console.log("not enough filters");
			return;
		}

		openlibrary_books = [];

		params.append(
			"fields",
			"key,title,author_name,publish_date,description,cover_i",
		);

		const res = await (
			await fetch(`https://openlibrary.org/search.json?${params}`, {})
		).json();

		console.log("openlibrary returned: ", res);

		for (let i = 0; i < res.num_found; i++) {
			let author_name: string = res.docs[i].author_name[0];
			for (let j = 1; j < res.docs[i].author_name.length; j++) {
				author_name += " & " + res.docs[i].author_name[j];
			}

			const book: BookItem = {
				book: {
					id: -1,
					title: res.docs[i].title,
					author: author_name,
					synopsis: res.docs[i].description,
					release_date: res.docs[i].publish_date[1],
					is_new: true,
				},
				cover_path: `https://covers.openlibrary.org/b/id/${res.docs[i].cover_i}-L.jpg`,
			};
			openlibrary_books.push(book);
		}

		// TODO convert release date to ISO 8601
	}

	async function searchBooks() {
		console.log(`dispatching to apis:\n
			\tOpenLibrary: ${search_openlibrary}
			\tHardcover: ${search_hardcover}
	 `);
		if (search_openlibrary) searchOpenlibrary();
		if (search_hardcover) console.log("hardcover api not implemented");
	}

	function saveBook(book: BookItem) {
		console.log("got save book");
		cur_book = new Book();

		cur_book.is_new = true;
		cur_book.title = book.book.title;
		cur_book.author = book.book.author;
		cur_book.synopsis = book.book.synopsis;
		cur_book.release_date = book.book.release_date;

		// TODO fetch & write book cover too
	}
</script>

<button onclick={() => (is_searching = false)}>Back</button>
<button onclick={() => searchBooks()}>Search</button>

<hr />

<table>
	<thead>
		<tr>
			<th><h2>Filters</h2></th>
			<th><h2>Fetch from</h2></th>
		</tr>
	</thead>
	<tbody>
		<tr>
			<td>
				<input type="text" placeholder="Author…" bind:value={author} />
			</td>
			<td>
				<input
					type="checkbox"
					name="Hardcover"
					bind:checked={search_hardcover}
				/>
				<label for="Hardcover">Hardcover</label>
			</td>
		</tr>
		<tr>
			<td>
				<input type="text" placeholder="Title…" bind:value={title} />
			</td>
			<td>
				<input
					type="checkbox"
					name="OpenLibrary"
					bind:checked={search_openlibrary}
				/>
				<label for="OpenLibrary">OpenLibrary</label>
			</td>
		</tr>
		<tr>
			<td>
				<input type="number" placeholder="ISBN…" bind:value={isbn} />
			</td>
		</tr>
		<tr> </tr>
	</tbody>
</table>
<hr />
<!-- TODO make api categories collapsable -->
{#if hardcover_books.length > 0}
	<h1>Hardcover</h1>
	<hr />
	{#each hardcover_books as book}
		<BookSearchItem
			book={book.book}
			cover_path={book.cover_path}
			onclick={() => saveBook(book)}
		></BookSearchItem>
	{/each}
{/if}

{#if openlibrary_books.length > 0}
	<h1>OpenLibrary</h1>
	<hr />
	{#each openlibrary_books as book}
		<BookSearchItem
			book={book.book}
			cover_path={book.cover_path}
			onclick={() => saveBook(book)}
		></BookSearchItem>
	{/each}
{/if}

<style>
</style>
