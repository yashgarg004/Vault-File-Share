import User from "../../model/user.js";
import Sender from "../../model/send.js";
import { uploadToS3, deleteFromS3, getPresignedUrl } from "../../utils/S3Util.js";

const getSafeProfilePicture = async (profilePicture) => {
    if (!profilePicture?.publicId) {
        return { publicId: "", url: "" };
    }

    try {
        const freshUrl = await getPresignedUrl(profilePicture.publicId, 7 * 24 * 3600);
        return {
            publicId: profilePicture.publicId,
            url: freshUrl,
        };
    } catch (error) {
        return {
            publicId: profilePicture.publicId || "",
            url: profilePicture.url || "",
        };
    }
};

const buildPublicProfile = async (user) => {
    const safeProfilePicture = await getSafeProfilePicture(user.profilePicture);

    return {
        _id: user._id,
        userName: user.userName,
        name: user.name,
        bio: user.bio,
        gender: user.gender,
        age: user.age,
        skills: user.skills || [],
        address: {
            city: user.address?.city || "",
            state: user.address?.state || "",
            country: user.address?.country || "",
        },
        profilePicture: safeProfilePicture,
        isProfileCompleted: user.isProfileCompleted || false,
        createdAt: user.createdAt,
    };
};

const buildPrivateProfile = async (user) => {
    const safeProfilePicture = await getSafeProfilePicture(user.profilePicture);

    return {
        ...user.toObject(),
        profilePicture: safeProfilePicture,
    };
};

