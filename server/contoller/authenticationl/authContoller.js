import User from "../../model/user.js";
import bcryptjs from "bcryptjs";
import jwt from "jsonwebtoken";
import sendEmail from '../../utils/mail.js';

const registerUser = async (req, res) => {
  const { userName = "", email, password, phone = "", phoneCountry = "IN", action, otp } = req.body;
  
  try {
    // Action 1: Check userName availability
    if (action === "check-username") {
      if (!userName || userName.length < 3 || userName.length > 20) {
        return res.status(200).json({
          success: false,
          available: false,
          message: "Username must be between 3-20 characters"
        });
      }

      const usernameRegex = /^[a-zA-Z0-9_]+$/;
      if (!usernameRegex.test(userName)) {
        return res.status(200).json({
          success: false,
          available: false,
          message: "Username can only contain letters, numbers, and underscores"
        });
      }

      const existingUsername = await User.findOne({
        userName: userName.toLowerCase()
      });

      if (existingUsername) {
        return res.status(200).json({
          success: false,
          available: false,
          message: "Username is already taken"
        });
      }

      return res.status(200).json({
        success: true,
        available: true,
        message: "Username is available"
      });
    }

    // Action 2: Send OTP for email verification
    if (action === "send-otp") {
      if (!email) {
        return res.status(400).json({
          success: false,
          message: "Email is required"
        });
      }

      if (!userName || userName.length < 3 || userName.length > 20) {
        return res.status(400).json({
          success: false,
          message: "Username must be between 3-20 characters"
        });
      }

      const existingUser = await User.findOne({ email });
      if (existingUser && existingUser.isVerified) {
        return res.status(409).json({
          success: false,
          message: "Email already registered"
        });
      }

      const otpcode = Math.floor(100000 + Math.random() * 900000).toString();
      const otpexpire = new Date(Date.now() + 60 * 1000);

      if (existingUser) {
        existingUser.verifyOTP = otpcode;
        existingUser.otpExpiry = otpexpire;
        existingUser.userName = userName.toLowerCase();
        await existingUser.save();
      } else {
        await User.create({
          email,
          userName: userName.toLowerCase(),
          verifyOTP: otpcode,
          otpExpiry: otpexpire,
          isVerified: false
        });
      }

      try {
        await sendEmail(
          email,
          "Verify Your Email - PTU",
          `Hello,\n\nYour verification code is: ${otpcode}\n\nThis code is valid for 60 seconds only.\n\nIf you didn't request this, please ignore this email.`
        );
        console.log("✅ Verification OTP sent to:", email);

        return res.status(200).json({
          success: true,
          message: "Verification code sent to your email"
        });
      } catch (emailError) {
        console.error("⚠️ Failed to send OTP email:", emailError.message);
        return res.status(500).json({
          success: false,
          message: "Failed to send verification code"
        });
      }
    }

    // Action 3: Verify OTP
    if (action === "verify-otp") {
      if (!email || !otp) {
        return res.status(400).json({
          success: false,
          message: "Email and verification code are required"
        });
      }

      const user = await User.findOne({ email });

      if (!user) {
        return res.status(404).json({
          success: false,
          message: "Email not found. Please request a new code"
        });
      }

      if (!user.verifyOTP) {
        return res.status(400).json({
          success: false,
          message: "Verification code not found. Please request a new code"
        });
      }

      if (new Date() > user.otpExpiry) {
        return res.status(400).json({
          success: false,
          message: "Verification code expired. Please request a new code"
        });
      }

      if (user.verifyOTP !== otp) {
        return res.status(401).json({
          success: false,
          message: "Invalid verification code"
        });
      }

      user.isVerified = true;
      user.verifyOTP = '';
      user.otpExpiry = null;
      await user.save();

      return res.status(200).json({
        success: true,
        message: "Email verified successfully"
      });
    }

    // Action 4: Complete registration
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required"
      });
    }

    const checkUser = await User.findOne({ email });

    if (!checkUser || !checkUser.isVerified) {
      return res.status(403).json({
        success: false,
        message: "Please verify your email first"
      });
    }

    if (checkUser.password) {
      return res.status(409).json({
        success: false,
        message: "User already exists"
      });
    }

    const hashpassword = await bcryptjs.hash(password, 12);

    // Save phone and phoneCountry
    checkUser.password = hashpassword;
    checkUser.phone = phone;
    checkUser.phoneCountry = phoneCountry || "IN";
    await checkUser.save();

    const token = jwt.sign(
      {
        userId: checkUser._id,
        email: checkUser.email
      },
      process.env.CLIENT_SECRET_KEY || "CLIENT_SECRET_KEY",
      { expiresIn: "24h" }
    );

    return res.status(201).json({
      success: true,
      message: "User registered successfully",
      token,
      user: {
        id: checkUser._id,
        email: checkUser.email,
        userName: checkUser.userName,
        isProfileCompleted: false
      }
    });
  } catch (e) {
    console.log("Register error:", e);
    res.status(500).json({
      success: false,
      message: "Some error occurred"
    });
  }
};






