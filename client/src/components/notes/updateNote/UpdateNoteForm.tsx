import { useState} from "react";
import type { INotesAPIService } from "../../../api_services/notes/INotesAPIService";
import type { NoteDto } from "../../../models/notes/NoteDto";
import { validateNote } from "../../../api_services/validators/notes/NotesValidator";

interface UpdateNoteFormProps {
  note: NoteDto;
  notesApi: INotesAPIService;
  onUpdated: (n: NoteDto) => void;
  onCancel: () => void;
  userRole?: string;
}

export function UpdateNoteForm({ note, notesApi, onUpdated, onCancel, userRole }: UpdateNoteFormProps) {
  const [title, setTitle] = useState(note.title);
  const [content, setContent] = useState(note.content);
  const [image, setImage] = useState<File>();
  const [error, setError] = useState("");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const { valid, message } = validateNote(title, content);
    if (!valid) {
      setError(message!);
      return;
    }
    try {
      const updated = await notesApi.update(
        note.id,
        title,
        content,
        image,
      );
      onUpdated(updated);
      setError("");
    } catch (err: any) {
      setError(err.response?.data?.message || "Greška pri izmeni.");
    }
  };

  return (
    <form onSubmit={submit} className="space-y-4 bg-white p-6 rounded-2xl shadow-md">
      <h2 className="text-2xl font-semibold">Izmeni belešku</h2>
      <input
        type="text"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        className="w-full px-4 py-2 border rounded-xl focus:ring-2 focus:ring-blue-400"
      />
      <textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        className="w-full px-4 py-2 border rounded-xl focus:ring-2 focus:ring-blue-400"
      />
      {userRole === 'admin' && (
      <input type="file" accept="image/*" onChange={(e) => e.target.files && setImage(e.target.files[0])} />
      )}
      {error && <p className="text-red-600">{error}</p>}
      <div className="flex space-x-4">
        <button
          type="submit"
          className="bg-green-600 text-white px-6 py-2 rounded-xl hover:bg-green-700 transition"
        >
          Sačuvaj
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="bg-gray-400 text-white px-6 py-2 rounded-xl hover:bg-gray-500 transition"
        >
          Poništi
        </button>
      </div>
    </form>
  );
}
