// js/auth.js
import { readDB } from './storage.js';

const SESSION_KEY = 'leavex_session';

export function adminLogin(regNo, password) {
  const db = readDB();
  if (!db) return false;
  const admin = db.admins.find(a => a.reg_no === regNo && a.password === password);
  return !!admin;
}

export function studentLogin(username, password) {
  const db = readDB();
  if (!db) return false;
  const student = db.students.find(s => s.reg_no === username);
  if (!student) return false;
  const expected = (student.dob || '').replaceAll('-', '');
  return expected === password;
}

export function setSession(obj) {
  localStorage.setItem(SESSION_KEY, JSON.stringify(obj));
}

export function getSession() {
  try { return JSON.parse(localStorage.getItem(SESSION_KEY) || 'null'); } catch { return null; }
}

export function requireAdmin() {
  const s = getSession();
  if (!s || s.role !== 'admin') {
    location.href = 'index.html';
    throw new Error('Not admin');
  }
  return s;
}

export function requireStudent() {
  const s = getSession();
  if (!s || s.role !== 'student') {
    location.href = 'index.html';
    throw new Error('Not student');
  }
  return s;
}

export function logout() {
  localStorage.removeItem(SESSION_KEY);
  location.href = 'index.html';
}
