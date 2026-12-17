import mongoose, { Schema, models, model } from "mongoose";

const userSchema=new Schema(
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
      trim: true,
    },

    passwordHash: {
      type: String,
      required: true,
      select: false,
    },

    role: {
      type: String,
      enum: ["STUDENT", "OFFICIAL", "ADMIN"],
      default: "STUDENT",
    },

    institutionId: {
      type: Schema.Types.ObjectId,
      ref: "Institution",
      default: null,
    },

    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);
const User=models.User||model("User",userSchema)

export default User