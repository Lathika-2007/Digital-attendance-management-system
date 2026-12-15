import mongoose from "mongoose";
const facultySchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true },
  role: { type: String, enum: ["admin", "faculty"], default: "faculty" },
  assignedBatches: [{ type: String }]
}, { timestamps: true });
export default mongoose.model("Faculty", facultySchema);
