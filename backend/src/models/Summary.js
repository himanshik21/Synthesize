import mongoose from "mongoose";

const { Schema } = mongoose;

const MessageSchema = new Schema({
  role: { type: String, enum: ["user", "assistant"], required: true },
  content: { type: String, required: true },
  createdAt: { type: Date, default: Date.now },
}, { _id: false });

const SummarySchema = new Schema({
  clientId: { type: String, required: true, index: true },
  title: { type: String, default: "Untitled" },
  pinned: { type: Boolean, default: false },
  source: {
    type: { type: String },
    url: String, fileName: String, title: String, author: String, siteName: String,
    thumbnail: String, wordCount: Number, truncated: Boolean,
  },
  options: {
    length: String, audience: String, language: String, focus: String, extras: [String],
  },
  result: { type: Schema.Types.Mixed },
  context: { type: String, select: false }, // source text kept for follow-up chat
  chat: { type: [MessageSchema], default: [] },
}, { timestamps: true });

SummarySchema.index({ clientId: 1, pinned: -1, createdAt: -1 });
SummarySchema.index({ title: "text", "result.tldr": "text", "result.tags": "text" });

export const Summary = mongoose.model("Summary", SummarySchema);
