import type { NoteDto } from "../../../models/notes/NoteDto";
import { NoteTile } from "./NoteTitle";

interface NotesGridProps {
  notes: NoteDto[];
  onEdit: (note: NoteDto) => void;
  onDelete: (id: number) => void;
  onTogglePin: (id:number, pinned: boolean) => void;
  onDuplicate: (id: number) => void;
  onShare: (id: number) => void;
}

export function NotesGrid({ notes, onEdit, onDelete, onTogglePin, onDuplicate, onShare }: NotesGridProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {notes.map((note) => (
        <NoteTile
          key={note.id}
          note={note}
          onEdit={() => onEdit(note)}
          onDelete={() => onDelete(note.id)}
          onTogglePin={onTogglePin}
          onDuplicate={() => onDuplicate(note.id)}
          onShare={() => onShare(note.id)}
        />
      ))}
    </div>
  );
}
