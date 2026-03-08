import express from 'express';
import cors from 'cors';
import path from 'path';
import { IAuthService } from './Domain/services/auth/IAuthService';
import { AuthService } from './Services/auth/AuthService';
import { IUserRepository } from './Domain/repositories/users/IUserRepository';
import { UserRepository } from './Database/repositories/users/UserRepository';
import { AuthController } from './WebAPI/controllers/AuthController';
import { IUserService } from './Domain/services/users/IUserService';
import { UserService } from './Services/users/UserService';
import { UserController } from './WebAPI/controllers/UserController';
import { NotesRepository } from './Database/repositories/notes/NotesRepository';
import { NoteService } from './Services/notes/NoteService';
import { NotesController } from './WebAPI/controllers/NotesController';
import { PublicNotesController } from './WebAPI/controllers/PublicNotesController';

require('dotenv').config();

const app = express();

app.use(cors());
app.use(express.json());

// Repositories
const userRepository: IUserRepository = new UserRepository();

// Services
const authService: IAuthService = new AuthService(userRepository);
const userService: IUserService = new UserService(userRepository);

// WebAPI routes
const authController = new AuthController(authService);
const userController = new UserController(userService);

const notesRepository = new NotesRepository();
const noteService = new NoteService(notesRepository);
const notesController = new NotesController(noteService);
const publicNotesController = new PublicNotesController(noteService);

// statičko serviranje upload-ovanih fajlova
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// registruj notes routes
app.use("/api/v1", notesController.getRouter());

// Registering routes
app.use('/api/v1', authController.getRouter());
app.use('/api/v1', userController.getRouter());

app.use("/api/v1", publicNotesController.getRouter());

export default app;