import jwt from "jsonwebtoken";
import User from "../models/auth/UserModel.js";
import generateToken from "./generateToken.js";

export const setSessionCookie = (res, user) => {
  res.cookie("token", generateToken(user._id, user.tokenVersion), {
    path: "/",
    httpOnly: true,
    maxAge: 30 * 24 * 60 * 60 * 1000, // 30 days
    sameSite: "none", // cross-site access --> allow all third-party cookies
    secure: true,
  });
};

// the signed-in user, or null if the token is bad or from before a password change
export const sessionUser = async (token) => {
  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    return null;
  }
  const user = await User.findById(decoded.id).select("-password");
  return user && (decoded.version ?? 0) === (user.tokenVersion ?? 0) ? user : null;
};
