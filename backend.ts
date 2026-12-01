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

import type { IncomingHttpHeaders } from "node:http";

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

const server = createServer(async (req, res) => {
	const url = new URL("file:" + req.url);

	switch (url.pathname) {
		case "/api/fetchAll":
			res.writeHead(200, { "Content-Type": "application/json" });
			res.end(JSON.stringify(fetch_statement.all()));
			break;

		case "/api/createBook":
			try {
				let body = "";
				for await (const chunk of req) {
					body += chunk;
				}

				const form = await new Request(url, {
					method: req.method,
					headers: toWebHeaders(req.headers),
					body,
				}).formData();
				console.log(form);
				const cover = await (form.get("cover") as File).bytes();
				const book: Book = JSON.parse(form.get("json").toString());

				insert_statement.run(
					book.title,
					book.author,
					book.synopsis,
					book.release_date, // TODO confirm valid date
				);

				if (cover_file != null) {
					const cover_data = await cover_file.bytes();
					writeFileSync(`res/${change.id}`, cover_data);
				}

				res.writeHead(200);
			} catch (err) {
				console.log(err);
				res.writeHead(400);
			}
			res.end();
			break;

		case "/api/updateBook":
			try {
				let chunks = [];
				for await (const chunk of req) {
					chunks.push(chunk);
				}
				let body = Buffer.concat(chunks);

				console.log("Body length: ", body.length);

				const form = await new Request(url, {
					method: req.method,
					headers: toWebHeaders(req.headers),
					body,
				}).formData();
				console.log(form);
				const cover = await (form.get("cover") as File).bytes();

				const book: Book = JSON.parse(form.get("json").toString());
				update_statement.run(
					book.title,
					book.author,
					book.synopsis,
					book.release_date,

					book.id, // which book to update
				);

				writeFileSync(`res/${book.cover}`, cover);

				res.writeHead(200);
			} catch(err) {
				console.log(err);
				res.writeHead(400);
			}
			res.end();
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
			break;

		default:
			res.writeHead(404);
			res.end();
	}
});

server.listen(3000, "127.0.0.1", () => {
	console.log("Listening on 127.0.0.1:3000");
});
