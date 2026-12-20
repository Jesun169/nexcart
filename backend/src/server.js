import app from "./app.js";
import { env } from "./config/env.js";
import { connectDB, disconnectDB } from "./config/db.js";
import { seedDefaultData } from "./config/defaultData.js";

let dbPromise = null;

const ensureDB = () => {
  if (!dbPromise) {
    dbPromise = connectDB()
      .then(() => seedDefaultData())
      .catch((err) => {
        dbPromise = null;
        console.error("DB init failed:", err);
        throw err;
      });
  }
  return dbPromise;
};

// Eagerly kick off connection on cold start
ensureDB().catch(() => { });

if (process.env.VERCEL !== "1") {
  const start = async () => {
    await connectDB();
    await seedDefaultData();

    app.listen(env.PORT, () => {
      console.log(`NexCart API ready on http://localhost:${env.PORT}`);
    });
  };
  start();

  // Graceful shutdown only locally
  process.on("SIGINT", async () => {
    await disconnectDB();
    process.exit(0);
  });
}

export default app;