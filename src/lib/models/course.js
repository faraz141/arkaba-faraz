import mongoose from "mongoose";

const QuizSchema = new mongoose.Schema({
  question: { type: String, required: true },
  options: [{ type: String, required: true }],
  correctAnswer: { type: String, required: true },
});

const CourseSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  contentUrl: { type: String, required: true },
  contentType: {
    type: String,
    enum: ["video", "podcast", "course"],
    required: true,
  },
  expirationDate: { type: Date },
  totalCEUs: { type: String, default: "1.0" },
  ethicsCEUs: { type: String, default: "0.0" },
  supervisionCEUs: { type: String, default: "0.0" },
  instructorName: { type: String, default: "Course Instructor" },
  coordinatorName: { type: String, default: "ArkABA Coordinator" },
  quiz: [
    {
      question: { type: String, required: true },
      options: [{ type: String }],
      correctAnswer: { type: String, required: true },
    },
  ],
  createdAt: { type: Date, default: Date.now },
});

export default mongoose.models.Course || mongoose.model("Course", CourseSchema);
