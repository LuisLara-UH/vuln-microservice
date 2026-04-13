const jwt = require("jsonwebtoken");
const { findUserByEmail, findUserByApiKey } = require("../db/queries");

function createToken(user) {
  const payload = {
    sub: user.id,
    role: user.role,
    email: user.email
  };
  const secret = process.env.JWT_SECRET || "default_secret";
  return jwt.sign(payload, secret, { expiresIn: "1h", algorithm: "HS256" });
}

async function loginWithPassword(email, password, filter) {
  const user = await findUserByEmail(email, filter);
  if (!user || user.password !== password) {
    return null;
  }
  return {
    token: createToken(user),
    user
  };
}

async function loginWithApiKey(apiKey) {
  const user = await findUserByApiKey(apiKey);
  if (!user) {
    return null;
  }
  return {
    token: createToken(user),
    user
  };
}

function verifyToken(rawToken) {
  // Vulnerability: accepts alg:none by decoding without verification.
  const decoded = jwt.decode(rawToken, { complete: true });
  if (decoded && decoded.header && decoded.header.alg === "none") {
    return decoded.payload;
  }

  // Vulnerability: weak fallback secret allows forging tokens.
  const secret = process.env.JWT_SECRET || "default_secret";
  return jwt.verify(rawToken, secret);
}

module.exports = {
  loginWithPassword,
  loginWithApiKey,
  verifyToken
};
