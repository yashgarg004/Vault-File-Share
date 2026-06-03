import Sender from "../../model/send.js";
import crypto from "node:crypto";
import { io } from "../../server.js";

const getReceivePageData = async (req, res) => {
  try {
    const { accessToken } = req.params;

    const accessRecord = await Sender.findOne({
      accessToken,
      isPublic: false,
      parentFileId: { $ne: null },
    }).populate("sendBy", "name email username userName");

    if (!accessRecord) {
      return res.status(404).json({
        success: false,
        message: "File access not found",
      });
    }

    const isExpired =
      accessRecord.expiryAt && new Date() > new Date(accessRecord.expiryAt);

    return res.status(200).json({
      success: true,
      data: {
        id: accessRecord._id,
        accessToken: accessRecord.accessToken,
        sender: {
          name:
            accessRecord.sendBy?.name ||
            accessRecord.sendBy?.userName ||
            accessRecord.sendBy?.username ||
            "A User",
          email: accessRecord.sendBy?.email || "",
        },
        mainfile: accessRecord.mainfile,
        demofile: accessRecord.demofile,
        amount: accessRecord.amount,
        timer: accessRecord.timer,
        expiryAt: accessRecord.expiryAt,
        paymentMethods: accessRecord.paymentMethods,
        paymentStatus: accessRecord.paymentStatus,
        status: accessRecord.status,
        downloadAllowed: accessRecord.downloadAllowed || false,
        downloadUsed: accessRecord.downloadUsed || false,
        isExpired,
        isPublic: false,
        receiver_email: accessRecord.receiver_email || null,
      },
    });
  } catch (error) {
    console.error("❌ getReceivePageData error:", error);
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to fetch file access details",
    });
  }
};

const markPaymentClaimed = async (req, res) => {
  try {
    const { accessToken } = req.params;

    const userId = req.user?.id || req.user?._id || null;
    const userEmail = req.user?.email?.toLowerCase?.() || null;

    if (!userId) {
      return res.status(401).json({
        success: false,
        requiresLogin: true,
        message: "You must be logged in to claim payment. Please sign in to continue.",
      });
    }

    const file = await Sender.findOne({
      accessToken,
      isPublic: false,
      parentFileId: { $ne: null },
      recordType: "child",
    });

    if (!file) {
      return res.status(404).json({
        success: false,
        message: "Private file not found",
      });
    }

    if (
      file.expiryAt &&
      new Date() > new Date(file.expiryAt) &&
      file.paymentStatus === "pending"
    ) {
      return res.status(410).json({
        success: false,
        message: "This access link has expired",
      });
    }

    if (file.paymentStatus === "claimed" || file.paymentStatus === "paid") {
      return res.status(200).json({
        success: true,
        alreadyClaimed: true,
        message: "Payment already marked. Waiting for sender approval.",
        data: {
          transactionId: file.transactionId,
          accessToken: file.accessToken,
          paymentStatus: file.paymentStatus,
          status: file.status,
          downloadAllowed: file.downloadAllowed,
        },
      });
    }

    file.paymentStatus = "claimed";
    file.status = "claimed";
    file.buyerUser = userId;
    if (userEmail && !file.receiver_email) {
      file.receiver_email = userEmail;
    }

    await file.save();

    io.to(`user:${file.sendBy}`).emit("files:updated", {
      type: "payment_claimed",
      transactionId: file.transactionId,
      accessToken: file.accessToken,
    });

    io.to(`access:${file.accessToken}`).emit("payment:claimed", {
      transactionId: file.transactionId,
      accessToken: file.accessToken,
      paymentStatus: file.paymentStatus,
      status: file.status,
      downloadAllowed: file.downloadAllowed,
    });

    io.to(`user:${userId}`).emit("files:updated", {
      type: "payment_claimed",
      transactionId: file.transactionId,
      accessToken: file.accessToken,
    });

    return res.status(200).json({
      success: true,
      message: "Payment marked successfully. Waiting for sender to allow download.",
      data: {
        transactionId: file.transactionId,
        accessToken: file.accessToken,
        paymentStatus: file.paymentStatus,
        status: file.status,
        downloadAllowed: file.downloadAllowed,
      },
    });
  } catch (error) {
    console.error("❌ markPaymentClaimed error:", error);
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to mark payment",
    });
  }
};

const claimPublicFile = async (req, res) => {
    try {
        const { transactionId } = req.params;
        const userId = req.user?.id || req.user?._id;
        const userEmail = req.user?.email?.toLowerCase() || null;

        if (!userId) {
            return res.status(401).json({
                success: false,
                requiresLogin: true,
                message: "You must be logged in to claim payment.",
            });
        }

        const parent = await Sender.findOne({
            transactionId,
            isPublic: true,
            parentFileId: null,
        }).populate("sendBy", "name email userName username");

        if (!parent) {
            return res.status(404).json({ success: false, message: "Public file not found" });
        }

        if (String(parent.sendBy._id) === String(userId)) {
            return res.status(400).json({ success: false, message: "You cannot purchase your own file" });
        }

        // Return existing claim if already done
        const existing = await Sender.findOne({
            parentFileId: parent._id,
            buyerUser: userId,
            recordType: "child",
        });

        if (existing) {
            return res.status(200).json({
                success: true,
                alreadyClaimed: true,
                message: "Payment already marked. Waiting for seller approval.",
                data: {
                    id: existing._id,
                    paymentStatus: existing.paymentStatus,
                    downloadAllowed: existing.downloadAllowed,
                    downloadUsed: existing.downloadUsed,
                    status: existing.status,
                },
            });
        }

        // Create child record for this buyer
        const child = await Sender.create({
            parentFileId: parent._id,
            mainfile: parent.mainfile,
            demofile: parent.demofile,
            paymentMethods: parent.paymentMethods,
            amount: parent.amount,
            timer: null,
            receiver_email: userEmail,
            sendBy: parent.sendBy._id,
            status: "claimed",
            paymentStatus: "claimed",
            buyerUser: userId,
            accessToken: crypto.randomBytes(24).toString("hex"),
            expiryAt: null,
            transactionId: `TNX${Date.now()}${Math.floor(Math.random() * 10000)}`,
            fileCategory: "public_purchase",
            isPublic: false,
            sendMode: "public",
            recordType: "child",
            downloadAllowed: false,
        });

        // Notify sender
        io.to(`user:${parent.sendBy._id}`).emit("files:updated", {
            type: "public_payment_claimed",
            transactionId: parent.transactionId,
        });

        // Notify buyer
        io.to(`user:${userId}`).emit("files:updated", {
            type: "payment_claimed",
            transactionId: child.transactionId,
        });

        // Notify public file page watchers
        io.to(`transaction:${parent.transactionId}`).emit("transaction:updated", {
            transactionId: parent.transactionId,
        });

        return res.status(201).json({
            success: true,
            message: "Payment marked. Waiting for seller to allow download.",
            data: {
                id: child._id,
                paymentStatus: child.paymentStatus,
                downloadAllowed: child.downloadAllowed,
                downloadUsed: child.downloadUsed,
                status: child.status,
            },
        });
    } catch (error) {
        console.error("❌ claimPublicFile error:", error);
        return res.status(500).json({ success: false, message: error.message || "Failed to claim file" });
    }
};

export { getReceivePageData, markPaymentClaimed, claimPublicFile };