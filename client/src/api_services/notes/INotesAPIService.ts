import type { NoteDto } from "../../models/notes/NoteDto";

export interface INotesAPIService {
  getAll(): Promise<NoteDto[]>;
  getById(id: number): Promise<NoteDto>;
  create(title: string, content: string, image?: File): Promise<NoteDto>;
  update(id: number, title: string, content: string, image?: File, pinned?: boolean): Promise<NoteDto>;
  delete(id: number): Promise<void>;
  togglePin(id: number, pinned: boolean): Promise<NoteDto>;
  duplicate(id: number): Promise<NoteDto>;
  share(id: number): Promise<string>;
}
