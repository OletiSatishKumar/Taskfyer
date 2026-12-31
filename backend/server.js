import express from "express";
import mongoose from "mongoose";
import dotenv from "dotenv";
import cors from "cors";
import connect from "./src/db/connect.js";
import cookieParser from "cookie-parser";
import fs from "node:fs";
import errorHandler from "./src/helpers/errorhandler.js";
import originGuard from "./src/middleware/originGuard.js";
import { startEvents } from "./src/helpers/events.js";

dotenv.config();

// browsers send the origin without a trailing slash, so drop one from the setting
process.env.CLIENT_URL = process.env.CLIENT_URL?.replace(/\/+$/, "");

const port = process.env.PORT || 8000;

const app = express();

// behind a proxy (Caddy, Render) the visitor's address is in X-Forwarded-For
const proxies = process.env.TRUST_PROXY ?? (process.env.NODE_ENV === "production" ? 1 : 0);
app.set("trust proxy", Number(proxies));

// middleware
app.use(
  cors({
    origin: process.env.CLIENT_URL,
    credentials: true,
  })
);
app.use(originGuard);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

//routes
const routeFiles = fs.readdirSync("./src/routes");

for (const file of routeFiles) {
  const route = await import(`./src/routes/${file}`);
  app.use("/api/v1", route.default);
}

// errors from any route or parser end up here, so it comes last
app.use(errorHandler);

const server = async () => {
  try {
    await connect();

    // task titles used to be unique across all users; remove that old index
    await mongoose.connection
      .collection("tasks")
      .dropIndex("title_1")
      .catch(() => {}); // already gone

    await startEvents();

    app.listen(port, () => {
      console.log(`Server is running on port ${port}`);
    });
  } catch (error) {
    console.log("Failed to strt server.....", error.message);
    process.exit(1);
  }
};

server();
