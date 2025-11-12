// js/storage.js
export const DB_KEY = 'leavex_db_v1';

const defaultAdmin = { reg_no: 'ADM202327', password: '22102006' };

export function initDB() {
  const raw = localStorage.getItem(DB_KEY);
  if (!raw) {
    const seed = {
      admins: [defaultAdmin],
      students: [
        {
          id: 1,
          name: 'Rahul Sharma',
          reg_no: 'STU2025',
          dob: '2005-08-15',
          year_of_study: '2nd Year',
          branch: 'Computer Science',
          phone: '9876543210',
          email: 'rahul@example.com',
          hostel_room_no: 'B-203',
          parent_name: 'Mr. Sharma',
          parent_phone: '9123456789',
          parent_address: 'Delhi, India'
        }
      ],
      leaves: []
    };
    localStorage.setItem(DB_KEY, JSON.stringify(seed));
  }
}

export function readDB() {
  const raw = localStorage.getItem(DB_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch (e) {
    console.error('DB parse error', e);
    return null;
  }
}

export function writeDB(obj) {
  localStorage.setItem(DB_KEY, JSON.stringify(obj));
}