const editUserProfile = async (req, res) => {
    try {
        console.log("=== Profile Update Request ===");
        console.log("Fields received:", Object.keys(req.body));
        console.log("Has image:", !!req.body.profilePicture);

        const userId = req.user._id;
        const existingUser = await User.findById(userId);

        if (!existingUser) {
            return res.status(404).json({ success: false, message: "User not found" });
        }

        if (!req.body || Object.keys(req.body).length === 0) {
            return res.status(400).json({ success: false, message: "No data provided" });
        }

        const {
            userName,
            name,
            phone,
            phoneCountry,
            gender,
            age,
            bio,
            address,
            skills,
            paymentMethods,
            profilePicture: base64Image,
            removeProfilePicture,
        } = req.body;

        if (!name && !existingUser.name) {
            return res.status(400).json({ success: false, message: "Name is required" });
        }

        if (age && (parseInt(age) < 9 || parseInt(age) > 120)) {
            return res.status(400).json({
                success: false,
                message: "Age must be between 9 - 120",
            });
        }

        if (userName && userName !== existingUser.userName) {
            if (userName.length < 3) {
                return res.status(400).json({
                    success: false,
                    message: "Username must be at least 3 characters",
                });
            }

            if (!/^[a-z0-9_]+$/.test(userName)) {
                return res.status(400).json({
                    success: false,
                    message: "Username can only contain lowercase letters, numbers and underscores",
                });
            }

            const userNameExists = await User.findOne({
                userName,
                _id: { $ne: userId },
            });

            if (userNameExists) {
                return res.status(400).json({
                    success: false,
                    message: "Username already taken",
                });
            }
        }

        if (phone && phone !== existingUser.phone) {
            const phoneExists = await User.findOne({
                phone,
                _id: { $ne: userId },
            });

            if (phoneExists) {
                return res.status(400).json({
                    success: false,
                    message: "Phone number already in use",
                });
            }
        }

        let profilePictureData = existingUser.profilePicture || { publicId: "", url: "" };

        if (base64Image && base64Image.startsWith("data:image")) {
            console.log("📸 Uploading profile picture to S3...");

            if (existingUser.profilePicture?.publicId) {
                await deleteFromS3(existingUser.profilePicture.publicId);
            }

            const base64Data = base64Image.replace(/^data:image\/\w+;base64,/, "");
            const imageBuffer = Buffer.from(base64Data, "base64");
            const mimeMatch = base64Image.match(/^data:(image\/\w+);base64,/);
            const mimetype = mimeMatch ? mimeMatch[1] : "image/jpeg";
            const ext = mimetype.split("/")[1];

            const { s3Key } = await uploadToS3(
                imageBuffer,
                mimetype,
                `profile.${ext}`,
                "profile-pictures"
            );

            const url = await getPresignedUrl(s3Key, 7 * 24 * 3600);

            profilePictureData = {
                publicId: s3Key,
                url,
            };

            console.log("✅ Profile picture uploaded to S3:", s3Key);
        }

        if (removeProfilePicture && existingUser.profilePicture?.publicId) {
            await deleteFromS3(existingUser.profilePicture.publicId);
            profilePictureData = { publicId: "", url: "" };
            console.log("✅ Profile picture removed from S3");
        }

        let isProfileComplete = false;

        if (existingUser.authProvider === "local") {
            isProfileComplete = !!(
                (name || existingUser.name) &&
                (phone || existingUser.phone) &&
                (gender || existingUser.gender) &&
                (age || existingUser.age) &&
                (bio || existingUser.bio) &&
                (address?.city || existingUser.address?.city) &&
                ((skills?.length > 0) || existingUser.skills?.length > 0) &&
                ((paymentMethods?.length > 0) || existingUser.paymentMethods?.length > 0) &&
                profilePictureData?.url
            );
        } else {
            isProfileComplete = !!(
                (name || existingUser.name) &&
                (gender || existingUser.gender) &&
                (age || existingUser.age) &&
                (bio || existingUser.bio) &&
                (address?.city || existingUser.address?.city) &&
                ((skills?.length > 0) || existingUser.skills?.length > 0) &&
                profilePictureData?.url
            );
        }

        const updateData = {
            phoneCountry: phoneCountry || existingUser.phoneCountry || "IN",
            isProfileCompleted: isProfileComplete,
            profilePicture: profilePictureData,
        };

        if (name !== undefined && name.trim()) updateData.name = name.trim();
        if (userName !== undefined && userName) updateData.userName = userName.trim();
        if (phone !== undefined) updateData.phone = phone;
        if (gender !== undefined) updateData.gender = gender;
        if (age !== undefined) updateData.age = age ? parseInt(age) : undefined;
        if (bio !== undefined) updateData.bio = bio ? bio.trim() : "";
        if (address !== undefined) updateData.address = address;
        if (skills !== undefined) updateData.skills = skills;
        if (paymentMethods !== undefined) updateData.paymentMethods = paymentMethods;

        const updatedUser = await User.findByIdAndUpdate(
            userId,
            { $set: updateData },
            { new: true, runValidators: true }
        ).select("-password -verifyOTP -otpExpiry");

        console.log("✅ Profile updated successfully for:", updatedUser.userName);

        const safeUser = await buildPrivateProfile(updatedUser);

        return res.status(200).json({
            success: true,
            message: "Profile updated successfully",
            user: safeUser,
        });
    } catch (e) {
        console.error("❌ Error updating profile:", e.message);

        if (e.code === 11000) {
            const field = Object.keys(e.keyPattern)[0];
            return res.status(400).json({
                success: false,
                message: `${field} already exists`,
            });
        }

        return res.status(500).json({
            success: false,
            message: "Failed to update profile",
            error: e.message,
        });
    }
};

const getUserProfile = async (req, res) => {
    try {
        const userId = req.user._id;

        const user = await User.findById(userId).select("-password -verifyOTP -otpExpiry");

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found",
            });
        }

        const safeUser = await buildPrivateProfile(user);

        return res.status(200).json({
            success: true,
            user: safeUser,
        });
    } catch (e) {
        return res.status(500).json({
            success: false,
            message: "Unable to fetch profile",
            error: e.message,
        });
    }
};

const getProfileByUsername = async (req, res) => {
    try {
        const { userName } = req.params;

        const user = await User.findOne({ userName }).select(
            "-password -verifyOTP -otpExpiry -email -phone -paymentMethods"
        );

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found",
            });
        }

        const publicUser = await buildPublicProfile(user);

        const publicFiles = await Sender.find({
            sendBy: user._id,
            isPublic: true,
            parentFileId: null,
            fileCategory: "public_listing",
        })
            .select("transactionId demofile amount status createdAt mainfile")
            .sort({ createdAt: -1 });
        return res.status(200).json({
            success: true,
            user: publicUser,
            publicFiles,
        });
    } catch (e) {
        return res.status(500).json({
            success: false,
            message: "Unable to fetch profile",
            error: e.message,
        });
    }
};

export { editUserProfile, getUserProfile, getProfileByUsername };