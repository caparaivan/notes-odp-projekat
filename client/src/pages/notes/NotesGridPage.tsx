import { useEffect, useState } from "react";
import { notesApi } from "../../api_services/notes/NotesAPIService";
import { NotesGrid } from "../../components/notes/showNotes/NotesGrid";
import { UpdateNoteForm } from "../../components/notes/updateNote/UpdateNoteForm";
import { CreateNoteForm } from "../../components/notes/createNotes/CreateNoteForm";
import type { NoteDto } from "../../models/notes/NoteDto";
import { useAuth } from "../../hooks/auth/useAuthHook";

export default function NotesGridPage() {
  const [notes, setNotes] = useState<NoteDto[]>([]);
  const [editNote, setEditNote] = useState<NoteDto | null>(null);
  const { logout, user } = useAuth();

  const handleLogout = () => {
    logout();
  };

  const load = async () => {
    const data = await notesApi.getAll();
    setNotes(data);
  };

  const handleTogglePin = async (id: number, pinned: boolean) => {
    await notesApi.togglePin(id, pinned);
    load();
  };

  const handleDuplicate = async (id: number) => {
    await notesApi.duplicate(id);
    load();
  }

    const handleShare = async (id: number) => {
    try {
      const shareLink = await notesApi.share(id);
      alert(`Javni link za deljenje: ${shareLink}`);
    } catch (err) {
      alert("Greška pri kreiranju linka za deljenje. Proverite serversku implementaciju.");
    }
  };

  useEffect(() => {
    load();
  }, []);

  return (
    <main className="p-6 space-y-8">
      <header className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">WeNotes</h1>
        <div className="flex items-center space-x-4">
          <span className="text-lg font-medium">Zdravo, {user?.korisnickoIme}!</span>
          <button
            onClick={handleLogout}
            className="bg-red-600 text-white px-4 py-2 rounded-xl hover:bg-red-700 transition"
          >
            Odjava
          </button>
        </div>
      </header>
      <CreateNoteForm notesApi={notesApi} onCreated={() => load()} userRole={user?.uloga} />
      {editNote? (
        <UpdateNoteForm
          note={editNote}
          notesApi={notesApi}
          onUpdated={() => {
            setEditNote(null);
            load();
          }}
          onCancel={() => setEditNote(null)}
          userRole={user?.uloga}
        />
      ) : null}
      <NotesGrid
        notes={notes}
        onEdit={(n) => setEditNote(n)}
        onDelete={async (id) => {
          await notesApi.delete(id);
          load();
        }}
        onTogglePin={handleTogglePin}
        onDuplicate={handleDuplicate}
        onShare={handleShare}
      />
    </main>
  );
}
