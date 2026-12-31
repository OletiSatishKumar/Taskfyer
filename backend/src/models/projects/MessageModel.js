import mongoose from "mongoose";

const MessageSchema = new mongoose.Schema(
  {
    project: { type: mongoose.Schema.ObjectId, ref: "Project", required: true },
    channel: { type: mongoose.Schema.ObjectId, ref: "Channel", required: true },
    user: { type: mongoose.Schema.ObjectId, ref: "User", required: true },
    text: { type: String, default: "", maxLength: 2000 },
    file: {
      id: mongoose.Schema.ObjectId,
      name: String,
      size: Number,
      type: { type: String },
    },
    // set when a task was created from this message
    task: { type: mongoose.Schema.ObjectId, ref: "Task", default: null },
  },
  { timestamps: true }
);

MessageSchema.index({ channel: 1, createdAt: -1 });

export default mongoose.model("Message", MessageSchema);
