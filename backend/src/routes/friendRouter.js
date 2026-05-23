import express from "express";
import { acceptFriendRequest, declinetFriendRequest, getAllFriends, getFriendRequest, sendFriendRequest } from "../controllers/friendController.js";
const router = express.Router();

router.post("/requests", sendFriendRequest);
router.post("/requests/:requestId/accept", acceptFriendRequest);
router.post("/requests/:requestId/decline", declinetFriendRequest);

router.get("", getAllFriends);
router.get("/requests", getFriendRequest);


export default router;