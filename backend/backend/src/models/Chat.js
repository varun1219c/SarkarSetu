import mongoose from "mongoose";

const chatSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    question: {
      type: String,
      required: true,
    },

    answer: {
      type: String,
      required: true,
    },

    matchedSchemes: {
  type: [mongoose.Schema.Types.Mixed],
  default: [],
},

    language: {
      type: String,
      default: "en",
    },

    sessionId: {
      type: String,
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.model("Chat", chatSchema);