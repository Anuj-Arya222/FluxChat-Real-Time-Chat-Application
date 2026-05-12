import express from "express";
import dotenv from "dotenv";
import connectDB from "./config/db.js";
import authrouter from "./routes/auth.routes.js";
import userrouter from "./routes/user.routes.js";
import messageRouter from "./routes/messageRoutes.js";
import cookieParser from "cookie-parser";
import cors from "cors";
import http from "http";
import { Server } from "socket.io";

dotenv.config();

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: "http://localhost:5173",
    credentials: true,
  },
});

const onlineUsers = {};

io.on("connection", (socket) => {
  console.log("User connected:", socket.id);

  socket.on("user-online", (userId) => {
    onlineUsers[userId] = socket.id;
    io.emit("online-users", Object.keys(onlineUsers));
  });

  socket.on("send-message", (messageData) => {
    const receiverSocketId = onlineUsers[messageData.receiverId];

    if (receiverSocketId) {
      io.to(receiverSocketId).emit("receive-message", messageData);
    }
  });

  socket.on("disconnect", () => {
    for (const userId in onlineUsers) {
      if (onlineUsers[userId] === socket.id) {
        delete onlineUsers[userId];
      }
    }

    io.emit("online-users", Object.keys(onlineUsers));
    console.log("User disconnected:", socket.id);
  });
});

app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
  })
);

app.use(express.json());
app.use(cookieParser());

app.use("/api/auth", authrouter);
app.use("/api/user", userrouter);
app.use("/api/messages", messageRouter);

server.listen(process.env.PORT, async () => {
  await connectDB();
  console.log(`Server running at http://localhost:${process.env.PORT}`);
});