const loginUser = async (req, res) => {
  try {
    const { email, password, otp, action } = req.body;

    if (!email) {
      return res.status(400).json({
        success: false,
        message: "Email is required",
      });
    }

    const checkUser = await User.findOne({ email });
    if (!checkUser) {
      return res.status(404).json({
        success: false,
        message: "User is not registered",
      });
    }

    // If action is "send-otp", generate and send OTP
    if (action === "send-otp") {
      const otpCode = Math.floor(100000 + Math.random() * 900000).toString();
      const otpExpiry = new Date(Date.now() + 60 * 1000); // 60 seconds

      checkUser.verifyOTP = otpCode;
      checkUser.otpExpiry = otpExpiry;
      await checkUser.save();

      try {
        await sendEmail(
          checkUser.email,
          "Your Login OTP - PTU",
          `Hello ${checkUser.name || 'User'},\n\nYour OTP for login is: ${otpCode}\n\nThis OTP is valid for 60 seconds only.\n\nIf you didn't request this, please ignore this email.`
        );
        console.log("✅ OTP sent to:", checkUser.email);

        return res.status(200).json({
          success: true,
          message: "OTP sent successfully to your email"
        });
      } catch (emailError) {
        console.error("⚠️ Failed to send OTP email:", emailError.message);
        return res.status(500).json({
          success: false,
          message: "Failed to send OTP email"
        });
      }
    }

    // If OTP is provided, verify OTP
    if (otp) {
      if (!checkUser.verifyOTP) {
        return res.status(400).json({
          success: false,
          message: "OTP not found. Please request a new OTP"
        });
      }

      // Check if OTP expired
      if (new Date() > checkUser.otpExpiry) {
        return res.status(400).json({
          success: false,
          message: "OTP expired. Please request a new OTP"
        });
      }

      // Verify OTP
      if (checkUser.verifyOTP !== otp) {
        return res.status(401).json({
          success: false,
          message: "Invalid OTP"
        });
      }

      // Clear OTP fields after successful verification
      checkUser.verifyOTP = '';
      checkUser.otpExpiry = null;
      await checkUser.save();

      // Generate token and login
      const token = jwt.sign(
        { id: checkUser._id, email: checkUser.email },
        process.env.CLIENT_SECRET_KEY || "CLIENT_SECRET_KEY",
        { expiresIn: "24h" }
      );

      return res
        .cookie("token", token, { httpOnly: true, secure: false })
        .json({
          success: true,
          message: "Logged in successfully with OTP",
          token,
          user: {
            email: checkUser.email,
          }
        });
    }

    // If password is provided, verify password (existing logic)
    if (password) {
      const isPasswordCorrect = await bcryptjs.compare(
        password,
        checkUser.password
      );
      if (!isPasswordCorrect) {
        return res.status(401).json({
          success: false,
          message: "Password is incorrect",
        });
      }

      const token = jwt.sign(
        { id: checkUser._id, email: checkUser.email },
        process.env.CLIENT_SECRET_KEY || "CLIENT_SECRET_KEY",
        { expiresIn: "24h" }
      );

      return res
        .cookie("token", token, { httpOnly: true, secure: false })
        .json({
          success: true,
          message: "Logged in successfully",
          token,
          user: {
            email: checkUser.email,
          }
        });
    }

    // If neither password nor OTP provided
    return res.status(400).json({
      success: false,
      message: "Please provide either password or OTP"
    });

  } catch (e) {
    console.log("Login error:", e);
    res.status(500).json({
      success: false,
      message: "Some error occurred",
    });
  }
};


export { registerUser, loginUser };

