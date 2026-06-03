import Sender from "../../model/send.js";

const getAnalytics = async (req, res) => {
  try {
    const userId = req.user?.id || req.user?._id;
    const userEmail = req.user?.email?.toLowerCase().trim();

    // Files the user LISTED/SENT (parent records only)
    const sent = await Sender.find({
      sendBy: userId,
      parentFileId: null,
    }).sort({ createdAt: -1 });

    // Files the user BOUGHT (child records where user is buyer, payment done)
    const received = await Sender.find({
      $or: [
        { buyerUser: userId },
        { receiver_email: userEmail, paymentStatus: { $in: ["claimed", "paid"] } },
      ],
      parentFileId: { $ne: null },
    })
      .populate("sendBy", "name email username")
      .sort({ createdAt: -1 });

    // Child records where OTHERS paid the current user (user is seller)
    const incomingPayments = await Sender.find({
      sendBy: userId,
      parentFileId: { $ne: null },
      recordType: "child",
      paymentStatus: { $in: ["claimed", "paid"] },
    });

    // Money user will RECEIVE — from buyers of their files
    const totalAmountReceived = incomingPayments.reduce(
      (sum, item) => sum + (item.amount || 0),
      0
    );

    // Money user has PAID — for files they bought
    const totalAmountSent = received.reduce(
      (sum, item) => sum + (item.amount || 0),
      0
    );

    return res.status(200).json({
      success: true,
      data: {
        totalSent: sent.length,
        totalReceived: received.length,
        totalAmountSent,      
        totalAmountReceived,  
        recentSent: sent.slice(0, 5),
        recentReceived: received.slice(0, 5),
      },
    });
  } catch (error) {
    console.error("❌ Analytics error:", error);
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to fetch analytics",
    });
  }
};

export default getAnalytics;