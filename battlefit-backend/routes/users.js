import express from "express";
import db from "../db.js";

const router = express.Router();

/* 🔥 반드시 최상단에 있어야 함 */
router.get("/search", async (req, res) => {
    console.log("🔥 검색 라우터 실행됨:", req.query);
    try {
        const keyword = `%${req.query.keyword}%`;

        const [rows] = await db.execute(
            `SELECT id, username, name, email, profile_img
             FROM users
             WHERE username LIKE ? OR name LIKE ?`,
            [keyword, keyword]
        );

        res.json(rows);
    } catch (err) {
        console.error("User search error:", err);
        res.status(500).json({ error: "Search failed" });
    }
});

/* 🔥 유저 상세 조회 */
router.get("/:id", async (req, res) => {
    try {
        const userId = req.params.id;

        const [rows] = await db.execute(
            `SELECT id, username, name, email, description, profile_img, favorite_tags
             FROM users
             WHERE id = ?`,
            [userId]
        );

        if (rows.length === 0) {
            return res.status(404).json({ error: "User not found" });
        }

        res.json(rows[0]);
    } catch (err) {
        console.error("User fetch error:", err);
        res.status(500).json({ error: "Failed to fetch user" });
    }
});

export default router;
