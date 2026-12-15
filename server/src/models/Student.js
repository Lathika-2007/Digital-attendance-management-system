import mongoose from "mongoose";
const studentSchema = new mongoose.Schema({
  name:{type:String,required:true,trim:true}, rollNo:{type:String,required:true,trim:true},
  department:{type:String,required:true,trim:true}, section:{type:String,required:true,trim:true},
  batch:{type:String,required:true,trim:true}
},{timestamps:true});
studentSchema.index({rollNo:1,batch:1},{unique:true});
export default mongoose.model("Student",studentSchema);
