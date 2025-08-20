// // server/index.ts
// import express, { type Request, Response, NextFunction } from "express";
// import { registerRoutes } from "./routes";
// import { setupVite, serveStatic, log } from "./vite";
// import cors from "cors"; // ✅ 추가

// const app = express();

// // ✅ CORS (클라: http://localhost:5173 기본, 여러 원본은 콤마로 .env에 CORS_ORIGIN 지정)
// const allowedOrigins =
//   process.env.CORS_ORIGIN?.split(",").map(s => s.trim()) ?? ["http://localhost:5173"];

// app.use(
//   cors({
//     origin: allowedOrigins,
//     credentials: true, // 세션/쿠키 전달 시 필요
//   })
// );

// // 일반 파서
// app.use(express.json());
// app.use(express.urlencoded({ extended: false }));

// // API 로깅 미들웨어
// app.use((req, res, next) => {
//   const start = Date.now();
//   const path = req.path;
//   let capturedJsonResponse: Record<string, any> | undefined = undefined;

//   const originalResJson = res.json;
//   res.json = function (bodyJson, ...args) {
//     capturedJsonResponse = bodyJson;
//     return originalResJson.apply(res, [bodyJson, ...args]);
//   };

//   res.on("finish", () => {
//     const duration = Date.now() - start;
//     if (path.startsWith("/api")) {
//       let logLine = `${req.method} ${path} ${res.statusCode} in ${duration}ms`;
//       if (capturedJsonResponse) {
//         logLine += ` :: ${JSON.stringify(capturedJsonResponse)}`;
//       }
//       if (logLine.length > 80) {
//         logLine = logLine.slice(0, 79) + "…";
//       }
//       log(logLine);
//     }
//   });

//   next();
// });

// (async () => {
//   const server = await registerRoutes(app);

//   app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
//     const status = err.status || err.statusCode || 500;
//     const message = err.message || "Internal Server Error";
//     res.status(status).json({ message });
//     throw err;
//   });

//   if (app.get("env") === "development") {
//     await setupVite(app, server);
//   } else {
//     serveStatic(app);
//   }

//   const port = parseInt(process.env.PORT || "5000", 10);
//   server.listen(
//     {
//       port,
//       host: "0.0.0.0",
//       reusePort: true,
//     },
//     () => {
//       log(`serving on port ${port}`);
//     }
//   );
// })();
// server/index.ts
import { config as dotenvConfig } from 'dotenv';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

import express, { type Request, Response, NextFunction } from 'express';
import cors from 'cors';
import session from 'express-session';
import MongoStore from 'connect-mongo';

import { registerRoutes } from './routes';
import { setupVite, serveStatic, log } from './vite';
import { connectDB } from './db';

// ── .env 로드 (server/.env 기준)
const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenvConfig({ path: path.join(__dirname, '.env') });

// ── MongoDB 연결 및 DB 이름 기본값
process.env.MONGO_DB_NAME = process.env.MONGO_DB_NAME || 'Videlink';

const app = express();

/** CORS 설정 */
const rawOrigins =
  process.env.CORS_ORIGINS ?? process.env.CORS_ORIGIN ?? 'http://localhost:5173';
const allowList = rawOrigins.split(',').map(s => s.trim()).filter(Boolean);
const allowLocal = process.env.CORS_ALLOW_LOCALHOST === 'true';
const localhostRe = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/;

app.use(
  cors({
    origin(origin, cb) {
      if (!origin) return cb(null, true); // Postman 등
      if (allowList.includes(origin)) return cb(null, true);
      if (allowLocal && localhostRe.test(origin)) return cb(null, true);
      return cb(new Error(`Not allowed by CORS: ${origin}`));
    },
    credentials: true,
  }),
);

// 바디 파서
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

/** 세션 (MongoDB 스토어) */
if (app.get('env') === 'production') {
  // 프록시 뒤에 있을 수 있으므로
  app.set('trust proxy', 1);
}
app.use(
  session({
    secret: process.env.SESSION_SECRET || 'dev-secret-please-change',
    resave: false,
    saveUninitialized: false,
    store: MongoStore.create({
      mongoUrl: process.env.MONGO_URI,             // ex) mongodb+srv://...
      dbName: process.env.MONGO_DB_NAME,           // 기본 Videlink
      collectionName: 'sessions',
      ttl: 14 * 24 * 60 * 60,
    }),
    cookie: {
      httpOnly: true,
      sameSite: app.get('env') === 'production' ? 'none' : 'lax',
      secure: app.get('env') === 'production',
    },
  }),
);

// API 로깅 미들웨어
app.use((req, res, next) => {
  const start = Date.now();
  const path = req.path;
  let capturedJsonResponse: Record<string, any> | undefined;

  const originalResJson = res.json.bind(res);
  res.json = function (bodyJson, ...args) {
    capturedJsonResponse = bodyJson;
    return originalResJson(bodyJson, ...args);
  };

  res.on('finish', () => {
    const duration = Date.now() - start;
    if (path.startsWith('/api')) {
      let logLine = `${req.method} ${path} ${res.statusCode} in ${duration}ms`;
      if (capturedJsonResponse) {
        logLine += ` :: ${JSON.stringify(capturedJsonResponse)}`;
      }
      if (logLine.length > 80) logLine = logLine.slice(0, 79) + '…';
      log(logLine);
    }
  });

  next();
});

(async () => {
  // ✅ DB 먼저 연결
  await connectDB();

  // 라우트 등록 (세션/파서/CORS 이후)
  const server = await registerRoutes(app);

  // 에러 핸들러
  app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
    const status = err.status || err.statusCode || 500;
    const message = err.message || 'Internal Server Error';
    res.status(status).json({ message });
    throw err;
  });

  // 정적/Vite
  if (app.get('env') === 'development') {
    await setupVite(app, server);
  } else {
    serveStatic(app);
  }

  const port = parseInt(process.env.PORT || '8888', 10);
  server.listen(
    { port, host: '0.0.0.0', reusePort: true },
    () => log(`serving on port ${port}`),
  );
})();
