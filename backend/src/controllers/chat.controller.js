import Message from "../models/Message.model.js";
import { io , getRecieverSocketId} from "../lib/socket.js";
export const getMessages = async (req, res) => {
    const { id: targetUserId } = req.params;
    const userId = req.user._id;

    try {
        const messages = await Message.find({
            $or: [
                { senderId: userId, receiverId: targetUserId },
                { senderId: targetUserId, receiverId: userId },
            ],
        }).sort({ createdAt: 1 });
        res.status(200).json(messages);
    } catch (error) {
        console.error("Error fetching messages:", error);
        res.status(500).json({ message: "An error occurred while fetching messages." });
    }

}

export const sendMessage = async (req, res) => {
    const { id: targetUserId } = req.params;
    const userId = req.user._id;
    console.log(req.body);
    const { message, image } = req.body;

    try {
        const newMessage = new Message({
            senderId: userId,
            receiverId: targetUserId,
            message,
            image,
        });
        const receiverSocketId = getRecieverSocketId(targetUserId);
        if (receiverSocketId) {
            io.to(receiverSocketId).emit("newMessage", newMessage);
        }
        await newMessage.save();
        res.status(201).json(newMessage);
    } catch (error) {
        console.error("Error sending message:", error);
        res.status(500).json({ message: "An error occurred while sending the message." });
    }
}