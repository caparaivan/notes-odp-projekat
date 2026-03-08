import path from "path";
import fs from "fs";

import { Note } from "../../Domain/models/Note";
import { INotesRepository } from "../../Domain/repositories/notes/INotesRepository";
import { NoteDto } from "../../Domain/DTOs/notes/NoteDto";
import { INoteService } from "../../Domain/services/notes/INoteService";
import crypto from 'crypto'

export class NoteService implements INoteService {
  constructor(private notesRepository: INotesRepository) {}

  private mapToDto(note: Note): NoteDto {
    return new NoteDto(
      note.id,
      note.title,
      note.content,
      note.imageUrl,
      note.pinned,
      note.createdAt,
      note.updatedAt
    );
  }

  private removeImageFileIfExists(imageUrl?: string) {
    if (!imageUrl) return;

    const parts = imageUrl.split("/");
    const filename = parts[parts.length - 1];
    const filePath = path.join(process.cwd(), "uploads", "notes", filename);

    try {
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    } catch (err) {
      console.warn("Failed to remove old image file:", err);
    }
  }

  public async createShareLink(userId: number, noteId: number): Promise<string> {
    const existing = await this.notesRepository.getById(noteId);
    if(existing.id === 0 || existing.userId !== userId) {
      throw Object.assign(new Error("Beleška nije pronađena ili nije autorizovani pristup"), { status: 404 });
    }

    const token = crypto.randomBytes(32).toString('hex');
    const noteShare = await (this.notesRepository as any).createShareLink(noteId, token);

    if (!noteShare) {
        throw Object.assign(new Error("Generisanje linka za deljenje nije uspelo."), { status: 500 });
    }

      const frontendBase =process.env.SHARE_BASE_URL ||process.env.FRONTEND_URL ||  (process.env.VITE_API_URL ? process.env.VITE_API_URL.replace('/api/v1/', '') : undefined) ||'http://localhost:5173';

      const normalized = frontendBase.replace(/\/+$/, '');
      const shareLink = `${normalized}/share/${token}`;

return shareLink;
  }
  
  public async getNoteByShareToken(token: string): Promise<NoteDto | null>
  {
    const note = await (this.notesRepository as any).getNoteByShareToken(token);
    
    if(!note || note.id === 0){
      return null;
    }

        // Provera da li je token istekao (logika iz tabele note_shares)
    const shareEntry = await (this.notesRepository as any).getShareEntryByToken(token);
    if (shareEntry && shareEntry.expires_at && new Date(shareEntry.expires_at) < new Date()) {
        return null; 
    }

    return this.mapToDto(note);
  }

  public async create(userId: number, userRole: string, title: string, content: string, imageUrl?: string): Promise<NoteDto> {
    if (!title || !title.trim()) {
      throw Object.assign(new Error("Naslov ne može biti prazan"), { status: 400 });
    }

    const currentCount = await (this.notesRepository.countByUser(userId));

    if (userRole === "user") {
      const currentCount = await this.notesRepository.countByUser(userId);
    if (currentCount >= 10) {
      throw Object.assign(new Error("Dostigli ste limit od 10 beleški. Nadogradite nalog."), { status: 403 });
    }
    }

    const note = new Note(0, userId, title.trim(), content ?? "", imageUrl, false, new Date(), new Date());
    const created = await this.notesRepository.create(note);
    return this.mapToDto(created);
  }

  public async getAll(userId: number): Promise<NoteDto[]> {
    const notes = await this.notesRepository.getAllByUser(userId);
    return notes.map((n) => this.mapToDto(n));
  }

  public async update(userId: number, id: number, title: string, content: string, imageUrl?: string): Promise<NoteDto> {
    const existing = await this.notesRepository.getById(id);
    if (existing.id === 0 || existing.userId !== userId) {
      throw Object.assign(new Error("Beleška nije pronađena ili nije autorizovani pristup"), { status: 404 });
    }

    // ako menjamo sliku brise staru
    if (imageUrl && existing.imageUrl && imageUrl !== existing.imageUrl) {
      this.removeImageFileIfExists(existing.imageUrl);
    }

    existing.title = title ?? existing.title;
    existing.content = content ?? existing.content;
    existing.imageUrl = imageUrl ?? existing.imageUrl;

    const updated = await this.notesRepository.update(existing);
    return this.mapToDto(updated);
  }

  public async delete(userId: number, id: number): Promise<boolean> {
    const existing = await this.notesRepository.getById(id);
    if (existing.id === 0 || existing.userId !== userId) {
      throw Object.assign(new Error("Beleška nije pronađena ili nije autorizovani pristup"), { status: 404 });
    }

    if (existing.imageUrl) {
      this.removeImageFileIfExists(existing.imageUrl);
    }

    const deleted = await this.notesRepository.delete(id);
    if (!deleted) {
      throw Object.assign(new Error("Brisanje beleške nije uspelo"), { status: 500 });
    }
    return true;
  }

  public async togglePin(userId: number, id: number): Promise<NoteDto> {
    const existing = await this.notesRepository.getById(id);
    if (existing.id === 0 || existing.userId !== userId) {
      throw Object.assign(new Error("Beleška nije pronađena ili nije autorizovani pristup"), { status: 404 });
    }

    const newPinned = !existing.pinned;
    const updated = await this.notesRepository.togglePin(id, newPinned);
    return this.mapToDto(updated);
  }

  public async duplicate(userId: number, id: number): Promise<NoteDto> {
    const original = await this.notesRepository.getById(id);
    if (original.id === 0 || original.userId !== userId) {
      throw Object.assign(new Error("Beleška nije pronađena ili nije autorizovani pristup"), { status: 404 });
    }

    const currentCount = await (this.notesRepository as any).countByUser(userId);
    if (currentCount >= 10) {
      throw Object.assign(new Error("Dostigli ste limit od 10 beleški. Nadogradite nalog."), { status: 403 });
    }

    const copy = new Note(
      0,
      original.userId,
      `${original.title} (kopija)`,
      original.content,
      original.imageUrl,
      original.pinned,
      new Date(),
      new Date()
    );

    const duplicated = await this.notesRepository.duplicate(copy);
    return this.mapToDto(duplicated);
  }
}