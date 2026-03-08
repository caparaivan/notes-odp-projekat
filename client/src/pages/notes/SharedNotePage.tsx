import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { notesApi } from "../../api_services/notes/NotesAPIService";
import type { NoteDto } from "../../models/notes/NoteDto";
import axios from "axios";

interface PublicNoteResponse {
  success: boolean;
  message?: string;
  data: NoteDto;
}

export default function SharedNotePage() {
  const { token } = useParams<{ token: string }>();
  const [note, setNote] = useState<NoteDto | null>(null);

  useEffect(() => {
    if (!token) return;
    notesApi.getById(Number(token)).then(setNote).catch(console.error);
    const fetchSharedNote = async () => {
      try {
        const res = await axios.get<PublicNoteResponse>(`${import.meta.env.VITE_API_URL}share/${token}`);
        
        if (res.data.success) {
          setNote(res.data.data);
        } else {
          setNote(null);
        }
      } catch (error) {
        console.error("Greška pri dohvatanju deljene beleške:", error);
        setNote(null);
      }
    };
    fetchSharedNote();
  }, [token]);

  if (!note) {
    return <p>Beleška nije pronađena ili je link istekao.</p>;
  }

  return (
    <main className="max-w-md mx-auto p-6 bg-white rounded-2xl shadow-md">
      <h1 className="text-2xl font-bold mb-4">{note.title}</h1>
      {note.imageUrl && (
        <img
          src={import.meta.env.VITE_API_URL.replace("/api/v1/", "") + note.imageUrl}
          alt={note.title}
          className="w-full mb-4 rounded-lg object-cover"
        />
      )}
      <p className="text-gray-800 whitespace-pre-wrap">{note.content}</p>
    </main>
  );
}
