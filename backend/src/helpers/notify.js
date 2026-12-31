import Notification from "../models/projects/NotificationModel.js";
import { publish } from "./events.js";

// repeated unread notifications about the same thing are merged into one
export const notify = async (userIds, { project, text, link }) => {
  for (const user of new Set(userIds.map(String))) {
    const notification = await Notification.findOneAndUpdate(
      { user, project, link, read: false },
      { text },
      { returnDocument: "after", upsert: true }
    );
    await publish([user], { type: "notification", notification });
  }
};
