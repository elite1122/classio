const bcrypt = require('bcryptjs');
const { getDB, getConnectionState } = require('../../config/db');

// In-memory fallback users for development and testing
const DEFAULT_PASSWORD_HASH = bcrypt.hashSync('Classio@2026', 10);
const DEFAULT_USERS = [
  {
    id: 'user_owner',
    username: 'owner',
    fullName: 'Classio Owner',
    role: 'Owner',
    passwordHash: DEFAULT_PASSWORD_HASH,
    isActive: true,
    phone: '01700112233'
  },
  {
    id: 'user_cashier',
    username: 'cashier',
    fullName: 'Classio Cashier',
    role: 'Cashier',
    passwordHash: DEFAULT_PASSWORD_HASH,
    isActive: true,
    phone: '01800112233'
  },
  {
    id: 'user_kitchen',
    username: 'kitchen',
    fullName: 'Kitchen Head Chef',
    role: 'Kitchen',
    passwordHash: DEFAULT_PASSWORD_HASH,
    isActive: true,
    phone: '01900112233'
  }
];

async function findByUsername(username) {
  const normalized = username.toLowerCase().trim();
  const dbState = getConnectionState();
  if (dbState.isConnected) {
    const db = getDB();
    const user = await db.collection('users').findOne({ username: normalized });
    if (user) return user;
  }
  return DEFAULT_USERS.find((u) => u.username === normalized) || null;
}

async function findById(id) {
  const dbState = getConnectionState();
  if (dbState.isConnected) {
    const db = getDB();
    const user = await db.collection('users').findOne({ id });
    if (user) return user;
  }
  return DEFAULT_USERS.find((u) => u.id === id) || null;
}

module.exports = {
  findByUsername,
  findById,
};
