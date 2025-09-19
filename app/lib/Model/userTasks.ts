import mongoose from "mongoose";

const taskSchema = new mongoose.Schema(
  {
    text: { type: String},
    status: { type: String },
  },
  { timestamps: true }
);

const userTasks = new mongoose.Schema(
  {
    userId: { type: String },
    tasks: [taskSchema],
  },
  { timestamps: true }
);

export const UserTasks =
  mongoose.models.UserTasks || mongoose.model("UserTasks", userTasks);
