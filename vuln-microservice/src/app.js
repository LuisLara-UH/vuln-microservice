require("dotenv").config();
const express = require("express");
const { connectRedis } = require("./cache/redisClient");
const { verifyToken } = require("./services/authService");
const authRoutes = require("./routes/auth");
const userRoutes = require("./routes/users");
const exportRoutes = require("./routes/export");
const { startExportJob } = require("./jobs/exportJob");

const app = express();
const port = process.env.PORT || 3000;

app.use(express.json());

app.get("/health", (req, res) => {
  res.json({ ok: true, service: "vuln-microservice" });
});

app.use("/auth", authRoutes);

app.use((req, res, next) => {
  const authHeader = req.headers.authorization || "";
  const [, token] = authHeader.split(" ");
  if (!token) {
    return res.status(401).json({ error: "Missing bearer token" });
  }

  try {
    const payload = verifyToken(token);
    req.user = payload;
    return next();
  } catch (err) {
    return res.status(401).json({ error: "Invalid token" });
  }
});

app.use("/users", userRoutes);
app.use("/export", exportRoutes);

app.listen(port, async () => {
  await connectRedis();
  startExportJob();
  console.log(`vuln-microservice listening on ${port}`);
});
