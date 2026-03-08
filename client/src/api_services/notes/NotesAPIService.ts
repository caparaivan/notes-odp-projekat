import axios from "axios";
import type { NoteDto } from "../../models/notes/NoteDto";
import type { INotesAPIService } from "./INotesAPIService";
import { PročitajVrednostPoKljuču } from "../../helpers/local_storage";

const API_URL = import.meta.env.VITE_API_URL + "notes";

interface ShareResponse {
  success: boolean;
  message: string;
  data: {
    link: string;
  };
}

export const notesApi: INotesAPIService = {
  async getAll() {
    const token = PročitajVrednostPoKljuču("authToken");
    const res = await axios.get<NoteDto[]>(API_URL, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return res.data;
  },

  async getById(id) {
    const token = PročitajVrednostPoKljuču("authToken");
    const res = await axios.get<NoteDto>(`${API_URL}/${id}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return res.data;
  },

  async create(title, content, image) {
    const token = PročitajVrednostPoKljuču("authToken");
    const form = new FormData();
    form.append("title", title);
    form.append("content", content);
    if (image) form.append("image", image);

    const res = await axios.post<NoteDto>(API_URL, form, {
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "multipart/form-data",
      },
    });
    return res.data;
  },

  async update(id, title, content, image, pinned) {
    const token = PročitajVrednostPoKljuču("authToken");
    const form = new FormData();
    form.append("title", title);
    form.append("content", content);
    if (image) form.append("image", image);
    if (typeof pinned === "boolean") form.append("pinned", String(pinned));

    const res = await axios.put<NoteDto>(`${API_URL}/${id}`, form, {
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "multipart/form-data",
      },
    });
    return res.data;
  },

  async delete(id) {
    const token = PročitajVrednostPoKljuču("authToken");
    await axios.delete(`${API_URL}/${id}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
  },

  async togglePin(id, pinned) {
    const token = PročitajVrednostPoKljuču("authToken");
    const res = await axios.patch<NoteDto>(
      `${API_URL}/${id}/pin`,
      { pinned },
      { headers: { Authorization: `Bearer ${token}` } }
    );
    return res.data;
  },

  async duplicate(id) {
    const token = PročitajVrednostPoKljuču("authToken");
    const res = await axios.post<NoteDto>(
      `${API_URL}/${id}/duplicate`,
      null,
      { headers: { Authorization: `Bearer ${token}` } }
    );
    return res.data;
  },

  async share(id) {
    const token = PročitajVrednostPoKljuču("authToken");
    const res = await axios.post<ShareResponse>(
      `${API_URL}/${id}/share`,
      null,
      { headers: { Authorization: `Bearer ${token}` } }
    );
    return res.data.data.link;
  },
};
