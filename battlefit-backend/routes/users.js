import express from "express";
import db from "../db.js";

const router = express.Router();

// 특정 사용자 정보 조회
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
