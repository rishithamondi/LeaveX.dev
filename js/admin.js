// js/admin.js
import { readDB, writeDB } from './storage.js';

/**
 * Renders students table into #studentsTable tbody
 */
export function renderStudentsTable() {
  const db = readDB() || { students: [] };
  const tbody = document.querySelector('#studentsTable tbody');
  tbody.innerHTML = '';
  db.students.forEach(s => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${escapeHtml(s.name)}</td>
      <td>${escapeHtml(s.reg_no)}</td>
      <td>${escapeHtml(s.year_of_study)}</td>
      <td>${escapeHtml(s.branch)}</td>
      <td>${escapeHtml(s.hostel_room_no || '')}</td>
    `;
    tbody.appendChild(tr);
  });
}

/**
 * Renders all applications table and attaches accept/reject handlers
 */
export function renderApplicationsTable() {
  const db = readDB() || { leaves: [] };
  const tbody = document.querySelector('#applicationsTable tbody');
  tbody.innerHTML = '';
  db.leaves.forEach(l => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${escapeHtml(l.student_reg)}</td>
      <td>${escapeHtml(l.leave_type)}</td>
      <td>${escapeHtml(l.start_date)}</td>
      <td>${escapeHtml(l.end_date)}</td>
      <td>${escapeHtml(l.reason || '')}</td>
      <td><span class="status ${escapeHtml(l.status)}">${escapeHtml(cap(l.status))}</span></td>
      <td>
        <button class="action-btn btn-accept" data-id="${l.id}">Accept</button>
        <button class="action-btn btn-reject" data-id="${l.id}">Reject</button>
      </td>
    `;
    tbody.appendChild(tr);
  });

  tbody.querySelectorAll('.btn-accept').forEach(b => {
    b.addEventListener('click', () => {
      updateLeaveStatus(+b.dataset.id, 'accepted');
    });
  });
  tbody.querySelectorAll('.btn-reject').forEach(b => {
    b.addEventListener('click', () => {
      updateLeaveStatus(+b.dataset.id, 'rejected');
    });
  });
}

/**
 * Updates stats on dashboard
 */
export function updateStats() {
  const db = readDB() || { leaves: [] };
  const total = db.leaves.length;
  const accepted = db.leaves.filter(l => l.status === 'accepted').length;
  const rejected = db.leaves.filter(l => l.status === 'rejected').length;
  const pending = db.leaves.filter(l => l.status === 'pending').length;

  document.getElementById('stat-total').textContent = total;
  document.getElementById('stat-accepted').textContent = accepted;
  document.getElementById('stat-rejected').textContent = rejected;
  document.getElementById('stat-pending').textContent = pending;
}

/**
 * Update a leave's status and re-render
 */
export function updateLeaveStatus(id, status) {
  const db = readDB();
  if (!db) return;
  db.leaves = db.leaves.map(l => l.id === id ? { ...l, status } : l);
  writeDB(db);
  renderApplicationsTable();
  updateStats();
}

/**
 * Handle add student form submission
 * showCredCallback optional
 */
export function handleAddStudent(formEl, msgEl, showCredCallback) {
  formEl.addEventListener('submit', e => {
    e.preventDefault();
    const fd = new FormData(formEl);
    const student = Object.fromEntries(fd.entries());

    // required checks
    if (!student.name || !student.reg_no || !student.dob || !student.year_of_study || !student.branch) {
      msgEl.textContent = 'Please fill required fields (name, reg_no, dob, year_of_study, branch)';
      msgEl.style.color = 'var(--danger)';
      return;
    }

    const db = readDB() || { students: [], leaves: [], admins: [] };
    if (db.students.some(s => s.reg_no === student.reg_no)) {
      msgEl.textContent = 'Student with this reg no exists';
      msgEl.style.color = 'var(--danger)';
      return;
    }

    const newId = Date.now();
    const newStudent = { id: newId, ...student };
    db.students.push(newStudent);
    writeDB(db);

    // credentials
    const password = (student.dob || '').replaceAll('-', '');
    msgEl.textContent = `Student added. Username: ${student.reg_no} | Password: ${password}`;
    msgEl.style.color = 'var(--success)';
    formEl.reset();
    if (typeof showCredCallback === 'function') showCredCallback();
  });
}

/* small helpers */
function escapeHtml(s){ return String(s||'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;') }
function cap(s){ return String(s||'').charAt(0).toUpperCase() + String(s||'').slice(1) }
