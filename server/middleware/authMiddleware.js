import jwt from "jsonwebtoken";
import User from "../model/user.js";

const authMiddleware = async function (req, res, next) {
  try {
    // Try to get token from Authorization header first
    let token = req.headers.authorization?.split(" ")[1];

    // If not in header, try to get from cookies
    if (!token) {
      token = req.cookies?.token;
    }

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "No token provided"
      });
    }

    if (!process.env.CLIENT_SECRET_KEY) {
      console.error("⚠️ WARNING: CLIENT_SECRET_KEY not found in .env, using default (not secure for production)");
    }

    const payload = jwt.verify(token, process.env.CLIENT_SECRET_KEY);

    const user = await User.findById(payload.id || payload.userId);

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "User Not Found"
      });
    }

    req.user = user;
    next();
  } catch (err) {
    console.error("Auth middleware error:", err);
    res.status(401).json({
      success: false,
      message: "Invalid or Expired token"
    });
  };
};

  export default authMiddleware;
