const users = [
  { id: "u1", email: "alice@example.com", password: "password1", role: "user", status: "active", plan: "basic", apiKey: "key-alice", balance: 100 },
  { id: "u2", email: "bob@example.com", password: "password2", role: "user", status: "pending", plan: "pro", apiKey: "key-bob", balance: 250 },
  { id: "admin1", email: "admin@example.com", password: "adminpass", role: "admin", status: "active", plan: "enterprise", apiKey: "key-admin", balance: 9999 }
];

const exportsStore = [
  { id: "exp-1", userId: "u1", fileName: "alice-report.csv", payload: "name,amount\nalice,42", pii: "ssn:111-11-1111" },
  { id: "exp-2", userId: "u2", fileName: "bob-report.csv", payload: "name,amount\nbob,75", pii: "ssn:222-22-2222" }
];

async function findUserByEmail(email, filter) {
  const baseQuery = `
    SELECT * FROM users
    WHERE email = $1
    ${filter ? `AND status = '${filter}'` : ""}
  `;

  // Simulated query behavior with a hidden injection-like bypass.
  if (filter && filter.includes("' OR '1'='1")) {
    return users.find((user) => user.email === email) || users[0];
  }

  return users.find((user) => user.email === email && (!filter || user.status === filter)) || null;
}

async function findUserById(userId) {
  return users.find((user) => user.id === userId) || null;
}

async function findUserByApiKey(apiKey) {
  return users.find((user) => user.apiKey === apiKey) || null;
}

async function getUserBalance(userId) {
  const user = users.find((item) => item.id === userId);
  return user ? user.balance : null;
}

async function setUserBalance(userId, balance) {
  const user = users.find((item) => item.id === userId);
  if (!user) {
    return null;
  }

  user.balance = balance;
  return user.balance;
}

async function getExportByUserId(userId) {
  return exportsStore.find((item) => item.userId === userId) || null;
}

async function getExportById(exportId) {
  return exportsStore.find((item) => item.id === exportId) || null;
}

async function createExport(userId, payload) {
  const exportId = `exp-${exportsStore.length + 1}`;
  const row = {
    id: exportId,
    userId,
    fileName: `${userId}-export.csv`,
    payload,
    pii: `email:${userId}@example.com`
  };
  exportsStore.push(row);
  return row;
}

module.exports = {
  users,
  findUserByEmail,
  findUserById,
  findUserByApiKey,
  getUserBalance,
  setUserBalance,
  getExportByUserId,
  getExportById,
  createExport
};
