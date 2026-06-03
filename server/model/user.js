import mongoose from "mongoose";
const {Schema} = mongoose;

const UserSchema = new mongoose.Schema(
  {
    userName: {
      type: String,
      unique: true,
      sparse: true,
      lowercase: true,
      trim: true,
      minlength: 3,
      maxlength: 20
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true
    },
    password: {
      type: String,
      required: false
    },
    
    authProvider: {
      type: String,
      enum: ['local', 'google', 'github', 'twitter', 'instagram'],
      default: 'local'
    },
    googleId: {
      type: String,
      sparse: true,
      unique: true
    },
    githubId: {
      type: String,
      sparse: true,
      unique: true
    },
    twitterId: {
      type: String,
      sparse: true,
      unique: true
    },
    instagramId: {
      type: String,
      sparse: true,
      unique: true
    },
    
    verifyOTP: {
      type: String,
      default: ''
    },
    otpExpiry: {
      type: Date
    },
    isVerified: {
      type: Boolean,
      default: false
    },
    phone: {
      type: String,
      default: ""
    },
    phoneCountry: {
      type: String,
      default: "IN", 
      uppercase: true
    },
    isProfileCompleted: {
      type: Boolean,
      default: false,
    },
    name: {
      type: String,
      default: ""
    },
    age: {
      type: String,
      default: ""
    },
    gender: {
      type: String,
      enum: ["male", "female", "other", ""],
      default: ""
    },
    profilePicture: {
      publicId: {
        type: String,
        default: ""
      },
      url: {
        type: String,
        default: ""
      }
    },
    bio: {
      type: String,
      default: ""
    },
    address: {
      city: {
        type: String,
        default: ""
      },
      state: {
        type: String,
        default: ""
      },
      country: {
        type: String,
        default: ""
      },
      zipcode: {
        type: String,
        default: ""
      }
    },
    paymentMethods: [{
      type: {
        type: String,
        enum: ['upi', 'card', 'bank'],
        required: true
      },
      details: {
        upiId: String,
        cardNumber: String,
        cardHolderName: String,
        accountNumber: String,
        ifscCode: String,
        accountHolderName: String,
        bankName: String
      },
      isPrimary: { type: Boolean, default: false },
      createdAt: { type: Date, default: Date.now }
    }],
    skills: [String],
  }, 
  {
    timestamps: true
  }
);

UserSchema.index({ userName: 1 });
UserSchema.index({ email: 1 });
UserSchema.index({ googleId: 1 }, { sparse: true });
UserSchema.index({ githubId: 1 }, { sparse: true });
UserSchema.index({ twitterId: 1 }, { sparse: true });
UserSchema.index({ instagramId: 1 }, { sparse: true });

const User = mongoose.model("User", UserSchema);
export default User;
