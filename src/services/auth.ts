import bcrypt from 'bcryptjs';
import { getDatabase, saveDatabase } from '../db/database';

export interface User {
  id: number;
  email: string;
  created_at: string;
}

export async function registerUser(email: string, password: string): Promise<User> {
  const db = getDatabase();
  if (!db) {
    throw new Error('Database not initialized');
  }

  // Verificar se o email já existe
  const checkStmt = db.prepare('SELECT id FROM users WHERE email = ?');
  checkStmt.bind([email]);
  const existingUser = checkStmt.step() ? checkStmt.getAsObject() : null;
  checkStmt.free();

  if (existingUser) {
    throw new Error('Email já cadastrado');
  }

  // Hash da senha
  const passwordHash = await bcrypt.hash(password, 10);

  // Inserir usuário
  const stmt = db.prepare('INSERT INTO users (email, password_hash) VALUES (?, ?)');
  stmt.bind([email, passwordHash]);
  stmt.step();
  stmt.free();

  // Buscar usuário criado
  const selectStmt = db.prepare('SELECT id, email, created_at FROM users WHERE email = ?');
  selectStmt.bind([email]);
  selectStmt.step();
  const userData = selectStmt.getAsObject();
  selectStmt.free();

  saveDatabase();

  return {
    id: userData.id as number,
    email: userData.email as string,
    created_at: userData.created_at as string,
  };
}

export async function loginUser(email: string, password: string): Promise<User> {
  const db = getDatabase();
  if (!db) {
    throw new Error('Database not initialized');
  }

  const stmt = db.prepare('SELECT id, email, password_hash, created_at FROM users WHERE email = ?');
  stmt.bind([email]);
  const hasRow = stmt.step();
  
  if (!hasRow) {
    stmt.free();
    throw new Error('Email ou senha incorretos');
  }

  const userData = stmt.getAsObject();
  stmt.free();
  const passwordHash = userData.password_hash as string;

  const isValid = await bcrypt.compare(password, passwordHash);
  if (!isValid) {
    throw new Error('Email ou senha incorretos');
  }

  return {
    id: userData.id as number,
    email: userData.email as string,
    created_at: userData.created_at as string,
  };
}

export async function updateUserEmail(userId: number, newEmail: string): Promise<void> {
  const db = getDatabase();
  if (!db) {
    throw new Error('Database not initialized');
  }

  // Verificar se o email já existe
  const checkStmt = db.prepare('SELECT id FROM users WHERE email = ? AND id != ?');
  checkStmt.bind([newEmail, userId]);
  const existingUser = checkStmt.step() ? checkStmt.getAsObject() : null;
  checkStmt.free();

  if (existingUser) {
    throw new Error('Email já cadastrado');
  }

  const stmt = db.prepare('UPDATE users SET email = ? WHERE id = ?');
  stmt.bind([newEmail, userId]);
  stmt.step();
  stmt.free();

  saveDatabase();
}

export async function updateUserPassword(userId: number, currentPassword: string, newPassword: string): Promise<void> {
  const db = getDatabase();
  if (!db) {
    throw new Error('Database not initialized');
  }

  const stmt = db.prepare('SELECT password_hash FROM users WHERE id = ?');
  stmt.bind([userId]);
  const hasRow = stmt.step();
  
  if (!hasRow) {
    stmt.free();
    throw new Error('Usuário não encontrado');
  }

  const userData = stmt.getAsObject();
  stmt.free();
  const passwordHash = userData.password_hash as string;
  const isValid = await bcrypt.compare(currentPassword, passwordHash);

  if (!isValid) {
    throw new Error('Senha atual incorreta');
  }

  const newPasswordHash = await bcrypt.hash(newPassword, 10);
  const updateStmt = db.prepare('UPDATE users SET password_hash = ? WHERE id = ?');
  updateStmt.bind([newPasswordHash, userId]);
  updateStmt.step();
  updateStmt.free();

  saveDatabase();
}

