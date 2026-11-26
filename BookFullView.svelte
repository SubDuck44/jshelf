<script lang="ts">
	import { Book } from "./Book.svelte.ts";

	type Props = {
		cur_book: undefined | Book;
		onsave: () => void;
	};

	let { cur_book = $bindable(), onsave }: Props = $props();
	let tmp_book = $state($state.snapshot(cur_book!));
	let edit = $state(false);
	let can_save: boolean = $state(true);
	let cover_file = $state<FileList>();

	$effect(() => {
		can_save =
			tmp_book.title != undefined &&
			tmp_book.title.length > 0 &&
			tmp_book.author != undefined &&
			tmp_book.author.length > 0 &&
			tmp_book.release_date != undefined &&
			tmp_book.release_date.length > 0 &&
			tmp_book.synopsis != undefined &&
			tmp_book.synopsis.length > 0;
	});

	async function stopEditing(save: boolean) {
		edit = false;
		if (save) {
			cur_book = $state.snapshot(tmp_book);
			const api_route = cur_book.is_new ? "/api/createBook" : "/api/updateBook";

			const form_data = new FormData();
			form_data.append("json", JSON.stringify(cur_book));
			if (cover_file) {
				form_data.append("cover", cover_file[0]);
			}

			const response = await fetch(api_route, {
				method: "POST",
				body: form_data,
			});

			if (!response.ok) {
				// TODO print failure (also check backend)
				throw new Error(`ERR: POST to ${api_route} failed`);
			}

			onsave();
		} else {
			tmp_book = cur_book!;
		}
	}
</script>

<main>
	<div id="columns">
		<table>
			<tbody>
				<tr>
					<td>Title: </td>
					<td>
						<input type="text" bind:value={tmp_book.title} disabled={!edit} />
					</td>
				</tr>
				<tr>
					<td>Author: </td>
					<td>
						<input type="text" bind:value={tmp_book.author} disabled={!edit} />
					</td>
				</tr>
				<tr>
					<td>Release Date: </td>
					<td>
						<input
							type="text"
							bind:value={tmp_book.release_date}
							disabled={!edit}
						/>
					</td>
				</tr>
				<tr>
					<td>Synopsis: </td>
					<td>
						<input
							type="text"
							bind:value={tmp_book.synopsis}
							disabled={!edit}
						/>
					</td>
				</tr>
				<tr>
					<td>Cover Image: </td>
					<td>
						<input type="file" disabled={!edit} bind:files={cover_file} />
					</td>
				</tr>
			</tbody>
		</table>
		<img src={`/api/cover?file=${cur_book!.cover}`} alt="cover" />
	</div>
	<hr />
	{#if edit}
		<div>
			<button onclick={() => stopEditing(true)} disabled={!can_save}>
				Save
			</button>
			<button onclick={() => stopEditing(false)}>Discard</button>
		</div>
		{#if !can_save}<span>Must fill fields!</span>{/if}
	{:else}
		<button onclick={() => (edit = true)}>Edit</button>
		<button onclick={() => (cur_book = undefined)}>Back</button>
	{/if}
</main>

<style>
	#columns {
		display: flex;
	}

	#columns img {
		height: 200px;
	}

	td {
		border-right: 20px solid transparent;
	}

	button {
		width: min-content;
		margin-right: 7px;
	}

	input {
		width: 20em;
		border: 1px solid;
		border-radius: 4px;
		background-color: #282828;
		color: #ebdbb2;
	}

	input:disabled {
		color: #928374;
	}

	input:not([disabled]) {
		border-color: #fabd2f;
	}
</style>
