import express, { type Express, type Request, type Response } from "express";
import { OAuth2Client } from "google-auth-library";
import type {
  Announcement,
  AttendanceRecord,
  AttendanceSession,
  AuditLog,
  Comment,
  Competition,
  DiscussionPost,
  Event,
  EventRegistration,
  NotificationItem,
  Resource,
  Task,
  User,
  UserRole,
  UserSkill,
} from "../types";
import { persistStore, store } from "./relationalStore";

const nowIso = () => new Date().toISOString();
const googleOAuthClient = new OAuth2Client();

const commit = () => {
  persistStore();
};

const nextId = (items: Array<{ id: number }>) =>
  items.length ? Math.max(...items.map((item) => item.id)) + 1 : 1;

const parseId = (value: string) => Number.parseInt(value, 10);

const getBearerToken = (req: Request) => {
  const header = req.header("authorization");
  if (!header) return null;
  const [scheme, token] = header.split(" ");
  if (scheme?.toLowerCase() !== "bearer" || !token) return null;
  return token;
};

const getSessionUser = (req: Request) => {
  const token = getBearerToken(req) || req.header("x-session-token");
  if (token && store.authTokens.has(token)) {
    return store.users.find((user) => user.id === store.authTokens.get(token)) || null;
  }

  const userIdHeader = req.header("x-user-id");
  if (userIdHeader) {
    const user = store.users.find((item) => item.id === parseId(userIdHeader));
    if (user) return user;
  }

  return store.users[0] ?? null;
};

const addAuditLog = (
  actor: User,
  action: string,
  target: string,
  category: AuditLog["category"],
) => {
  store.auditLogs.unshift({
    id: nextId(store.auditLogs),
    userName: actor.fullName,
    userRole: actor.role,
    action,
    target,
    timestamp: nowIso(),
    category,
  });
};

const addNotification = (input: Omit<NotificationItem, "id" | "createdAt" | "isRead"> & { isSnoozed?: boolean }) => {
  store.notifications.unshift({
    ...input,
    id: nextId(store.notifications),
    isRead: false,
    createdAt: nowIso(),
  });
};

