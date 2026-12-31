import crypto from "node:crypto";
import asyncHandler from "express-async-handler";
import mongoose from "mongoose";
import Project from "../../models/projects/ProjectModel.js";
import Channel from "../../models/projects/ChannelModel.js";
import Message from "../../models/projects/MessageModel.js";
import Notification from "../../models/projects/NotificationModel.js";
import User from "../../models/auth/UserModel.js";
import { findByEmail, normalizeEmail, EMAIL_PATTERN } from "../../helpers/email.js";
import TaskModel from "../../models/tasks/TaskModel.js";
import { publish } from "../../helpers/events.js";
import { notify } from "../../helpers/notify.js";
import sendEmail from "../../helpers/sendEmail.js";
import { files, removeProjectData } from "../../helpers/cleanup.js";

const PERSON = "name email";
const newToken = () => crypto.randomBytes(24).toString("hex");
const clean = (value) => (typeof value === "string" ? value.trim() : "");

const fail = (res, status, message) => res.status(status).json({ message });

const MAX_FILE = 10 * 1024 * 1024;
const PAGE = 50;

// send a live update about a project to the given people (default: all members)
const announce = (project, event, users = project.members) =>
  publish(users, { ...event, projectId: String(project._id) });

const canSee = (channel, userId) =>
  channel.type !== "dm" || channel.participants.some((p) => p.equals(userId));

// who may receive what happens in a channel
const audience = (project, channel) =>
  channel.type !== "dm"
    ? project.members
    : channel.participants.filter((p) => project.members.some((m) => m.equals(p)));

const withDetails = [
  { path: "user", select: PERSON },
  { path: "task", select: "title completed" },
];

// loads req.project, only for members
export const requireMember = asyncHandler(async (req, res, next) => {
  const { projectId } = req.params;
  const project =
    mongoose.isValidObjectId(projectId) &&
    (await Project.findOne({ _id: projectId, members: req.user._id }));

  if (!project) return fail(res, 404, "Project not found");

  req.project = project;
  req.isOwner = project.owner.equals(req.user._id);
  next();
});

export const requireOwner = (req, res, next) =>
  req.isOwner ? next() : fail(res, 403, "Only the project owner can do this");

/* ---------- projects ---------- */

export const listProjects = asyncHandler(async (req, res) => {
  const projects = await Project.find({ members: req.user._id })
    .select("name description owner members")
    .sort({ createdAt: -1 });
  res.json(projects);
});

export const createProject = asyncHandler(async (req, res) => {
  const name = clean(req.body.name);
  if (!name || name.length > 60) {
    return fail(res, 400, "Project name must be 1 to 60 characters");
  }

  const project = await Project.create({
    name,
    description: clean(req.body.description).slice(0, 300),
    owner: req.user._id,
    members: [req.user._id],
    inviteToken: newToken(),
  });
  await Channel.create({ project: project._id, name: "general" });

  res.status(201).json(project);
});

export const getProject = asyncHandler(async (req, res) => {
  const project = await req.project.populate([
    { path: "members", select: PERSON },
    { path: "requests", select: PERSON },
  ]);
  const channels = await Channel.find({
    project: project._id,
    $or: [{ type: { $ne: "dm" } }, { participants: req.user._id }],
  }).sort({ createdAt: 1 });

  res.json({
    _id: project._id,
    name: project.name,
    description: project.description,
    owner: project.owner,
    members: project.members,
    channels,
    isOwner: req.isOwner,
    inviteToken: req.isOwner ? project.inviteToken : undefined,
    requests: req.isOwner ? project.requests : [],
  });
});

// only the fields that were sent are changed
export const updateProject = asyncHandler(async (req, res) => {
  const { name, description } = req.body;
  if (name !== undefined) {
    const next = clean(name);
    if (!next || next.length > 60) {
      return fail(res, 400, "Project name must be 1 to 60 characters");
    }
    req.project.name = next;
  }
  if (description !== undefined) {
    req.project.description = clean(description).slice(0, 300);
  }
  await req.project.save();
  await announce(req.project, { type: "project" });
  res.json({ name: req.project.name, description: req.project.description });
});

export const deleteProject = asyncHandler(async (req, res) => {
  await removeProjectData(req.project._id);
  await announce(req.project, { type: "project" });
  res.json({ message: "Project deleted" });
});

