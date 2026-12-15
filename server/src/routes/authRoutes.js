import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import Faculty from "../models/Faculty.js";
const router = express.Router();
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ message: "Enter email and password." });
    const user = await Faculty.findOne({ email: email.toLowerCase().trim() });
    if (!user || !(await bcrypt.compare(password, user.password))) return res.status(401).json({ message: "Invalid email or password." });
    const payload = { id: user._id, email: user.email, role: user.role, assignedBatches: user.assignedBatches || [] };
    const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: "8h" });
    res.json({ token, user: { id: user._id, name: user.name, email: user.email, role: user.role, assignedBatches: user.assignedBatches || [] } });
  } catch (error) { res.status(500).json({ message: "Login failed.", error: error.message }); }
});
export default router;