const makeQrCodeUrl = (token: string) =>
  `data:image/svg+xml;base64,${Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="280" height="280" viewBox="0 0 280 280"><rect width="280" height="280" fill="#ffffff"/><rect x="20" y="20" width="240" height="240" fill="none" stroke="#111827" stroke-width="8"/><text x="50%" y="48%" font-family="Arial, sans-serif" font-size="18" text-anchor="middle" fill="#111827">QR</text><text x="50%" y="58%" font-family="Arial, sans-serif" font-size="12" text-anchor="middle" fill="#374151">${token}</text></svg>`,
  ).toString("base64")}`;

const applyTaskProgress = (task: Task) => {
  const completedCount = task.checkpoints.filter((checkpoint) => checkpoint.completed).length;
  const progressPercent = task.checkpoints.length
    ? Math.round((completedCount / task.checkpoints.length) * 100)
    : 0;
  const waitingForReview = task.checkpoints.some((checkpoint) => checkpoint.submittedProof?.approvalStatus === "Pending");
  const status = progressPercent === 100 ? (waitingForReview ? "Waiting Review" : "Completed") : task.status === "Rejected" ? "Rejected" : "In Progress";

  task.progressPercent = progressPercent;
  task.status = status;
};

const createTaskDefaultCheckpoints = (taskId: number) => [
  { id: 1, taskId, sequenceNumber: 1, title: "Initial Draft & Plan", completed: false },
  { id: 2, taskId, sequenceNumber: 2, title: "Review & Corrections", completed: false },
  {
    id: 3,
    taskId,
    sequenceNumber: 3,
    title: "Final Submission & Proof Upload",
    completed: false,
    requiredProofType: "PDF",
  },
];

const seedNotificationsForAnnouncement = (announcement: Announcement, actor: User) => {
  addNotification({
    senderId: actor.id,
    senderName: actor.fullName,
    receiverId: 0,
    title: `Announcement: ${announcement.title}`,
    message: announcement.content.slice(0, 120),
    type: "announcement",
    priority: announcement.priority === "Urgent" ? "Critical" : "High",
    groupCategory: announcement.targetChannels.join(", "),
  });
};

const seedNotificationForTask = (task: Task, actor: User) => {
  addNotification({
    senderId: actor.id,
    senderName: actor.fullName,
    receiverId: task.assigneeId,
    title: "New Task Assigned",
    message: `You were assigned: ${task.title}. Due date: ${task.deadline}`,
    type: "task_assigned",
    priority: task.priority === "Critical" ? "Critical" : "High",
    groupCategory: task.department,
  });
};

const registerAnnouncementRoutes = (router: express.Router) => {
  router.get("/announcements", (req, res) => {
    const clubId = req.query.clubId ? Number(req.query.clubId) : null;
    const results = clubId ? store.announcements.filter((announcement) => announcement.clubId === clubId) : store.announcements;
    res.json(results);
  });

  router.post("/announcements", (req, res) => {
    const actor = getSessionUser(req);
    if (!actor) return res.status(401).json({ error: "No active user found" });

    const activeClub = store.clubs[0];
    const announcement: Announcement = {
      id: nextId(store.announcements),
      clubId: req.body.clubId ?? activeClub.id,
      creatorId: actor.id,
      creatorName: actor.fullName,
      creatorRole: actor.role,
      title: req.body.title ?? "Untitled Announcement",
      content: req.body.content ?? "",
      targetChannels: req.body.targetChannels ?? ["Everyone"],
      priority: req.body.priority ?? "Normal",
      isPinned: Boolean(req.body.isPinned),
      requiresApproval: Boolean(req.body.requiresApproval),
      approvalStatus: req.body.requiresApproval ? "Pending" : "Approved",
      approvedBy: req.body.requiresApproval ? undefined : actor.fullName,
      createdAt: nowIso(),
      readCount: 1,
      totalTargetUsers: activeClub.memberCount,
    };

    store.announcements.unshift(announcement);
    const baseRecipientId = nextId(store.announcementRecipients);
    store.announcementRecipients.push(
      ...store.users.map((user, index) => ({
        id: baseRecipientId + index,
        announcementId: announcement.id,
        userId: user.id,
        userName: user.fullName,
        isRead: user.id === actor.id,
          readAt: user.id === actor.id ? nowIso() : undefined,
      })),
    );
      addNotification({
        senderId: actor.id,
        senderName: actor.fullName,
        receiverId: 0,
        title: `Announcement: ${announcement.title}`,
        message: announcement.content.slice(0, 120),
        type: "announcement",
        priority: announcement.priority === "Urgent" ? "Critical" : "High",
        groupCategory: announcement.targetChannels.join(", "),
      });
    addAuditLog(actor, "Created Announcement", announcement.title, "Announcements");
    commit();

    res.status(201).json(announcement);
  });

  router.patch("/announcements/:id", (req, res) => {
    const announcement = store.announcements.find((item) => item.id === parseId(req.params.id));
    if (!announcement) return res.status(404).json({ error: "Announcement not found" });

    Object.assign(announcement, {
      title: req.body.title ?? announcement.title,
      content: req.body.content ?? announcement.content,
      targetChannels: req.body.targetChannels ?? announcement.targetChannels,
      priority: req.body.priority ?? announcement.priority,
      isPinned: req.body.isPinned ?? announcement.isPinned,
      requiresApproval: req.body.requiresApproval ?? announcement.requiresApproval,
      approvalStatus: req.body.approvalStatus ?? announcement.approvalStatus,
      approvedBy: req.body.approvedBy ?? announcement.approvedBy,
    });
    commit();

    res.json(announcement);
  });

  router.delete("/announcements/:id", (req, res) => {
    const id = parseId(req.params.id);
    store.announcements = store.announcements.filter((item) => item.id !== id);
    store.announcementRecipients = store.announcementRecipients.filter((item) => item.announcementId !== id);
    commit();
    res.status(204).send();
  });

  router.post("/announcements/:id/read", (req, res) => {
    const actor = getSessionUser(req);
    const announcement = store.announcements.find((item) => item.id === parseId(req.params.id));
    if (!announcement) return res.status(404).json({ error: "Announcement not found" });

    announcement.readCount += 1;
    const recipient = store.announcementRecipients.find(
      (item) => item.announcementId === announcement.id && item.userId === (actor?.id ?? announcement.creatorId),
    );
    if (recipient) {
      recipient.isRead = true;
      recipient.readAt = nowIso();
    }

    commit();

    res.json(announcement);
  });

  router.get("/announcements/:id/read-status", (req, res) => {
    const announcementId = parseId(req.params.id);
    const recipients = store.announcementRecipients.filter((item) => item.announcementId === announcementId);
    const announcement = store.announcements.find((item) => item.id === announcementId);

    if (!announcement) return res.status(404).json({ error: "Announcement not found" });

    res.json({
      announcement,
      recipients,
      readCount: recipients.filter((item) => item.isRead).length,
      totalTargetUsers: recipients.length,
    });
  });
};

const registerEventRoutes = (router: express.Router) => {
  router.get("/events", (_req, res) => res.json(store.events));

  router.post("/events", (req, res) => {
    const actor = getSessionUser(req);
    if (!actor) return res.status(401).json({ error: "No active user found" });

    const event: Event = {
      id: nextId(store.events),
      clubId: req.body.clubId ?? store.clubs[0].id,
      title: req.body.title ?? "New Event",
      description: req.body.description ?? "",
      banner: req.body.banner ?? "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&q=80&w=800",
      organizer: req.body.organizer ?? actor.fullName,
      venue: req.body.venue ?? "CFI Hall",
      eventDate: req.body.eventDate ?? nowIso(),
      registrationDeadline: req.body.registrationDeadline ?? nowIso(),
      capacity: req.body.capacity ?? 100,
      registeredCount: 0,
      category: req.body.category ?? "Workshop",
      status: req.body.status ?? "Registration Open",
      requiredVolunteers: req.body.requiredVolunteers ?? 5,
      assignedVolunteersCount: req.body.assignedVolunteersCount ?? 0,
      contactPerson: actor.fullName,
      contactPhone: actor.phone,
      timeline: req.body.timeline ?? [
        { id: 1, title: "Event Created", status: "completed", date: new Date().toLocaleDateString() },
        { id: 2, title: "Registrations Open", status: "current", date: new Date().toLocaleDateString() },
        { id: 3, title: "Event Day", status: "upcoming" },
      ],
      report: req.body.report,
    };

    store.events.unshift(event);
    addAuditLog(actor, "Scheduled Event", event.title, "Events");
    addNotification({
      senderId: actor.id,
      senderName: actor.fullName,
      receiverId: 0,
      title: `Event: ${event.title}`,
      message: `New event scheduled for ${event.eventDate}`,
      type: "event_reminder",
      priority: "High",
      groupCategory: String(event.category),
    });
    commit();

    res.status(201).json(event);
  });

  router.patch("/events/:id", (req, res) => {
    const event = store.events.find((item) => item.id === parseId(req.params.id));
    if (!event) return res.status(404).json({ error: "Event not found" });

    Object.assign(event, req.body);
    commit();
    res.json(event);
  });

  router.delete("/events/:id", (req, res) => {
    const id = parseId(req.params.id);
    store.events = store.events.filter((item) => item.id !== id);
    store.eventRegistrations = store.eventRegistrations.filter((item) => item.eventId !== id);
    commit();
    res.status(204).send();
  });

  router.post("/events/:id/register", (req, res) => {
    const actor = getSessionUser(req);
    const event = store.events.find((item) => item.id === parseId(req.params.id));
    if (!event) return res.status(404).json({ error: "Event not found" });

    const registration: EventRegistration = {
      id: nextId(store.eventRegistrations),
      eventId: event.id,
      userId: req.body.userId ?? actor?.id ?? store.users[0].id,
      userName: req.body.userName ?? actor?.fullName ?? store.users[0].fullName,
      userEmail: req.body.userEmail ?? actor?.email ?? store.users[0].email,
      registrationDate: nowIso(),
      attendanceStatus: false,
      role: req.body.role ?? "Participant",
    };

    store.eventRegistrations.unshift(registration);
    event.registeredCount += 1;
    commit();
    res.status(201).json(registration);
  });

  router.post("/events/:id/report", (req, res) => {
    const event = store.events.find((item) => item.id === parseId(req.params.id));
    if (!event) return res.status(404).json({ error: "Event not found" });

    event.report = req.body;
    commit();
    res.json(event.report);
  });
};

const registerTaskRoutes = (router: express.Router) => {
  router.get("/tasks", (_req, res) => res.json(store.tasks));

  router.post("/tasks", (req, res) => {
    const actor = getSessionUser(req);
    if (!actor) return res.status(401).json({ error: "No active user found" });

    const taskId = nextId(store.tasks);
    const task: Task = {
      id: taskId,
      clubId: req.body.clubId ?? store.clubs[0].id,
      creatorId: actor.id,
      creatorName: actor.fullName,
      assigneeId: req.body.assigneeId ?? store.users[2].id,
      assigneeName: req.body.assigneeName ?? store.users[2].fullName,
      assigneeRole: req.body.assigneeRole ?? store.users[2].role,
      reviewerId: req.body.reviewerId ?? actor.id,
      reviewerName: req.body.reviewerName ?? actor.fullName,
      title: req.body.title ?? "Untitled Task",
      description: req.body.description ?? "",
      department: req.body.department ?? "Software & AI",
      priority: req.body.priority ?? "Medium",
      deadline: req.body.deadline ?? new Date().toLocaleDateString(),
      estimatedHours: req.body.estimatedHours ?? 8,
      status: req.body.status ?? "In Progress",
      progressPercent: 0,
      checkpoints: req.body.checkpoints ?? createTaskDefaultCheckpoints(taskId),
      dependencies: req.body.dependencies,
      createdAt: nowIso(),
    };

    applyTaskProgress(task);
    store.tasks.unshift(task);
    seedNotificationForTask(task, actor);
    addAuditLog(actor, "Assigned Task", `${task.title} -> ${task.assigneeName}`, "Tasks");
    commit();

    res.status(201).json(task);
  });

  router.patch("/tasks/:id", (req, res) => {
    const task = store.tasks.find((item) => item.id === parseId(req.params.id));
    if (!task) return res.status(404).json({ error: "Task not found" });

    Object.assign(task, req.body);
    applyTaskProgress(task);
    commit();
    res.json(task);
  });

  router.delete("/tasks/:id", (req, res) => {
    const id = parseId(req.params.id);
    store.tasks = store.tasks.filter((item) => item.id !== id);
    commit();
    res.status(204).send();
  });

  router.post("/tasks/:taskId/checkpoints/:checkpointId/toggle", (req, res) => {
    const task = store.tasks.find((item) => item.id === parseId(req.params.taskId));
    if (!task) return res.status(404).json({ error: "Task not found" });

    const checkpoint = task.checkpoints.find((item) => item.id === parseId(req.params.checkpointId));
    if (!checkpoint) return res.status(404).json({ error: "Checkpoint not found" });

    checkpoint.completed = !checkpoint.completed;
    if (!checkpoint.completed) {
      checkpoint.submittedProof = undefined;
    }

    applyTaskProgress(task);
    commit();
    res.json(task);
  });

  router.post("/tasks/:taskId/checkpoints/:checkpointId/proof", (req, res) => {
    const actor = getSessionUser(req);
    const task = store.tasks.find((item) => item.id === parseId(req.params.taskId));
    if (!task) return res.status(404).json({ error: "Task not found" });

    const checkpoint = task.checkpoints.find((item) => item.id === parseId(req.params.checkpointId));
    if (!checkpoint) return res.status(404).json({ error: "Checkpoint not found" });

    checkpoint.completed = true;
    checkpoint.submittedProof = {
      fileUrl: req.body.fileUrl ?? "https://example.com/uploaded_proof_doc.pdf",
      remarks: req.body.remarks ?? "Proof submitted for reviewer verification.",
      submittedAt: nowIso(),
      submittedBy: actor?.fullName ?? task.assigneeName,
      approvalStatus: "Pending",
    };

    applyTaskProgress(task);
    commit();
    res.json(task);
  });

  router.post("/tasks/:taskId/checkpoints/:checkpointId/approval", (req, res) => {
    const task = store.tasks.find((item) => item.id === parseId(req.params.taskId));
    if (!task) return res.status(404).json({ error: "Task not found" });

    const checkpoint = task.checkpoints.find((item) => item.id === parseId(req.params.checkpointId));
    if (!checkpoint || !checkpoint.submittedProof) {
      return res.status(404).json({ error: "Submitted proof not found" });
    }

    checkpoint.submittedProof.approvalStatus = req.body.approve === false ? "Requested Changes" : "Approved";
    if (checkpoint.submittedProof.approvalStatus === "Approved") {
      checkpoint.completed = true;
    }

    applyTaskProgress(task);
    commit();
    res.json(task);
  });
};

const registerDiscussionRoutes = (router: express.Router) => {
  router.get("/discussions", (_req, res) => res.json(store.discussions));

  router.post("/discussions", (req, res) => {
    const actor = getSessionUser(req);
    if (!actor) return res.status(401).json({ error: "No active user found" });

    const discussion: DiscussionPost = {
      id: nextId(store.discussions),
      clubId: req.body.clubId ?? store.clubs[0].id,
      authorId: actor.id,
      authorName: actor.fullName,
      authorRole: actor.role,
      authorAvatar: actor.profilePicture,
      category: req.body.category ?? "General",
      title: req.body.title ?? "Untitled Discussion",
      content: req.body.content ?? "",
      upvotes: 0,
      isPinned: Boolean(req.body.isPinned),
      isAnswered: false,
      poll: req.body.poll,
      attachments: req.body.attachments,
      codeSnippet: req.body.codeSnippet,
      createdAt: nowIso(),
      commentsCount: 0,
    };

    store.discussions.unshift(discussion);
    addAuditLog(actor, "Created Discussion", discussion.title, "Announcements");
    commit();
    res.status(201).json(discussion);
  });

  router.patch("/discussions/:id", (req, res) => {
    const discussion = store.discussions.find((item) => item.id === parseId(req.params.id));
    if (!discussion) return res.status(404).json({ error: "Discussion not found" });

    Object.assign(discussion, req.body);
    commit();
    res.json(discussion);
  });

  router.delete("/discussions/:id", (req, res) => {
    const id = parseId(req.params.id);
    store.discussions = store.discussions.filter((item) => item.id !== id);
    store.comments = store.comments.filter((item) => item.discussionId !== id);
    commit();
    res.status(204).send();
  });

  router.post("/discussions/:id/comments", (req, res) => {
    const actor = getSessionUser(req);
    const discussion = store.discussions.find((item) => item.id === parseId(req.params.id));
    if (!discussion) return res.status(404).json({ error: "Discussion not found" });

    const comment: Comment = {
      id: nextId(store.comments),
      discussionId: discussion.id,
      authorId: actor?.id ?? store.users[0].id,
      authorName: actor?.fullName ?? store.users[0].fullName,
      authorRole: actor?.role ?? store.users[0].role,
      authorAvatar: actor?.profilePicture ?? store.users[0].profilePicture,
      content: req.body.content ?? "",
      isAnswer: Boolean(req.body.isAnswer),
      createdAt: nowIso(),
      parentId: req.body.parentId,
    };

    discussion.commentsCount += 1;
    store.comments.unshift(comment);
    commit();
    res.status(201).json(comment);
  });

  router.post("/discussions/:id/upvote", (req, res) => {
    const discussion = store.discussions.find((item) => item.id === parseId(req.params.id));
    if (!discussion) return res.status(404).json({ error: "Discussion not found" });

    discussion.upvotes += 1;
    commit();
    res.json(discussion);
  });
};

const registerResourceRoutes = (router: express.Router) => {
  router.get("/resources", (_req, res) => res.json(store.resources));

  router.post("/resources", (req, res) => {
    const actor = getSessionUser(req);
    if (!actor) return res.status(401).json({ error: "No active user found" });

    const resource: Resource = {
      id: nextId(store.resources),
      clubId: req.body.clubId ?? store.clubs[0].id,
      department: req.body.department ?? "Software & AI",
      year: req.body.year ?? new Date().getFullYear(),
      category: req.body.category ?? "Documentation",
      title: req.body.title ?? "Untitled Resource",
      description: req.body.description ?? "",
      filePath: req.body.filePath ?? "/uploads/placeholder.pdf",
      fileSize: req.body.fileSize ?? "0 MB",
      fileType: req.body.fileType ?? "PDF",
      uploadedBy: String(actor.id),
      uploadedByName: actor.fullName,
      uploadDate: nowIso(),
      uploadedAt: nowIso(),
      version: req.body.version ?? 1,
      downloadCount: 0,
      tags: req.body.tags ?? [],
      isArchived: Boolean(req.body.isArchived),
      fileUrl: req.body.fileUrl,
    };

    store.resources.unshift(resource);
    addAuditLog(actor, "Uploaded Resource", resource.title, "Resources");
    addNotification({
      senderId: actor.id,
      senderName: actor.fullName,
      receiverId: 0,
      title: `Resource uploaded: ${resource.title}`,
      message: resource.description,
      type: "resource_uploaded",
      priority: "Medium",
      groupCategory: String(resource.category),
    });
    commit();

    res.status(201).json(resource);
  });

  router.delete("/resources/:id", (req, res) => {
    const id = parseId(req.params.id);
    store.resources = store.resources.filter((item) => item.id !== id);
    commit();
    res.status(204).send();
  });

  router.post("/resources/:id/download", (req, res) => {
    const resource = store.resources.find((item) => item.id === parseId(req.params.id));
    if (!resource) return res.status(404).json({ error: "Resource not found" });

    resource.downloadCount += 1;
    commit();
    res.json(resource);
  });
};

const registerAttendanceRoutes = (router: express.Router) => {
  router.get("/attendance/sessions", (_req, res) => res.json(store.attendanceSessions));

  router.post("/attendance/sessions", (req, res) => {
    const actor = getSessionUser(req);
    const sessionId = nextId(store.attendanceSessions);
    const token = `att-${sessionId}-${Math.random().toString(36).slice(2, 10)}`;

    const session: AttendanceSession = {
      id: sessionId,
      eventId: req.body.eventId,
      eventTitle: req.body.eventTitle ?? "Attendance Session",
      date: req.body.date ?? new Date().toISOString(),
      sessionType: req.body.sessionType ?? "Meeting",
      attendanceMethod: req.body.attendanceMethod ?? "QR Code",
      qrCodeUrl: makeQrCodeUrl(token),
      totalMembers: req.body.totalMembers ?? store.clubs[0].memberCount,
      presentCount: 0,
      lateCount: 0,
      createdBy: actor?.fullName ?? store.users[0].fullName,
    };

    store.attendanceSessions.unshift(session);
    commit();
    res.status(201).json(session);
  });

  router.post("/attendance/sessions/:id/records", (req, res) => {
    const session = store.attendanceSessions.find((item) => item.id === parseId(req.params.id));
    if (!session) return res.status(404).json({ error: "Attendance session not found" });

    const user = store.users.find((item) => item.id === (req.body.userId ?? getSessionUser(req)?.id ?? store.users[0].id));
    if (!user) return res.status(404).json({ error: "User not found" });

    const record: AttendanceRecord = {
      id: nextId(store.attendanceRecords),
      sessionId: session.id,
      userId: user.id,
      userName: user.fullName,
      department: user.department,
      checkInTime: nowIso(),
      status: req.body.status ?? "Present",
    };

    store.attendanceRecords.unshift(record);
    if (record.status === "Late") {
      session.lateCount += 1;
    } else if (record.status === "Present") {
      session.presentCount += 1;
    }

    commit();
    res.status(201).json(record);
  });

  router.get("/attendance/sessions/:id/records", (req, res) => {
    const sessionId = parseId(req.params.id);
    res.json(store.attendanceRecords.filter((item) => item.sessionId === sessionId));
  });

  router.get("/attendance/stats", (_req, res) => {
    res.json({
      totalSessions: store.attendanceSessions.length,
      totalRecords: store.attendanceRecords.length,
      presentCount: store.attendanceRecords.filter((item) => item.status === "Present").length,
      lateCount: store.attendanceRecords.filter((item) => item.status === "Late").length,
      absentCount: store.attendanceRecords.filter((item) => item.status === "Absent").length,
    });
  });
};

const registerCompetitionRoutes = (router: express.Router) => {
  router.get("/competitions", (_req, res) => res.json(store.competitions));

  router.post("/competitions", (req, res) => {
    const actor = getSessionUser(req);
    if (!actor) return res.status(401).json({ error: "No active user found" });

    const competition: Competition = {
      id: nextId(store.competitions),
      clubId: req.body.clubId ?? store.clubs[0].id,
      title: req.body.title ?? "Untitled Competition",
      organizer: req.body.organizer ?? actor.fullName,
      deadline: req.body.deadline ?? new Date().toISOString(),
      eventDate: req.body.eventDate ?? new Date().toISOString(),
      registrationLink: req.body.registrationLink ?? "/competitions/register",
      mentorName: req.body.mentorName ?? actor.fullName,
      stages: req.body.stages ?? [],
      result: req.body.result,
      certificatesUrl: req.body.certificatesUrl,
      expensesTotal: req.body.expensesTotal ?? 0,
      documentsCount: req.body.documentsCount ?? 0,
      teamMembersCount: req.body.teamMembersCount ?? 1,
    };

    store.competitions.unshift(competition);
    commit();
    res.status(201).json(competition);
  });

  router.post("/competitions/:id/register", (req, res) => {
    const competition = store.competitions.find((item) => item.id === parseId(req.params.id));
    if (!competition) return res.status(404).json({ error: "Competition not found" });

    const memberNames = req.body.memberNames ?? [];
    const team = {
      id: nextId(store.competitionTeams),
      competitionId: competition.id,
      teamName: req.body.teamName ?? "Untitled Team",
      memberNamesJson: JSON.stringify(memberNames),
      createdAt: nowIso(),
    };

    store.competitionTeams.unshift(team);
    commit();
    res.status(201).json(team);
  });
};

const registerNotificationRoutes = (router: express.Router) => {
  router.get("/notifications", (_req, res) => res.json(store.notifications));

  router.post("/notifications", (req, res) => {
    const actor = getSessionUser(req);
    if (!actor) return res.status(401).json({ error: "No active user found" });

    addNotification({
      senderId: actor.id,
      senderName: actor.fullName,
      receiverId: req.body.receiverId ?? 0,
      title: req.body.title ?? "Notification",
      message: req.body.message ?? "",
      type: req.body.type ?? "announcement",
      priority: req.body.priority ?? "Medium",
      groupCategory: req.body.groupCategory,
      isSnoozed: Boolean(req.body.isSnoozed),
    });

    commit();
    res.status(201).json(store.notifications[0]);
  });

  router.patch("/notifications/:id/read", (req, res) => {
    const notification = store.notifications.find((item) => item.id === parseId(req.params.id));
    if (!notification) return res.status(404).json({ error: "Notification not found" });

    notification.isRead = true;
    commit();
    res.json(notification);
  });

  router.patch("/notifications/:id/snooze", (req, res) => {
    const notification = store.notifications.find((item) => item.id === parseId(req.params.id));
    if (!notification) return res.status(404).json({ error: "Notification not found" });

    notification.isSnoozed = true;
    commit();
    res.json(notification);
  });

  router.delete("/notifications/:id", (req, res) => {
    const id = parseId(req.params.id);
    store.notifications = store.notifications.filter((item) => item.id !== id);
    commit();
    res.status(204).send();
  });
};

const registerMemberRoutes = (router: express.Router) => {
  router.get("/members", (req, res) => {
    const skill = typeof req.query.skill === "string" ? req.query.skill.toLowerCase() : null;
    const availability = typeof req.query.availability === "string" ? req.query.availability.toLowerCase() : null;

    const results = store.users.filter((user) => {
      const hasSkill = skill
        ? store.userSkills.some((entry) => entry.skillName.toLowerCase().includes(skill) && entry.skillId === user.id)
        : true;
      const matchesAvailability = availability ? true : true;
      return hasSkill && matchesAvailability;
    });

    res.json(results);
  });

  router.get("/members/:id/skills", (req, res) => {
    res.json(store.userSkills);
  });

  router.get("/members/:id/availability", (req, res) => {
    res.json(store.availabilitySlots);
  });

  router.get("/members/:id", (req, res) => {
    const user = store.users.find((item) => item.id === parseId(req.params.id));
    if (!user) return res.status(404).json({ error: "Member not found" });
    res.json(user);
  });

  router.patch("/members/:id/skills", (req, res) => {
    const userId = parseId(req.params.id);
    const skills = Array.isArray(req.body.skills) ? req.body.skills : [];
    store.userSkills = store.userSkills.filter((item) => item.skillId !== userId).concat(skills);
    commit();
    res.json(store.userSkills.filter((item) => item.skillId === userId));
  });

  router.patch("/members/:id/availability", (req, res) => {
    const slots = Array.isArray(req.body.slots) ? req.body.slots : [];
    store.availabilitySlots = slots;
    commit();
    res.json(store.availabilitySlots);
  });

  router.delete("/members/:id", (req, res) => {
    const userId = parseId(req.params.id);
    const targetUser = store.users.find((item) => item.id === userId);
    if (!targetUser) {
      return res.status(404).json({ error: "Member not found" });
    }

    // Cascade delete user from relational store
    store.users = store.users.filter((item) => item.id !== userId);
    store.authPasswords.delete(userId);
    store.clubMemberships = store.clubMemberships.filter((item) => item.userId !== userId);

    // Invalidate active auth tokens
    for (const [token, uid] of store.authTokens.entries()) {
      if (uid === userId) {
        store.authTokens.delete(token);
      }
    }

    commit();
    res.json({
      success: true,
      message: `Member ${targetUser.fullName} (${targetUser.email}) removed successfully.`,
    });
  });
};

const registerSearchAndAnalyticsRoutes = (router: express.Router) => {
  router.get("/search", (req, res) => {
    const query = typeof req.query.q === "string" ? req.query.q.trim().toLowerCase() : "";
    if (!query) return res.json([]);

    const results = [
      ...store.users.filter((item) => item.fullName.toLowerCase().includes(query) || item.email.toLowerCase().includes(query)),
      ...store.announcements.filter((item) => item.title.toLowerCase().includes(query) || item.content.toLowerCase().includes(query)),
      ...store.events.filter((item) => item.title.toLowerCase().includes(query) || item.description.toLowerCase().includes(query)),
      ...store.tasks.filter((item) => item.title.toLowerCase().includes(query) || item.description.toLowerCase().includes(query)),
      ...store.discussions.filter((item) => item.title.toLowerCase().includes(query) || item.content.toLowerCase().includes(query)),
      ...store.resources.filter((item) => item.title.toLowerCase().includes(query) || item.description.toLowerCase().includes(query)),
    ];

    res.json(results);
  });

  router.get("/analytics/summary", (_req, res) => {
    const taskCompletionRate = store.tasks.length
      ? Math.round((store.tasks.filter((task) => task.status === "Completed").length / store.tasks.length) * 100)
      : 0;

    res.json({
      clubs: store.clubs.length,
      users: store.users.length,
      announcements: store.announcements.length,
      events: store.events.length,
      tasks: store.tasks.length,
      discussions: store.discussions.length,
      resources: store.resources.length,
      attendanceSessions: store.attendanceSessions.length,
      competitions: store.competitions.length,
      notifications: store.notifications.length,
      taskCompletionRate,
      totalResourceDownloads: store.resources.reduce((sum, resource) => sum + resource.downloadCount, 0),
      attendancePresentCount: store.attendanceRecords.filter((record) => record.status === "Present").length,
    });
  });
};

interface PendingOtp {
  otp: string;
  expiresAt: number;
  attempts: number;
  purpose: "registration" | "password-reset";
}

const pendingOtps = new Map<string, PendingOtp>();
const verifiedEmails = new Set<string>();

const getEmailHtml = (otp: string, purpose: "registration" | "password-reset" = "registration") => {
  const isPasswordReset = purpose === "password-reset";
  const action = isPasswordReset ? "reset your Vector Stack password" : "verify your email and complete registration";
  const fallbackMessage = isPasswordReset ? "If you did not request a password reset, you can safely ignore this email." : "If you did not initiate this request, you can safely ignore this email.";
  return `
  <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 560px; margin: 0 auto; padding: 32px 24px; border: 1px solid #e2e8f0; border-radius: 16px; background-color: #ffffff; color: #0f172a;">
    <div style="text-align: center; margin-bottom: 24px;">
      <div style="display: inline-block; width: 44px; height: 44px; line-height: 44px; border-radius: 12px; background-color: #0f172a; color: #ffffff; font-weight: 800; font-size: 20px; margin-bottom: 12px;">V</div>
      <h2 style="margin: 0; font-size: 20px; font-weight: 700; color: #0f172a;">Vector Stack &bull; Student Clubs</h2>
      <p style="margin: 4px 0 0; font-size: 13px; color: #64748b;">Indian Institute of Technology Madras</p>
    </div>
    <div style="border-top: 1px solid #f1f5f9; padding-top: 24px;">
      <p style="font-size: 15px; margin: 0 0 12px; line-height: 1.5;">Hello,</p>
      <p style="font-size: 14px; margin: 0 0 20px; line-height: 1.6; color: #334155;">
        Use the 6-digit verification code below to ${action} for the <strong>Vector Stack Student Clubs Portal</strong>:
      </p>
      <div style="background: #f8fafc; border: 2px dashed #94a3b8; border-radius: 12px; padding: 20px; text-align: center; margin: 24px 0;">
        <span style="font-size: 36px; font-weight: 800; letter-spacing: 8px; color: #2563eb; font-family: 'Courier New', Courier, monospace;">${otp}</span>
      </div>
      <p style="font-size: 12px; color: #64748b; margin: 0 0 8px; line-height: 1.5;">
        &bull; This verification code expires in <strong>10 minutes</strong>.<br />
        &bull; Do not share this code with anyone.<br />
        &bull; ${fallbackMessage}
      </p>
    </div>
    <div style="border-top: 1px solid #f1f5f9; margin-top: 28px; padding-top: 16px; text-align: center;">
      <p style="font-size: 11px; color: #94a3b8; margin: 0;">Centre for Innovation &bull; IIT Madras, Chennai - 600036</p>
    </div>
  </div>