export const resetInvite = asyncHandler(async (req, res) => {
  req.project.inviteToken = newToken();
  await req.project.save();
  res.json({ inviteToken: req.project.inviteToken });
});

// the owner removes someone, or a member leaves
export const removeMember = asyncHandler(async (req, res) => {
  const { userId } = req.params;
  const leaving = req.user._id.equals(userId);

  if (!leaving && !req.isOwner) {
    return fail(res, 403, "Only the project owner can remove people");
  }
  if (req.project.owner.equals(userId)) {
    return fail(res, 400, "The owner can't leave. Delete the project instead");
  }
  if (!req.project.members.some((m) => m.equals(userId))) {
    return fail(res, 404, "Not a member of this project");
  }

  req.project.members.pull(userId);
  await req.project.save();
  await TaskModel.updateMany(
    { project: req.project._id, assignee: userId },
    { assignee: null }
  );
  await Notification.deleteMany({ project: req.project._id, user: userId });

  // the removed person is told too, so their screen lets go of the project
  await announce(req.project, { type: "project" }, [...req.project.members, userId]);
  await announce(req.project, { type: "tasks" });
  res.json({ message: "Member removed" });
});

/* ---------- invitations ---------- */

const findByInvite = (token) =>
  Project.findOne({ inviteToken: String(token) });

export const getInvite = asyncHandler(async (req, res) => {
  const project = await findByInvite(req.params.token);
  if (!project) return fail(res, 404, "This invite link is no longer valid");

  const has = (list) => list.some((id) => id.equals(req.user._id));
  await project.populate("owner", "name");
  res.json({
    projectId: project._id,
    name: project.name,
    description: project.description,
    invitedBy: project.owner?.name,
    alreadyMember: has(project.members),
    pending: has(project.requests),
  });
});

const sendInvitation = (req, person, password) =>
  sendEmail(
    `${req.user.name} invited you to ${req.project.name}`,
    person.email,
    process.env.USER_EMAIL,
    req.user.email,
    "invitation",
    person.name,
    `${process.env.CLIENT_URL}/login`,
    { invitedBy: req.user.name, project: req.project.name, email: person.email, password }
  );

// the owner adds someone by email; new people get an account and a temporary password
export const inviteMember = asyncHandler(async (req, res) => {
  const name = clean(req.body.name);
  const email = normalizeEmail(req.body.email);
  if (!name || name.length > 60) return fail(res, 400, "Enter a name (up to 60 characters)");
  if (!EMAIL_PATTERN.test(email)) {
    return fail(res, 400, "Enter a valid email address");
  }

  let person = await findByEmail(email);
  const member = person && req.project.members.some((id) => id.equals(person._id));
  // nothing to resend to someone who already has their own password
  if (member && !person.mustChangePassword) {
    return fail(res, 400, "That person is already in this project");
  }

  const isNew = !person;
  // a password is only ever generated for an account made by an invitation and
  // not used yet; one that somebody chose is never replaced
  const needsPassword = isNew || person.mustChangePassword;
  const password = needsPassword ? crypto.randomBytes(9).toString("base64url") : undefined;
  if (isNew) {
    person = await User.create({ name, email, password, mustChangePassword: true });
  }

  let emailed = true;
  try {
    await sendInvitation(req, person, password);
  } catch {
    // never leave someone with a password they were not told
    if (password) {
      if (isNew) await User.deleteOne({ _id: person._id });
      return fail(res, 502, "The invitation email could not be sent. Please try again later.");
    }
    emailed = false;
  }

  // a repeated invitation replaces the temporary password
  if (password && !isNew) {
    person.password = password;
    await person.save();
  }

  req.project.members.addToSet(person._id);
  req.project.requests.pull(person._id);
  await req.project.save();
  await announce(req.project, { type: "project" });
  await notify([person._id], {
    project: req.project._id,
    text: `${req.user.name} added you to ${req.project.name}`,
    link: `/projects/${req.project._id}`,
  });
  res.status(201).json({
    message: emailed ? `Invitation sent to ${email}` : `${person.name} was added, but the email could not be sent`,
  });
});

