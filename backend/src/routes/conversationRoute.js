import express from "express";
import { checkFriendship } from "../middlewares/friendMiddleware.js";
import { createdConversation, getConversation, getMessage } from "../controllers/conversationController.js";

const router = express.Router();


router.post("/", checkFriendship, createdConversation);
router.get("/", getConversation);
router.get("/:conversationId/message", getMessage);

export default router;