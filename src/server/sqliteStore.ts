import { createRequire } from "module";
import { dirname, join } from "path";
import { existsSync, mkdirSync } from "fs";
import {
  mockUsers,
  mockClubs,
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
  Comment,
  Competition,
  DiscussionPost,
  Event,
  EventRegistration,
  NotificationItem,
  Resource,
  Task,
  User,
  UserSkill,
} from "../types";

const require = createRequire(import.meta.url);
const { DatabaseSync } = require("node:sqlite") as { DatabaseSync: new (path: string) => any };

export type StoredCompetitionTeam = {
  id: number;
  competitionId: number;
  teamName: string;
  memberNames: string[];
  createdAt: string;
};

export type BackendStore = {
  users: User[];
  clubs: Club[];
  announcements: Announcement[];
  announcementRecipients: AnnouncementRecipient[];
  events: Event[];
  eventRegistrations: EventRegistration[];
  tasks: Task[];
  discussions: DiscussionPost[];
  comments: Comment[];
  resources: Resource[];
  attendanceSessions: AttendanceSession[];
  attendanceRecords: AttendanceRecord[];
  competitions: Competition[];
  competitionTeams: StoredCompetitionTeam[];
  notifications: NotificationItem[];
  auditLogs: AuditLog[];
  userSkills: UserSkill[];
  availabilitySlots: AvailabilitySlot[];
  authPasswords: Map<number, string>;
  authTokens: Map<string, number>;
};

type SerializableStore = Omit<BackendStore, "authPasswords" | "authTokens"> & {
  authPasswords: Array<[number, string]>;
  authTokens: Array<[string, number]>;
};

const dataDirectory = join(process.cwd(), "data");
const databasePath = join(dataDirectory, "vector-stack.sqlite");

if (!existsSync(dataDirectory)) {
  mkdirSync(dataDirectory, { recursive: true });
}

const database = new DatabaseSync(databasePath);
database.exec(`
  CREATE TABLE IF NOT EXISTS app_state (
    state_key TEXT PRIMARY KEY,
    payload TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );
`);

const clone = <T,>(value: T): T => JSON.parse(JSON.stringify(value)) as T;

const createInitialStore = (): BackendStore => {
  const initialStore: BackendStore = {
    users: clone(mockUsers),
    clubs: clone(mockClubs),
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
    notifications: clone(mockNotifications),
    auditLogs: clone(mockAuditLogs),
    userSkills: clone(mockUserSkills),
    availabilitySlots: clone(mockAvailabilitySlots),
    authPasswords: new Map(),
    authTokens: new Map(),
  };

  initialStore.users.forEach((user, index) => {
    initialStore.authPasswords.set(user.id, index === 0 ? "password123" : `password${user.id}`);
  });

  return initialStore;
};

const serializeStore = (store: BackendStore): SerializableStore => ({
  ...store,
  authPasswords: Array.from(store.authPasswords.entries()),
  authTokens: Array.from(store.authTokens.entries()),
});

const reviveStore = (payload: SerializableStore): BackendStore => ({
  ...payload,
  authPasswords: new Map(payload.authPasswords),
  authTokens: new Map(payload.authTokens),
});

const loadStore = (): BackendStore => {
  const row = database.prepare("SELECT payload FROM app_state WHERE state_key = ?").get("backend_store") as { payload?: string } | undefined;
  if (!row?.payload) {
    const initialStore = createInitialStore();
    persistStore(initialStore);
    return initialStore;
  }

  return reviveStore(JSON.parse(row.payload) as SerializableStore);
};

export const store = loadStore();

export function persistStore(nextStore: BackendStore = store) {
  const payload = JSON.stringify(serializeStore(nextStore));
  database.prepare(
    `
      INSERT INTO app_state (state_key, payload, updated_at)
      VALUES (?, ?, ?)
      ON CONFLICT(state_key) DO UPDATE SET
        payload = excluded.payload,
        updated_at = excluded.updated_at
    `,
  ).run("backend_store", payload, new Date().toISOString());
}
