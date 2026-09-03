import { createRequire } from "module";
import { existsSync, mkdirSync } from "fs";
import { join } from "path";
import {
  mockUsers,
  mockClubs,
  mockPermissions,
  mockAnnouncements,
  mockAnnouncementRecipients,
  mockEvents,
  mockTasks,
  mockDiscussionPosts,
  mockComments,
  mockResources,
  mockAttendanceSessions,
  mockAttendanceRecords,
  mockCompetitions,
  mockNotifications,
  mockAuditLogs,
  mockUserSkills,
  mockAvailabilitySlots,
} from "../data/mockData";
import type {
  Announcement,
  AnnouncementRecipient,
  AttendanceRecord,
  AttendanceSession,
  AuditLog,
  AvailabilitySlot,
  Club,
  ClubMembership,
  Comment,
  Competition,
  CompetitionStage,
  DiscussionPost,
  Event,
  EventTimelineStep,
  NotificationItem,
  Permission,
  Resource,
  Task,
  TaskCheckpoint,
  User,
  UserSkill,
} from "../types";

const getRequire = () => {
  if (typeof require !== "undefined") return require;
  try {
    return createRequire(import.meta.url);
  } catch (e) {
    return createRequire("file://" + process.cwd() + "/index.js");
  }
};
let DatabaseSync: any = null;
try {
  const customRequire = getRequire();
  const sqliteMod = customRequire("node:sqlite");
  if (sqliteMod && sqliteMod.DatabaseSync) {
    DatabaseSync = sqliteMod.DatabaseSync;
  }
} catch {
  // node:sqlite is experimental or unavailable on older/sandboxed Node runtimes; safe fallback
  DatabaseSync = null;
}

type RolePermissionRow = {
  roleName: string;
  canManageTasks: boolean;
  canApproveProofs: boolean;
  canPostAnnouncements: boolean;
  canManageMembers: boolean;
  canUploadResources: boolean;
  canTakeAttendance: boolean;
  canCreateEvents: boolean;
  canAccessAuditLogs: boolean;
};

type SerializableLegacyStore = {
  users: User[];
  clubs: Club[];
  announcements: Announcement[];
  announcementRecipients: AnnouncementRecipient[];
  events: Event[];
  eventRegistrations: Array<{
    id: number;
    eventId: number;
    userId: number;
    userName: string;
    userEmail: string;
    registrationDate: string;
    attendanceStatus: boolean;
    role: "Participant" | "Volunteer";
  }>;
  tasks: Task[];
  discussions: DiscussionPost[];
  comments: Comment[];
  resources: Resource[];
  attendanceSessions: AttendanceSession[];
  attendanceRecords: AttendanceRecord[];
  competitions: Competition[];
  competitionTeams: Array<{
    id: number;
    competitionId: number;
    teamName: string;
    memberNames: string[];
    createdAt: string;
  }>;
  notifications: NotificationItem[];
  auditLogs: AuditLog[];
  userSkills: UserSkill[];
  availabilitySlots: AvailabilitySlot[];
  authPasswords: Array<[number, string]>;
  authTokens: Array<[string, number]>;
};

type CompetitionTeamRow = {
  id: number;
  competitionId: number;
  teamName: string;
  memberNamesJson: string;
  createdAt: string;
};

type BackendStore = {
  users: User[];
  clubs: Club[];
  permissions: Permission[];
  rolesPermissions: RolePermissionRow[];
  clubMemberships: ClubMembership[];
  announcements: Announcement[];
  announcementRecipients: AnnouncementRecipient[];
  events: Event[];
  eventRegistrations: SerializableLegacyStore["eventRegistrations"];
  tasks: Task[];
  discussions: DiscussionPost[];
  comments: Comment[];
  resources: Resource[];
  attendanceSessions: AttendanceSession[];
  attendanceRecords: AttendanceRecord[];
  competitions: Competition[];
  competitionTeams: CompetitionTeamRow[];
  notifications: NotificationItem[];
  auditLogs: AuditLog[];
  userSkills: UserSkill[];
  availabilitySlots: AvailabilitySlot[];
  authPasswords: Map<number, string>;
  authTokens: Map<string, number>;
};

const dataDirectory = join(process.cwd(), "data");
const databasePath = join(dataDirectory, "vector-stack.sqlite");

if (!existsSync(dataDirectory)) {
  try {
    mkdirSync(dataDirectory, { recursive: true });
  } catch (e) {
    // Ignore directory creation error if it exists
  }
}

let database: any = null;
if (DatabaseSync) {
  try {
    database = new DatabaseSync(databasePath);
  } catch {
    try {
      database = new DatabaseSync(":memory:");
    } catch {
      database = null;
    }
  }
}

