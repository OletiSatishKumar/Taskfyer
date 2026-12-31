import mongoose from "mongoose";

const ProjectSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxLength: 60 },
    description: { type: String, default: "", maxLength: 300 },
    owner: { type: mongoose.Schema.ObjectId, ref: "User", required: true },
    // includes the owner
    members: [{ type: mongoose.Schema.ObjectId, ref: "User" }],
    // people who opened the invite link and wait for the owner
    requests: [{ type: mongoose.Schema.ObjectId, ref: "User" }],
    inviteToken: { type: String, required: true, unique: true },
  },
  { timestamps: true }
);

export default mongoose.model("Project", ProjectSchema);
