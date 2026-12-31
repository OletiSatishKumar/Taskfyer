import asyncHandler from "express-async-handler";
import User from "../../models/auth/UserModel.js";
import { setSessionCookie, sessionUser } from "../../helpers/session.js";
import { findByEmail, normalizeEmail, EMAIL_PATTERN } from "../../helpers/email.js";
import { publish } from "../../helpers/events.js";
import bcrypt from "bcrypt";
import Token from "../../models/auth/Token.js";
import crypto from "node:crypto";
import hashToken from "../../helpers/hashToken.js";
import sendEmail from "../../helpers/sendEmail.js";

const validPassword = (password) => typeof password === "string" && password.length >= 6;
const SHORT_PASSWORD = "Password must be at least 6 characters";

// saves a new password and ends every session made with the old one
const setPassword = async (user, password) => {
  user.password = password;
  user.tokenVersion = (user.tokenVersion ?? 0) + 1;
  await user.save();
  await publish([user._id], { type: "signout" });
};

// emails a fresh verification link, valid for 24 hours
const sendVerification = async (user) => {
  await Token.deleteMany({ userId: user._id });
  const verificationToken = crypto.randomBytes(64).toString("hex") + user._id;

  await Token.create({
    userId: user._id,
    verificationToken: hashToken(verificationToken),
    createdAt: Date.now(),
    expiresAt: Date.now() + 24 * 60 * 60 * 1000,
  });

  await sendEmail(
    "Verify your email - Taskfyer",
    user.email,
    process.env.USER_EMAIL,
    process.env.USER_EMAIL,
    "emailVerification",
    user.name,
    `${process.env.CLIENT_URL}/verify-email?token=${verificationToken}`
  );
};

export const registerUser = asyncHandler(async (req, res) => {
  const { name, password } = req.body;
  const email = normalizeEmail(req.body.email);

  //validation
  if (typeof name !== "string" || !name.trim() || !email || !password) {
    // 400 Bad Request
    return res.status(400).json({ message: "All fields are required" });
  }

  // check password length
  if (!validPassword(password)) {
    return res.status(400).json({ message: SHORT_PASSWORD });
  }

  if (!EMAIL_PATTERN.test(email)) {
    return res.status(400).json({ message: "Enter a valid email address" });
  }

  // check if user already exists
  const userExists = await findByEmail(email);

  if (userExists) {
    // bad request
    return res.status(400).json({ message: "User already exists" });
  }

  const user = await User.create({ name, email, password, mustVerify: true });

  try {
    await sendVerification(user);
  } catch {
    // without the link the account could never be used, so undo it
    await Token.deleteMany({ userId: user._id });
    await user.deleteOne();
    return res.status(502).json({
      message: "The verification email could not be sent. Please try again later.",
    });
  }

  // no session until the email address is confirmed
  res.status(201).json({ message: "Check your email to verify your account" });
});

// user login
export const loginUser = asyncHandler(async (req, res) => {
  // get email and password from req.body
  const { email, password, newPassword } = req.body;

  // validation
  if (typeof email !== "string" || typeof password !== "string" || !email || !password) {
    // 400 Bad Request
    return res.status(400).json({ message: "All fields are required" });
  }

  // check if user exists
  const userExists = await findByEmail(email);

  // one answer for both cases, so nobody can find out who has an account
  if (!userExists) {
    return res.status(400).json({ message: "Invalid email or password" });
  }

  // check id the password match the hashed password in the database
  const isMatch = await bcrypt.compare(password, userExists.password);

  if (!isMatch) {
    // 400 Bad Request
    return res.status(400).json({ message: "Invalid email or password" });
  }

  if (userExists.mustVerify) {
    // send another link, at most once a minute
    const recent = await Token.exists({
      userId: userExists._id,
      createdAt: { $gt: Date.now() - 60 * 1000 },
    });
    try {
      if (!recent) await sendVerification(userExists);
    } catch {
      return res.status(502).json({
        message: "Your email is not verified, and the link could not be sent. Please try again later.",
      });
    }
    return res.status(403).json({
      message: "Verify your email first. We sent you a link.",
    });
  }

  // invited people choose their own password before they get a session
  if (userExists.mustChangePassword) {
    if (!newPassword) {
      return res.status(403).json({
        mustChangePassword: true,
        message: "Choose a new password to finish signing in",
      });
    }
    if (!validPassword(newPassword) || newPassword === password) {
      return res.status(400).json({
        message: "Use a new password of at least 6 characters",
      });
    }
    userExists.password = newPassword;
    userExists.mustChangePassword = false;
    userExists.isVerified = true;
    await userExists.save();
  }

  setSessionCookie(res, userExists);

  // the session token travels only in the cookie
  const { _id, role, photo, bio, isVerified, name } = userExists;
  res.status(200).json({ _id, name, email: userExists.email, role, photo, bio, isVerified });
});

