import express from "express";
import multer from "multer";
import path from "path";
import bcrypt from "bcrypt";
import db from "../db.js";
import jwt from "jsonwebtoken";
const router = express.Router();

// 프로필 이미지 저장 설정
const storage = multer.diskStorage({
    destination: "uploads/profile/",
    filename: (req, file, cb) => {
        const unique = Date.now() + path.extname(file.originalname);
        cb(null, unique);
    }
});
const upload = multer({ storage });

// 회원가입
router.post("/register", upload.single("profile_img"), async (req, res) => {
    try {
        const { username, password, name, favorite_tags } = req.body;

        const hashed = await bcrypt.hash(password, 10);

        const profile_url = req.file
            ? `/uploads/profile/${req.file.filename}`
            : null;

        await db.execute(
            "INSERT INTO users (username, password, name, profile_img, favorite_tags) VALUES (?, ?, ?, ?, ?)",
            [username, hashed, name, profile_url, favorite_tags]
        );

        res.json({ success: true });
    } catch (err) {
        console.log(err);
        res.status(500).json({ error: "Register failed" });
    }
});

// 로그인
router.post("/login", async (req, res) => {
    try {
        const { username, password } = req.body;

        const [rows] = await db.execute(
            "SELECT * FROM users WHERE username = ?",
            [username]
        );

        if (rows.length === 0)
            return res.status(400).json({ error: "User not found" });

        const user = rows[0];

        const match = await bcrypt.compare(password, user.password);
        if (!match) return res.status(400).json({ error: "Wrong password" });

        res.json({
            success: true,
            user: {
                id: user.id,
                username: user.username,
                name: user.name,
                profile_img: user.profile_img,
                favorite_tags: user.favorite_tags
            }
        });

    } catch (err) {
        console.log(err);
        res.status(500).json({ error: "Login failed" });
    }
});

export default router;
// 로그인
router.post("/login", async (req, res) => {
    try {
        const { username, password } = req.body;

        const [rows] = await db.execute(
            "SELECT * FROM users WHERE username = ?",
            [username]
        );

        if (rows.length === 0)
            return res.status(400).json({ error: "User not found" });

        const user = rows[0];

        const match = await bcrypt.compare(password, user.password);
        if (!match) return res.status(400).json({ error: "Wrong password" });

        // JWT 발급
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
                profile_img: user.profile_img,
                favorite_tags: user.favorite_tags
            }
        });

    } catch (err) {
        console.log(err);
        res.status(500).json({ error: "Login failed" });
    }
});