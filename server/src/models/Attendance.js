import mongoose from "mongoose";

const attendanceRecordSchema = new mongoose.Schema({
  student: { type: mongoose.Schema.Types.ObjectId, ref: "Student", required: true },
  name: { type: String, required: true },
  rollNo: { type: String, required: true },
  department: { type: String, required: true },
  section: { type: String, required: true },
  status: { type: String, enum: ["Present", "Absent"], required: true }
}, { _id: false });

const attendanceSchema = new mongoose.Schema({
  batch: { type: String, required: true, enum: ["Batch 1", "Batch 2"] },
  venue: { type: String, required: true },
  date: { type: String, required: true },
  records: { type: [attendanceRecordSchema], default: [] },
  markedBy: { type: mongoose.Schema.Types.ObjectId, ref: "Faculty" }
}, { timestamps: true });

attendanceSchema.index({ batch: 1, date: 1 }, { unique: true });

export default mongoose.model("Attendance", attendanceSchema);
