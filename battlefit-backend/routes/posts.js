import express from "express";
import db from "../db.js";
import upload from "../middleware/upload.js";
import protect from "../middleware/auth.js";
import protectOptional from "../middleware/protectOptional.js";

const router = express.Router();
/* ===========================================================
   🟦 1) 게시글 생성
=========================================================== */
router.post("/", protect, upload.single("image"), async (req, res) => {
    try {
        const { text, exercise_type, duration } = req.body;
        const user_id = req.user.id;   // ★ 여기서 user_id 강제 결정!

        let image_url = null;
        if (req.file) {
            image_url = `/uploads/posts/${req.file.filename}`;
        }

        const sql = `
            INSERT INTO posts (user_id, text, exercise_type, duration, image_url)
            VALUES (?, ?, ?, ?, ?)
        `;

        await db.execute(sql, [
            user_id,
            text,
            exercise_type,
            duration,
            image_url
        ]);

        res.json({ success: true });
    } catch (err) {
        console.error("Post Create Error:", err);
        res.status(500).json({ error: "Post creation failed" });
    }
});

/* ===========================================================
   🟦 2) 전체 게시글 리스트 조회 (웹/모바일 공용)
=========================================================== */
router.get("/", protectOptional, async (req, res) => {
    try {
        const user_id = req.user ? req.user.id : null; // 로그인 안 했어도 가능

        const [rows] = await db.execute(`
            SELECT
                p.*,
                u.name AS username,
                u.profile_img AS user_profile_img,
                (SELECT COUNT(*) FROM likes WHERE post_id = p.id) AS like_count,
                (SELECT COUNT(*) FROM comments WHERE post_id = p.id) AS comment_count,
                (SELECT EXISTS(SELECT 1 FROM likes WHERE post_id = p.id AND user_id = ?)) AS is_liked
            FROM posts p
                     JOIN users u ON p.user_id = u.id
            ORDER BY p.created_at DESC
        `, [user_id]);

        const updatedRows = rows.map(post => ({
            ...post,
            user_profile_img: post.user_profile_img, // 프론트에서 API_URL 붙임
            image_url: post.image_url,
            is_liked: !!post.is_liked
        }));

        res.json(updatedRows);

    } catch (err) {
        console.error("Posts Fetch Error:", err);
        res.status(500).json({ error: "Failed to fetch posts" });
    }
});

/* ===========================================================
   🟦 3) 특정 유저 게시글 조회 — ★ 반드시 DELETE보다 위에 위치해야 함 ★
=========================================================== */
router.get("/user/:userId", async (req, res) => {
    try {
        const { userId } = req.params;

        const [rows] = await db.query(
            `SELECT p.*, u.username, u.name, u.profile_img AS user_profile_img
             FROM posts p
             JOIN users u ON p.user_id = u.id
             WHERE p.user_id = ?
             ORDER BY p.id DESC`,
            [userId]
        );

        res.json(rows);
    } catch (e) {
        console.error("❌ 사용자 게시글 불러오기 오류:", e);
        res.status(500).json({ error: "Server error" });
    }
});


/* ===========================================================
   🟦 4) 게시글 삭제
=========================================================== */
router.delete("/:id", async (req, res) => {
    const postId = req.params.id;

    try {
        await db.execute(`DELETE FROM posts WHERE id = ?`, [postId]);
        res.json({ success: true, message: "Post deleted" });
    } catch (err) {
        console.error("Delete Error:", err);
        res.status(500).json({ error: "Failed to delete post" });
    }
});

/* ===========================================================
   🟦 5) 게시글 수정
=========================================================== */
router.put("/:id", async (req, res) => {
    const postId = req.params.id;
    const { exercise_type, duration, text } = req.body;

    try {
        await db.execute(
            `
                UPDATE posts
                SET exercise_type = ?, duration = ?, text = ?
                WHERE id = ?
            `,
            [exercise_type, duration, text, postId]
        );

        res.json({ success: true, message: "Post updated" });
    } catch (err) {
        console.error("Update Error:", err);
        res.status(500).json({ error: "Failed to update post" });
    }
});

router.get("/trending", async (req, res) => {
    try {
        const [rows] = await db.execute(`
            SELECT p.*, u.username, u.profile_img AS user_profile_img,
                   (SELECT COUNT(*) FROM likes WHERE post_id = p.id) AS like_count
            FROM posts p
            JOIN users u ON p.user_id = u.id
            ORDER BY like_count DESC
            LIMIT 30
        `);

        res.json(rows);
    } catch (err) {
        console.error("Trending fetch error:", err);
        res.status(500).json({ error: "Failed to load trending posts" });
    }
});


export default router;
