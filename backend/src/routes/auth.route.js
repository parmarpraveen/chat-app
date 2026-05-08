import {Router} from "express";

import { login, logout, signup ,onboard } from "../controllers/auth.controller.js";
import { protectRoute } from "../middleware/auth.middleware.js";
const authRouter = Router();

authRouter.post("/login", login);

authRouter.post("/logout", logout);
authRouter.post("/signup", signup);
authRouter.post("/onboard", protectRoute,onboard);

authRouter.get("/me", protectRoute, (req, res) => {
  res.status(200).json({ message: "This is a protected route", user: req.user });
});

export default authRouter;
