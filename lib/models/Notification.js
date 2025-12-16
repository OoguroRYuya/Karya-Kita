import mongoose from "mongoose";

const NotificationSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  title: { type: String, required: true },
  message: { type: String },
  isRead: { type: Boolean, default: false },
  link: { type: String },
}, { timestamps: true });

export default mongoose.models.Notification ||
  mongoose.model("Notification", NotificationSchema);
