// Live updates over server-sent events. Events are written to a capped MongoDB
// collection that every backend instance tails, so any number of servers can
// share the same database.
import mongoose from "mongoose";

const COLLECTION = "events";
const streams = new Map(); // userId -> Set of open responses

const deliver = ({ users, event }) => {
  const data = `data: ${JSON.stringify(event)}\n\n`;
  users.forEach((user) =>
    streams.get(user)?.forEach((res) => {
      res.write(data);
      // drop the stream; a browser that is still signed in reconnects
      if (event.type === "signout") res.end();
    })
  );
};

const tail = async () => {
  const collection = mongoose.connection.collection(COLLECTION);
  // skip whatever was there before we started listening
  const [last] = await collection.find().sort({ $natural: -1 }).limit(1).toArray();
  let skipping = Boolean(last);

  try {
    const cursor = collection.find({}, { tailable: true, awaitData: true });
    for await (const doc of cursor) {
      if (!skipping) deliver(doc);
      else if (doc._id.equals(last._id)) skipping = false;
    }
  } catch (error) {
    console.log("Live update listener stopped:", error.message);
  }
  setTimeout(() => tail().catch(console.log), 1000);
};

export const startEvents = async () => {
  const db = mongoose.connection.db;
  try {
    await db.createCollection(COLLECTION, { capped: true, size: 5 * 1024 * 1024 });
  } catch (error) {
    if (error.codeName !== "NamespaceExists") throw error;
  }
  // a tailable cursor closes at once on an empty collection
  await db.collection(COLLECTION).insertOne({ users: [], event: { type: "start" } });
  tail().catch(console.log);
};

export const publish = async (userIds, event) => {
  try {
    await mongoose.connection.collection(COLLECTION).insertOne({
      users: userIds.map(String),
      event: JSON.parse(JSON.stringify(event)),
    });
  } catch (error) {
    console.log("Could not publish a live update:", error.message);
  }
};

export const subscribe = (req, res) => {
  const userId = String(req.user._id);
  res.writeHead(200, {
    "Content-Type": "text/event-stream",
    "Cache-Control": "no-cache",
    Connection: "keep-alive",
  });
  res.write("retry: 3000\n\n");

  if (!streams.has(userId)) streams.set(userId, new Set());
  streams.get(userId).add(res);

  const ping = setInterval(() => res.write(": ping\n\n"), 25000);
  req.on("close", () => {
    clearInterval(ping);
    streams.get(userId)?.delete(res);
  });
};
