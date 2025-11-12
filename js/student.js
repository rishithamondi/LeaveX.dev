// js/student.js
import { readDB, writeDB } from './storage.js';
import { getSession } from './auth.js';

/**
 * Render logged-in student's leaves into #myLeavesTable
 */
export function renderMyLeaves() {
  const session = getSession();
  if (!session) return;
  const db = readDB() || { leaves: [] };
  const rows = db.leaves.filter(l => l.student_reg === session.reg_no);
  const tbody = document.querySelector('#myLeavesTable tbody');
  tbody.innerHTML = '';
  rows.forEach(l => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${escapeHtml(l.leave_type)}</td>
      <td>${escapeHtml(l.start_date)}</td>
      <td>${escapeHtml(l.end_date)}</td>
      <td>${escapeHtml(l.reason || '')}</td>
      <td><span class="status ${escapeHtml(l.status)}">${escapeHtml(cap(l.status))}</span></td>
    `;
    tbody.appendChild(tr);
  });
}

/**
 * Render student's dashboard stats (#s-accepted, etc)
 */
export function renderStudentStats() {
  const session = getSession();
  if (!session) return;
  const db = readDB() || { leaves: [] };
  const my = db.leaves.filter(l => l.student_reg === session.reg_no);
  document.getElementById('s-accepted').textContent = my.filter(l => l.status === 'accepted').length;
  document.getElementById('s-rejected').textContent = my.filter(l => l.status === 'rejected').length;
  document.getElementById('s-pending').textContent = my.filter(l => l.status === 'pending').length;
}

/**
 * Handle apply leave form
 */
export function handleApplyLeave(formEl, msgEl) {
  formEl.addEventListener('submit', e => {
    e.preventDefault();
    const session = getSession();
    if (!session) { msgEl.textContent = 'Not logged in'; return; }
    const fd = new FormData(formEl);
    const obj = Object.fromEntries(fd.entries());
    if (!obj.leave_type || !obj.start_date || !obj.end_date) {
      msgEl.textContent = 'Please fill required fields';
      msgEl.style.color = 'var(--danger)';
      return;
    }
    const db = readDB() || { leaves: [] };
    const newLeave = {
      id: Date.now(),
      student_reg: session.reg_no,
      leave_type: obj.leave_type,
      start_date: obj.start_date,
      end_date: obj.end_date,
      reason: obj.reason || '',
      status: 'pending'
    };
    db.leaves.push(newLeave);
    writeDB(db);
    msgEl.textContent = 'Leave applied (pending)';
    msgEl.style.color = 'var(--success)';
    formEl.reset();
    // refresh student views if present
    try { renderMyLeaves(); renderStudentStats(); } catch {}
  });
}

/* helpers */
function escapeHtml(s){ return String(s||'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;') }
function cap(s){ return String(s||'').charAt(0).toUpperCase() + String(s||'').slice(1) }
