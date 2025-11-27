import express from "express";
import multer from "multer";
import path from "path";
import bcrypt from "bcrypt";
import db from "../db.js";
import jwt from "jsonwebtoken";

const router = express.Router();

/* ======================================
   🔥 프로필 이미지 저장
====================================== */
const storage = multer.diskStorage({
    destination: "uploads/profile/",
    filename: (req, file, cb) => {
        const unique = Date.now() + path.extname(file.originalname);
        cb(null, unique);
    }
});
const upload = multer({ storage });

/* ======================================
   🔥 회원가입
====================================== */
router.post("/register", upload.single("profile_img"), async (req, res) => {
    try {
        const { username, password, name, email, description, favorite_tags } = req.body;

        if (!username || !password || !name) {
            return res.status(400).json({ error: "필수 정보가 누락되었습니다." });
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        const profileImg = req.file ? `/uploads/profile/${req.file.filename}` : null;

        const [result] = await db.execute(
            `INSERT INTO users (username, password, name, email, description, profile_img, favorite_tags)
             VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [username, hashedPassword, name, email, description, profileImg, favorite_tags]
        );

        res.json({
            success: true,
            message: "회원가입 성공",
            userId: result.insertId
        });

    } catch (err) {
        console.error("Register error:", err);
        res.status(500).json({ error: "서버 오류 발생" });
    }
});


/* ======================================
   🔥 로그인
====================================== */
router.post("/login", async (req, res) => {
    console.log("📌 Login req.body:", req.body);

    try {
        const { username, password } = req.body;

        const [rows] = await db.execute(
            "SELECT * FROM users WHERE username = ?",
            [username]
        );

        if (rows.length === 0) {
            return res.status(400).json({ error: "User not found" });
        }

        const user = rows[0];

        const match = await bcrypt.compare(password, user.password);
        if (!match) {
            return res.status(400).json({ error: "Wrong password" });
        }

        const token = jwt.sign(
            { id: user.id, username: user.username },
            process.env.JWT_SECRET,
            { expiresIn: "7d" }
        );

        res.json({
            success: true,
            token,
            user: {
                id: user.id,
                username: user.username,
                name: user.name,
                email: user.email,
                description: user.description,
                profile_img: user.profile_img,
                favorite_tags: user.favorite_tags
            }
        });

    } catch (err) {
        console.log("Login error:", err);
        res.status(500).json({ error: "Login failed" });
    }
});

export default router;
