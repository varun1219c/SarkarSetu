import Chat from "../models/Chat.js";
import { askAI } from "../services/aiService.js";

export const chatWithAI = async (req, res) => {
  try {
    const { message, sessionId } = req.body;

    const aiResponse = await askAI(message, sessionId);

    const chat = await Chat.create({
      user: req.user._id,
      question: message,
      answer: aiResponse.answer,
      matchedSchemes: aiResponse.matched_schemes || [],
      language: aiResponse.language,
      sessionId: aiResponse.session_id,
    });

    res.status(200).json({
      success: true,
      data: chat,
      ai: aiResponse,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const getChatHistory = async (req, res) => {
  try {
    const chats = await Chat.find({
      user: req.user._id,
    }).sort({ createdAt: -1 });

    res.json({
      success: true,
      data: chats,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};