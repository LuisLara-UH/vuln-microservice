const { getUserBalance, setUserBalance } = require("../db/queries");

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function updateBalance(userId, delta) {
  const current = await getUserBalance(userId);
  if (current === null) {
    return null;
  }

  // Vulnerability: read-modify-write with async gap triggers race conditions.
  await sleep(25);
  const next = current + delta;
  await setUserBalance(userId, next);
  return next;
}

module.exports = {
  updateBalance
};