// accepting only asks to join; the owner has the last word
export const acceptInvite = asyncHandler(async (req, res) => {
  const project = await findByInvite(req.params.token);
  if (!project) return fail(res, 404, "This invite link is no longer valid");

  if (project.members.some((id) => id.equals(req.user._id))) {
    return res.json({ projectId: project._id, status: "member" });
  }

  await Project.updateOne(
    { _id: project._id },
    { $addToSet: { requests: req.user._id } }
  );
  await announce(project, { type: "project" }, [project.owner]);
  await notify([project.owner], {
    project: project._id,
    text: `${req.user.name} wants to join ${project.name}`,
    link: `/projects/${project._id}`,
  });
  res.json({ projectId: project._id, status: "pending" });
});

export const answerRequest = asyncHandler(async (req, res) => {
  const { userId } = req.params;
  if (!req.project.requests.some((id) => id.equals(userId))) {
    return fail(res, 404, "That request no longer exists");
  }

  const approve = req.body.approve === true;
  req.project.requests.pull(userId);
  if (approve) req.project.members.addToSet(userId);
  await req.project.save();

  await announce(req.project, { type: "project" });
  if (approve) {
    await notify([userId], {
      project: req.project._id,
      text: `You're now a member of ${req.project.name}`,
      link: `/projects/${req.project._id}`,
    });
  }
  res.json({ message: approve ? "Approved" : "Declined" });
});

/* ---------- tasks ---------- */

const findTasks = (query) =>
  TaskModel.find(query).populate("assignee", PERSON).sort({ createdAt: -1 });

// returns the fields that were sent and valid, or an error message
const readTask = (body, project) => {
  const data = {};

  if (body.title !== undefined) {
    data.title = clean(body.title);
    if (!data.title || data.title.length > 150) {
      return { error: "Title must be 1 to 150 characters" };
    }
  }
  if (body.description !== undefined) {
    data.description = clean(body.description).slice(0, 2000);
  }
  if (body.priority !== undefined) {
    if (!["low", "medium", "high"].includes(body.priority)) {
      return { error: "Unknown priority" };
    }
    data.priority = body.priority;
  }
  if (body.dueDate !== undefined) {
    const date = body.dueDate ? new Date(body.dueDate) : null;
    if (date && Number.isNaN(date.getTime())) return { error: "Invalid date" };
    data.dueDate = date;
  }
  if (body.assignee !== undefined) {
    data.assignee = body.assignee || null;
    if (data.assignee && !project.members.some((m) => m.equals(data.assignee))) {
      return { error: "You can only assign members of this project" };
    }
  }
  if (body.completed !== undefined) data.completed = body.completed === true;
  if (body.status !== undefined) {
    if (!["active", "in_progress"].includes(body.status)) return { error: "Unknown status" };
    data.status = body.status;
  }

  return { data };
};

export const listTasks = asyncHandler(async (req, res) => {
  res.json(await findTasks({ project: req.project._id }));
});

const notifyAssignee = async (req, task) => {
  if (!task.assignee || req.user._id.equals(task.assignee)) return;
  await notify([task.assignee], {
    project: req.project._id,
    text: `${req.user.name} assigned you "${task.title}"`,
    link: `/projects/${req.project._id}?view=tasks&task=${task._id}`,
  });
};

export const createProjectTask = asyncHandler(async (req, res) => {
  const { data, error } = readTask(req.body, req.project);
  if (error) return fail(res, 400, error);
  if (!data.title) return fail(res, 400, "Title is required");

  const task = await TaskModel.create({
    dueDate: null,
    ...data,
    user: req.user._id,
    project: req.project._id,
  });

  const { messageId } = req.body;
  if (mongoose.isValidObjectId(messageId)) {
    const source = await Message.findOne({ _id: messageId, project: req.project._id });
    const channel = source && (await Channel.findById(source.channel));
    // private messages stay private, so they are never linked to project tasks
    if (channel && channel.type !== "dm") {
      source.task = task._id;
      await source.save();
      await source.populate(withDetails);
      await announce(req.project, { type: "message", message: source });
    }
  }

  await notifyAssignee(req, task);
  await announce(req.project, { type: "tasks" });
  res.status(201).json(task);
});

