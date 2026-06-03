import Sender from "../../model/send.js";
import { getPresignedUrl } from "../../utils/S3Util.js";
import { io } from "../../server.js";


const getMyFiles = async (req, res) => {
    try {
        const userId = req.user?.id || req.user?._id;
        if (!userId) return res.status(401).json({ success: false, message: "User not authenticated" });

        // Private sent files 
        const privateParents = await Sender.find({
            sendBy: userId, parentFileId: null, isPublic: false,
        }).sort({ createdAt: -1 });

        const privateChildren = privateParents.length
            ? await Sender.find({ parentFileId: { $in: privateParents.map(f => f._id) }, recordType: "child" }).sort({ createdAt: 1 })
            : [];

        const sentFiles = privateParents.map(parent => ({
            ...parent.toObject(),
            recipients: privateChildren
                .filter(c => String(c.parentFileId) === String(parent._id))
                .map(c => ({
                    _id: c._id, email: c.receiver_email, paymentStatus: c.paymentStatus,
                    downloadAllowed: c.downloadAllowed, downloadUsed: c.downloadUsed,
                    downloadedAt: c.downloadedAt, buyerUser: c.buyerUser,
                    accessToken: c.accessToken, status: c.status,
                })),
        }));

        // Public files WITH buyers 
        const publicParents = await Sender.find({
            sendBy: userId, isPublic: true, parentFileId: null,
        }).sort({ createdAt: -1 });

        const publicChildren = publicParents.length
            ? await Sender.find({ parentFileId: { $in: publicParents.map(f => f._id) }, recordType: "child" }).sort({ createdAt: 1 })
            : [];

        const publicFiles = publicParents.map(parent => ({
            ...parent.toObject(),
            buyers: publicChildren
                .filter(c => String(c.parentFileId) === String(parent._id))
                .map(c => ({
                    _id: c._id, email: c.receiver_email, buyerUser: c.buyerUser,
                    paymentStatus: c.paymentStatus, downloadAllowed: c.downloadAllowed,
                    downloadUsed: c.downloadUsed, transactionId: c.transactionId, status: c.status,
                })),
        }));

        // Received (private + public purchases) 
        const receivedFiles = await Sender.find({
            buyerUser: userId,
            fileCategory: { $in: ["private_send", "public_purchase"] },
            paymentStatus: { $in: ["claimed", "paid"] },
            parentFileId: { $ne: null },
        }).populate("sendBy", "name email").sort({ updatedAt: -1 });

        return res
            .set("Cache-Control", "no-store, no-cache, must-revalidate")
            .set("Pragma", "no-cache")
            .status(200)
            .json({ success: true, data: { sentFiles, receivedFiles, publicFiles } });

    } catch (error) {
        console.error("❌ Error fetching files:", error);
        return res.status(500).json({ success: false, message: error.message || "Failed to fetch files" });
    }
};
// request to download the file through Real time  
const requestDownloadSession = async (req, res) => {
    try {
        const userId = req.user?.id || req.user?._id;
        const userEmail = req.user?.email?.toLowerCase().trim();
        const { id } = req.params;

        const file = await Sender.findById(id);

        if (!file) {
            return res.status(404).json({
                success: false,
                message: "File not found",
            });
        }

        const isAllowedUser =
            (file.buyerUser && String(file.buyerUser) === String(userId)) ||
            (file.receiver_email && file.receiver_email === userEmail);

        if (!isAllowedUser) {
            return res.status(403).json({
                success: false,
                message: "You are not allowed to access this file",
            });
        }

        if (!["claimed", "paid"].includes(file.paymentStatus)) {
            return res.status(403).json({
                success: false,
                message: "Payment not completed for this file",
            });
        }

        if (file.downloadUsed) {
            return res.status(403).json({
                success: false,
                message: "Download already used",
            });
        }

        if (!file.downloadAllowed) {
            return res.status(403).json({
                success: false,
                message: "Download not allowed yet. Please wait for sender approval.",
            });
        }

        const s3Key = file.mainfile;
        const downloadUrl = await getPresignedUrl(s3Key, 15 * 60 , true);

        return res.status(200).json({
            success: true,
            message: "Download session created",
            data: {
                downloadUrl,
                expiresIn: 900,
            },
        });
    } catch (error) {
        console.error("❌ Error requesting download session:", error);
        return res.status(500).json({
            success: false,
            message: error.message || "Failed to create download session",
        });
    }
};
// comfirm to download 
const confirmDownloadSuccess = async (req, res) => {
    try {
        const userId = req.user?.id || req.user?._id;
        const userEmail = req.user?.email?.toLowerCase().trim();
        const { id } = req.params;

        const file = await Sender.findById(id);

        if (!file) {
            return res.status(404).json({
                success: false,
                message: "File not found",
            });
        }

        const isAllowedUser =
            (file.buyerUser && String(file.buyerUser) === String(userId)) ||
            (file.receiver_email && file.receiver_email === userEmail);

        if (!isAllowedUser) {
            return res.status(403).json({
                success: false,
                message: "You are not allowed to update this file",
            });
        }

        if (file.downloadUsed) {
            return res.status(400).json({
                success: false,
                message: "Download already confirmed",
            });
        }

        file.downloadUsed = true;
        file.downloadedAt = new Date();
        file.status = "downloaded";

        await file.save();

        io.to(`transaction:${file.transactionId}`).emit("download:confirmed", {
            transactionId: file.transactionId,
            status: "downloaded",
            downloadedAt: file.downloadedAt,
        });

        if (file.sendBy) {
            io.to(`user:${file.sendBy}`).emit("files:updated", {
                type: "download_confirmed",
                transactionId: file.transactionId,
            });
        }

        if (file.buyerUser) {
            io.to(`user:${file.buyerUser}`).emit("files:updated", {
                type: "download_confirmed",
                transactionId: file.transactionId,
            });
        }

        return res.status(200).json({
            success: true,
            message: "Download confirmed successfully",
        });
    } catch (error) {
        console.error("❌ Error confirming download:", error);
        return res.status(500).json({
            success: false,
            message: error.message || "Failed to confirm download",
        });
    }
};

