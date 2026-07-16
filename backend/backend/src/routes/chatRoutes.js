import express from "express";

import protect from "../middleware/authMiddleware.js";

import {
  chatWithAI,
  getChatHistory,
} from "../controllers/chatController.js";

const router = express.Router();

router.post("/",protect, chatWithAI);

router.get("/history",protect, getChatHistory);

export default router;