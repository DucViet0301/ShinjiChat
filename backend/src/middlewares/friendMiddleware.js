import Conversation from "../models/Conversation.js";
import Friend from "../models/Friend.js";

const pair = (a, b) => (a < b ? [a, b] : [b, a]);
export const checkFriendship = async (req, res, next) => {
  try {
    const me = req.user._id.toString();
    const recipientId = req.body?.recipientId ?? null;
    const memberIds = req.body?.memberIds ?? [];
    if (!recipientId && memberIds.length === 0) {
      return res.status(400).json({ message: "Can cung cup recipientId hoa memberIds" });
    }
    if (recipientId) {
      const [userA, userB] = pair(me, recipientId);
      const isFriend = await Friend.findOne({ userA, userB });
      if (!isFriend) {
        return res.status(403).json({ message: "Bạn chưa kêt bạn với người này" });
      }
      next();
    }
    // todo: chat nhom
    const friendChecks = memberIds.map(async (memberId) => {
      const [userA, userB] = pair(me, memberId);
      const friend = await Friend.findOne({ userA, userB });
      return friend ? null : memberId;
    })
    const result = await Promise.all(friendChecks);
    const notFriend = result.filter(Boolean);
    if (notFriend.length > 0) {
      return res.status(403).json({ message: "Bạn chỉ có thể thêm bạn bè vào nhóm", notFriend })
    }
    next();
  } catch (error) {
    console.error("Lỗi xảy ra khi checkFriendship:", error);
    return res.status(500).json({ message: "Lỗi hệ thống" });
  }
}
export const checkGroupMembership = async (req, res, next) => {
  try {
    const { ConversationId } = req.body;
    const userId = req.user._id;
    const conversation = await Conversation.findById(ConversationId);
    if (!conversation) {
      return res.status(404).json({ message: " Không tìm thấy cuộc trò truyện" });
    }
    const isMemeber = conversation.participants.some(
      (p) => p.userId.toString() === userId.toString()
    );
    if (!isMemeber) {
      return res.status(403).json({ message: "Bạn không ở trong group này." });
    }
    req.conversation = conversation;
    next();
  } catch (error) {
    console.error("Lỗi checkGroupMembership:", error);
    return res.status(500).json({ message: "Lỗi hệ thống" });
  }
}