#!/usr/bin/env node
// -*- mode: typescript; -*-
import { readFileSync, rmSync, writeFileSync } from "node:fs";
import {
	type IncomingHttpHeaders,
	IncomingMessage,
	ServerResponse,
	createServer,
} from "node:http";
import { basename } from "node:path";
import { DatabaseSync } from "node:sqlite";

import { Book } from "./Book.svelte.ts";

const db = new DatabaseSync("books.db");

db.exec(`
create table if not exists books (
	id integer primary key,
	title text not null,
	author text not null,
	synopsis text not null,
	release_date text not null
);
`);

const fetch_statement = db.prepare("select * from books");

const insert_statement = db.prepare(`
insert into books (title, author, synopsis, release_date)
values (?, ?, ?, ?) returning id
`);

const update_statement = db.prepare(`
update books set (title, author, synopsis, release_date)
= (?, ?, ?, ?)
where id = ?
`);

const delete_statement = db.prepare(`
delete from books where id = ?
`);

function toWebHeaders(input: IncomingHttpHeaders): Headers {
	const headers = new Headers();

	for (const [name, value] of Object.entries(input)) {
		if (value === undefined) continue;

		for (const item of Array.isArray(value) ? value : [value]) {
			headers.append(name, item);
		}
	}

	return headers;
}

async function acceptRequest(
	url: URL,
	req: IncomingMessage,
	res: ServerResponse<IncomingMessage>,
	hook: (book: Book, cover_file: File) => Promise<void>,
) {
	try {
		let chunks = [];
		for await (const chunk of req) {
			chunks.push(chunk);
		}
		let body = Buffer.concat(chunks);

		const form = await new Request(url, {
			method: req.method,
			headers: toWebHeaders(req.headers),
			body,
		}).formData();

		// NOTE for the hook to optionally use
		const book: Book = JSON.parse(form.get("json").toString());
		const cover_file = form.get("cover") as File;

		await hook(book, cover_file);

		res.writeHead(200);
	} catch (err) {
		console.log(err);
		res.writeHead(400);
	}
	res.end();
}

const server = createServer(async (req, res) => {
	const url = new URL("file:" + req.url);

	switch (url.pathname) {
		case "/api/fetchAll":
			res.writeHead(200, { "Content-Type": "application/json" });
			res.end(JSON.stringify(fetch_statement.all()));
			break;

		case "/api/createBook":
			acceptRequest(url, req, res, async (book, cover_file) => {
				const change = insert_statement.get(
					book.title,
					book.author,
					book.synopsis,
					book.release_date, // TODO confirm valid date
				);

				if (cover_file != null) {
					const cover_data = await cover_file.bytes();
					writeFileSync(`res/${change.id}`, cover_data);
				}
			});

			break;

		case "/api/updateBook":
			acceptRequest(url, req, res, async (book, cover_file) => {
				if (cover_file != null) {
					const cover_data = await cover_file.bytes();
					writeFileSync(`res/${book.id}`, cover_data);
				}

				update_statement.get(
					book.title,
					book.author,
					book.synopsis,
					book.release_date,

					book.id, // NOTE which book to update
				);
			});

			break;

		case "/api/cover":
			try {
				const path = basename(url.searchParams.get("file"));

				let data = readFileSync(`res/${path}`);
				if (!data) {
					data = readFileSync(`res/null`);
				}

				res.writeHead(200);
				res.write(data);
			} catch {
				res.writeHead(404);
			}
			res.end();

			break;

		case "/api/deleteBook":
			const id = url.searchParams.get("id");

			if (!id) {
				res.writeHead(400);
				res.end();
				console.log("expected id");
				return;
			}

			const change = delete_statement.run(id);
			if (change.changes == 0) {
				res.writeHead(404);
				res.end();
				console.log("book not found");
				return;
			}
			rmSync(`res/${id}`, { force: true });

			res.writeHead(200);
			res.end();

			break;

		default:
			res.writeHead(404);
			res.end();
	}
});

server.listen(3000, "127.0.0.1", () => {
	console.log("Listening on 127.0.0.1:3000");
});
