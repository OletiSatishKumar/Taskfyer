import mongoose from "mongoose";

const NotificationSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.ObjectId, ref: "User", required: true },
    project: { type: mongoose.Schema.ObjectId, ref: "Project", required: true },
    text: { type: String, required: true },
    link: { type: String, required: true },
    read: { type: Boolean, default: false },
  },
  { timestamps: true }
);

NotificationSchema.index({ user: 1, updatedAt: -1 });

export default mongoose.model("Notification", NotificationSchema);
