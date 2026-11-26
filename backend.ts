#!/usr/bin/env node

import { createServer } from "node:http";
import { DatabaseSync } from "node:sqlite";
import { Book } from "./Book.svelte.ts";

let books: Book[];

const db = new DatabaseSync("books.db");
db.exec(`
create table if not exists books (
	id integer primary key,
	title text,
	author text,
	synopsis text,
	release_date text
);
`);

const fetch_statement = db.prepare("select * from books");

const server = createServer((req, res) => {
	const url = req.url;

	if (url == "/api/fetchAll") {
		res.writeHead(200, { "Content-Type": "application/json" });
		res.end(JSON.stringify(fetch_statement.all()));
	}
});

server.listen(3000, "127.0.0.1", () => {
	console.log("Listening on 127.0.0.1:3000");
});
