import mongoose from "mongoose";

const savedSchemeSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    schemeId: {
      type: String,
      required: true,
    },

    schemeName: {
      type: String,
      required: true,
    },

    category: {
      type: String,
    },

    benefits: {
      type: String,
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.model("SavedScheme", savedSchemeSchema);