#!/usr/bin/env node
// -*- mode: typescript; -*-
import express, { type Express, type Request, type Response } from "express";
import multer from "multer";

import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { basename, join } from "node:path";
import { DatabaseSync } from "node:sqlite";

import { Book } from "./Book.svelte.ts";

mkdirSync("data/covers", { recursive: true });
process.chdir("data");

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

const COVER_DIR = "covers";
const COVER_MISSING = `${COVER_DIR}/missing`;

function id2path(id: number | string): string {
	return join(COVER_DIR, basename(id.toString()));
}

const server: Express = express();

const formHandler = multer({
	storage: multer.memoryStorage(),
}).single("cover");

server.get("/api/fetchAll", (_, res) => {
	res.send(fetch_statement.all());
});

server.post("/api/createBook", formHandler, (req, res) => {
	const book: Book = JSON.parse(req.body.book);

	const change = insert_statement.get(
		book.title,
		book.author,
		book.synopsis,
		book.release_date, // TODO confirm valid date
	);

	if (req.file != undefined) {
		writeFileSync(id2path(change.id as number), req.file.buffer);
	}

	res.end();
});

server.post("/api/updateBook", formHandler, (req, res) => {
	const book: Book = JSON.parse(req.body.book);

	if (req.file != undefined) {
		writeFileSync(id2path(book.id), req.file.buffer);
	}

	update_statement.get(
		book.title,
		book.author,
		book.synopsis,
		book.release_date,

		book.id, // NOTE which book to update
	);

	res.end();
});

server.post("/api/deleteBook/:id", (req, res) => {
	const id = req.params.id;
	const change = delete_statement.run(id);
	if (change.changes == 0) {
		res.writeHead(404);
		res.end();
		console.log(`book with ID ${id} not found`);
		return;
	}

	rmSync(id2path(id), { force: true });

	res.end();
});

server.get("/api/cover/:id", (req, res) => {
	let data = readFileSync(id2path(req.params.id));
	if (!data) {
		data = readFileSync(COVER_MISSING);
	}

	res.send(data);
});

server.use(express.static(process.env.STATIC_FILES || "dist"));

const port = 3000;
server.listen(port, () => {
	console.log(`JShelf is listening on port ${port}`);
});
