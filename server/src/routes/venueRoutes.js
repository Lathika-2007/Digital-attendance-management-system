import express from "express";
import Venue from "../models/Venue.js";
import auth from "../middleware/auth.js";
const router=express.Router();router.use(auth);
router.get("/",async(req,res)=>{try{let filter={};if(req.user.role==="faculty"){const batch=req.query.batch;if(batch&&!(req.user.assignedBatches||[]).includes(batch))return res.status(403).json({message:"This batch is not assigned to you."});filter.batches={$in:req.user.assignedBatches||[]};}res.json(await Venue.find(filter).sort({name:1}));}catch(e){res.status(500).json({message:"Could not load venues."});}});
export default router;
