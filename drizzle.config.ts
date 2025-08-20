// import { defineConfig } from "drizzle-kit";

// if (!process.env.DATABASE_URL) {
//   throw new Error("DATABASE_URL, ensure the database is provisioned");
// }

// export default defineConfig({
//   out: "./migrations",
//   schema: "./shared/schema.ts",
//   dialect: "postgresql",
//   dbCredentials: {
//     url: process.env.DATABASE_URL,
//   },
// });
// drizzle.config.ts
import { defineConfig } from "drizzle-kit";
import { config } from "dotenv";

// server/.env 에서 읽게 경로 지정
config({ path: "./server/.env" });

export default defineConfig({
  dialect: "postgresql",
  schema: "./shared/schema.ts",  // 경로는 프로젝트에 맞게
  out: "./drizzle",
  dbCredentials: {
    url: process.env.DATABASE_URL!, // 반드시 존재
  },
  strict: true,
  verbose: true,
});
