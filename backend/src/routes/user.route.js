import { Router } from "express";
import { protectRoute } from "../middleware/auth.middleware.js";
import {getFriends , getRecommendedUsers ,sendFriendRequest ,acceptFriendRequest,getFriendRequests,getOutgoingFriendRequests} from "../controllers/user.controller.js";

const userRouter = Router();
userRouter.use(protectRoute);

userRouter.get("/recommendations", getRecommendedUsers);
userRouter.get("/friends", getFriends);

userRouter.post("/send-friend-request/:id", sendFriendRequest)
userRouter.put("/friend-request/:id/accept", acceptFriendRequest);
userRouter.get("/friend-requests", getFriendRequests);
userRouter.get("/outgoing-friend-requests", getOutgoingFriendRequests);



export default userRouter;