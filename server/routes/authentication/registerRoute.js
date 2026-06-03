import express from "express";
import { registerUser } from "../../contoller/authenticationl/authContoller.js";
import authMiddleware from "../../middleware/authMiddleware.js";
import User from "../../model/user.js";

const router = express.Router();

router.post("/register", registerUser);

router.get("/me", authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }
    res.json({ success: true, user });
  } catch (error) {
    res.status(500).json({ success: false, message: "Server error" });
  }
});

export default router;
