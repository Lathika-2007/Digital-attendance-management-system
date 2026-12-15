import express from "express";
import bcrypt from "bcryptjs";
import auth, { allowRoles } from "../middleware/auth.js";
import Student from "../models/Student.js";
import Faculty from "../models/Faculty.js";
import Batch from "../models/Batch.js";
import Venue from "../models/Venue.js";
import Attendance from "../models/Attendance.js";
const router = express.Router();
router.use(auth, allowRoles("admin"));

router.get("/students", async (req,res) => res.json(await Student.find().sort({name:1,rollNo:1})));
router.post("/students", async (req,res) => {
  try { const {name,rollNo,department,section,batch}=req.body;
    if(!name||!rollNo||!department||!section||!batch) return res.status(400).json({message:"Complete all student fields."});
    const student=await Student.create({name,rollNo,department,section,batch}); res.status(201).json(student);
  } catch(e){res.status(400).json({message:e.code===11000?"Roll number already exists in this batch.":e.message});}
});
router.put("/students/:id", async(req,res)=>{
  try { const s=await Student.findByIdAndUpdate(req.params.id,req.body,{new:true,runValidators:true}); if(!s)return res.status(404).json({message:"Student not found."}); res.json(s); }
  catch(e){res.status(400).json({message:e.code===11000?"Roll number already exists in this batch.":e.message});}
});
router.delete("/students/:id", async(req,res)=>{
  const s=await Student.findByIdAndDelete(req.params.id); if(!s)return res.status(404).json({message:"Student not found."});
  await Attendance.updateMany({},{$pull:{records:{student:s._id}}}); res.json({message:"Student deleted."});
});

router.get("/batches", async(req,res)=>res.json(await Batch.find().sort({name:1})));
router.post("/batches", async(req,res)=>{try{const b=await Batch.create({name:String(req.body.name||"").trim()});res.status(201).json(b);}catch(e){res.status(400).json({message:e.code===11000?"Batch already exists.":e.message});}});
router.put("/batches/:id", async(req,res)=>{try{const old=await Batch.findById(req.params.id);if(!old)return res.status(404).json({message:"Batch not found."});const next=String(req.body.name||"").trim();if(!next)return res.status(400).json({message:"Enter batch name."});await Promise.all([Student.updateMany({batch:old.name},{$set:{batch:next}}),Attendance.updateMany({batch:old.name},{$set:{batch:next}}),Venue.updateMany({batches:old.name},{$set:{"batches.$":next}}),Faculty.updateMany({assignedBatches:old.name},{$set:{"assignedBatches.$":next}})]);old.name=next;await old.save();res.json(old);}catch(e){res.status(400).json({message:e.code===11000?"Batch already exists.":e.message});}});
router.delete("/batches/:id", async(req,res)=>{const b=await Batch.findById(req.params.id);if(!b)return res.status(404).json({message:"Batch not found."});const count=await Student.countDocuments({batch:b.name});if(count)return res.status(400).json({message:"Move or delete this batch's students before deleting the batch."});await Batch.findByIdAndDelete(b._id);await Venue.updateMany({},{$pull:{batches:b.name}});await Faculty.updateMany({},{$pull:{assignedBatches:b.name}});res.json({message:"Batch deleted."});});

router.get("/venues", async(req,res)=>res.json(await Venue.find().sort({name:1})));
router.post("/venues", async(req,res)=>{try{const v=await Venue.create({name:String(req.body.name||"").trim(),batches:req.body.batches||[]});res.status(201).json(v);}catch(e){res.status(400).json({message:e.code===11000?"Venue already exists.":e.message});}});
router.put("/venues/:id", async(req,res)=>{try{const v=await Venue.findByIdAndUpdate(req.params.id,{name:req.body.name,batches:req.body.batches||[]},{new:true,runValidators:true});if(!v)return res.status(404).json({message:"Venue not found."});res.json(v);}catch(e){res.status(400).json({message:e.message});}});
router.delete("/venues/:id", async(req,res)=>{const v=await Venue.findByIdAndDelete(req.params.id);if(!v)return res.status(404).json({message:"Venue not found."});res.json({message:"Venue deleted."});});

router.get("/faculty", async(req,res)=>res.json(await Faculty.find({role:"faculty"}).select("-password").sort({name:1})));
router.post("/faculty", async(req,res)=>{try{const {name,email,password,assignedBatches=[]}=req.body;if(!name||!email||!password)return res.status(400).json({message:"Enter name, email and password."});const user=await Faculty.create({name,email,password:await bcrypt.hash(password,10),role:"faculty",assignedBatches});res.status(201).json({id:user._id,name:user.name,email:user.email,assignedBatches:user.assignedBatches});}catch(e){res.status(400).json({message:e.code===11000?"Email already exists.":e.message});}});
router.put("/faculty/:id", async(req,res)=>{try{const updates={name:req.body.name,email:req.body.email,assignedBatches:req.body.assignedBatches||[]};if(req.body.password)updates.password=await bcrypt.hash(req.body.password,10);const u=await Faculty.findOneAndUpdate({_id:req.params.id,role:"faculty"},updates,{new:true,runValidators:true}).select("-password");if(!u)return res.status(404).json({message:"Faculty not found."});res.json(u);}catch(e){res.status(400).json({message:e.message});}});
router.delete("/faculty/:id", async(req,res)=>{const u=await Faculty.findOneAndDelete({_id:req.params.id,role:"faculty"});if(!u)return res.status(404).json({message:"Faculty not found."});res.json({message:"Faculty deleted."});});
export default router;