export const updateProjectTask = asyncHandler(async (req, res) => {
  const { data, error } = readTask(req.body, req.project);
  if (error) return fail(res, 400, error);

  const filter = { _id: req.params.taskId, project: req.project._id };
  const before =
    mongoose.isValidObjectId(req.params.taskId) && (await TaskModel.findOne(filter));
  if (!before) return fail(res, 404, "Task not found");

  const task = await TaskModel.findOneAndUpdate(filter, data, { returnDocument: "after" });

  if (String(task.assignee) !== String(before.assignee)) {
    await notifyAssignee(req, task);
  }
  await announce(req.project, { type: "tasks" });
  res.json(task);
});

export const deleteProjectTask = asyncHandler(async (req, res) => {
  const task =
    mongoose.isValidObjectId(req.params.taskId) &&
    (await TaskModel.findOneAndDelete({
      _id: req.params.taskId,
      project: req.project._id,
    }));
  if (!task) return fail(res, 404, "Task not found");

  await Message.updateMany({ task: task._id }, { task: null });
  await announce(req.project, { type: "tasks" });
  res.json({ message: "Task deleted" });
});

/* ---------- channels and messages ---------- */

export const createChannel = asyncHandler(async (req, res) => {
  const name = clean(req.body.name)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 30);
  if (!name) return fail(res, 400, "Use letters or numbers in the name");

  if (await Channel.exists({ project: req.project._id, name })) {
    return fail(res, 400, `#${name} already exists`);
  }

  const channel = await Channel.create({ project: req.project._id, name });
  await announce(req.project, { type: "project" });
  res.status(201).json(channel);
});

// finds or starts the private conversation with another member
export const openDirect = asyncHandler(async (req, res) => {
  const other = String(req.body.userId);
  const me = String(req.user._id);
  if (other === me || !req.project.members.some((m) => String(m) === other)) {
    return fail(res, 400, "Choose another member of this project");
  }

  const name = `dm:${[me, other].sort().join(":")}`;
  const channel = await Channel.findOneAndUpdate(
    { project: req.project._id, name },
    { $setOnInsert: { type: "dm", participants: [me, other] } },
    { returnDocument: "after", upsert: true }
  );
  await announce(req.project, { type: "project" }, channel.participants);
  res.json(channel);
});

const findChannel = async (req, channelId = req.params.channelId) => {
  if (!mongoose.isValidObjectId(channelId)) return null;
  const channel = await Channel.findOne({ _id: channelId, project: req.project._id });
  return channel && canSee(channel, req.user._id) ? channel : null;
};

// newest first page; pass ?before=<messageId> for the one above it
export const listMessages = asyncHandler(async (req, res) => {
  const channel = await findChannel(req);
  if (!channel) return fail(res, 404, "Channel not found");

  const filter = { channel: channel._id };
  const { before } = req.query;
  if (mongoose.isValidObjectId(before)) {
    const edge = await Message.findOne({ _id: before, channel: channel._id });
    if (edge) {
      filter.$or = [
        { createdAt: { $lt: edge.createdAt } },
        { createdAt: edge.createdAt, _id: { $lt: edge._id } },
      ];
    }
  }

  const found = await Message.find(filter)
    .sort({ createdAt: -1, _id: -1 })
    .limit(PAGE + 1)
    .populate(withDetails);
  res.json({
    hasMore: found.length > PAGE,
    messages: found.slice(0, PAGE).reverse(),
  });
});

const mentioned = (text, members) => {
  const lower = text.toLowerCase();
  return members.filter((member) => {
    const full = member.name.toLowerCase();
    return [full, full.split(" ")[0]].some((name) => {
      const at = lower.indexOf(`@${name}`);
      // "@sam" must not also match "@samantha"
      return at !== -1 && !/[\p{L}\p{N}]/u.test(lower[at + name.length + 1] ?? "");
    });
  });
};

// delivers a saved message and lets the right people know
const post = async (req, channel, message) => {
  await message.populate(withDetails);
  const users = audience(req.project, channel);
  await announce(req.project, { type: "message", message }, users);

  const link = `/projects/${req.project._id}?view=${channel._id}`;
  const others = users.filter((id) => !req.user._id.equals(id));
  if (channel.type === "dm") {
    await notify(others, {
      project: req.project._id,
      text: `${req.user.name} sent you a private message`,
      link,
    });
  } else if (message.text.includes("@")) {
    const members = await User.find({ _id: { $in: others } }).select("name");
    await notify(
      mentioned(message.text, members).map((m) => m._id),
      {
        project: req.project._id,
        text: `${req.user.name} mentioned you in #${channel.name}`,
        link,
      }
    );
  }
};

