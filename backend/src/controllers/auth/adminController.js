import asyncHandler from "express-async-handler";
import mongoose from "mongoose";
import User from "../../models/auth/UserModel.js";
import { removeUserData } from "../../helpers/cleanup.js";

export const deleteUser = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const user = mongoose.isValidObjectId(id) && (await User.findById(id));
  if (!user) return res.status(404).json({ message: "User not found" });

  // data first, so a failure leaves the account there to try again
  await removeUserData(user._id);
  await user.deleteOne();
  res.status(200).json({ message: "User deleted successfully" });
});

// get all users
export const getAllUsers = asyncHandler(async (req, res) => {
  res.status(200).json(await User.find({}).select("-password -tokenVersion"));
});
