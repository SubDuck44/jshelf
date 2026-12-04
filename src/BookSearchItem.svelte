<script lang="ts">
	import { Book } from "./Book.svelte.ts";

	type Props = {
		book: Book;
		cover_path: string;
		onclick: () => void;
	};

	let { book, cover_path, onclick }: Props = $props();
</script>

<!-- svelte-ignore a11y_onclicks_have_key_events -->
<!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
<!-- svelte-ignore a11y_click_events_have_key_events -->
<main onclick={() => onclick()}>
	<img src={cover_path} alt="" />
	<div>
		<h2>{book.title}</h2>
		<h3>{book.author}</h3>
		{book.synopsis}
	</div>
</main>

<style>
	main {
		display: flex;
		flex-direction: row;
		width: 99%;
		margin: 10px;

		border: solid 2px #fe8019;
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

	div {
		margin: 10px;
		display: block;
	}

	img {
		height: 200px;
	}
</style>
