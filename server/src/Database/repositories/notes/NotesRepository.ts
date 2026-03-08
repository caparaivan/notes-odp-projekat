import { INotesRepository } from "../../../Domain/repositories/notes/INotesRepository";
import { Note } from "../../../Domain/models/Note";
import { RowDataPacket, ResultSetHeader } from "mysql2";
import db from "../../connection/DbConnectionPool";

export class NotesRepository implements INotesRepository {
  public async create(note: Note): Promise<Note> {
    try {
      const query = `
        INSERT INTO notes (user_id, title, content, image_url, pinned)
        VALUES (?, ?, ?, ?, ?)
      `;
      const [result] = await db.execute<ResultSetHeader>(query, [
        note.userId,
        note.title,
        note.content,
        note.imageUrl ?? null,
        note.pinned ? 1 : 0,
      ]);

      const insertId = (result as ResultSetHeader).insertId;
      if (insertId) {
        return this.getById(insertId);
      }

      return new Note();
    } catch (error) {
      console.error("NotesRepository.create error:", error);
      return new Note();
    }
  }

  public async getAllByUser(userId: number): Promise<Note[]> {
    try {
      const query = `
        SELECT id, user_id, title, content, image_url, pinned, created_at, updated_at
        FROM notes
        WHERE user_id = ?
        ORDER BY pinned DESC, COALESCE(updated_at, created_at) DESC
      `;
      const [rows] = await db.execute<RowDataPacket[]>(query, [userId]);

      return (rows as RowDataPacket[]).map((r) => this.rowToNote(r));
    } catch (error) {
      console.error("NotesRepository.getAllByUser error:", error);
      return [];
    }
  }

  public async getById(id: number): Promise<Note> {
    try {
      const query = `
        SELECT id, user_id, title, content, image_url, pinned, created_at, updated_at
        FROM notes
        WHERE id = ?
        LIMIT 1
      `;
      const [rows] = await db.execute<RowDataPacket[]>(query, [id]);

      if ((rows as RowDataPacket[]).length === 0) {
        return new Note();
      }

      return this.rowToNote((rows as RowDataPacket[])[0]);
    } catch (error) {
      console.error("NotesRepository.getById error:", error);
      return new Note();
    }
  }

  public async update(note: Note): Promise<Note> {
    try {
      const query = `
        UPDATE notes
        SET title = ?, content = ?, image_url = ?, pinned = ?
        WHERE id = ?
      `;
      const [result] = await db.execute<ResultSetHeader>(query, [
        note.title,
        note.content,
        note.imageUrl ?? null,
        note.pinned ? 1 : 0,
        note.id,
      ]);

      if ((result as ResultSetHeader).affectedRows > 0) {
        return this.getById(note.id);
      }

      return new Note();
    } catch (error) {
      console.error("NotesRepository.update error:", error);
      return new Note();
    }
  }

  public async delete(id: number): Promise<boolean> {
    try {
      const query = `DELETE FROM notes WHERE id = ?`;
      const [result] = await db.execute<ResultSetHeader>(query, [id]);

      return (result as ResultSetHeader).affectedRows > 0;
    } catch (error) {
      console.error("NotesRepository.delete error:", error);
      return false;
    }
  }

  public async togglePin(id: number, pinned: boolean): Promise<Note> {
    try {
      const query = `UPDATE notes SET pinned = ? WHERE id = ?`;
      await db.execute<ResultSetHeader>(query, [pinned ? 1 : 0, id]);

      return this.getById(id);
    } catch (error) {
      console.error("NotesRepository.togglePin error:", error);
      return new Note();
    }
  }

  public async duplicate(note: Note): Promise<Note> {
    try {
      const query = `
        INSERT INTO notes (user_id, title, content, image_url, pinned)
        VALUES (?, ?, ?, ?, ?)
      `;
      const [result] = await db.execute<ResultSetHeader>(query, [
        note.userId,
        note.title,
        note.content,
        note.imageUrl ?? null,
        note.pinned ? 1 : 0,
      ]);

      const insertId = (result as ResultSetHeader).insertId;
      if (insertId) {
        return this.getById(insertId);
      }

      return new Note();
    } catch (error) {
      console.error("NotesRepository.duplicate error:", error);
      return new Note();
    }
  }

  public async countByUser(userId: number): Promise<number> {
    try {
      const query = `SELECT COUNT(*) as cnt FROM notes WHERE user_id = ?`;
      const [rows] = await db.execute<RowDataPacket[]>(query, [userId]);
      const cnt = (rows as RowDataPacket[])[0]?.cnt ?? 0;
      return Number(cnt);
    } catch (error) {
      console.error("NotesRepository.countByUser error:", error);
      return 0;
    }
  }

  public async createShareLink(noteId: number, token: string): Promise<any> {
    try {
        const query = `
            INSERT INTO note_shares (note_id, token)
            VALUES (?,?)
        `;
        const [result] = await db.execute<ResultSetHeader>(query, [noteId, token]);
        const insertId = (result as ResultSetHeader).insertId;
        if (insertId) {
            return { id: insertId, noteId, token };
        }
        return null;
    } catch (error) {
        console.error("NotesRepository.createShareLink error:", error);
        return null;
    }
  }

  public async getNoteByShareToken(token: string): Promise<Note | null> {
    try {
      const query = `
          SELECT n.*
          FROM notes n
          JOIN note_shares ns ON n.id = ns.note_id
          WHERE ns.token =?
          LIMIT 1
      `;
      const [rows] = await db.execute<RowDataPacket[]>(query, [token]);

      if (rows.length === 0) {
        return null;
      }

      return this.rowToNote(rows[0]);
    } catch (error) {
      console.error("NotesRepository.getNoteByShareToken error:", error);
      return null;
    }
  }

  public async getShareEntryByToken(token: string): Promise<any> {
      try {
          const query = `
              SELECT id, note_id, expires_at
              FROM note_shares
              WHERE token =?
              LIMIT 1
          `;

          const [rows] = await db.execute<RowDataPacket[]>(query, [token]);
          if (rows.length === 0) {
              return null;
          }
          // Pristupamo prvom (i jedinom) elementu niza
          return rows[0];
      } catch (error) {
          console.error("NotesRepository.getShareEntryByToken error:", error);
          return null;
      }
  }


  // helper
  private rowToNote(row: RowDataPacket): Note {
    return new Note(
      row.id ?? 0,
      row.user_id ?? 0,
      row.title ?? "",
      row.content ?? "",
      row.image_url ?? undefined,
      Boolean(row.pinned ?? false),
      row.created_at ? new Date(row.created_at) : new Date(),
      row.updated_at ? new Date(row.updated_at) : new Date()
    );
  }
}
