import { rateLimit } from "express-rate-limit";
import { normalizeEmail } from "../helpers/email.js";

const WINDOW = 15 * 60 * 1000;

// counts are kept in memory, so each backend instance has its own
const limit = (options) =>
  rateLimit({
    windowMs: WINDOW,
    standardHeaders: true,
    legacyHeaders: false,
    message: { message: "Too many attempts. Please wait 15 minutes and try again." },
    ...options,
  });

const perAccount = (req) => `${req.ip}|${normalizeEmail(req.body?.email)}`;

export const loginLimits = [
  // guessing one password
  limit({ limit: 10, skipSuccessfulRequests: true, keyGenerator: perAccount }),
  // trying many accounts from one place
  limit({ limit: 100, skipSuccessfulRequests: true }),
];

export const emailLimits = [
  limit({ limit: 5, keyGenerator: perAccount }),
  limit({ limit: 50 }),
];
