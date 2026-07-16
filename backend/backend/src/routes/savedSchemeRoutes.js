import express from "express";

import protect from "../middleware/authMiddleware.js";

import {
  saveScheme,
  getSavedSchemes,
  deleteSavedScheme,
} from "../controllers/savedSchemeController.js";

const router = express.Router();

router.post("/", protect, saveScheme);

router.get("/", protect, getSavedSchemes);

router.delete("/:id", protect, deleteSavedScheme);

export default router;