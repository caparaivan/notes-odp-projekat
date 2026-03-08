import type { NoteDto } from "../../../models/notes/NoteDto";

interface NoteTileProps {
  note: NoteDto;
  onEdit: () => void;
  onDelete: () => void;
  onTogglePin: (id: number, pinned: boolean) => void;
  onDuplicate: () => void;
  onShare: () => void;
}

export function NoteTile({ note, onEdit, onDelete, onTogglePin, onDuplicate, onShare }: NoteTileProps) {
  return (
    <div className="bg-white p-4 rounded-2xl shadow group relative">
      {note.pinned && (
        <span className="absolute top-2 right-2 text-yellow-500">📌</span>
      )}
      <h3 className="text-xl font-bold mb-2">{note.title}</h3>
      <p className="text-gray-700 mb-4 line-clamp-3">{note.content}</p>
      {note.imageUrl && (
        <img
          src={import.meta.env.VITE_API_URL.replace("/api/v1/", "") + note.imageUrl}
          alt={note.title}
          className="w-full h-32 object-cover rounded-lg mb-4"
        />
      )}
      <div className="flex justify-between">
        <button
          onClick={onEdit}
          className="text-blue-600 hover:underline"
        >
          Izmeni✏️
        </button>
        <button
          onClick={onDelete}
          className="text-red-600 hover:underline"
        >
          Obriši🗑️
        </button>
        <button
          onClick={() => onTogglePin(note.id,!note.pinned)}
          className="text-yellow-600 hover:underline"
        >
          {note.pinned? "Otkači" : "Pinuj📌"}
        </button>
        <button
            onClick={onDuplicate}
            className="text-gray-600 hover:underline"
        >
            Dupliraj⿻
        </button>
        <button
            onClick={onShare}
            className="text-green-600 hover:underline"
        >
            Podeli➤
        </button>
      </div>
    </div>
  );
}