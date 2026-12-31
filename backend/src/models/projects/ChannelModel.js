import mongoose from "mongoose";

const ChannelSchema = new mongoose.Schema(
  {
    project: { type: mongoose.Schema.ObjectId, ref: "Project", required: true },
    name: { type: String, required: true, maxLength: 60 },
    type: { type: String, enum: ["channel", "dm"], default: "channel" },
    // only used by private (dm) conversations
    participants: [{ type: mongoose.Schema.ObjectId, ref: "User" }],
  },
  { timestamps: true }
);

ChannelSchema.index({ project: 1, name: 1 }, { unique: true });

export default mongoose.model("Channel", ChannelSchema);
