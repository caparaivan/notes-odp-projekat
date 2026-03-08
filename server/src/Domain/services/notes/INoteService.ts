import { NoteDto } from "../../DTOs/notes/NoteDto";

export interface INoteService {
  /**
   * Kreira novu belešku za korisnika.
   * @param userId  ID korisnika
   * @param title   Naslov beleške
   * @param content Sadržaj beleške
   * @param imageUrl (opciono) URL slike
   */
  create(
    userId: number,
    userRole: string,
    title: string,
    content: string,
    imageUrl?: string,
  ): Promise<NoteDto>;

  /**
   * Vraća sve beleške za datog korisnika, sortirane po pinovanju i datumu izmene.
   * @param userId  ID korisnika
   */
  getAll(userId: number): Promise<NoteDto[]>;

  /**
   * Ažurira postojeću belešku.
   * @param userId  ID korisnika
   * @param id      ID beleške
   * @param title   Novi naslov
   * @param content Novi sadržaj
   * @param imageUrl (opciono) Novi URL slike
   */
  update(
    userId: number,
    id: number,
    title: string,
    content: string,
    imageUrl?: string
  ): Promise<NoteDto>;

  /**
   * Briše belešku.
   * @param userId  ID korisnika
   * @param id      ID beleške
   */
  delete(userId: number, id: number): Promise<boolean>;

  /**
   * Mjenja flag "pinned" na suprotno.
   * @param userId  ID korisnika
   * @param id      ID beleške
   */
  togglePin(userId: number, id: number): Promise<NoteDto>;

  /**
   * Duplira postojeću belešku (naslov + "(копија)", isti sadržaj i pinned).
   * @param userId  ID korisnika
   * @param id      ID originalne beleške
   */
  duplicate(userId: number, id: number): Promise<NoteDto>;

  getNoteByShareToken(token: string): Promise<NoteDto | null>

}