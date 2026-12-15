import express from "express";
import Attendance from "../models/Attendance.js";
import Student from "../models/Student.js";
import auth,{allowRoles} from "../middleware/auth.js";
const router=express.Router();router.use(auth,allowRoles("admin"));
router.get("/summary",async(req,res)=>{
 try{const {batch}=req.query;const filter=batch?{batch}:{};const [students,sessions]=await Promise.all([Student.find(filter).sort({name:1}),Attendance.find(filter).sort({date:1})]);const summary=students.map(s=>{let present=0,absent=0;sessions.forEach(session=>{const r=session.records.find(x=>String(x.student)===String(s._id));if(r?.status==="Present")present++;else if(r?.status==="Absent")absent++;});const total=present+absent;return{name:s.name,rollNo:s.rollNo,department:s.department,section:s.section,batch:s.batch,totalDays:total,presentDays:present,absentDays:absent,percentage:total?Number((present/total*100).toFixed(2)):0};});res.json({summary});}
 catch(e){res.status(500).json({message:"Could not generate summary."});}
});
router.get("/absentees",async(req,res)=>{
 try{const {batch,date,from,to}=req.query;const filter={};if(batch)filter.batch=batch;if(date)filter.date=date;else if(from||to){filter.date={};if(from)filter.date.$gte=from;if(to)filter.date.$lte=to;}else return res.status(400).json({message:"Choose a date or date range."});const sessions=await Attendance.find(filter).sort({date:1});const absentees=[];sessions.forEach(s=>s.records.filter(r=>r.status==="Absent").forEach(r=>absentees.push({name:r.name,rollNo:r.rollNo,department:r.department,section:r.section,batch:s.batch,date:s.date,status:"Absent"})));res.json({absentees});}
 catch(e){res.status(500).json({message:"Could not generate absentees report."});}
});
export default router;
