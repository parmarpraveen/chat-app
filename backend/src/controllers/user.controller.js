import User from "../models/User.js";
import FriendRequest from "../models/FriendRequest.js";
export async function getRecommendedUsers(req, res) {
  try {
    const userId = req.user._id;
    const user = req.user;

    const recommendations = await User.find({
      $and: [
        { _id: { $ne: userId } },
        { isOnBoarded: true },
        { _id: { $nin: user.friends } },
      ],
    });
    res.status(200).json(recommendations);
  } catch (error) {
    console.log("error in getRecommendation", error);
    res.status(500).json({ message: "Error fetching recommended users" });
  }
}

export async function getFriends(req, res) {
  try {
    const user = await User.findById(req.user._id)
      .select("friends")
      .populate(
        "friends",
        "username nativeLanguage learningLanguage profilePic",
      );
    res.status(200).json(user.friends);
  } catch (error) {
    console.log("error in getting friends", error);
    res.status(500).json({ message: "Error fetching friends list" });
  }
}

export async function sendFriendRequest(req, res) {
  try {
    const userId = req.user._id;
    const { id: recipientId } = req.params;
    if (userId.toString() === recipientId) {
      return res
        .status(400)
        .json({ message: "You cannot send friend request to yourself" });
    }
    const recipient = await User.findById(recipientId);
    if (!recipient) {
      return res.status(404).json({ message: "Recipient user not found" });
    }
    if (recipient.friends.includes(userId)) {
      return res
        .status(400)
        .json({ message: "You are already friends with this user" });
    }
    //check if friend request already sent from this user to this recipient
    const existingRequest = await FriendRequest.findOne({
      sender: userId,
      recipient: recipientId,
    });
    if (existingRequest) {
      return res.status(400).json({ message: "Friend request already sent" });
    }
    const friendRequest = new FriendRequest({
      sender: userId,
      recipient: recipientId,
    });

    await friendRequest.save();
    res.status(201).json({ message: "Friend request sent" });
  } catch (error) {
    console.log("error in sending friend request", error);
    res.status(500).json({ message: "Error sending friend request" });
  }
}

export async function acceptFriendRequest(req, res) {
  try {
    const userId = req.user._id;
    const { id: requestId } = req.params;
    const friendRequest = await FriendRequest.findById(requestId);
    if (!friendRequest) {
      return res.status(404).json({ message: "Friend request not found" });
    }
    console.log("accepting friend request", userId);
    console.log("friendRequest.recipient:", friendRequest.recipient.toString());
    console.log("userId:", userId.toString());
    if (friendRequest.recipient.toString() !== userId.toString()) {
      return res
        .status(401)
        .json({
          message: "You are not authorized to accept this friend request",
        });
    }
    friendRequest.status = "accepted";
    await friendRequest.save();
    //update friends list of both users
    await User.findByIdAndUpdate(friendRequest.sender, {
      $addToSet: { friends: friendRequest.recipient },
    });

    await User.findByIdAndUpdate(friendRequest.recipient, {
      $addToSet: { friends: friendRequest.sender },
    });
    res.status(200).json({ message: "Friend request accepted" });
  } catch (error) {
    console.log("error in accepting friend request", error);
    res.status(500).json({ message: "Error accepting friend request" });
  }
}

export async function getFriendRequests(req, res) {
    try {
        const friendRequests = await FriendRequest.find({
            recipient:req.user._id,
            status:"pending"
        }).populate("sender","username nativeLanguage learningLanguage profilePic");

        const acceptedRequests = await FriendRequest.find({
            sender:req.user._id,
            status:"accepted"
        }).populate("recipient","username profilePic");

        res.status(200).json({acceptedRequests,friendRequests})
    } catch (error) {
        console.log("error in getting friend requests",error);
        res.status(500).json({message:"Error getting friend requests" })
    }
}

export async function getOutgoingFriendRequests(req,res){
    try {
        const userId=req.user._id;
        const outGoingReq = await FriendRequest.find({
            sender:userId,
            status:"pending"
        }).populate("recipient","username profilePic nativeLanguage learningLanguage");
        res.status(200).json(outGoingReq)
    } catch (error) {
        console.log("error in getting outgoing friend requests",error);
        res.status(500).json({message:"Error getting outgoing friend requests" })

    }
}