import asyncHandler from "express-async-handler";
import { sessionUser } from "../helpers/session.js";

// protect middleware
export const protect = asyncHandler(async (req, res, next) => {
  const token = req.cookies.token;

  if (!token) {
    return res.status(401).json({ message: "Not authorized, please login!" });
  }

  const user = await sessionUser(token);

  if (!user) {
    return res.status(401).json({ message: "Not authorized, please login!" });
  }

  // set user in request
  req.user = user;
  next();
});

// admin middleware
export const adminMiddleware = asyncHandler(async (req, res, next) => {
  if (req.user && req.user.role === "admin") {
    return next();
  }

  return res.status(403).json({ message: "Only admins can do this!" });
});

// creator middleware
export const creatorMiddleware = asyncHandler(async (req, res, next) => {
  if (
    req.user &&
    (req.user.role === "creator" || req.user.role === "admin")
  ) {
    return next();
  }

  return res.status(403).json({ message: "Only creators can do this!" });
});

// verified middleware
export const verifiedMiddleware = asyncHandler(async (req, res, next) => {
  if (req.user && req.user.isVerified) {
    return next();
  }

  return res.status(403).json({ message: "Please verify your email address!" });
});
