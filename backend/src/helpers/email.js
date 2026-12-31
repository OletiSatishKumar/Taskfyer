import User from "../models/auth/UserModel.js";

export const EMAIL_PATTERN = /^[\w.+'%-]+@([\w-]+\.)+[\w-]{2,}$/;

export const normalizeEmail = (value) =>
  typeof value === "string" ? value.trim().toLowerCase() : "";

// ignores capitals; an exact match wins, for older accounts that differ only by case
export const findByEmail = async (value) => {
  const email = normalizeEmail(value);
  if (!email) return null;
  return (
    (await User.findOne({ email: value.trim() })) ??
    (await User.findOne({ email }).collation({ locale: "en", strength: 2 }))
  );
};