const schemaStatements = [
  `CREATE TABLE IF NOT EXISTS permissions (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL,
    category TEXT NOT NULL,
    description TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS roles_permissions (
    role_name TEXT PRIMARY KEY,
    can_manage_tasks INTEGER NOT NULL,
    can_approve_proofs INTEGER NOT NULL,
    can_post_announcements INTEGER NOT NULL,
    can_manage_members INTEGER NOT NULL,
    can_upload_resources INTEGER NOT NULL,
    can_take_attendance INTEGER NOT NULL,
    can_create_events INTEGER NOT NULL,
    can_access_audit_logs INTEGER NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS clubs (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL,
    code TEXT NOT NULL,
    description TEXT NOT NULL,
    logo TEXT NOT NULL,
    category TEXT NOT NULL,
    member_count INTEGER NOT NULL,
    created_date TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY,
    full_name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    phone TEXT NOT NULL,
    department TEXT NOT NULL,
    academic_year INTEGER NOT NULL,
    profile_picture TEXT NOT NULL,
    role TEXT NOT NULL,
    current_club_id INTEGER NOT NULL,
    joined_date TEXT NOT NULL,
    bio TEXT,
    achievements_json TEXT,
    certifications_json TEXT,
    status TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS club_memberships (
    id INTEGER PRIMARY KEY,
    club_id INTEGER NOT NULL,
    user_id INTEGER NOT NULL,
    role TEXT NOT NULL,
    department TEXT NOT NULL,
    joined_date TEXT NOT NULL,
    status TEXT NOT NULL,
    delegated_permissions_json TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS announcements (
    id INTEGER PRIMARY KEY,
    club_id INTEGER NOT NULL,
    creator_id INTEGER NOT NULL,
    creator_name TEXT NOT NULL,
    creator_role TEXT NOT NULL,
    title TEXT NOT NULL,
    content TEXT NOT NULL,
    target_channels_json TEXT NOT NULL,
    priority TEXT NOT NULL,
    is_pinned INTEGER NOT NULL,
    requires_approval INTEGER NOT NULL,
    approval_status TEXT NOT NULL,
    approved_by TEXT,
    created_at TEXT NOT NULL,
    read_count INTEGER NOT NULL,
    total_target_users INTEGER NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS announcement_recipients (
    id INTEGER PRIMARY KEY,
    announcement_id INTEGER NOT NULL,
    user_id INTEGER NOT NULL,
    user_name TEXT NOT NULL,
    is_read INTEGER NOT NULL,
    read_at TEXT
  )`,
  `CREATE TABLE IF NOT EXISTS announcement_read_receipts (
    id INTEGER PRIMARY KEY,
    announcement_id INTEGER NOT NULL,
    user_id INTEGER NOT NULL,
    read_at TEXT
  )`,
  `CREATE TABLE IF NOT EXISTS events (
    id INTEGER PRIMARY KEY,
    club_id INTEGER NOT NULL,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    banner TEXT NOT NULL,
    organizer TEXT NOT NULL,
    venue TEXT NOT NULL,
    event_date TEXT NOT NULL,
    registration_deadline TEXT NOT NULL,
    capacity INTEGER NOT NULL,
    registered_count INTEGER NOT NULL,
    category TEXT NOT NULL,
    status TEXT NOT NULL,
    required_volunteers INTEGER NOT NULL,
    assigned_volunteers_count INTEGER NOT NULL,
    contact_person TEXT NOT NULL,
    contact_phone TEXT NOT NULL,
    timeline_json TEXT NOT NULL,
    report_json TEXT
  )`,
  `CREATE TABLE IF NOT EXISTS event_registrations (
    id INTEGER PRIMARY KEY,
    event_id INTEGER NOT NULL,
    user_id INTEGER NOT NULL,
    user_name TEXT NOT NULL,
    user_email TEXT NOT NULL,
    registration_date TEXT NOT NULL,
    attendance_status INTEGER NOT NULL,
    role TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS tasks (
    id INTEGER PRIMARY KEY,
    club_id INTEGER NOT NULL,
    creator_id INTEGER NOT NULL,
    creator_name TEXT NOT NULL,
    assignee_id INTEGER NOT NULL,
    assignee_name TEXT NOT NULL,
    assignee_role TEXT NOT NULL,
    reviewer_id INTEGER NOT NULL,
    reviewer_name TEXT NOT NULL,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    department TEXT NOT NULL,
    priority TEXT NOT NULL,
    deadline TEXT NOT NULL,
    estimated_hours INTEGER NOT NULL,
    status TEXT NOT NULL,
    progress_percent INTEGER NOT NULL,
    dependencies_json TEXT,
    created_at TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS task_checkpoints (
    id INTEGER PRIMARY KEY,
    task_id INTEGER NOT NULL,
    sequence_number INTEGER NOT NULL,
    title TEXT NOT NULL,
    completed INTEGER NOT NULL,
    required_proof_type TEXT,
    submitted_proof_json TEXT
  )`,
  `CREATE TABLE IF NOT EXISTS task_proof_submissions (
    id INTEGER PRIMARY KEY,
    checkpoint_id INTEGER NOT NULL,
    submitted_by INTEGER NOT NULL,
    image_url TEXT NOT NULL,
    notes TEXT,
    approval_status TEXT NOT NULL,
    reviewed_by INTEGER,
    review_notes TEXT,
    submitted_at TEXT NOT NULL,
    reviewed_at TEXT
  )`,
  `CREATE TABLE IF NOT EXISTS discussions (
    id INTEGER PRIMARY KEY,
    club_id INTEGER NOT NULL,
    author_id INTEGER NOT NULL,
    author_name TEXT NOT NULL,
    author_role TEXT NOT NULL,
    author_avatar TEXT NOT NULL,
    category TEXT NOT NULL,
    title TEXT NOT NULL,
    content TEXT NOT NULL,
    upvotes INTEGER NOT NULL,
    has_upvoted INTEGER NOT NULL,
    is_pinned INTEGER NOT NULL,
    is_answered INTEGER NOT NULL,
    poll_json TEXT,
    attachments_json TEXT,
    code_snippet_json TEXT,
    created_at TEXT NOT NULL,
    comments_count INTEGER NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS comments (
    id INTEGER PRIMARY KEY,
    discussion_id INTEGER NOT NULL,
    author_id INTEGER NOT NULL,
    author_name TEXT NOT NULL,
    author_role TEXT NOT NULL,
    author_avatar TEXT NOT NULL,
    content TEXT NOT NULL,
    is_answer INTEGER NOT NULL,
    created_at TEXT NOT NULL,
    parent_id INTEGER
  )`,
  `CREATE TABLE IF NOT EXISTS discussion_comments (
    id INTEGER PRIMARY KEY,
    discussion_id INTEGER NOT NULL,
    author_id INTEGER NOT NULL,
    content TEXT NOT NULL,
    created_at TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS resources (
    id INTEGER PRIMARY KEY,
    club_id INTEGER NOT NULL,
    department TEXT NOT NULL,
    year INTEGER NOT NULL,
    category TEXT NOT NULL,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    file_path TEXT NOT NULL,
    file_size TEXT NOT NULL,
    file_type TEXT NOT NULL,
    uploaded_by TEXT NOT NULL,
    uploaded_by_name TEXT,
    upload_date TEXT NOT NULL,
    uploaded_at TEXT,
    version TEXT NOT NULL,
    download_count INTEGER NOT NULL,
    tags_json TEXT NOT NULL,
    is_archived INTEGER NOT NULL,
    file_url TEXT
  )`,
  `CREATE TABLE IF NOT EXISTS attendance_sessions (
    id INTEGER PRIMARY KEY,
    event_id INTEGER,
    event_title TEXT NOT NULL,
    date TEXT NOT NULL,
    session_type TEXT NOT NULL,
    attendance_method TEXT NOT NULL,
    qr_code_url TEXT NOT NULL,
    total_members INTEGER NOT NULL,
    present_count INTEGER NOT NULL,
    late_count INTEGER NOT NULL,
    created_by TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS attendance_records (
    id INTEGER PRIMARY KEY,
    session_id INTEGER NOT NULL,
    user_id INTEGER NOT NULL,
    user_name TEXT NOT NULL,
    department TEXT NOT NULL,
    check_in_time TEXT NOT NULL,
    status TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS competitions (
    id INTEGER PRIMARY KEY,
    club_id INTEGER NOT NULL,
    title TEXT NOT NULL,
    organizer TEXT NOT NULL,
    deadline TEXT NOT NULL,
    event_date TEXT NOT NULL,
    registration_link TEXT NOT NULL,
    mentor_name TEXT NOT NULL,
    stages_json TEXT NOT NULL,
    result TEXT,
    certificates_url TEXT
  )`,
  `CREATE TABLE IF NOT EXISTS competition_teams (
    id INTEGER PRIMARY KEY,
    competition_id INTEGER NOT NULL,
    team_name TEXT NOT NULL,
    member_names_json TEXT NOT NULL,
    created_at TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS competition_team_members (
    id INTEGER PRIMARY KEY,
    team_id INTEGER NOT NULL,
    user_email TEXT NOT NULL,
    joined_at TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS notifications (
    id INTEGER PRIMARY KEY,
    sender_id INTEGER,
    sender_name TEXT NOT NULL,
    receiver_id INTEGER NOT NULL,
    title TEXT NOT NULL,
    message TEXT NOT NULL,
    type TEXT NOT NULL,
    priority TEXT NOT NULL,
    group_category TEXT,
    is_read INTEGER NOT NULL,
    is_snoozed INTEGER NOT NULL,
    created_at TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS audit_logs (
    id INTEGER PRIMARY KEY,
    user_name TEXT NOT NULL,
    user_role TEXT NOT NULL,
    action TEXT NOT NULL,
    target TEXT NOT NULL,
    timestamp TEXT NOT NULL,
    category TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS user_skills (
    id INTEGER PRIMARY KEY,
    user_id INTEGER NOT NULL,
    skill_name TEXT NOT NULL,
    proficiency_level TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS availability_slots (
    id INTEGER PRIMARY KEY,
    weekday TEXT NOT NULL,
    time_slot TEXT NOT NULL,
    status TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS auth_passwords (
    user_id INTEGER PRIMARY KEY,
    password TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS auth_tokens (
    token TEXT PRIMARY KEY,
    user_id INTEGER NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS app_state (
    state_key TEXT PRIMARY KEY,
    payload TEXT NOT NULL,
    updated_at TEXT NOT NULL
  )`,
];

