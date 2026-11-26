#!/usr/bin/env node

import { createServer } from "node:http";
import { DatabaseSync } from "node:sqlite";
import { Book } from "./Book.svelte.ts";

let books: Book[];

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
values (?, ?, ?, ?)
`);

const server = createServer(async (req, res) => {
	const url = req.url;

	if (url == "/api/fetchAll") {
		res.writeHead(200, { "Content-Type": "application/json" });
		res.end(JSON.stringify(fetch_statement.all()));
	} else if (url == "/api/createBook") {
		try {
			let body = "";
			for await (const chunk of req) {
				body += chunk;
			}

			const book: Book = JSON.parse(body);
			insert_statement.run(
				book.title,
				book.author,
				book.synopsis,
				book.release_date, // TODO confirm valid date
			);

			console.log(body);

			res.writeHead(200);
		} catch {
			res.writeHead(400);
		}
		res.end();
	} else {
		res.writeHead(404);
		res.end();
	}
});

server.listen(3000, "127.0.0.1", () => {
	console.log("Listening on 127.0.0.1:3000");
});
