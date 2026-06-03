import dotenv from "dotenv";
dotenv.config();

import mongoose from "mongoose";
import express from "express";
import cookieParser from "cookie-parser";
import cors from "cors";
import { createServer } from "http";
import { Server } from "socket.io";

import authRoutes from './routes/authentication/loginroute.js';
import registerRoutes from './routes/authentication/registerRoute.js';
import uploadRoutes from './routes/uploads/uploadsRoute.js';
import receiveRoute from './routes/receive/receiveRoute.js';
import profileroute from './routes/profile/profileroute.js';
import passport from "./config/passport.js";
import oauthRoutes from "./routes/authentication/outhroutes.js";
import analyticsroutes from "./routes/analytics/analyticsroutes.js";
import fileroutes from "./routes/files/fileroutes.js";
// import './jobs/cronJobs.js';


// Connect to MongoDB
mongoose.connect(process.env.MONGO_URL)
.then(() => {
    console.log("Connected to MongoDB");
})
.catch((err) => {
    console.log("MongoDB Connection Error:", err);
});

const app = express();
app.set('etag' , false);
const port = process.env.PORT || 3000;

// ─── Create HTTP server ───────────────────────────────────
const server = createServer(app);

// ─── Attach Socket.IO to server ───────────────────────────
const io = new Server(server, {
    cors: {
        origin: process.env.FRONTEND_URL,
        methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
        credentials: true,
    },
});

// ─── Socket events ────────────────────────────────────────
io.on("connection", (socket) => {
  console.log("🔌 Socket connected:", socket.id);

  socket.on("join_transaction", (transactionId) => {
    socket.join(`transaction:${transactionId}`);
    console.log(`📦 Socket ${socket.id} joined room: transaction:${transactionId}`);
  });

  socket.on("join_user", (userId) => {
    socket.join(`user:${userId}`);
    console.log(`👤 Socket ${socket.id} joined room: user:${userId}`);
  });

  socket.on("join_access", (accessToken) => {
    socket.join(`access:${accessToken}`);
    console.log(`🔑 Socket ${socket.id} joined room: access:${accessToken}`);
  });

  socket.on("disconnect", () => {
    console.log("❌ Socket disconnected:", socket.id);
  });
});

// CORS configuration
app.use(
    cors({
        origin: process.env.FRONTEND_URL,
        methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
        allowedHeaders: ['Content-Type', 'Authorization', 'Cache-Control', 'Expires', 'Pragma'],
        credentials: true,
    })
);

// Middleware
app.use(cookieParser());
app.use(express.json());
app.use(passport.initialize());

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/auth", registerRoutes);
app.use("/api/auth", oauthRoutes);
app.use("/api/uploads", uploadRoutes);
app.use("/api/receive", receiveRoute);
app.use("/api/profile", profileroute);
app.use("/api/analytics", analyticsroutes);
app.use("/api/files", fileroutes);




// Health check route
app.get("/", (req, res) => {
    res.json({ message: "Server is running" });
});

// ─── IMPORTANT: use server.listen, not app.listen ─────────
server.listen(port, () => console.log(`Server listening on port ${port}`));

// ─── Export io so controllers can emit events ─────────────
export { io };