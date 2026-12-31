import mongoose from "mongoose";
import Project from "../models/projects/ProjectModel.js";
import Channel from "../models/projects/ChannelModel.js";
import Message from "../models/projects/MessageModel.js";
import Notification from "../models/projects/NotificationModel.js";
import TaskModel from "../models/tasks/TaskModel.js";
import Token from "../models/auth/Token.js";
import { publish } from "./events.js";

export const files = () =>
  new mongoose.mongo.GridFSBucket(mongoose.connection.db, { bucketName: "files" });

const removeFiles = async (filter) => {
  const messages = await Message.find({ ...filter, "file.id": { $exists: true } });
  await Promise.all(messages.map((m) => files().delete(m.file.id).catch(() => {})));
};

// a project with its tasks, chat, files and notifications
export const removeProjectData = async (project) => {
  await removeFiles({ project });
  await Promise.all([
    Message.deleteMany({ project }),
    Channel.deleteMany({ project }),
    TaskModel.deleteMany({ project }),
    Notification.deleteMany({ project }),
    Project.deleteOne({ _id: project }),
  ]);
};

// everything that belongs only to one person. Shared work stays: their projects
// pass to another member, and are deleted only when nobody else is in them
export const removeUserData = async (user) => {
  const projects = await Project.find({ $or: [{ members: user }, { requests: user }] });

  for (const project of projects) {
    const others = project.members.filter((m) => !m.equals(user));
    if (project.owner.equals(user)) {
      if (!others.length) {
        await removeProjectData(project._id);
        continue;
      }
      project.owner = others[0];
    }
    project.members.pull(user);
    project.requests.pull(user);
    await project.save();
    await publish(others, { type: "project", projectId: String(project._id) });
  }

  const direct = await Channel.find({ type: "dm", participants: user }).distinct("_id");
  await removeFiles({ channel: { $in: direct } });
  await Promise.all([
    Message.deleteMany({ channel: { $in: direct } }),
    Channel.deleteMany({ _id: { $in: direct } }),
    TaskModel.deleteMany({ user, project: null }),
    TaskModel.updateMany({ assignee: user }, { assignee: null }),
    Notification.deleteMany({ user }),
    Token.deleteMany({ userId: user }),
  ]);
  await publish([user], { type: "signout" });
};
