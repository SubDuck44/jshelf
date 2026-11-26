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
<!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
<main onclick={() => (cur_book = book)} title={book.title}>
	<img src={`/api/cover?file=${book.cover}`} alt="cover" />
	<div>
		<h2>{book.title}</h2>
		<h3>{book.author}</h3>
	</div>
</main>

<style>
	main {
		width: 12.5%;

		border: solid 1px #fe8019;
		border-radius: 2px;

		transition:
			transform 0.25s ease-in-out,
			box-shadow 0.25s ease-in-out;
	}

	main:hover {
		transform: translate(10px, 10px);
		box-shadow: -10px -10px #773f1a;

		transition:
			transform 0.25s ease-in-out,
			box-shadow 0.25s ease-in-out;
	}

	main div {
		padding: 4px;
	}

	img {
		width: 100%;
		aspect-ratio: 5 / 7;

		margin: 0px;
		padding: 0px;

		object-fit: contain;
	}
</style>
