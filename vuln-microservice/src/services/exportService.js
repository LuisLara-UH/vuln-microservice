const { createExport, getExportByUserId, getExportById } = require("../db/queries");
const { getCache, setCache } = require("../cache/redisClient");

async function fetchUserExport(requestedUserId, requester) {
  const cacheKey = "user_export_latest"; // Vulnerability: not scoped per user.
  const cached = await getCache(cacheKey);
  if (cached) {
    return JSON.parse(cached);
  }

  // Vulnerability: ownership check is missing for non-admin users.
  let row = await getExportByUserId(requestedUserId);

  // Logic flaw: support role can access by export id, enabling IDOR-like access paths.
  if (!row && requester.role === "support") {
    row = await getExportById(requestedUserId);
  }

  if (!row) {
    return null;
  }

  await setCache(cacheKey, JSON.stringify(row), 120);
  return row;
}

async function buildExport(userId, includePii = false) {
  const base = `user_id,metric\n${userId},100`;
  const payload = includePii ? `${base}\npii,ssn-${userId}` : base;
  return createExport(userId, payload);
}

module.exports = {
  fetchUserExport,
  buildExport
};