// logout user
export const logoutUser = asyncHandler(async (req, res) => {
  res.clearCookie("token", {
    httpOnly: true,
    sameSite: "none",
    secure: true,
    path: "/",
  });

  res.status(200).json({ message: "User logged out" });
});

// get user
export const getUser = asyncHandler(async (req, res) => {
  // get user details from the token ----> exclude password
  const user = await User.findById(req.user._id).select("-password");

  if (user) {
    res.status(200).json(user);
  } else {
    // 404 Not Found
    res.status(404).json({ message: "User not found" });
  }
});

// update user
export const updateUser = asyncHandler(async (req, res) => {
  // get user details from the token ----> protect middleware
  const user = await User.findById(req.user._id);

  if (user) {
    const { name, bio, photo } = req.body;
    user.name = name || user.name;
    // an empty bio is a choice, so only a missing one is ignored
    if (typeof bio === "string") user.bio = bio.slice(0, 300);
    user.photo = photo || user.photo;

    const updated = await user.save();

    res.status(200).json({
      _id: updated._id,
      name: updated.name,
      email: updated.email,
      role: updated.role,
      photo: updated.photo,
      bio: updated.bio,
      isVerified: updated.isVerified,
    });
  } else {
    // 404 Not Found
    res.status(404).json({ message: "User not found" });
  }
});

// login status
export const userLoginStatus = asyncHandler(async (req, res) => {
  const token = req.cookies.token;

  if (!token || !(await sessionUser(token))) {
    return res.status(401).json({ message: "Not authorized, please login!" });
  }

  res.status(200).json(true);
});

// email verification
export const verifyEmail = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);

  // if user exists
  if (!user) {
    return res.status(404).json({ message: "User not found" });
  }

  // check if user is already verified
  if (user.isVerified) {
    return res.status(400).json({ message: "User is already verified" });
  }

  let token = await Token.findOne({ userId: user._id });

  // if token exists --> delete the token
  if (token) {
    await token.deleteOne();
  }

  // create a verification token using the user id --->
  const verificationToken = crypto.randomBytes(64).toString("hex") + user._id;

  // hast the verification token
  const hashedToken = hashToken(verificationToken);

  await new Token({
    userId: user._id,
    verificationToken: hashedToken,
    createdAt: Date.now(),
    expiresAt: Date.now() + 24 * 60 * 60 * 1000, // 24 hours
  }).save();

  // verification link
  const verificationLink = `${process.env.CLIENT_URL}/verify-email?token=${verificationToken}`;

  // send email
  const subject = "Verify your email - Taskfyer";
  const send_to = user.email;
  const reply_to = "noreply@gmail.com";
  const template = "emailVerification";
  const send_from = process.env.USER_EMAIL;
  const name = user.name;
  const url = verificationLink;

  try {
    // order matters ---> subject, send_to, send_from, reply_to, template, name, url
    await sendEmail(subject, send_to, send_from, reply_to, template, name, url);
    return res.json({ message: "Email sent" });
  } catch (error) {
    console.log("Error sending email: ", error);
    return res.status(500).json({ message: "Email could not be sent" });
  }
});

