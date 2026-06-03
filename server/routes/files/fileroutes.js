import express from "express";
import { getMyFiles , requestDownloadSession , confirmDownloadSuccess , setRecipientPermission } from "../../contoller/file/fileController.js";
import authMiddleware from "../../middleware/authMiddleware.js";

const router = express.Router();

router.get("/", authMiddleware, getMyFiles);
router.post("/:id/request-download", authMiddleware, requestDownloadSession);
router.post("/:id/confirm-download", authMiddleware, confirmDownloadSuccess);

router.patch("/recipient/:id/permission" , authMiddleware , setRecipientPermission);

export default router;