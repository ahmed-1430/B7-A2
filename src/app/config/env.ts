import dotenv from "dotenv";

dotenv.config();

type EnvConfig = {
  port: number;
  databaseUrl: string;
  jwtSecret: string;
  nodeEnv: string;
};

export const env: EnvConfig = {
  port: Number(process.env.PORT) || 5000,
  databaseUrl: process.env.DATABASE_URL || "",
  jwtSecret: process.env.JWT_SECRET || "",
  nodeEnv: process.env.NODE_ENV || "development",
};
