import app from "./app.js";
import { env } from "./config/env.js";
import { ensureDB } from "./config/ensureDB.js";
import { disconnectDB } from "./config/db.js";

// Kick off DB connection eagerly on cold start (don't await)
ensureDB().catch((err) => console.error("DB init failed:", err));

if (process.env.VERCEL !== "1") {
  const start = async () => {
    await ensureDB();
    app.listen(env.PORT, () => {
      console.log(`NexCart API ready on http://localhost:${env.PORT}`);
    });
  };
  start();

  process.on("SIGINT", async () => {
    await disconnectDB();
    process.exit(0);
  });
}

export default app;