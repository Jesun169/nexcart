import app from "./app.js";
import { env } from "./config/env.js";
import { connectDB, disconnectDB } from "./config/db.js";
import { seedDefaultData } from "./config/defaultData.js";

if (process.env.VERCEL !== "1") {
  const start = async () => {
    await connectDB();
    await seedDefaultData();

    app.listen(env.PORT, () => {
      console.log(`NexCart API ready on http://localhost:${env.PORT}`);
    });
  };
  start();
}

// Vercel needs this to recognize the Express app
export default app;