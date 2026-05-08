import dotenv from "dotenv";
dotenv.config();
import express from "express";
import cookieParser from "cookie-parser";
import authRouter from "./src/routes/auth.route.js";
import userRouter from "./src/routes/user.route.js";
import { connectDB } from "./src/lib/db.js";
import chatRouter from "./src/routes/chat.routes.js";
import cors from "cors";
import { io, server, app } from "./src/lib/socket.js";

const corsOptions = {
  origin: "http://localhost:5173",
  credentials: true,
};

const PORT = process.env.PORT || 5001;

app.use(cors(corsOptions));
app.use(express.json());
app.use(cookieParser());
app.use("/api/auth", authRouter);

app.use("/api/user", userRouter);
app.use("/api/chat", chatRouter);

server.listen(PORT, () => {
  console.log("listening on port", PORT);
    connectDB();
});