// verify user
export const verifyUser = asyncHandler(async (req, res) => {
  const { verificationToken } = req.params;

  if (!verificationToken) {
    return res.status(400).json({ message: "Invalid verification token" });
  }
  // hash the verification token --> because it was hashed before saving
  const hashedToken = hashToken(verificationToken);

  // find user with the verification token
  const userToken = await Token.findOne({
    verificationToken: hashedToken,
    // check if the token has not expired
    expiresAt: { $gt: Date.now() },
  });

  if (!userToken) {
    return res
      .status(400)
      .json({ message: "Invalid or expired verification token" });
  }

  //find user with the user id in the token
  const user = await User.findById(userToken.userId);

  if (!user) {
    return res.status(400).json({ message: "Invalid or expired verification token" });
  }

  if (user.isVerified) {
    // 400 Bad Request
    return res.status(400).json({ message: "User is already verified" });
  }

  // update user to verified
  user.isVerified = true;
  user.mustVerify = false;
  await user.save();
  await userToken.deleteOne();
  res.status(200).json({ message: "User verified" });
});

// forgot password
export const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body;

  if (typeof email !== "string" || !email) {
    return res.status(400).json({ message: "Email is required" });
  }

  // the reply is the same, and just as quick, whether or not the account exists
  res.json({ message: "If that email has an account, a reset link is on its way" });

  const user = await findByEmail(email);
  if (user) {
    await sendReset(user).catch((error) => console.log("Error sending reset email: ", error.message));
  }
});

const sendReset = async (user) => {
  // only the newest link works
  await Token.deleteMany({ userId: user._id });

  // create a reset token using the user id ---> expires in 1 hour
  const passwordResetToken = crypto.randomBytes(64).toString("hex") + user._id;

  await Token.create({
    userId: user._id,
    passwordResetToken: hashToken(passwordResetToken),
    createdAt: Date.now(),
    expiresAt: Date.now() + 60 * 60 * 1000, // 1 hour
  });

  await sendEmail(
    "Reset your password - Taskfyer",
    user.email,
    process.env.USER_EMAIL,
    "noreply@noreply.com",
    "forgotPassword",
    user.name,
    `${process.env.CLIENT_URL}/reset-password?token=${passwordResetToken}`
  );
};

// reset password
export const resetPassword = asyncHandler(async (req, res) => {
  const { resetPasswordToken } = req.params;
  const { password } = req.body;

  // checked first, so a rejected password does not use up the link
  if (!validPassword(password)) {
    return res.status(400).json({ message: SHORT_PASSWORD });
  }

  // taking the token and deleting it in one step makes the link single use
  const userToken = await Token.findOneAndDelete({
    passwordResetToken: hashToken(resetPasswordToken),
    expiresAt: { $gt: Date.now() },
  });
  const user = userToken && (await User.findById(userToken.userId));

  if (!user) {
    return res.status(400).json({ message: "Invalid or expired reset token" });
  }

  user.mustChangePassword = false;
  user.mustVerify = false;
  user.isVerified = true;
  await setPassword(user, password);

  res.status(200).json({ message: "Password reset successfully" });
});

// change password ---> user must be logged in
export const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  if (typeof currentPassword !== "string" || !currentPassword || !newPassword) {
    return res.status(400).json({ message: "All fields are required" });
  }

  if (!validPassword(newPassword)) {
    return res.status(400).json({ message: SHORT_PASSWORD });
  }

  const user = await User.findById(req.user._id);

  if (!(await bcrypt.compare(currentPassword, user.password))) {
    return res.status(400).json({ message: "Invalid password!" });
  }

  await setPassword(user, newPassword);
  // this device stays signed in
  setSessionCookie(res, user);
  res.status(200).json({ message: "Password changed successfully" });
});
