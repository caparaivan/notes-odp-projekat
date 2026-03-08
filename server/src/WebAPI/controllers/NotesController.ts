// File: WebAPI/controllers/NotesController.ts

import { Request, Response, Router } from "express";
import { Note } from "../../Domain/models/Note";
import { NoteDto } from "../../Domain/DTOs/notes/NoteDto";
import { NewNoteValidator } from "../../WebAPI/validators/notes/NewNoteValidator";
import { authenticate } from "../../Middlewares/authentification/AuthMiddleware";
import { uploadNoteImage } from "../../Middlewares/multer/MulterMiddleware";
import { NoteService } from "../../Services/notes/NoteService";

export class NotesController {
  private router: Router;
  private noteService: NoteService;

  constructor(noteService: NoteService) {
    this.router = Router();
    this.noteService = noteService;
    this.initializeRoutes();
  }

  private initializeRoutes(): void {
    this.router.post("/notes", authenticate, uploadNoteImage.single("image"), this.createNote.bind(this));
    this.router.get("/notes", authenticate, this.getAllNotes.bind(this));
    this.router.get("/notes/:id", authenticate, this.getNoteById.bind(this));
    this.router.put("/notes/:id", authenticate, uploadNoteImage.single("image"), this.updateNote.bind(this));
    this.router.delete("/notes/:id", authenticate, this.deleteNote.bind(this));
    this.router.patch("/notes/:id/pin", authenticate, this.togglePin.bind(this));
    this.router.post("/notes/:id/duplicate", authenticate, this.duplicateNote.bind(this));
        this.router.post("/notes/:id/share", authenticate, this.shareNote.bind(this));
  }

  private async createNote(req: Request, res: Response): Promise<void> {
    try {
      const user = req.user;
      if (!user) {
        res.status(401).json({ success: false, message: "Nije autentifikovan" });
        return;
      }

      const { title, content } = req.body;
      const imageFile = (req as any).file;
      const imageUrl = imageFile ? `/uploads/notes/${imageFile.filename}` : undefined;

      if (imageUrl && user.uloga!== 'admin') {
          res.status(403).json({ success: false, message: "Samo administratori mogu dodavati slike." });
          return;
      }

      // validate
      try {
        NewNoteValidator.validate({ userId: user.id, title, content, imageUrl });
      } catch (ve: any) {
        res.status(ve.status ?? 400).json({ success: false, message: ve.message, details: ve.details });
        return;
      }

      const created: NoteDto = await this.noteService.create(user.id, user.uloga, title, content, imageUrl);
      res.status(201).json({ success: true, message: "Beleška kreirana", data: created });
    } catch (error: any) {
      console.error("NotesController.createNote error:", error);
      const status = error.status ?? 500;
      res.status(status).json({ success: false, message: error.message ?? "Server error" });
    }
  }

  private async getAllNotes(req: Request, res: Response): Promise<void> {
    try {
      const user = req.user;
      if (!user) { res.status(401).json({ success: false, message: "Nije autentifikovan" }); return; }
      const notes = await this.noteService.getAll(user.id);
      res.status(200).json(notes);
    } catch (error: any) {
      console.error("NotesController.getAllNotes error:", error);
      res.status(500).json({ success: false, message: "Server error" });
    }
  }

  private async getNoteById(req: Request, res: Response): Promise<void> {
    try {
      const user = req.user;
      if (!user) { res.status(401).json({ success: false, message: "Nije autentifikovan" }); return; }

      const id = Number(req.params.id || 0);
      if (!id) { res.status(400).json({ success: false, message: "Neispravan id" }); return; }

      const notes = await this.noteService.getAll(user.id);
      const note = notes.find(n => n.id === id);
      if (!note) { res.status(404).json({ success: false, message: "Beleška nije pronađena" }); return; }

      res.status(200).json(note);
    } catch (error: any) {
      console.error("NotesController.getNoteById error:", error);
      res.status(500).json({ success: false, message: "Server error" });
    }
  }