export const sendMessage = asyncHandler(async (req, res) => {
  const channel = await findChannel(req);
  if (!channel) return fail(res, 404, "Channel not found");
  if (audience(req.project, channel).length < 2 && channel.type === "dm") {
    return fail(res, 400, "That person is no longer in this project");
  }

  const text = clean(req.body.text);
  if (!text || text.length > 2000) {
    return fail(res, 400, "Message must be 1 to 2000 characters");
  }

  // "/task Fix the login page" creates a task straight from the chat box
  let task = null;
  const command = text.match(/^\/task(?:\s+([\s\S]*))?$/i);
  if (command) {
    if (channel.type === "dm") {
      return fail(res, 400, "Create project tasks in a channel or the Tasks tab");
    }
    const title = clean(command[1]);
    if (!title || title.length > 150) {
      return fail(res, 400, "Type /task followed by a title (up to 150 characters)");
    }
    task = await TaskModel.create({
      title,
      dueDate: null,
      user: req.user._id,
      project: req.project._id,
    });
  }

  const message = await Message.create({
    project: req.project._id,
    channel: channel._id,
    user: req.user._id,
    text,
    task: task?._id,
  });
  await post(req, channel, message);
  if (task) await announce(req.project, { type: "tasks" });
  res.status(201).json(message);
});

export const fileLimit = MAX_FILE;

export const sendFile = asyncHandler(async (req, res) => {
  const channel = await findChannel(req);
  if (!channel) return fail(res, 404, "Channel not found");
  if (audience(req.project, channel).length < 2 && channel.type === "dm") {
    return fail(res, 400, "That person is no longer in this project");
  }
  if (!Buffer.isBuffer(req.body) || req.body.length === 0) {
    return fail(res, 400, "The file is empty");
  }

  // the name is only a label; strip anything that looks like a path
  const name = clean(req.query.name).split(/[\\/]/).pop().slice(-120) || "file";
  const type = clean(req.query.type).slice(0, 100) || "application/octet-stream";

  const upload = files().openUploadStream(name);
  await new Promise((resolve, reject) =>
    upload.on("finish", resolve).on("error", reject).end(req.body)
  );

  const message = await Message.create({
    project: req.project._id,
    channel: channel._id,
    user: req.user._id,
    file: { id: upload.id, name, type, size: req.body.length },
  });
  await post(req, channel, message);
  res.status(201).json(message);
});

export const getFile = asyncHandler(async (req, res) => {
  const { messageId } = req.params;
  const message =
    mongoose.isValidObjectId(messageId) &&
    (await Message.findOne({ _id: messageId, project: req.project._id }));
  if (!message?.file?.id || !(await findChannel(req, message.channel))) {
    return fail(res, 404, "File not found");
  }

  // only ordinary pictures are shown in the page; everything else downloads
  const image = /^image\/(png|jpe?g|gif|webp)$/.test(message.file.type);
  res.set({
    "Content-Type": image ? message.file.type : "application/octet-stream",
    "Content-Length": message.file.size,
    "Content-Disposition": `${image ? "inline" : "attachment"}; filename*=UTF-8''${encodeURIComponent(message.file.name)}`,
    "X-Content-Type-Options": "nosniff",
    "Cache-Control": "private, max-age=3600",
  });
  files()
    .openDownloadStream(message.file.id)
    .on("error", () => res.destroy())
    .pipe(res);
});

/* ---------- notifications ---------- */

export const listNotifications = asyncHandler(async (req, res) => {
  const mine = { user: req.user._id };
  const [items, unread] = await Promise.all([
    Notification.find(mine).sort({ updatedAt: -1 }).limit(30),
    Notification.countDocuments({ ...mine, read: false }),
  ]);
  res.json({ items, unread });
});

// with an id marks one as read, without marks all
export const readNotifications = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (id && !mongoose.isValidObjectId(id)) return fail(res, 404, "Not found");

  await Notification.updateMany(
    { user: req.user._id, ...(id && { _id: id }) },
    { read: true }
  );
  res.json({ message: "Done" });
});
