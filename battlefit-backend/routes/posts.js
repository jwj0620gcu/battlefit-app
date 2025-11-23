import express from "express";
import multer from "multer";
import { db } from "../db.js";

const router = express.Router();

// 이미지 저장 위치 + 파일명 설정
const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, "uploads/"),
    filename: (req, file, cb) =>
        cb(null, Date.now() + "-" + file.originalname),
});

const upload = multer({ storage });

// 🔥 1) CREATE POST (사진 업로드 포함)
router.post("/", upload.single("image"), async (req, res) => {
    try {
        const { exercise_type, duration, description, user_id } = req.body;
        const image_url = req.file ? `/uploads/${req.file.filename}` : null;

        await db.query(
            "INSERT INTO posts (user_id, exercise_type, duration, description, image_url) VALUES (?, ?, ?, ?, ?)",
            [user_id, exercise_type, duration, description, image_url]
        );

        res.json({ message: "Post created!" });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Failed to create post" });
    }
});

// 🔥 2) GET FEED LIST
router.get("/", async (req, res) => {
    try {
        const [rows] = await db.query(
            "SELECT * FROM posts ORDER BY created_at DESC"
        );
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: "Failed to load posts" });
    }
});

export default router;
