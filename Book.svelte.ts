export class Book {
	public id: number;
	public title: string;
	public author: string;
	public synopsis: string;
	public release_date: string;
	public cover: string; // filename

	public is_new: boolean; // INTERNAL VAR FOR FRONTEND
}
