import app from "./app";
import { env } from "./app/config/env";
import { pool } from "./app/config/db";

const startServer = async (): Promise<void> => {
  try {
    await pool.query("SELECT 1");

    app.listen(env.port, () => {
      console.log(`Server is running on port ${env.port}`);
    });
  } catch (error) {
    console.error("Failed to start server", error);
    process.exit(1);
  }
};

void startServer();
