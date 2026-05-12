import express from "express";
import {
  sendMessage,
  getMessages,
} from "../controllers/messageController.js";
import userAuth from "../middleware/userAuth.js";

const router = express.Router();

router.post("/send", userAuth, sendMessage);
router.get("/:userId", userAuth, getMessages);

export default router;
