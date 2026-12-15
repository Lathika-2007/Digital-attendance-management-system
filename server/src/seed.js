import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import dotenv from "dotenv";
import Faculty from "./models/Faculty.js";
import Student from "./models/Student.js";
import Batch from "./models/Batch.js";
import Venue from "./models/Venue.js";
dotenv.config();
const sampleStudents = [
  { name: "Anitha", rollNo: "101", department: "CSE", section: "A", batch: "Batch 1" },
  { name: "Divya", rollNo: "102", department: "CSE", section: "A", batch: "Batch 1" },
  { name: "Harish", rollNo: "103", department: "IT", section: "B", batch: "Batch 1" },
  { name: "Karthik", rollNo: "104", department: "CSE", section: "B", batch: "Batch 1" },
  { name: "Priya", rollNo: "105", department: "IT", section: "B", batch: "Batch 1" },
  { name: "Arun", rollNo: "201", department: "CSE", section: "A", batch: "Batch 2" },
  { name: "Bala", rollNo: "202", department: "ECE", section: "A", batch: "Batch 2" },
  { name: "Keerthana", rollNo: "203", department: "CSE", section: "B", batch: "Batch 2" },
  { name: "Monisha", rollNo: "204", department: "IT", section: "A", batch: "Batch 2" },
  { name: "Vijay", rollNo: "205", department: "ECE", section: "B", batch: "Batch 2" }
];


async function seed(){
 try{
  await mongoose.connect(process.env.MONGO_URI);
  for(const name of ["Batch 1","Batch 2"]) await Batch.updateOne({name},{$setOnInsert:{name}},{upsert:true});
  await Venue.updateOne({name:process.env.VENUE_NAME||"Common Venue"},{$setOnInsert:{name:process.env.VENUE_NAME||"Common Venue",batches:["Batch 1","Batch 2"]}},{upsert:true});
  const adminEmail="admin@college.com";
  const admin=await Faculty.findOne({email:adminEmail});
  if(!admin) await Faculty.create({name:"System Admin",email:adminEmail,password:await bcrypt.hash("Admin@123",10),role:"admin",assignedBatches:[]});
  const facultyEmail="faculty@college.com";
  const faculty=await Faculty.findOne({email:facultyEmail});
  if(!faculty) await Faculty.create({name:"Faculty",email:facultyEmail,password:await bcrypt.hash("Faculty@123",10),role:"faculty",assignedBatches:["Batch 1","Batch 2"]});
  else {faculty.role="faculty";faculty.assignedBatches=["Batch 1","Batch 2"];await faculty.save();}
  for(const student of sampleStudents) await Student.updateOne({rollNo:student.rollNo,batch:student.batch},{$set:student},{upsert:true});
  console.log("Admin and faculty accounts are ready.");
  console.log("Admin: admin@college.com | Password: Admin@123");
  console.log("Faculty: faculty@college.com | Password: Faculty@123");
  console.log("Sample students, batches and venue inserted/updated.");
 }catch(e){console.error(e);process.exitCode=1;}finally{await mongoose.disconnect();}
}
seed();
