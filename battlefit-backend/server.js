import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import postsRouter from "./routes/posts.js";

dotenv.config();
const app = express();

app.use(cors());
app.use(express.json());
app.use("/uploads", express.static("uploads"));

app.use("/posts", postsRouter);

app.listen(process.env.PORT, () => {
    console.log("🚀 Server running on port", process.env.PORT);
});
