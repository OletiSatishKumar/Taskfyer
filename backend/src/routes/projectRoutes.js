import express from "express";
import * as c from "../controllers/project/projectController.js";
import { subscribe } from "../helpers/events.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();
const member = [protect, c.requireMember];
const owner = [...member, c.requireOwner];
const upload = express.raw({ type: "application/octet-stream", limit: c.fileLimit });

router.get("/projects", protect, c.listProjects);
router.post("/projects", protect, c.createProject);
router.get("/projects/:projectId", member, c.getProject);
router.patch("/projects/:projectId", owner, c.updateProject);
router.delete("/projects/:projectId", owner, c.deleteProject);
router.post("/projects/:projectId/invite", owner, c.inviteMember);
router.post("/projects/:projectId/invite/reset", owner, c.resetInvite);
router.delete("/projects/:projectId/members/:userId", member, c.removeMember);

router.get("/invites/:token", protect, c.getInvite);
router.post("/invites/:token/accept", protect, c.acceptInvite);

router.get("/projects/:projectId/tasks", member, c.listTasks);
router.post("/projects/:projectId/tasks", member, c.createProjectTask);
router.patch("/projects/:projectId/tasks/:taskId", member, c.updateProjectTask);
router.delete("/projects/:projectId/tasks/:taskId", member, c.deleteProjectTask);

router.post("/projects/:projectId/channels", member, c.createChannel);
router.get("/projects/:projectId/channels/:channelId/messages", member, c.listMessages);
router.post("/projects/:projectId/channels/:channelId/messages", member, c.sendMessage);
router.post("/projects/:projectId/channels/:channelId/files", member, upload, c.sendFile);
router.get("/projects/:projectId/files/:messageId", member, c.getFile);
router.post("/projects/:projectId/dms", member, c.openDirect);
router.post("/projects/:projectId/requests/:userId", owner, c.answerRequest);

router.get("/events", protect, subscribe);
router.get("/notifications", protect, c.listNotifications);
router.post("/notifications/read", protect, c.readNotifications);
router.post("/notifications/:id/read", protect, c.readNotifications);

export default router;
