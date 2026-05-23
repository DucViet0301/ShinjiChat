import mongoose from "mongoose";
import mogoose from "mongoose";

const messageSchema = new mogoose.Schema(
  {
    conversationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Conversation",
      required: true,
      index: true
    },
    senderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    content: {
      type: String,
      trim: true
    },
    imgUrl: {
      type: String
    }
  },
  {
    timestamps: true
  }
);
messageSchema.index({conversationId: 1, createdAt: -1});

const Message = mongoose.model("Message", messageSchema);

export default Message;