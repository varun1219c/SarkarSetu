import express from "express";
import cors from "cors";

import authRoutes from "./routes/authRoutes.js";
import chatRoutes from "./routes/chatRoutes.js";
import savedSchemeRoutes from "./routes/savedSchemeRoutes.js";
const app = express();

app.use(cors());

app.use(express.json());

app.get("/", (req, res) => {

    res.json({
        success: true,
        message: "Government Scheme Assistant API Running"
    });

});

app.use("/api/auth", authRoutes);
app.use("/api/chat", chatRoutes);
app.use("/api/saved-schemes", savedSchemeRoutes);

export default app;