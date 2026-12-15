import express from "express";
import Attendance from "../models/Attendance.js";
import Student from "../models/Student.js";
import auth from "../middleware/auth.js";
const router=express.Router();router.use(auth);
function canUseBatch(req,batch){return req.user.role==="admin"||(req.user.assignedBatches||[]).includes(batch);}
router.get("/",async(req,res)=>{
 try{const {batch,date}=req.query;if(!batch||!date)return res.status(400).json({message:"Batch and date are required."});if(!canUseBatch(req,batch))return res.status(403).json({message:"This batch is not assigned to you."});res.json(await Attendance.findOne({batch,date})||null);}
 catch(e){res.status(500).json({message:"Could not load attendance."});}
});
router.get("/sessions",async(req,res)=>{
 try{const {batch}=req.query;if(batch&&!canUseBatch(req,batch))return res.status(403).json({message:"This batch is not assigned to you."});const filter=batch?{batch}:{};if(req.user.role==="faculty")filter.batch={$in:req.user.assignedBatches||[]};const sessions=await Attendance.find(filter).sort({date:-1}).limit(100);res.json(sessions.map(s=>({batch:s.batch,date:s.date,venue:s.venue,records:s.records,markedBy:s.markedBy})));}
 catch(e){res.status(500).json({message:"Could not load attendance records."});}
});
router.post("/",async(req,res)=>{
 try{const {batch,date,venue,records}=req.body;if(!batch||!date||!venue||!Array.isArray(records))return res.status(400).json({message:"Batch, venue, date and attendance records are required."});if(!canUseBatch(req,batch))return res.status(403).json({message:"This batch is not assigned to you."});
 const students=await Student.find({batch});const ids=new Set(students.map(s=>String(s._id)));if(records.length!==students.length)return res.status(400).json({message:"Attendance must be submitted for every student in this batch."});
 const cleaned=records.map(r=>{if(!ids.has(String(r.student))||!["Present","Absent"].includes(r.status))throw new Error("Invalid student or attendance status.");const s=students.find(x=>String(x._id)===String(r.student));return{student:s._id,name:s.name,rollNo:s.rollNo,department:s.department,section:s.section,status:r.status};});
 const saved=await Attendance.findOneAndUpdate({batch,date},{$set:{batch,date,venue,records:cleaned,markedBy:req.facultyId}},{new:true,upsert:true,runValidators:true});res.json({message:"Attendance saved successfully.",attendance:saved});
 }catch(e){res.status(400).json({message:e.message||"Could not save attendance."});}
});
export default router;
