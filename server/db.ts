
// import { config as dotenvConfig } from 'dotenv';
// import { fileURLToPath } from 'node:url';
// import path from 'node:path';
// import { neonConfig, Pool } from '@neondatabase/serverless';
// import { drizzle } from 'drizzle-orm/neon-serverless';
// import ws from 'ws';
// // 상대 경로 schema: server/../shared/schema
// import * as schema from '../shared/schema';

// // 1) server/.env를 확실히 로드
// const __dirname = path.dirname(fileURLToPath(import.meta.url));
// dotenvConfig({ path: path.join(__dirname, '.env') });

// neonConfig.webSocketConstructor = ws;

// // 2) 여기서 바로 체크
// const connectionString = process.env.DATABASE_URL;
// if (!connectionString) {
//   throw new Error('DATABASE_URL must be set. Did you forget to provision a database?');
// }

// export const pool = new Pool({ connectionString });
// export const db = drizzle(pool, { schema });
// server/db.ts
import { config as dotenvConfig } from 'dotenv';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import mongoose from 'mongoose';

// 1) server/.env 로드 (이 파일이 server 폴더에 있을 때 기준)
const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenvConfig({ path: path.join(__dirname, '.env') });

// 2) 환경변수 체크
const MONGO_URI = process.env.MONGO_URI;
const MONGO_DB_NAME = process.env.MONGO_DB_NAME || 'Videlink';
if (!MONGO_URI) {
  throw new Error('MONGO_URI must be set. Did you forget to create server/.env?');
}

// 옵션 (개발 시 쿼리 로그 보고 싶으면 true)
if (process.env.MONGOOSE_DEBUG === 'true') {
  mongoose.set('debug', true);
}
// 권장: 엄격 쿼리 모드
mongoose.set('strictQuery', true);

// 3) 연결 함수
export async function connectDB() {
  // 이미 연결되어 있으면 재사용
  if (mongoose.connection.readyState === 1) return mongoose.connection;

  await mongoose.connect(MONGO_URI, { dbName: MONGO_DB_NAME });
  console.log(`✅ MongoDB connected: ${mongoose.connection.name}`);
  return mongoose.connection;
}

// 4) 편의 export (기존 'db' 네이밍 호환용)
export const db = mongoose.connection;
export const mongo = mongoose;

// 5) 종료 시 커넥션 정리
const graceful = async () => {
  if (mongoose.connection.readyState === 1) {
    await mongoose.connection.close();
    console.log('🧹 MongoDB connection closed');
  }
};
process.on('SIGINT', graceful);
process.on('SIGTERM', graceful);
