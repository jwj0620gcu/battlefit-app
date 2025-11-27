import jwt from "jsonwebtoken";
import db from "../db.js";

export default async function protectOptional(req, res, next) {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader) {
            req.user = null;  // 로그인 안 한 경우
            return next();
        }

        const token = authHeader.split(" ")[1];
        if (!token) {
            req.user = null;
            return next();
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        const [rows] = await db.execute(
            "SELECT * FROM users WHERE id = ?",
            [decoded.id]
        );

        if (rows.length === 0) {
            req.user = null;
        } else {
            req.user = rows[0];  // 로그인한 유저 정보
        }

        next();
    } catch (err) {
        req.user = null;
        return next();
    }
}
