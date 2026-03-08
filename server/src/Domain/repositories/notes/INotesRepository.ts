import { Note } from "../../models/Note";

export interface INotesRepository {
  create(note: Note): Promise<Note>;

  getAllByUser(userId: number): Promise<Note[]>;

  getById(id: number): Promise<Note>;

  update(note: Note): Promise<Note>;

  delete(id: number): Promise<boolean>;

  togglePin(id: number, pinned: boolean): Promise<Note>;

  duplicate(note: Note): Promise<Note>;

  countByUser(userId: number): Promise<number>;
  createShareLink(noteId: number, token: string): Promise<any>;
  getNoteByShareToken(token: string): Promise<Note | null>;
  getShareEntryByToken(token: string): Promise<any>;
}