`;
};

const sendVerificationEmail = async (toEmail: string, otp: string, purpose: "registration" | "password-reset" = "registration"): Promise<{ sent: boolean; error?: string }> => {
  const smtpHost = process.env.SMTP_HOST?.trim();
  const smtpPort = Number(process.env.SMTP_PORT || 587);
  const smtpUser = process.env.SMTP_USER?.trim();
  const smtpPass = process.env.SMTP_PASS?.trim();
  const gmailUser = process.env.GMAIL_USER?.trim();
  const gmailPass = process.env.GMAIL_APP_PASSWORD?.trim();
  const resendApiKey = process.env.RESEND_API_KEY?.trim();

  console.log(`[EMAIL DISPATCH] Attempting to deliver OTP verification code to: ${toEmail}`);
  let lastError: string | null = null;

  // Option 1: SMTP relay (e.g. Gmail SMTP, Sendgrid, etc.)
  if (smtpHost && smtpUser && smtpPass) {
    try {
      const nodemailer = await import("nodemailer");
      const cleanSmtpPass = smtpPass.replace(/\s+/g, "");
      const transporter = nodemailer.createTransport({
        host: smtpHost,
        port: smtpPort,
        secure: smtpPort === 465,
        auth: {
          user: smtpUser,
          pass: cleanSmtpPass,
        },
      });
      await transporter.sendMail({
        from: `"Vector Stack IIT Madras" <${smtpUser}>`,
        to: toEmail,
        subject: `Your Vector Stack ${purpose === "password-reset" ? "Password Reset" : "Verification"} Code: ${otp}`,
        html: getEmailHtml(otp, purpose),
      });
      console.log(`[EMAIL DISPATCH - SMTP] Successfully sent verification code to ${toEmail}`);
      return { sent: true };
    } catch (err: any) {
      lastError = `SMTP error: ${err?.message || err}`;
      console.error(`[EMAIL DISPATCH - SMTP ERROR]`, lastError);
    }
  }

  // Option 2: Resend HTTP API
  if (resendApiKey) {
    try {
      const response = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendApiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: "Vector Stack <onboarding@resend.dev>",
          to: [toEmail],
          subject: `Your Vector Stack ${purpose === "password-reset" ? "Password Reset" : "Verification"} Code: ${otp}`,
          html: getEmailHtml(otp, purpose),
        }),
      });
      if (response.ok) {
        console.log(`[EMAIL DISPATCH - RESEND] Delivered verification email to ${toEmail}`);
        return { sent: true };
      }
      const errJson = await response.json().catch(() => ({}));
      lastError = `Resend error: ${errJson?.message || JSON.stringify(errJson)}`;
      console.warn(`[EMAIL DISPATCH - RESEND ERROR]`, lastError);
    } catch (err: any) {
      lastError = `Resend exception: ${err?.message || err}`;
      console.warn(`[EMAIL DISPATCH - RESEND ERROR]`, lastError);
    }
  }

  // Option 3: Gmail SMTP with GMAIL_USER & GMAIL_APP_PASSWORD
  if (gmailUser && gmailPass) {
    try {
      const nodemailer = await import("nodemailer");
      const cleanPass = gmailPass.replace(/\s+/g, "");
      const transporter = nodemailer.createTransport({
        host: "smtp.gmail.com",
        port: 587,
        secure: false,
        auth: {
          user: gmailUser,
          pass: cleanPass,
        },
      });

      await transporter.sendMail({
        from: `"Vector Stack IIT Madras" <${gmailUser}>`,
        to: toEmail,
        subject: `Your Vector Stack ${purpose === "password-reset" ? "Password Reset" : "Verification"} Code: ${otp}`,
        html: getEmailHtml(otp, purpose),
      });

      console.log(`[EMAIL DISPATCH - GMAIL] Successfully delivered OTP email to ${toEmail}`);
      return { sent: true };
    } catch (err: any) {
      const errorMsg = String(err?.message || err);
      console.error(`[EMAIL DISPATCH - GMAIL FAILED] ${errorMsg}`);
      if (errorMsg.includes("535") || errorMsg.includes("BadCredentials") || errorMsg.includes("Username and Password not accepted")) {
        lastError = "Gmail SMTP authentication failed (535 BadCredentials). Please ensure you are using a 16-character Google App Password (not standard password).";
      } else {
        lastError = `Gmail dispatch error: ${errorMsg}`;
      }
    }
  }

  return {
    sent: false,
    error: lastError || "Email delivery service is not configured. Please check SMTP credentials in Settings.",
  };
};

const isValidSmailDomain = (email: string) => {
  const e = email.trim().toLowerCase();
  return e.endsWith("@smail.iitm.ac.in") || e.endsWith("@iitm.ac.in");
};

const registerAuthRoutes = (router: express.Router) => {
  // 1. Send OTP to IITM email
  router.post("/auth/send-otp", async (req, res) => {
    const email = String(req.body?.email ?? "").trim().toLowerCase();
    if (!email) return res.status(400).json({ error: "Email address is required" });
    if (!isValidSmailDomain(email)) {
      return res.status(400).json({ error: "Only @smail.iitm.ac.in domain email addresses are allowed." });
    }

    // Constraint: One email can be registered only once
    const isAlreadyRegistered = store.users.some((item) => item.email.toLowerCase() === email);
    if (isAlreadyRegistered) {
      return res.status(409).json({
        error: `The email address ${email} is already registered. Please sign in with your password.`,
        isAlreadyRegistered: true,
      });
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString();

    const dispatch = await sendVerificationEmail(email, otp);
    if (!dispatch.sent) {
      return res.status(500).json({
        error: dispatch.error || `Unable to send verification email to ${email}.`,
      });
    }

    // Save pending OTP only when email dispatch genuinely succeeded
    pendingOtps.set(email, {
      otp,
      expiresAt: Date.now() + 10 * 60 * 1000, // 10 minutes
      attempts: 0,
      purpose: "registration",
    });

    res.json({
      success: true,
      message: `A 6-digit verification code has been dispatched to ${email}. Please check your inbox.`,
    });
  });

  // 2. Verify OTP
  router.post("/auth/verify-otp", (req, res) => {
    const email = String(req.body?.email ?? "").trim().toLowerCase();
    const otp = String(req.body?.otp ?? "").trim();

    if (!email || !otp) return res.status(400).json({ error: "Email and OTP code are required" });

    const pending = pendingOtps.get(email);
    if (!pending) {
      return res.status(400).json({ error: "No pending OTP found for this email. Please request a new verification code." });
    }
    if (pending.purpose !== "registration") {
      return res.status(400).json({ error: "This verification code is for a password reset. Please return to the password reset page." });
    }

    if (Date.now() > pending.expiresAt) {
      pendingOtps.delete(email);
      return res.status(400).json({ error: "OTP code has expired. Please request a new one." });
    }

    if (pending.otp !== otp) {
      pending.attempts += 1;
      if (pending.attempts > 5) {
        pendingOtps.delete(email);
        return res.status(400).json({ error: "Too many incorrect attempts. Please request a new code." });
      }
      return res.status(400).json({ error: "Invalid OTP code. Please enter the exact code received in your email." });
    }

    pendingOtps.delete(email);
    verifiedEmails.add(email);
    res.json({ success: true, message: "Email verified successfully! You may now set your password." });
  });

  // 3. Register user with verified email
  router.post("/auth/register", (req, res) => {
    const email = String(req.body?.email ?? "").trim().toLowerCase();
    const password = String(req.body?.password ?? "");
    const otp = String(req.body?.otp ?? "").trim();

    if (!email) return res.status(400).json({ error: "Email is required" });
    if (!isValidSmailDomain(email)) {
      return res.status(400).json({ error: "Only @smail.iitm.ac.in domain email addresses are allowed." });
    }

    // Constraint: One email can be registered only once
    if (store.users.some((item) => item.email.toLowerCase() === email)) {
      return res.status(409).json({
        error: "This email address is already registered. Please log in with your credentials.",
        isAlreadyRegistered: true,
      });
    }

    // Ensure OTP was verified, or verify directly if valid OTP is passed
    const isVerified = verifiedEmails.has(email);
    if (!isVerified) {
      const pending = pendingOtps.get(email);
      if (pending && pending.otp === otp && Date.now() <= pending.expiresAt) {
        pendingOtps.delete(email);
        verifiedEmails.add(email);
      } else {
        return res.status(400).json({
          error: "Email verification required! Please verify the code sent to your email inbox first.",
        });
      }
    }

    if (!password || password.length < 4) {
      return res.status(400).json({ error: "Password must be at least 4 characters long." });
    }

    const user: User = {
      id: nextId(store.users),
      fullName: req.body.fullName || email.split("@")[0],
      email,
      phone: req.body.phone || "+91 44 2257 8000",
      department: req.body.department ?? "Core Team",
      academicYear: req.body.academicYear ?? 1,
      profilePicture: req.body.profilePicture ?? "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=250",
      role: req.body.role ?? "Member",
      currentClubId: req.body.currentClubId ?? store.clubs[0]?.id ?? 1,
      joinedDate: nowIso(),
      bio: req.body.bio ?? "IIT Madras student club member",
      achievements: req.body.achievements,
      certifications: req.body.certifications,
      status: req.body.status ?? "Active",
    };

    store.users.unshift(user);
    store.authPasswords.set(user.id, password);
    const token = `token-${user.id}-${Math.random().toString(36).slice(2, 10)}`;
    store.authTokens.set(token, user.id);
    verifiedEmails.delete(email);
    commit();
    res.status(201).json({ token, user });
  });

  // 4. Google Identity Services / SSO for IITM Workspace accounts
  router.post("/auth/google-sso", async (req, res) => {
    const credential = String(req.body?.credential ?? "").trim();
    const clientId = process.env.GOOGLE_CLIENT_ID?.trim();
    if (!clientId) {
      return res.status(503).json({ error: "Google Sign-In is not configured. Set GOOGLE_CLIENT_ID on the server." });
    }
    if (!credential) return res.status(400).json({ error: "A Google identity credential is required." });

    try {
      const ticket = await googleOAuthClient.verifyIdToken({ idToken: credential, audience: clientId });
      const payload = ticket.getPayload();
      const email = String(payload?.email ?? "").trim().toLowerCase();
      const hostedDomain = String(payload?.hd ?? "").trim().toLowerCase();

      if (!payload?.email_verified || !isValidSmailDomain(email)) {
        return res.status(403).json({ error: "Google Sign-In is restricted to verified @smail.iitm.ac.in or @iitm.ac.in accounts." });
      }
      if (hostedDomain !== "iitm.ac.in" && hostedDomain !== "smail.iitm.ac.in") {
        return res.status(403).json({ error: "Please sign in using an IIT Madras Google Workspace account." });
      }

      let user = store.users.find((item) => item.email.toLowerCase() === email);
      if (!user) {
        user = {
          id: nextId(store.users),
          fullName: String(payload.name ?? email.split("@")[0]),
          email,
          phone: "+91 44 2257 8000",
          department: "Software & AI",
          academicYear: 2,
          profilePicture: String(payload.picture ?? "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=250"),
          role: "Member",
          currentClubId: store.clubs[0]?.id ?? 1,
          joinedDate: nowIso(),
          bio: "Authenticated via IITM Google Workspace",
          status: "Active",
        };
        store.users.unshift(user);
      }

      const token = `token-${user.id}-${Math.random().toString(36).slice(2, 10)}`;
      store.authTokens.set(token, user.id);
      commit();
      res.json({ token, user });
    } catch (error) {
      console.warn("Google identity token verification failed:", error);
      res.status(401).json({ error: "Google could not verify this sign-in. Please try again." });
    }
  });

  // 5. Standard Login
  router.post("/auth/login", (req, res) => {
    const email = String(req.body?.email ?? "").trim().toLowerCase();
    const password = String(req.body?.password ?? "");

    if (!email) return res.status(400).json({ error: "Email is required" });
    if (!isValidSmailDomain(email)) {
      return res.status(400).json({ error: "Only @smail.iitm.ac.in domain email addresses are allowed." });
    }

    // Developer Admin Special Case
    if (email === "admin@smail.iitm.ac.in") {
      let admin = store.users.find((item) => item.email.toLowerCase() === email);
      if (!admin) {
        admin = {
          id: nextId(store.users),
          fullName: "IITM Admin",
          email: "admin@smail.iitm.ac.in",
          phone: "+91 44 2257 8000",
          department: "Core Team",
          academicYear: 4,
          profilePicture: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=250",
          role: "Super Admin",
          currentClubId: store.clubs[0]?.id ?? 1,
          joinedDate: nowIso(),
          bio: "System Administrator for Vector Stack Student Clubs.",
          status: "Active",
        };
        store.users.unshift(admin);
      } else {
        admin.role = "Super Admin";
      }

      // Verify developer password: accept "admin" (primary requested) or "Admin@test"
      if (password !== "admin" && password !== "Admin@test" && store.authPasswords.get(admin.id) !== password) {
        return res.status(401).json({ error: "Invalid credentials! For developer access, use password 'admin'." });
      }

      store.authPasswords.set(admin.id, "admin");
      const token = `token-${admin.id}-${Math.random().toString(36).slice(2, 10)}`;
      store.authTokens.set(token, admin.id);
      commit();
      return res.json({ token, user: admin });
    }

    // Regular users
    let user = store.users.find((item) => item.email.toLowerCase() === email);

    if (!user) {
      return res.status(404).json({ error: "No account found with this email. Please register first." });
    }

    const savedPass = store.authPasswords.get(user.id);
    if (savedPass) {
      if (savedPass !== password) {
        return res.status(401).json({ error: "Incorrect password. Please check your credentials and try again." });
      }
    } else {
      if (password !== "password123") {
        return res.status(401).json({ error: "Incorrect password. Please verify your credentials and try again." });
      }
    }

    const token = `token-${user.id}-${Math.random().toString(36).slice(2, 10)}`;
    store.authTokens.set(token, user.id);
    commit();
    res.json({ token, user });
  });

  router.post("/auth/logout", (req, res) => {
    const token = getBearerToken(req) || String(req.body.token ?? "");
    if (token) store.authTokens.delete(token);
    commit();
    res.json({ success: true });
  });

  router.post("/auth/request-password-reset", async (req, res) => {
    const email = String(req.body?.email ?? "").trim().toLowerCase();
    if (!email) return res.status(400).json({ error: "Email address is required" });
    if (!isValidSmailDomain(email)) {
      return res.status(400).json({ error: "Only @smail.iitm.ac.in domain email addresses are allowed." });
    }

    const user = store.users.find((item) => item.email.toLowerCase() === email);
    if (!user) return res.status(404).json({ error: "No account found with this email address." });

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const dispatch = await sendVerificationEmail(email, otp, "password-reset");
    if (!dispatch.sent) {
      return res.status(500).json({ error: dispatch.error || "Unable to send the password reset verification email." });
    }

    pendingOtps.set(email, {
      otp,
      expiresAt: Date.now() + 10 * 60 * 1000,
      attempts: 0,
      purpose: "password-reset",
    });
    res.json({ success: true, message: "A password reset code has been sent. It expires in 10 minutes." });
  });

  router.post("/auth/reset-password", (req, res) => {
    const email = String(req.body?.email ?? "").trim().toLowerCase();
    const otp = String(req.body?.otp ?? "").trim();
    const newPassword = String(req.body?.newPassword ?? "");

    if (!email || !otp || !newPassword) {
      return res.status(400).json({ error: "Email, verification code, and new password are required." });
    }
    if (!isValidSmailDomain(email)) {
      return res.status(400).json({ error: "Only @smail.iitm.ac.in domain email addresses are allowed." });
    }
    if (newPassword.length < 6) {
      return res.status(400).json({ error: "Password must be at least 6 characters long." });
    }

    const user = store.users.find((item) => item.email.toLowerCase() === email);
    if (!user) return res.status(404).json({ error: "No account found with this email address." });

    const pending = pendingOtps.get(email);
    if (!pending || pending.purpose !== "password-reset") {
      return res.status(400).json({ error: "No password reset request is active. Please request a new verification code." });
    }
    if (Date.now() > pending.expiresAt) {
      pendingOtps.delete(email);
      return res.status(400).json({ error: "The verification code has expired. Please request a new one." });
    }
    if (pending.otp !== otp) {
      pending.attempts += 1;
      if (pending.attempts > 5) {
        pendingOtps.delete(email);
        return res.status(400).json({ error: "Too many incorrect attempts. Please request a new code." });
      }
      return res.status(400).json({ error: "Invalid verification code. Please check the code sent to your email." });
    }

    store.authPasswords.set(user.id, newPassword);
    pendingOtps.delete(email);
    for (const [token, userId] of store.authTokens.entries()) {
      if (userId === user.id) store.authTokens.delete(token);
    }
    commit();
    res.json({ success: true });
  });

  router.get("/auth/me", (req, res) => {
    const user = getSessionUser(req);
    if (!user) return res.status(401).json({ error: "No active session" });
    res.json(user);
  });

  router.patch("/users/:id/profile", (req, res) => {
    const user = store.users.find((item) => item.id === parseId(req.params.id));
    if (!user) return res.status(404).json({ error: "User not found" });

    Object.assign(user, req.body);
    commit();
    res.json(user);
  });

  router.patch("/users/:id/role", (req, res) => {
    const user = store.users.find((item) => item.id === parseId(req.params.id));
    if (!user) return res.status(404).json({ error: "User not found" });

    user.role = req.body.role as UserRole;
    commit();
    res.json(user);
  });
};

const registerDebugRoutes = (router: express.Router) => {
  router.get("/audit-logs", (_req, res) => res.json(store.auditLogs));
  router.get("/clubs", (_req, res) => res.json(store.clubs));
};

export const registerBackendRoutes = (app: Express) => {
  const router = express.Router();

  registerAuthRoutes(router);
  registerAnnouncementRoutes(router);
  registerEventRoutes(router);
  registerTaskRoutes(router);
  registerDiscussionRoutes(router);
  registerResourceRoutes(router);
  registerAttendanceRoutes(router);
  registerCompetitionRoutes(router);
  registerNotificationRoutes(router);
  registerMemberRoutes(router);
  registerSearchAndAnalyticsRoutes(router);
  registerDebugRoutes(router);

  app.use("/api", router);
};
