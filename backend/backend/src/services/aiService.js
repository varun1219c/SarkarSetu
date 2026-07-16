import axios from "axios";

export const askAI = async (message, sessionId) => {
  try {
    const response = await axios.post(
      `${process.env.AI_SERVICE_URL}/api/chat`,
      {
        message,
        session_id: sessionId,
      }
    );

    return response.data;
  } catch (error) {
    console.error("AI Service Error:", error.message);

    throw new Error("Unable to connect to AI Service");
  }
};