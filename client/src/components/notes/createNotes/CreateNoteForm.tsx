import { useState } from "react";
import type { INotesAPIService } from "../../../api_services/notes/INotesAPIService";
import { validateNote } from "../../../api_services/validators/notes/NotesValidator";

interface CreateNoteFormProps {
  notesApi: INotesAPIService;
  onCreated: (noteId: number) => void;
  userRole?: string;
}

export function CreateNoteForm({ notesApi, onCreated, userRole }: CreateNoteFormProps) {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [image, setImage] = useState<File>();
  const [error, setError] = useState("");
  const [isVisible, setIsVisible] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const { valid, message } = validateNote(title, content);
    if (!valid) {
      setError(message!);
      return;
    }
    try {
      const note = await notesApi.create(title, content, image);
      onCreated(note.id);
      setTitle("");
      setContent("");
      setImage(undefined);
      setError("");
      setIsVisible(false);
    } catch (err: any) {
      setError(err.response?.data?.message || "Greška pri kreiranju.");
    }
  };

  return (
    <div>
      <button
        onClick={() => setIsVisible(!isVisible)}
        className="bg-blue-600 text-white px-6 py-2 rounded-xl hover:bg-blue-700 transition mb-4"
      >
        {isVisible ? "Zatvori" : "Kreiraj belešku"}
      </button>

      {isVisible && (
        <form onSubmit={submit} className="space-y-4 bg-white p-6 rounded-2xl shadow-md">
          <h2 className="text-2xl font-semibold">Nova beleška</h2>
          <input
            type="text"
            placeholder="Naslov"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full px-4 py-2 border rounded-xl focus:ring-2 focus:ring-blue-400"
          />
          <textarea
            placeholder="Sadržaj"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="w-full px-4 py-2 border rounded-xl focus:ring-2 focus:ring-blue-400"
          />
          {userRole=='admin' && (
          <input
            type="file"
            accept="image/*"
            onChange={(e) => e.target.files && setImage(e.target.files[0])}
          />
          )}
          {error && <p className="text-red-600">{error}</p>}
          
          <button
            type="submit"
            className="bg-blue-600 text-white px-6 py-2 rounded-xl hover:bg-blue-700 transition"
          >
            Kreiraj
          </button>
        </form>
      )}
    </div>
  );
}