const toJson = (value: unknown) => JSON.stringify(value ?? null);
const parseJsonArray = <T,>(value: string | null | undefined, fallback: T[] = []): T[] => {
  if (!value) return fallback;
  try {
    const parsed = JSON.parse(value) as T[];
    return Array.isArray(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
};
const parseJsonValue = <T,>(value: string | null | undefined, fallback: T): T => {
  if (!value) return fallback;
  try {
    return JSON.parse(value) as T;
  } catch {
    return fallback;
  }
};
const boolInt = (value: boolean) => (value ? 1 : 0);
const rowBool = (value: unknown) => Number(value) === 1;

const findUserByName = (name: string, users?: User[]) => {
  const userList = users ?? (typeof store !== "undefined" && store?.users ? store.users : []);
  return userList.find((user) => user.fullName.toLowerCase() === name.toLowerCase()) ?? null;
};

const clone = <T,>(value: T): T => JSON.parse(JSON.stringify(value)) as T;

const defaultRolesPermissions: RolePermissionRow[] = [
  { roleName: "Club Head", canManageTasks: true, canApproveProofs: true, canPostAnnouncements: true, canManageMembers: true, canUploadResources: true, canTakeAttendance: true, canCreateEvents: true, canAccessAuditLogs: true },
  { roleName: "Super Coordinator", canManageTasks: true, canApproveProofs: true, canPostAnnouncements: true, canManageMembers: true, canUploadResources: true, canTakeAttendance: true, canCreateEvents: true, canAccessAuditLogs: true },
  { roleName: "Coordinator", canManageTasks: true, canApproveProofs: false, canPostAnnouncements: true, canManageMembers: false, canUploadResources: true, canTakeAttendance: true, canCreateEvents: true, canAccessAuditLogs: false },
  { roleName: "Team Lead", canManageTasks: true, canApproveProofs: false, canPostAnnouncements: false, canManageMembers: false, canUploadResources: true, canTakeAttendance: false, canCreateEvents: false, canAccessAuditLogs: false },
  { roleName: "Member", canManageTasks: false, canApproveProofs: false, canPostAnnouncements: false, canManageMembers: false, canUploadResources: false, canTakeAttendance: false, canCreateEvents: false, canAccessAuditLogs: false },
  { roleName: "Volunteer", canManageTasks: false, canApproveProofs: false, canPostAnnouncements: false, canManageMembers: false, canUploadResources: false, canTakeAttendance: true, canCreateEvents: false, canAccessAuditLogs: false },
  { roleName: "Faculty Advisor", canManageTasks: false, canApproveProofs: true, canPostAnnouncements: false, canManageMembers: true, canUploadResources: false, canTakeAttendance: false, canCreateEvents: false, canAccessAuditLogs: true },
];

const seedAuthPasswords = (users: User[]) => {
  const passwords = new Map<number, string>();
  users.forEach((user) => {
    if (user.email.toLowerCase() === "admin@smail.iitm.ac.in") {
      passwords.set(user.id, "Admin@test");
    } else {
      passwords.set(user.id, "password123");
    }
  });
  return passwords;
};

const deriveClubMemberships = (users: User[]): ClubMembership[] =>
  users.map((user) => ({
    id: user.id,
    clubId: user.currentClubId,
    userId: user.id,
    role: user.role,
    department: user.department,
    joinedDate: user.joinedDate,
    status: "Active",
    delegatedPermissions: [],
  }));

const createInitialStore = (): BackendStore => {
  const users = clone(mockUsers);
  const clubs = clone(mockClubs);
  const permissions = clone(mockPermissions);
  const notifications = clone(mockNotifications);
  const auditLogs = clone(mockAuditLogs);
  return {
    users,
    clubs,
    permissions,
    rolesPermissions: clone(defaultRolesPermissions),
    clubMemberships: deriveClubMemberships(users),
    announcements: clone(mockAnnouncements),
    announcementRecipients: clone(mockAnnouncementRecipients),
    events: clone(mockEvents),
    eventRegistrations: [],
    tasks: clone(mockTasks),
    discussions: clone(mockDiscussionPosts),
    comments: clone(mockComments),
    resources: clone(mockResources),
    attendanceSessions: clone(mockAttendanceSessions),
    attendanceRecords: clone(mockAttendanceRecords),
    competitions: clone(mockCompetitions),
    competitionTeams: [],
    notifications,
    auditLogs,
    userSkills: clone(mockUserSkills),
    availabilitySlots: clone(mockAvailabilitySlots),
    authPasswords: seedAuthPasswords(users),
    authTokens: new Map(),
  };
};

const loadLegacyStore = (): SerializableLegacyStore | null => {
  if (!database) return null;
  try {
    const row = database.prepare("SELECT payload FROM app_state WHERE state_key = ?").get("backend_store") as { payload?: string } | undefined;
    if (!row?.payload) return null;
    return JSON.parse(row.payload) as SerializableLegacyStore;
  } catch {
    return null;
  }
};

const hasRelationalData = () => {
  if (!database) return false;
  try {
    const row = database.prepare("SELECT COUNT(*) AS count FROM users").get() as { count: number };
    return Number(row?.count ?? 0) > 0;
  } catch {
    return false;
  }
};

const loadUsers = (): User[] => {
  const rows = database.prepare("SELECT * FROM users ORDER BY id").all() as Array<Record<string, unknown>>;
  return rows.map((row) => ({
    id: Number(row.id),
    fullName: String(row.full_name),
    email: String(row.email),
    phone: String(row.phone),
    department: row.department as User["department"],
    academicYear: Number(row.academic_year),
    profilePicture: String(row.profile_picture),
    role: row.role as User["role"],
    currentClubId: Number(row.current_club_id),
    joinedDate: String(row.joined_date),
    bio: row.bio ? String(row.bio) : undefined,
    achievements: parseJsonArray<string>(row.achievements_json as string | undefined),
    certifications: parseJsonArray<string>(row.certifications_json as string | undefined),
    status: row.status as User["status"],
  }));
};

const loadClubs = (): Club[] => {
  const rows = database.prepare("SELECT * FROM clubs ORDER BY id").all() as Array<Record<string, unknown>>;
  return rows.map((row) => ({
    id: Number(row.id),
    name: row.name as Club["name"],
    code: String(row.code),
    description: String(row.description),
    logo: String(row.logo),
    category: String(row.category),
    memberCount: Number(row.member_count),
    createdDate: String(row.created_date),
  }));
};

const loadPermissions = (): Permission[] => {
  const rows = database.prepare("SELECT * FROM permissions ORDER BY id").all() as Array<Record<string, unknown>>;
  return rows.map((row) => ({
    id: Number(row.id),
    name: String(row.name),
    category: row.category as Permission["category"],
    description: String(row.description),
  }));
};

const loadRolesPermissions = (): RolePermissionRow[] => {
  const rows = database.prepare("SELECT * FROM roles_permissions ORDER BY role_name").all() as Array<Record<string, unknown>>;
  return rows.map((row) => ({
    roleName: String(row.role_name),
    canManageTasks: rowBool(row.can_manage_tasks),
    canApproveProofs: rowBool(row.can_approve_proofs),
    canPostAnnouncements: rowBool(row.can_post_announcements),
    canManageMembers: rowBool(row.can_manage_members),
    canUploadResources: rowBool(row.can_upload_resources),
    canTakeAttendance: rowBool(row.can_take_attendance),
    canCreateEvents: rowBool(row.can_create_events),
    canAccessAuditLogs: rowBool(row.can_access_audit_logs),
  }));
};

const loadClubMemberships = (): ClubMembership[] => {
  const rows = database.prepare("SELECT * FROM club_memberships ORDER BY id").all() as Array<Record<string, unknown>>;
  return rows.map((row) => ({
    id: Number(row.id),
    clubId: Number(row.club_id),
    userId: Number(row.user_id),
    role: row.role as ClubMembership["role"],
    department: row.department as ClubMembership["department"],
    joinedDate: String(row.joined_date),
    status: row.status as ClubMembership["status"],
    delegatedPermissions: parseJsonArray<string>(row.delegated_permissions_json as string | undefined),
  }));
};

const loadAnnouncementRecipients = (): AnnouncementRecipient[] => {
  const rows = database.prepare("SELECT * FROM announcement_recipients ORDER BY id").all() as Array<Record<string, unknown>>;
  return rows.map((row) => ({
    id: Number(row.id),
    announcementId: Number(row.announcement_id),
    userId: Number(row.user_id),
    userName: String(row.user_name),
    isRead: rowBool(row.is_read),
    readAt: row.read_at ? String(row.read_at) : undefined,
  }));
};

const loadAnnouncements = (): Announcement[] => {
  const rows = database.prepare("SELECT * FROM announcements ORDER BY id DESC").all() as Array<Record<string, unknown>>;
  return rows.map((row) => ({
    id: Number(row.id),
    clubId: Number(row.club_id),
    creatorId: Number(row.creator_id),
    creatorName: String(row.creator_name),
    creatorRole: row.creator_role as Announcement["creatorRole"],
    title: String(row.title),
    content: String(row.content),
    targetChannels: parseJsonArray<string>(row.target_channels_json as string | undefined),
    priority: row.priority as Announcement["priority"],
    isPinned: rowBool(row.is_pinned),
    requiresApproval: rowBool(row.requires_approval),
    approvalStatus: row.approval_status as Announcement["approvalStatus"],
    approvedBy: row.approved_by ? String(row.approved_by) : undefined,
    createdAt: String(row.created_at),
    readCount: Number(row.read_count),
    totalTargetUsers: Number(row.total_target_users),
  }));
};

const loadTimeline = (timelineJson: string | null | undefined): EventTimelineStep[] =>
  parseJsonArray<EventTimelineStep>(timelineJson, []);

const loadEvents = (): Event[] => {
  const rows = database.prepare("SELECT * FROM events ORDER BY id DESC").all() as Array<Record<string, unknown>>;
  return rows.map((row) => ({
    id: Number(row.id),
    clubId: Number(row.club_id),
    title: String(row.title),
    description: String(row.description),
    banner: String(row.banner),
    organizer: String(row.organizer),
    venue: String(row.venue),
    eventDate: String(row.event_date),
    registrationDeadline: String(row.registration_deadline),
    capacity: Number(row.capacity),
    registeredCount: Number(row.registered_count),
    category: row.category as Event["category"],
    status: row.status as Event["status"],
    requiredVolunteers: Number(row.required_volunteers),
    assignedVolunteersCount: Number(row.assigned_volunteers_count),
    contactPerson: String(row.contact_person),
    contactPhone: String(row.contact_phone),
    timeline: loadTimeline(row.timeline_json as string | undefined),
    report: row.report_json ? (parseJsonValue<Event["report"]>(row.report_json as string, undefined) as Event["report"]) : undefined,
  }));
};

const loadEventRegistrations = (): SerializableLegacyStore["eventRegistrations"] => {
  const rows = database.prepare("SELECT * FROM event_registrations ORDER BY id").all() as Array<Record<string, unknown>>;
  return rows.map((row) => ({
    id: Number(row.id),
    eventId: Number(row.event_id),
    userId: Number(row.user_id),
    userName: String(row.user_name),
    userEmail: String(row.user_email),
    registrationDate: String(row.registration_date),
    attendanceStatus: rowBool(row.attendance_status),
    role: row.role as "Participant" | "Volunteer",
  }));
};

const loadCheckpointsForTasks = (): Map<number, TaskCheckpoint[]> => {
  const rows = database.prepare("SELECT * FROM task_checkpoints ORDER BY task_id, sequence_number").all() as Array<Record<string, unknown>>;
  const grouped = new Map<number, TaskCheckpoint[]>();
  rows.forEach((row) => {
    const taskId = Number(row.task_id);
    const checkpoints = grouped.get(taskId) ?? [];
    checkpoints.push({
      id: Number(row.id),
      taskId,
      sequenceNumber: Number(row.sequence_number),
      title: String(row.title),
      completed: rowBool(row.completed),
      requiredProofType: row.required_proof_type ? (row.required_proof_type as TaskCheckpoint["requiredProofType"]) : undefined,
      submittedProof: row.submitted_proof_json
        ? parseJsonValue<TaskCheckpoint["submittedProof"]>(row.submitted_proof_json as string, undefined)
        : undefined,
    });
    grouped.set(taskId, checkpoints);
  });
  return grouped;
};

const loadTasks = (): Task[] => {
  const checkpointsByTask = loadCheckpointsForTasks();
  const rows = database.prepare("SELECT * FROM tasks ORDER BY id DESC").all() as Array<Record<string, unknown>>;
  return rows.map((row) => ({
    id: Number(row.id),
    clubId: Number(row.club_id),
    creatorId: Number(row.creator_id),
    creatorName: String(row.creator_name),
    assigneeId: Number(row.assignee_id),
    assigneeName: String(row.assignee_name),
    assigneeRole: row.assignee_role as Task["assigneeRole"],
    reviewerId: Number(row.reviewer_id),
    reviewerName: String(row.reviewer_name),
    title: String(row.title),
    description: String(row.description),
    department: row.department as Task["department"],
    priority: row.priority as Task["priority"],
    deadline: String(row.deadline),
    estimatedHours: Number(row.estimated_hours),
    status: row.status as Task["status"],
    progressPercent: Number(row.progress_percent),
    checkpoints: checkpointsByTask.get(Number(row.id)) ?? [],
    dependencies: parseJsonArray<string>(row.dependencies_json as string | undefined),
    createdAt: String(row.created_at),
  }));
};

const loadDiscussions = (): DiscussionPost[] => {
  const rows = database.prepare("SELECT * FROM discussions ORDER BY id DESC").all() as Array<Record<string, unknown>>;
  return rows.map((row) => ({
    id: Number(row.id),
    clubId: Number(row.club_id),
    authorId: Number(row.author_id),
    authorName: String(row.author_name),
    authorRole: row.author_role as DiscussionPost["authorRole"],
    authorAvatar: String(row.author_avatar),
    category: row.category as DiscussionPost["category"],
    title: String(row.title),
    content: String(row.content),
    upvotes: Number(row.upvotes),
    hasUpvoted: rowBool(row.has_upvoted),
    isPinned: rowBool(row.is_pinned),
    isAnswered: rowBool(row.is_answered),
    poll: row.poll_json ? parseJsonValue<DiscussionPost["poll"]>(row.poll_json as string, undefined) : undefined,
    attachments: row.attachments_json ? parseJsonValue<DiscussionPost["attachments"]>(row.attachments_json as string, undefined) : undefined,
    codeSnippet: row.code_snippet_json ? parseJsonValue<DiscussionPost["codeSnippet"]>(row.code_snippet_json as string, undefined) : undefined,
    createdAt: String(row.created_at),
    commentsCount: Number(row.comments_count),
  }));
};

const loadComments = (): Comment[] => {
  const rows = database.prepare("SELECT * FROM comments ORDER BY id DESC").all() as Array<Record<string, unknown>>;
  return rows.map((row) => ({
    id: Number(row.id),
    discussionId: Number(row.discussion_id),
    authorId: Number(row.author_id),
    authorName: String(row.author_name),
    authorRole: row.author_role as Comment["authorRole"],
    authorAvatar: String(row.author_avatar),
    content: String(row.content),
    isAnswer: rowBool(row.is_answer),
    createdAt: String(row.created_at),
    parentId: row.parent_id === null || row.parent_id === undefined ? undefined : Number(row.parent_id),
  }));
};

const loadResources = (): Resource[] => {
  const rows = database.prepare("SELECT * FROM resources ORDER BY id DESC").all() as Array<Record<string, unknown>>;
  return rows.map((row) => ({
    id: Number(row.id),
    clubId: Number(row.club_id),
    department: row.department as Resource["department"],
    year: Number(row.year),
    category: row.category as Resource["category"],
    title: String(row.title),
    description: String(row.description),
    filePath: String(row.file_path),
    fileSize: String(row.file_size),
    fileType: String(row.file_type),
    uploadedBy: String(row.uploaded_by),
    uploadedByName: row.uploaded_by_name ? String(row.uploaded_by_name) : undefined,
    uploadDate: String(row.upload_date),
    uploadedAt: row.uploaded_at ? String(row.uploaded_at) : undefined,
    version: row.version as Resource["version"],
    downloadCount: Number(row.download_count),
    tags: parseJsonArray<string>(row.tags_json as string | undefined),
    isArchived: rowBool(row.is_archived),
    fileUrl: row.file_url ? String(row.file_url) : undefined,
  }));
};

const loadAttendanceSessions = (): AttendanceSession[] => {
  const rows = database.prepare("SELECT * FROM attendance_sessions ORDER BY id DESC").all() as Array<Record<string, unknown>>;
  return rows.map((row) => ({
    id: Number(row.id),
    eventId: row.event_id === null || row.event_id === undefined ? undefined : Number(row.event_id),
    eventTitle: String(row.event_title),
    date: String(row.date),
    sessionType: row.session_type as AttendanceSession["sessionType"],
    attendanceMethod: row.attendance_method as AttendanceSession["attendanceMethod"],
    qrCodeUrl: String(row.qr_code_url),
    totalMembers: Number(row.total_members),
    presentCount: Number(row.present_count),
    lateCount: Number(row.late_count),
    createdBy: String(row.created_by),
  }));
};

const loadAttendanceRecords = (): AttendanceRecord[] => {
  const rows = database.prepare("SELECT * FROM attendance_records ORDER BY id DESC").all() as Array<Record<string, unknown>>;
  return rows.map((row) => ({
    id: Number(row.id),
    sessionId: Number(row.session_id),
    userId: Number(row.user_id),
    userName: String(row.user_name),
    department: row.department as AttendanceRecord["department"],
    checkInTime: String(row.check_in_time),
    status: row.status as AttendanceRecord["status"],
  }));
};

const loadCompetitions = (): Competition[] => {
  const rows = database.prepare("SELECT * FROM competitions ORDER BY id DESC").all() as Array<Record<string, unknown>>;
  return rows.map((row) => ({
    id: Number(row.id),
    clubId: Number(row.club_id),
    title: String(row.title),
    organizer: String(row.organizer),
    deadline: String(row.deadline),
    eventDate: String(row.event_date),
    registrationLink: String(row.registration_link),
    mentorName: String(row.mentor_name),
    stages: parseJsonArray<CompetitionStage>(row.stages_json as string | undefined),
    result: row.result ? String(row.result) : undefined,
    certificatesUrl: row.certificates_url ? String(row.certificates_url) : undefined,
    expensesTotal: Number(row.expenses_total ?? 0),
    documentsCount: Number(row.documents_count ?? 0),
    teamMembersCount: Number(row.team_members_count ?? 0),
  }));
};

const loadCompetitionTeams = (): CompetitionTeamRow[] => {
  const rows = database.prepare("SELECT * FROM competition_teams ORDER BY id DESC").all() as Array<Record<string, unknown>>;
  return rows.map((row) => ({
    id: Number(row.id),
    competitionId: Number(row.competition_id),
    teamName: String(row.team_name),
    memberNamesJson: String(row.member_names_json),
    createdAt: String(row.created_at),
  }));
};

const loadNotifications = (): NotificationItem[] => {
  const rows = database.prepare("SELECT * FROM notifications ORDER BY id DESC").all() as Array<Record<string, unknown>>;
  return rows.map((row) => ({
    id: Number(row.id),
    senderId: row.sender_id === null || row.sender_id === undefined ? undefined : Number(row.sender_id),
    senderName: String(row.sender_name),
    receiverId: Number(row.receiver_id),
    title: String(row.title),
    message: String(row.message),
    type: row.type as NotificationItem["type"],
    priority: row.priority as NotificationItem["priority"],
    groupCategory: row.group_category ? String(row.group_category) : undefined,
    isRead: rowBool(row.is_read),
    isSnoozed: rowBool(row.is_snoozed),
    createdAt: String(row.created_at),
  }));
};

const loadAuditLogs = (): AuditLog[] => {
  const rows = database.prepare("SELECT * FROM audit_logs ORDER BY id DESC").all() as Array<Record<string, unknown>>;
  return rows.map((row) => ({
    id: Number(row.id),
    userName: String(row.user_name),
    userRole: row.user_role as AuditLog["userRole"],
    action: String(row.action),
    target: String(row.target),
    timestamp: String(row.timestamp),
    category: row.category as AuditLog["category"],
  }));
};

const loadUserSkills = (): UserSkill[] => {
  const rows = database.prepare("SELECT * FROM user_skills ORDER BY id").all() as Array<Record<string, unknown>>;
  return rows.map((row) => ({
    skillId: Number(row.user_id),
    skillName: String(row.skill_name),
    proficiencyLevel: row.proficiency_level as UserSkill["proficiencyLevel"],
  }));
};

const loadAvailabilitySlots = (): AvailabilitySlot[] => {
  const rows = database.prepare("SELECT * FROM availability_slots ORDER BY id").all() as Array<Record<string, unknown>>;
  return rows.map((row) => ({
    id: Number(row.id),
    weekday: row.weekday as AvailabilitySlot["weekday"],
    timeSlot: String(row.time_slot),
    status: row.status as AvailabilitySlot["status"],
  }));
};

const loadAuthPasswords = (): Map<number, string> => {
  const rows = database.prepare("SELECT * FROM auth_passwords").all() as Array<Record<string, unknown>>;
  return new Map(rows.map((row) => [Number(row.user_id), String(row.password)] as [number, string]));
};

const loadAuthTokens = (): Map<string, number> => {
  const rows = database.prepare("SELECT * FROM auth_tokens").all() as Array<Record<string, unknown>>;
  return new Map(rows.map((row) => [String(row.token), Number(row.user_id)] as [string, number]));
};

const loadStoreFromTables = (): BackendStore => ({
  users: loadUsers(),
  clubs: loadClubs(),
  permissions: loadPermissions(),
  rolesPermissions: loadRolesPermissions(),
  clubMemberships: loadClubMemberships(),
  announcements: loadAnnouncements(),
  announcementRecipients: loadAnnouncementRecipients(),
  events: loadEvents(),
  eventRegistrations: loadEventRegistrations(),
  tasks: loadTasks(),
  discussions: loadDiscussions(),
  comments: loadComments(),
  resources: loadResources(),
  attendanceSessions: loadAttendanceSessions(),
  attendanceRecords: loadAttendanceRecords(),
  competitions: loadCompetitions(),
  competitionTeams: loadCompetitionTeams(),
  notifications: loadNotifications(),
  auditLogs: loadAuditLogs(),
  userSkills: loadUserSkills(),
  availabilitySlots: loadAvailabilitySlots(),
  authPasswords: loadAuthPasswords(),
  authTokens: loadAuthTokens(),
});

const insertPermissions = (permissions: Permission[]) => {
  const stmt = database.prepare("INSERT INTO permissions (id, name, category, description) VALUES (?, ?, ?, ?)");
  permissions.forEach((permission) => stmt.run(permission.id, permission.name, permission.category, permission.description));
};

const insertRolesPermissions = (rows: RolePermissionRow[]) => {
  const stmt = database.prepare(
    `INSERT INTO roles_permissions (
      role_name, can_manage_tasks, can_approve_proofs, can_post_announcements, can_manage_members,
      can_upload_resources, can_take_attendance, can_create_events, can_access_audit_logs
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  );
  rows.forEach((row) =>
    stmt.run(
      row.roleName,
      boolInt(row.canManageTasks),
      boolInt(row.canApproveProofs),
      boolInt(row.canPostAnnouncements),
      boolInt(row.canManageMembers),
      boolInt(row.canUploadResources),
      boolInt(row.canTakeAttendance),
      boolInt(row.canCreateEvents),
      boolInt(row.canAccessAuditLogs),
    ),
  );
};

const insertClubs = (clubs: Club[]) => {
  const stmt = database.prepare("INSERT INTO clubs (id, name, code, description, logo, category, member_count, created_date) VALUES (?, ?, ?, ?, ?, ?, ?, ?)");
  clubs.forEach((club) => stmt.run(club.id, club.name, club.code, club.description, club.logo, club.category, club.memberCount, club.createdDate));
};

const insertUsers = (users: User[]) => {
  const stmt = database.prepare(
    `INSERT INTO users (
      id, full_name, email, phone, department, academic_year, profile_picture, role, current_club_id,
      joined_date, bio, achievements_json, certifications_json, status
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  );
  users.forEach((user) =>
    stmt.run(
      user.id,
      user.fullName,
      user.email,
      user.phone,
      user.department,
      user.academicYear,
      user.profilePicture,
      user.role,
      user.currentClubId,
      user.joinedDate,
      user.bio ?? null,
      toJson(user.achievements ?? []),
      toJson(user.certifications ?? []),
      user.status,
    ),
  );
};

const insertClubMemberships = (memberships: ClubMembership[]) => {
  const stmt = database.prepare(
    `INSERT INTO club_memberships (
      id, club_id, user_id, role, department, joined_date, status, delegated_permissions_json
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
  );
  memberships.forEach((membership) =>
    stmt.run(
      membership.id,
      membership.clubId,
      membership.userId,
      membership.role,
      membership.department,
      membership.joinedDate,
      membership.status,
      toJson(membership.delegatedPermissions ?? []),
    ),
  );
};

const insertAnnouncements = (announcements: Announcement[]) => {
  const stmt = database.prepare(
    `INSERT INTO announcements (
      id, club_id, creator_id, creator_name, creator_role, title, content, target_channels_json, priority,
      is_pinned, requires_approval, approval_status, approved_by, created_at, read_count, total_target_users
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  );
  announcements.forEach((announcement) =>
    stmt.run(
      announcement.id,
      announcement.clubId,
      announcement.creatorId,
      announcement.creatorName,
      announcement.creatorRole,
      announcement.title,
      announcement.content,
      toJson(announcement.targetChannels),
      announcement.priority,
      boolInt(announcement.isPinned),
      boolInt(announcement.requiresApproval),
      announcement.approvalStatus,
      announcement.approvedBy ?? null,
      announcement.createdAt,
      announcement.readCount,
      announcement.totalTargetUsers,
    ),
  );
};

const insertAnnouncementRecipients = (recipients: AnnouncementRecipient[]) => {
  const stmt = database.prepare("INSERT INTO announcement_recipients (id, announcement_id, user_id, user_name, is_read, read_at) VALUES (?, ?, ?, ?, ?, ?)");
  recipients.forEach((recipient) => stmt.run(recipient.id, recipient.announcementId, recipient.userId, recipient.userName, boolInt(recipient.isRead), recipient.readAt ?? null));
};

const insertAnnouncementReadReceipts = (recipients: AnnouncementRecipient[]) => {
  const stmt = database.prepare("INSERT INTO announcement_read_receipts (id, announcement_id, user_id, read_at) VALUES (?, ?, ?, ?)");
  recipients
    .filter((recipient) => recipient.isRead)
    .forEach((recipient) => stmt.run(recipient.id, recipient.announcementId, recipient.userId, recipient.readAt ?? null));
};

const insertEvents = (events: Event[]) => {
  const stmt = database.prepare(
    `INSERT INTO events (
      id, club_id, title, description, banner, organizer, venue, event_date, registration_deadline, capacity,
      registered_count, category, status, required_volunteers, assigned_volunteers_count, contact_person,
      contact_phone, timeline_json, report_json
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  );
  events.forEach((event) =>
    stmt.run(
      event.id,
      event.clubId,
      event.title,
      event.description,
      event.banner,
      event.organizer,
      event.venue,
      event.eventDate,
      event.registrationDeadline,
      event.capacity,
      event.registeredCount,
      event.category,
      event.status,
      event.requiredVolunteers,
      event.assignedVolunteersCount,
      event.contactPerson,
      event.contactPhone,
      toJson(event.timeline),
      event.report ? toJson(event.report) : null,
    ),
  );
};

const insertEventRegistrations = (registrations: SerializableLegacyStore["eventRegistrations"]) => {
  const stmt = database.prepare("INSERT OR REPLACE INTO event_registrations (id, event_id, user_id, user_name, user_email, registration_date, attendance_status, role) VALUES (?, ?, ?, ?, ?, ?, ?, ?)");
  registrations.forEach((registration) => stmt.run(registration.id, registration.eventId, registration.userId, registration.userName, registration.userEmail, registration.registrationDate, boolInt(registration.attendanceStatus), registration.role));
};

const insertTasks = (tasks: Task[]) => {
  const stmt = database.prepare(
    `INSERT OR REPLACE INTO tasks (
      id, club_id, creator_id, creator_name, assignee_id, assignee_name, assignee_role, reviewer_id, reviewer_name,
      title, description, department, priority, deadline, estimated_hours, status, progress_percent,
      dependencies_json, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  );
  tasks.forEach((task) =>
    stmt.run(
      task.id,
      task.clubId,
      task.creatorId,
      task.creatorName,
      task.assigneeId,
      task.assigneeName,
      task.assigneeRole,
      task.reviewerId,
      task.reviewerName,
      task.title,
      task.description,
      task.department,
      task.priority,
      task.deadline,
      task.estimatedHours,
      task.status,
      task.progressPercent,
      task.dependencies ? toJson(task.dependencies) : null,
      task.createdAt,
    ),
  );
};

const insertTaskCheckpoints = (tasks: Task[]) => {
  const stmt = database.prepare("INSERT OR REPLACE INTO task_checkpoints (id, task_id, sequence_number, title, completed, required_proof_type, submitted_proof_json) VALUES (?, ?, ?, ?, ?, ?, ?)");
  let checkpointId = 1;
  tasks.forEach((task) =>
    task.checkpoints?.forEach((checkpoint) =>
      stmt.run(
        checkpoint.id ? Number(checkpoint.id) : checkpointId++,
        task.id,
        checkpoint.sequenceNumber || 1,
        checkpoint.title || 'Checkpoint',
        boolInt(checkpoint.completed),
        checkpoint.requiredProofType ?? null,
        checkpoint.submittedProof ? toJson(checkpoint.submittedProof) : null,
      ),
    ),
  );
};

const insertTaskProofSubmissions = (tasks: Task[], users: User[] = []) => {
  const stmt = database.prepare(
    `INSERT OR REPLACE INTO task_proof_submissions (
      id, checkpoint_id, submitted_by, image_url, notes, approval_status, reviewed_by, review_notes, submitted_at, reviewed_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  );

  let generatedId = 1;
  tasks.forEach((task) => {
    task.checkpoints.forEach((checkpoint) => {
      if (!checkpoint.submittedProof) return;
      const submittedUser = findUserByName(checkpoint.submittedProof.submittedBy, users);
      stmt.run(
        generatedId++,
        checkpoint.id,
        submittedUser?.id ?? task.assigneeId,
        checkpoint.submittedProof.fileUrl ?? "",
        checkpoint.submittedProof.remarks ?? null,
        checkpoint.submittedProof.approvalStatus,
        null,
        null,
        checkpoint.submittedProof.submittedAt,
        null,
      );
    });
  });
};

const insertDiscussions = (discussions: DiscussionPost[]) => {
  const stmt = database.prepare(
    `INSERT OR REPLACE INTO discussions (
      id, club_id, author_id, author_name, author_role, author_avatar, category, title, content, upvotes,
      has_upvoted, is_pinned, is_answered, poll_json, attachments_json, code_snippet_json, created_at, comments_count
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  );
  discussions.forEach((discussion) =>
    stmt.run(
      discussion.id,
      discussion.clubId,
      discussion.authorId,
      discussion.authorName,
      discussion.authorRole,
      discussion.authorAvatar,
      discussion.category,
      discussion.title,
      discussion.content,
      discussion.upvotes,
      boolInt(Boolean(discussion.hasUpvoted)),
      boolInt(discussion.isPinned),
      boolInt(discussion.isAnswered),
      discussion.poll ? toJson(discussion.poll) : null,
      discussion.attachments ? toJson(discussion.attachments) : null,
      discussion.codeSnippet ? toJson(discussion.codeSnippet) : null,
      discussion.createdAt,
      discussion.commentsCount,
    ),
  );
};

const insertComments = (comments: Comment[]) => {
  const stmt = database.prepare("INSERT OR REPLACE INTO comments (id, discussion_id, author_id, author_name, author_role, author_avatar, content, is_answer, created_at, parent_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)");
  comments.forEach((comment) => stmt.run(comment.id, comment.discussionId, comment.authorId, comment.authorName, comment.authorRole, comment.authorAvatar, comment.content, boolInt(comment.isAnswer), comment.createdAt, comment.parentId ?? null));
};

const insertDiscussionComments = (comments: Comment[]) => {
  const stmt = database.prepare("INSERT OR REPLACE INTO discussion_comments (id, discussion_id, author_id, content, created_at) VALUES (?, ?, ?, ?, ?)");
  comments.forEach((comment) => stmt.run(comment.id, comment.discussionId, comment.authorId, comment.content, comment.createdAt));
};

const insertResources = (resources: Resource[]) => {
  const stmt = database.prepare(
    `INSERT OR REPLACE INTO resources (
      id, club_id, department, year, category, title, description, file_path, file_size, file_type, uploaded_by,
      uploaded_by_name, upload_date, uploaded_at, version, download_count, tags_json, is_archived, file_url
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  );
  resources.forEach((resource) =>
    stmt.run(
      resource.id,
      resource.clubId,
      resource.department,
      resource.year,
      resource.category,
      resource.title,
      resource.description,
      resource.filePath,
      resource.fileSize,
      resource.fileType,
      resource.uploadedBy,
      resource.uploadedByName ?? null,
      resource.uploadDate,
      resource.uploadedAt ?? null,
      String(resource.version),
      resource.downloadCount,
      toJson(resource.tags),
      boolInt(resource.isArchived),
      resource.fileUrl ?? null,
    ),
  );
};

const insertAttendanceSessions = (sessions: AttendanceSession[]) => {
  const stmt = database.prepare("INSERT OR REPLACE INTO attendance_sessions (id, event_id, event_title, date, session_type, attendance_method, qr_code_url, total_members, present_count, late_count, created_by) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)");
  sessions.forEach((session) => stmt.run(session.id, session.eventId ?? null, session.eventTitle, session.date, session.sessionType, session.attendanceMethod, session.qrCodeUrl, session.totalMembers, session.presentCount, session.lateCount, session.createdBy));
};

const insertAttendanceRecords = (records: AttendanceRecord[]) => {
  const stmt = database.prepare("INSERT OR REPLACE INTO attendance_records (id, session_id, user_id, user_name, department, check_in_time, status) VALUES (?, ?, ?, ?, ?, ?, ?)");
  records.forEach((record) => stmt.run(record.id, record.sessionId, record.userId, record.userName, record.department, record.checkInTime, record.status));
};

const insertCompetitions = (competitions: Competition[]) => {
  const stmt = database.prepare("INSERT OR REPLACE INTO competitions (id, club_id, title, organizer, deadline, event_date, registration_link, mentor_name, stages_json, result, certificates_url) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)");
  competitions.forEach((competition) => stmt.run(competition.id, competition.clubId, competition.title, competition.organizer, competition.deadline, competition.eventDate, competition.registrationLink, competition.mentorName, toJson(competition.stages), competition.result ?? null, competition.certificatesUrl ?? null));
};

const insertCompetitionTeams = (teams: CompetitionTeamRow[]) => {
  const stmt = database.prepare("INSERT OR REPLACE INTO competition_teams (id, competition_id, team_name, member_names_json, created_at) VALUES (?, ?, ?, ?, ?)");
  teams.forEach((team) => stmt.run(team.id, team.competitionId, team.teamName, team.memberNamesJson, team.createdAt));
};

const insertCompetitionTeamMembers = (teams: CompetitionTeamRow[], users: User[] = []) => {
  const stmt = database.prepare("INSERT OR REPLACE INTO competition_team_members (id, team_id, user_email, joined_at) VALUES (?, ?, ?, ?)");
  let generatedId = 1;
  teams.forEach((team) => {
    const memberNames = parseJsonArray<string>(team.memberNamesJson, []);
    memberNames.forEach((memberName) => {
      const user = findUserByName(memberName, users);
      stmt.run(generatedId++, team.id, user?.email ?? `${memberName.toLowerCase().replace(/\s+/g, ".")}@example.com`, team.createdAt);
    });
  });
};

const insertNotifications = (notifications: NotificationItem[]) => {
  const stmt = database.prepare("INSERT OR REPLACE INTO notifications (id, sender_id, sender_name, receiver_id, title, message, type, priority, group_category, is_read, is_snoozed, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)");
  notifications.forEach((notification) => stmt.run(notification.id, notification.senderId ?? null, notification.senderName, notification.receiverId, notification.title, notification.message, notification.type, notification.priority, notification.groupCategory ?? null, boolInt(notification.isRead), boolInt(Boolean(notification.isSnoozed)), notification.createdAt));
};

const insertAuditLogs = (logs: AuditLog[]) => {
  const stmt = database.prepare("INSERT OR REPLACE INTO audit_logs (id, user_name, user_role, action, target, timestamp, category) VALUES (?, ?, ?, ?, ?, ?, ?)");
  logs.forEach((log) => stmt.run(log.id, log.userName, log.userRole, log.action, log.target, log.timestamp, log.category));
};

const insertUserSkills = (skills: UserSkill[]) => {
  const stmt = database.prepare("INSERT OR REPLACE INTO user_skills (id, user_id, skill_name, proficiency_level) VALUES (?, ?, ?, ?)");
  skills.forEach((skill, index) => stmt.run(index + 1, skill.skillId, skill.skillName, skill.proficiencyLevel));
};

const insertAvailabilitySlots = (slots: AvailabilitySlot[]) => {
  const stmt = database.prepare("INSERT OR REPLACE INTO availability_slots (id, weekday, time_slot, status) VALUES (?, ?, ?, ?)");
  slots.forEach((slot) => stmt.run(slot.id, slot.weekday, slot.timeSlot, slot.status));
};

const insertAuthPasswords = (authPasswords: Map<number, string>) => {
  const stmt = database.prepare("INSERT OR REPLACE INTO auth_passwords (user_id, password) VALUES (?, ?)");
  authPasswords.forEach((password, userId) => stmt.run(userId, password));
};

const insertAuthTokens = (authTokens: Map<string, number>) => {
  const stmt = database.prepare("INSERT OR REPLACE INTO auth_tokens (token, user_id) VALUES (?, ?)");
  authTokens.forEach((userId, token) => stmt.run(token, userId));
};

const clearTables = () => {
  if (!database) return;
  const tables = [
    "auth_tokens",
    "auth_passwords",
    "availability_slots",
    "user_skills",
    "audit_logs",
    "notifications",
    "competition_team_members",
    "competition_teams",
    "competitions",
    "attendance_records",
    "attendance_sessions",
    "resources",
    "discussion_comments",
    "comments",
    "discussions",
    "task_proof_submissions",
    "task_checkpoints",
    "tasks",
    "event_registrations",
    "events",
    "announcement_read_receipts",
    "announcement_recipients",
    "announcements",
    "club_memberships",
    "users",
    "clubs",
    "roles_permissions",
    "permissions",
  ];
  tables.forEach((table) => {
    try {
      database.exec(`DELETE FROM ${table}`);
    } catch {}
  });
};

const writeStoreToTables = (store: BackendStore) => {
  if (!database) return;
  try {
    database.exec("BEGIN IMMEDIATE TRANSACTION");
    try {
      clearTables();
      insertPermissions(store.permissions);
      insertRolesPermissions(store.rolesPermissions);
      insertClubs(store.clubs);
      insertUsers(store.users);
      insertClubMemberships(store.clubMemberships);
      insertAnnouncements(store.announcements);
      insertAnnouncementRecipients(store.announcementRecipients);
      insertAnnouncementReadReceipts(store.announcementRecipients);
      insertEvents(store.events);
      insertEventRegistrations(store.eventRegistrations);
      insertTasks(store.tasks);
      insertTaskCheckpoints(store.tasks);
      insertTaskProofSubmissions(store.tasks, store.users);
      insertDiscussions(store.discussions);
      insertComments(store.comments);
      insertDiscussionComments(store.comments);
      insertResources(store.resources);
      insertAttendanceSessions(store.attendanceSessions);
      insertAttendanceRecords(store.attendanceRecords);
      insertCompetitions(store.competitions);
      insertCompetitionTeams(store.competitionTeams);
      insertCompetitionTeamMembers(store.competitionTeams, store.users);
      insertNotifications(store.notifications);
      insertAuditLogs(store.auditLogs);
      insertUserSkills(store.userSkills);
      insertAvailabilitySlots(store.availabilitySlots);
      insertAuthPasswords(store.authPasswords);
      insertAuthTokens(store.authTokens);
      database.exec("COMMIT");
    } catch (error) {
      try {
        database.exec("ROLLBACK");
      } catch {}
      console.warn("Notice: Table write error:", error);
    }
  } catch (err) {
    console.warn("Notice: Transaction start error:", err);
  }
};

const seedAndReturn = (store: BackendStore) => {
  if (database) {
    try {
      writeStoreToTables(store);
      database.prepare("DELETE FROM app_state WHERE state_key = ?").run("backend_store");
      return loadStoreFromTables();
    } catch (e) {
      console.warn("Notice: SQLite seeding skipped:", e);
    }
  }
  return store;
};

const createSchema = () => {
  if (!database) return;
  schemaStatements.forEach((statement) => {
    try {
      database.exec(statement);
    } catch (e) {
      console.warn("Notice: Schema statement error:", e);
    }
  });
};

createSchema();

const store: BackendStore = hasRelationalData()
  ? loadStoreFromTables()
  : loadLegacyStore()
    ? seedAndReturn(hydrateLegacyStore(loadLegacyStore()!))
    : seedAndReturn(createInitialStore());

function ensureAdminUser(targetStore: BackendStore) {
  let admin = targetStore.users.find((u) => u.email.toLowerCase() === "admin@smail.iitm.ac.in");
  if (!admin) {
    const maxId = targetStore.users.length ? Math.max(...targetStore.users.map((u) => u.id)) : 0;
    admin = {
      id: maxId + 1,
      fullName: "IITM Admin",
      email: "admin@smail.iitm.ac.in",
      phone: "+91 44 2257 8000",
      department: "Core Team",
      academicYear: 4,
      profilePicture: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=250",
      role: "Super Admin",
      currentClubId: targetStore.clubs[0]?.id ?? 1,
      joinedDate: new Date().toISOString(),
      bio: "System Administrator for Vector Stack Student Clubs.",
      status: "Active",
    };
    targetStore.users.unshift(admin);
  } else {
    admin.role = "Super Admin";
  }
  // Default developer admin password is "admin"
  targetStore.authPasswords.set(admin.id, "admin");
}

ensureAdminUser(store);
persistStore(store);

function hydrateLegacyStore(legacy: SerializableLegacyStore): BackendStore {
  const users = legacy.users && legacy.users.length ? legacy.users : clone(mockUsers);
  const clubs = legacy.clubs && legacy.clubs.length ? legacy.clubs : clone(mockClubs);
  const permissions = clone(mockPermissions);
  const rolesPermissions = clone(defaultRolesPermissions);
  return {
    users,
    clubs,
    permissions,
    rolesPermissions,
    clubMemberships: deriveClubMemberships(users),
    announcements: legacy.announcements ?? [],
    announcementRecipients: legacy.announcementRecipients ?? [],
    events: legacy.events ?? [],
    eventRegistrations: legacy.eventRegistrations ?? [],
    tasks: legacy.tasks ?? [],
    discussions: legacy.discussions ?? [],
    comments: legacy.comments ?? [],
    resources: legacy.resources ?? [],
    attendanceSessions: legacy.attendanceSessions ?? [],
    attendanceRecords: legacy.attendanceRecords ?? [],
    competitions: legacy.competitions ?? [],
    competitionTeams: (legacy.competitionTeams ?? []).map((team) => ({
      id: team.id,
      competitionId: team.competitionId,
      teamName: team.teamName,
      memberNamesJson: toJson(team.memberNames ?? []),
      createdAt: team.createdAt,
    })),
    notifications: legacy.notifications ?? [],
    auditLogs: legacy.auditLogs ?? [],
    userSkills: legacy.userSkills ?? [],
    availabilitySlots: legacy.availabilitySlots ?? [],
    authPasswords: new Map(legacy.authPasswords ?? []),
    authTokens: new Map(legacy.authTokens ?? []),
  };
}

export { store };

export function persistStore(nextStore: BackendStore = store) {
  try {
    writeStoreToTables(nextStore);
  } catch (err) {
    console.warn("Notice: Persistent DB synchronization skipped:", (err as Error)?.message || err);
  }
}
