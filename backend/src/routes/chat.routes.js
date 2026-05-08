import { Router } from "express";
import { protectRoute } from "../middleware/auth.middleware.js";
import { getMessages, sendMessage } from "../controllers/chat.controller.js";

const chatRouter = Router();
chatRouter.use(protectRoute);

chatRouter.get("/:id", getMessages);
chatRouter.post("/:id", sendMessage);
export default chatRouter;