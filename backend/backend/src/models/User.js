import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true,
        },

        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
        },

        password: {
            type: String,
            required: true,
        },

        phone: {
            type: String,
            default: "",
        },

        age: Number,

        gender: {
            type: String,
            enum: ["Male", "Female", "Other"],
        },

        occupation: String,

        state: String,

        district: String,

        annualIncome: Number,

        category: {
            type: String,
            enum: ["General", "OBC", "SC", "ST", "EWS"],
        },

        isDisabled: {
            type: Boolean,
            default: false,
        },

        landHolding: Number,

        role: {
            type: String,
            default: "user",
        },
    },
    {
        timestamps: true,
    }
);

export default mongoose.model("User", userSchema);