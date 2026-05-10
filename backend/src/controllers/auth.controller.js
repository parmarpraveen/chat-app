import bcrypt from "bcrypt";
import User from "../models/User.js";
import jwt from "jsonwebtoken";

const saltRounds = 10;
export async function login(req, res) {
  try {
    const { email, password } = req.body;
    if ((!email, !password)) {
      return res.status(400).json({ message: "all fields are requires" });
    }
    //find user in db
    const user = await User.findOne({ email });
    if (!user) {
      res.status(400).json({ message: "Invalid Email or Password" });
    }
    const match = await bcrypt.compare(password, user.password);

    if (match) {
      // Log in user
      const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, {
        expiresIn: "7d",
      });
      res.cookie("jwt", token, {
        maxAge: 7 * 24 * 60 * 60 * 1000,
        httpOnly: true,
        secure: false, // true in production false for testing on local
        sameSite: "lax", // strict in production lax for testing
      });

      // Return success response
      res
        .status(201)
        .json({ message: "User loggedIn successfully", user, sucess: true });
    } else {
      // Access denied
      res.status(400).json({ message: "Invalid Email or Password" });
    }

    //compare password with const
  } catch (error) {
    console.log("log in error", error);
    res.status(500).json({ message: "Internal server error" });
  }
}
export function logout(req, res) {
  res.clearCookie("jwt");
  res.status(200).json({ message: "Logged out successfully" });
}
export async function signup(req, res) {
  const { email, password, fullName } = req.body;

  try {
    if (!email || !password || !fullName) {
      return res.status(400).json({ message: "All fields are required" });
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ message: "Invalid email format" });
    }
    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: "User already exists" });
    }
    const existingUsername = await User.findOne({ username: fullName });
    // Check if username is already taken
    if (existingUsername) {
      return res.status(400).json({ message: "Username is already taken" });
    }
    if (password.length < 6) {
      return res
        .status(400)
        .json({ message: "Password must be at least 6 characters" });
    }

    // If not, create new user and save to DB
    const hash = await bcrypt.hash(password, saltRounds);
    console.log("hashed pass", hash);
    //this line executes but it give internal server error
    const randomAvatar = `https://api.dicebear.com/6.x/avataaars/svg?seed=${fullName}`;
    const newUser = new User({
      email,
      password: hash,
      username: fullName,
      profilePic: randomAvatar,
    });
    const token = jwt.sign({ userId: newUser._id }, process.env.JWT_SECRET, {
      expiresIn: "7d",
    });
    res.cookie("jwt", token, {
      maxAge: 7 * 24 * 60 * 60 * 1000,
      httpOnly: true,
      secure: true,
      sameSite: "Strict",
    });
    await newUser.save();
    // Return success response
    res
      .status(201)
      .json({ message: "User created successfully", user: newUser });
  } catch (error) {
    // Handle errors (e.g., user already exists, DB errors)
    console.error("Error during signup:", error);
    // Return error response
    res.status(500).json({ message: "Internal server error" });
  }
}

export async function onboard(req, res) {
  try {
    const { bio, location, nativeLanguage, learningLanguage,fullName } = req.body;
    const userId = req.user._id;
    const updateData = {
      bio,
      location,
      nativeLanguage,
      learningLanguage,
      isOnBoarded: true,
    };
    if (fullName) {
      updateData.username = fullName;
    }
    const updatedUser = await User.findByIdAndUpdate(
      userId,
      updateData,
      { new: true }
    );
    if (!updatedUser) {
      return res.status(404).json({ message: "User not found" });
    }
    res.status(200).json({ message: "Onboarding successful", user: updatedUser });
  } catch (error) {
    console.error("Error during onboarding:", error);
    res.status(500).json({ message: "Internal server error" });
  }
}