  private async updateNote(req: Request, res: Response): Promise<void> {
    try {
      const user = req.user;
      if (!user) { res.status(401).json({ success: false, message: "Nije autentifikovan" }); return; }

      const id = Number(req.params.id || 0);
      if (!id) { res.status(400).json({ success: false, message: "Neispravan id" }); return; }

      const { title, content } = req.body;
      const imageFile = (req as any).file;
      const imageUrl = imageFile ? `/uploads/notes/${imageFile.filename}` : undefined;

      if (imageUrl && user.uloga!== 'admin') {
        res.status(403).json({ success: false, message: "Samo administratori mogu dodavati ili menjati slike." });
        return;
      }
      
      try {
        NewNoteValidator.validate({ userId: user.id, title, content, imageUrl });
      } catch (ve: any) {
        res.status(ve.status ?? 400).json({ success: false, message: ve.message, details: ve.details });
        return;
      }

      const updated = await this.noteService.update(user.id, id, title, content, imageUrl);
      res.status(200).json({ success: true, message: "Beleška ažurirana", data: updated });
    } catch (error: any) {
      console.error("NotesController.updateNote error:", error);
      const status = error.status ?? 500;
      res.status(status).json({ success: false, message: error.message ?? "Server error" });
    }
  }

  private async deleteNote(req: Request, res: Response): Promise<void> {
    try {
      const user = req.user;
      if (!user) { res.status(401).json({ success: false, message: "Nije autentifikovan" }); return; }

      const id = Number(req.params.id || 0);
      if (!id) { res.status(400).json({ success: false, message: "Neispravan id" }); return; }

      await this.noteService.delete(user.id, id);
      res.status(200).json({ success: true, message: "Beleška obrisana" });
    } catch (error: any) {
      console.error("NotesController.deleteNote error:", error);
      const status = error.status ?? 500;
      res.status(status).json({ success: false, message: error.message ?? "Server error" });
    }
  }

  private async togglePin(req: Request, res: Response): Promise<void> {
    try {
      const user = req.user;
      if (!user) { res.status(401).json({ success: false, message: "Nije autentifikovan" }); return; }

      const id = Number(req.params.id || 0);
      if (!id) { res.status(400).json({ success: false, message: "Neispravan id" }); return; }

      const updated = await this.noteService.togglePin(user.id, id);
      res.status(200).json({ success: true, message: "Pin ažuriran", data: updated });
    } catch (error: any) {
      console.error("NotesController.togglePin error:", error);
      const status = error.status ?? 500;
      res.status(status).json({ success: false, message: error.message ?? "Server error" });
    }
  }

  private async duplicateNote(req: Request, res: Response): Promise<void> {
    try {
      const user = req.user;
      if (!user) { res.status(401).json({ success: false, message: "Nije autentifikovan" }); return; }

      const id = Number(req.params.id || 0);
      if (!id) { res.status(400).json({ success: false, message: "Neispravan id" }); return; }

      const duplicated = await this.noteService.duplicate(user.id, id);
      res.status(201).json({ success: true, message: "Beleška duplirana", data: duplicated });
    } catch (error: any) {
      console.error("NotesController.duplicateNote error:", error);
      const status = error.status ?? 500;
      res.status(status).json({ success: false, message: error.message ?? "Server error" });
    }
  }

  private async shareNote(req: Request, res: Response): Promise<void>{
        try {
      const user = req.user;
      if (!user) {
        res.status(401).json({ success: false, message: "Nije autentifikovan" });
        return;
      }

      const id = Number(req.params.id || 0);
      if (!id) {
        res.status(400).json({ success: false, message: "Neispravan id" });
        return;
      }

      const shareLink = await this.noteService.createShareLink(user.id, id);
      res.status(200).json({ success: true, message: "Link kreiran", data: { link: shareLink } });
    } catch (error: any) {
      console.error("NotesController.shareNote error:", error);
      const status = error.status?? 500;
      res.status(status).json({ success: false, message: error.message?? "Server error" });
    }
  }

  public getRouter(): Router {
    return this.router;
  }
}