<script lang="ts">
	import { Book } from "./Book.svelte.ts";

	type Props = {
		book: Book;
		cur_book: undefined | Book;
	};

	let { book, cur_book = $bindable() }: Props = $props();
</script>

<!-- svelte-ignore a11y_click_events_have_key_events -->
<!-- svelte-ignore a11y_no_static_element_interactions -->
<main onclick={() => (cur_book = book)}>
	<li>
		<h2>{book.title}</h2>
		<h3>{book.author}</h3>
	</li>
</main>

<style>
	main:hover {
		border: solid red 5px;
	}
</style>