const setRecipientPermission = async (req, res) => {
    try {
        const userId = req.user?.id || req.user?._id;
        const { id } = req.params;
        const { allowed } = req.body;

        if (!userId) {
            return res.status(401).json({
                success: false,
                message: "User not authenticated",
            });
        }

        const file = await Sender.findById(id);

        if (!file) {
            return res.status(404).json({
                success: false,
                message: "Recipient file not found",
            });
        }

        if (String(file.sendBy) !== String(userId)) {
            return res.status(403).json({
                success: false,
                message: "You are not allowed to update this file",
            });
        }

        if (!file.parentFileId || file.recordType !== "child") {
            return res.status(400).json({
                success: false,
                message: "Permission can only be updated for recipient child records",
            });
        }

        file.downloadAllowed = !!allowed;
        await file.save();

        io.to(`transaction:${file.transactionId}`).emit("transaction:updated", {
            transactionId: file.transactionId,
            downloadAllowed: file.downloadAllowed,
            paymentStatus: file.paymentStatus,
            status: file.status,
        });

        io.to(`user:${file.sendBy}`).emit("files:updated", {
            type: "permission_updated",
            transactionId: file.transactionId,
            childId: file._id,
            allowed: file.downloadAllowed,
        });

        if (file.buyerUser) {
            io.to(`user:${file.buyerUser}`).emit("files:updated", {
                type: "permission_updated",
                transactionId: file.transactionId,
                childId: file._id,
                allowed: file.downloadAllowed,
            });
        };

        io.to(`access:${file.accessToken}`).emit("download:confirmed", {
            transactionId: file.transactionId,
            accessToken: file.accessToken,
            downloadAllowed: file.downloadAllowed,
            paymentStatus: file.paymentStatus,
            status: file.status,
        });

        return res.status(200).json({
            success: true,
            message: `Download ${file.downloadAllowed ? "allowed" : "blocked"} successfully`,
            data: {
                id: file._id,
                transactionId: file.transactionId,
                downloadAllowed: file.downloadAllowed,
            },
        });
    } catch (error) {
        console.error("❌ Error updating recipient permission:", error);
        return res.status(500).json({
            success: false,
            message: error.message || "Failed to update permission",
        });
    }
};

export { getMyFiles, requestDownloadSession, confirmDownloadSuccess, setRecipientPermission };