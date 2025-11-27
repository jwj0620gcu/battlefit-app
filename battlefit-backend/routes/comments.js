import express from "express";
import db from "../db.js";
import jwt from "jsonwebtoken";

const router = express.Router();

/* JWT 인증 */
function authMiddleware(req, res, next) {
    const authHeader = req.headers.authorization;
    if (!authHeader) return res.status(401).json({ error: "No token" });

    const token = authHeader.split(" ")[1];

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded;
        next();
    } catch {
        return res.status(401).json({ error: "Invalid token" });
    }
}

/* --------------------------------------
   🔹 댓글 조회  (GET /comments?post_id=11)
-------------------------------------- */
router.get("/", async (req, res) => {
    const { post_id } = req.query;

    if (!post_id)
        return res.status(400).json({ error: "post_id is required" });

    try {
        const [rows] = await db.execute(
            `SELECT
                 c.id,
                 c.content AS text,
                 c.created_at,
                 u.name AS username,
                 u.profile_img
             FROM comments c
                      JOIN users u ON c.user_id = u.id
             WHERE c.post_id = ?
             ORDER BY c.created_at ASC`,
            [post_id]
        );

        res.json(rows);
    } catch (err) {
        console.log(err);
        res.status(500).json({ error: "Failed to fetch comments" });
    }
});

/* --------------------------------------
   🔹 댓글 작성 (POST /comments)
-------------------------------------- */
router.post("/", authMiddleware, async (req, res) => {
    const { post_id, content } = req.body;
    const user_id = req.user.id;

    if (!post_id || !content)
        return res.status(400).json({ error: "post_id and content required" });

    try {
        await db.execute(
            `INSERT INTO comments (post_id, user_id, content)
             VALUES (?, ?, ?)`,
            [post_id, user_id, content]
        );

        res.json({ success: true });
    } catch (err) {
        console.log(err);
        res.status(500).json({ error: "Failed to insert comment" });
    }
});

export default router;
