import express from "express"
import {getReceivePageData , markPaymentClaimed , claimPublicFile} from "../../contoller/received/receiverController.js"
import authMiddleware from "../../middleware/authMiddleware.js";

const router = express.Router();

router.get("/:accessToken",getReceivePageData);
router.post("/:accessToken/payment-claimed" ,authMiddleware, markPaymentClaimed);
router.post("/public/:transactionId/claim", authMiddleware, claimPublicFile);

export default router;