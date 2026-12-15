import express from "express";
import Student from "../models/Student.js";
import auth, { allowRoles } from "../middleware/auth.js";
const router=express.Router();router.use(auth);
router.get("/",async(req,res)=>{
  try { const batch=req.query.batch; if(req.user.role==="faculty" && batch && !(req.user.assignedBatches||[]).includes(batch)) return res.status(403).json({message:"This batch is not assigned to you."});
    const filter={};if(batch)filter.batch=batch;if(req.user.role==="faculty"){if(batch&&!(req.user.assignedBatches||[]).includes(batch))return res.status(403).json({message:"This batch is not assigned to you."});filter.batch=batch?batch:{$in:req.user.assignedBatches||[]};}
    res.json(await Student.find(filter).sort({name:1,rollNo:1}));
  }catch(e){res.status(500).json({message:"Could not load students."});}
});
export default router;
