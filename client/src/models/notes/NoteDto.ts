export interface NoteDto {
  id: number;
  title: string;
  content: string;
  imageUrl?: string;
  pinned: boolean;
  createdAt: string;
  updatedAt: string;
}
