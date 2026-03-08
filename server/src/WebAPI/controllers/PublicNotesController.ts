import { Request, Response, Router } from "express";
import { INoteService } from "../../Domain/services/notes/INoteService";

export class PublicNotesController {
  private router: Router;
  private noteService: INoteService;

  constructor(noteService: INoteService) {
    this.router = Router();
    this.noteService = noteService;
    this.initializeRoutes();
  }

  private initializeRoutes(): void {
    this.router.get("/share/:token", this.getSharedNote.bind(this));
  }
  
  private async getSharedNote(req: Request, res: Response): Promise<void> {
    try {
      const { token } = req.params;

      const note = await this.noteService.getNoteByShareToken(token);

      if (!note) {
        res.status(404).json({ success: false, message: "Beleška nije pronađena ili je link istekao." });
        return;
      }

      res.status(200).json({ success: true, data: note });
    } catch (error) {
      res.status(500).json({ success: false, message: "Server error" });
    }
  }

  public getRouter(): Router {
    return this.router;
  }
}