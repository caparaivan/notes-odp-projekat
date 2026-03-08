import { useEffect, useState } from "react";
import { usersApi } from "../../api_services/users/UsersAPIService";
import type { UserDto } from "../../models/users/UserDto";

export default function AdminDashboardPage() {
  const [users, setUsers] = useState<UserDto[]>([]);
  const [error, setError] = useState<string>("");

  useEffect(() => {
    const token = localStorage.getItem("authToken");
    if (!token) {
      setError("Nema tokena za autorizaciju.");
      return;
    }

    usersApi
      .getSviKorisnici(token)
      .then(setUsers)
      .catch(() => setError("Greška pri učitavanju korisnika."));
  }, []);

  if (error) {
    return <p className="text-red-600 p-4">{error}</p>;
  }

  return (
    <main className="p-6 space-y-4">
      <h1 className="text-3xl font-bold">Admin kontrolna tabla</h1>
      <ul className="space-y-2">
        {users.map((u) => (
          <li
            key={u.id}
            className="border p-4 rounded-lg hover:bg-gray-50 transition"
          >
            <strong>{u.korisnickoIme}</strong> — uloga: {u.uloga}
          </li>
        ))}
      </ul>
    </main>
  );
}
