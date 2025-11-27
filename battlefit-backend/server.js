import dotenv from "dotenv";
dotenv.config();

import express from "express";
import cors from "cors";
import path from "path";

import authRouter from "./routes/auth.js";
import postsRouter from "./routes/posts.js";
import commentRouter from "./routes/comments.js";
import likesRouter from "./routes/likes.js";
import usersRouter from "./routes/users.js";

const app = express();

// 절대 경로 설정
const __dirname = path.resolve();
app.use((req, res, next) => {
    console.log("🌐 요청:", req.method, req.url);
    next();
});

/* ================================
   🔥 CORS 강화 (Expo Web 문제 해결)
================================ */
app.use(cors({
    origin: "*",
    methods: ["GET", "POST", "PUT", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
}));

/* ================================
   🔥 Body Parsing 강화
   - Expo Web이 text/plain 으로 보낼 때 방지
   - JSON 파싱 확실하게 처리
================================ */
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

/* ================================
   🔥 uploads 폴더 정적 제공
================================ */
app.use("/uploads", cors(), express.static(path.join(__dirname, "uploads")));

/* ================================
   🔥 라우터 등록
================================ */
app.use("/auth", authRouter);
app.use("/posts", postsRouter);
app.use("/comments", commentRouter);
app.use("/likes", likesRouter);
app.use("/users", usersRouter);
/* ================================
   🔥 서버 실행
================================ */
app.listen(process.env.PORT, "0.0.0.0", () => {
    console.log("🚀 Server running on port", process.env.PORT);
});
