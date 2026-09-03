var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));

// server.ts
var import_express2 = __toESM(require("express"), 1);
var import_path2 = __toESM(require("path"), 1);
var import_vite = require("vite");
var import_dotenv = __toESM(require("dotenv"), 1);
var import_genai = require("@google/genai");

// src/server/backendRoutes.ts
var import_express = __toESM(require("express"), 1);

// src/server/relationalStore.ts
var import_module = require("module");
var import_fs = require("fs");
var import_path = require("path");

// src/data/mockData.ts
var mockClubs = [
  {
    id: 1,
    name: "CFI Clubs",
    code: "CFI",
    description: "Centre for Innovation - The ultimate student innovation hub at IIT Madras.",
    logo: "\u26A1",
    category: "Technical Innovation Hub",
    memberCount: 240,
    createdDate: "2020-08-15"
  },
  {
    id: 2,
    name: "Raftar Formula Racing",
    code: "RAFTAR",
    description: "Student Formula Racing team designing and building electric racecars for international competitions.",
    logo: "\u{1F3CE}\uFE0F",
    category: "Automotive & Racing",
    memberCount: 65,
    createdDate: "2018-03-10"
  },
  {
    id: 3,
    name: "Avishkar Hyperloop",
    code: "HYPER",
    description: "Building pod prototypes for sub-surface high-speed hyperloop transport systems.",
    logo: "\u{1F685}",
    category: "Aerospace & Transport",
    memberCount: 52,
    createdDate: "2019-01-20"
  },
  {
    id: 4,
    name: "Shaastra Team",
    code: "SHAASTRA",
    description: "Organizing committee for IIT Madras annual technical festival Shaastra.",
    logo: "\u2728",
    category: "Technical Festival",
    memberCount: 180,
    createdDate: "2015-09-01"
  },
  {
    id: 5,
    name: "Programming Club",
    code: "PCLUB",
    description: "Competitive programming, open-source development, systems, and AI enthusiast community.",
    logo: "\u{1F4BB}",
    category: "Software & Computing",
    memberCount: 120,
    createdDate: "2017-04-12"
  },
  {
    id: 6,
    name: "Robotics Club",
    code: "ROBO",
    description: "Designing autonomous mobile robots, drones, manipulation arms, and embedded systems.",
    logo: "\u{1F916}",
    category: "Robotics & Mechatronics",
    memberCount: 88,
    createdDate: "2016-11-05"
  },
  {
    id: 7,
    name: "E-Cell",
    code: "ECELL",
    description: "Entrepreneurship Cell fostering startup culture, venture acceleration, and funding pitches.",
    logo: "\u{1F680}",
    category: "Entrepreneurship",
    memberCount: 95,
    createdDate: "2016-02-14"
  }
];
var mockUsers = [
  {
    id: 101,
    fullName: "Dinesh Falle",
    email: "ee25b049@smail.iitm.ac.in",
    phone: "+91 98765 43210",
    department: "Core Team",
    academicYear: 4,
    profilePicture: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=250",
    role: "Club Head",
    currentClubId: 1,
    joinedDate: "2023-07-20",
    bio: "Product Manager & CFI Head lead driving cross-club synergies and strategic innovation projects.",
    achievements: ["Inter-IIT Tech Meet Gold Medalist", "CFI Best Project Award 2025"],
    certifications: ["Agile Scrum Product Owner", "Google Cloud Certified Engineer"],
    status: "Active"
  },
  {
    id: 102,
    fullName: "Paardheev",
    email: "cs23b087@smail.iitm.ac.in",
    phone: "+91 98765 43211",
    department: "Software & AI",
    academicYear: 3,
    profilePicture: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=250",
    role: "Super Coordinator",
    currentClubId: 1,
    joinedDate: "2023-08-01",
    bio: "Backend architect specializing in distributed systems, real-time sync, and scalable web apps.",
    achievements: ["GSOC 2024 Contributor", "ICP-CC Regional Qualifier"],
    certifications: ["AWS Solutions Architect Associate"],
    status: "Active"
  },
  {
    id: 103,
    fullName: "Gunja Tejaswi",
    email: "cs23b023@smail.iitm.ac.in",
    phone: "+91 98765 43212",
    department: "Media & Design",
    academicYear: 3,
    profilePicture: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=250",
    role: "Coordinator",
    currentClubId: 1,
    joinedDate: "2023-08-05",
    bio: "UI/UX Designer and Frontend Specialist passionate about high-fidelity user interaction systems.",
    achievements: ["Shaastra Brand Design Winner", "Best Design System 2025"],
    certifications: ["Figma UX Professional Certification"],
    status: "Active"
  },
  {
    id: 104,
    fullName: "Kanikicharla Vedasree",
    email: "cs23b082@smail.iitm.ac.in",
    phone: "+91 98765 43213",
    department: "Software & AI",
    academicYear: 3,
    profilePicture: "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&q=80&w=250",
    role: "Team Lead",
    currentClubId: 1,
    joinedDate: "2023-08-10",
    bio: "Code reviewer & quality engineering lead driving software integrity across sub-teams.",
    achievements: ["HackIITM First Runner-Up"],
    status: "Active"
  },
  {
    id: 105,
    fullName: "V Pravas",
    email: "da25b051@smail.iitm.ac.in",
    phone: "+91 98765 43214",
    department: "Events & Operations",
    academicYear: 2,
    profilePicture: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=250",
    role: "Member",
    currentClubId: 1,
    joinedDate: "2024-08-01",
    bio: "Data analytics enthusiast & QA tester evaluating venue logistics and participation metrics.",
    status: "Active"
  },
  {
    id: 106,
    fullName: "Prof. Nishad Kothari",
    email: "facad_cfi@iitm.ac.in",
    phone: "+91 94440 12345",
    department: "Core Team",
    academicYear: 0,
    profilePicture: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&q=80&w=250",
    role: "Faculty Advisor",
    currentClubId: 1,
    joinedDate: "2022-01-01",
    bio: "Faculty Advisor overseeing CFI projects, compliance, budget approvals, and academic guidance.",
    status: "Active"
  },
  {
    id: 107,
    fullName: "Harini Subramanian",
    email: "ee24b012@smail.iitm.ac.in",
    phone: "+91 98765 43215",
    department: "Media & Design",
    academicYear: 2,
    profilePicture: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=250",
    role: "Volunteer",
    currentClubId: 1,
    joinedDate: "2024-08-15",
    bio: "Volunteer coordinator helping manage social media accounts and workshop registrations.",
    status: "Active"
  }
];
var mockPermissions = [
  { id: 1, name: "Manage Members", category: "Members", description: "Add, remove, or edit member roles and department assignments" },
  { id: 2, name: "Task Management", category: "Tasks", description: "Create, assign, review, and delete club tasks and checkpoints" },
  { id: 3, name: "Event Management", category: "Events", description: "Schedule events, manage volunteer allocations, and post reports" },
  { id: 4, name: "Resource Upload", category: "Resources", description: "Upload documents, brand assets, CAD models, and manage repository" },
  { id: 5, name: "Attendance Management", category: "Attendance", description: "Generate QR codes and manually edit attendance records" },
  { id: 6, name: "Broadcast Announcements", category: "Announcements", description: "Send club-wide, channel-specific, or urgent announcements" }
];
var mockAnnouncements = [
  {
    id: 1,
    clubId: 1,
    creatorId: 101,
    creatorName: "Dinesh Falle",
    creatorRole: "Club Head",
    title: "Mid-Semester CFI All-Hands Review & Demo Day",
    content: "All coordinators and core members are requested to gather at the CFI Main Hall on Saturday at 5:00 PM. Each team will present a 5-minute checkpoint update.",
    targetChannels: ["Everyone", "Core Team"],
    priority: "Urgent",
    isPinned: true,
    requiresApproval: true,
    approvalStatus: "Approved",
    approvedBy: "Prof. Nishad Kothari",
    createdAt: "2026-07-22T10:30:00Z",
    readCount: 47,
    totalTargetUsers: 63
  },
  {
    id: 2,
    clubId: 1,
    creatorId: 103,
    creatorName: "Gunja Tejaswi",
    creatorRole: "Coordinator",
    title: "Updated Brand Assets & Poster Templates for Shaastra 2026",
    content: "The media team has released new Figma component libraries and vector logos in the Resource Repository under /Media/2026/Brand Assets. Please adhere strictly to typographic guidelines.",
    targetChannels: ["Media & Design", "Software & AI"],
    priority: "Important",
    isPinned: false,
    requiresApproval: false,
    approvalStatus: "Approved",
    createdAt: "2026-07-21T14:15:00Z",
    readCount: 38,
    totalTargetUsers: 45
  },
  {
    id: 3,
    clubId: 1,
    creatorId: 102,
    creatorName: "Paardheev",
    creatorRole: "Super Coordinator",
    title: "Backend API Migration & Authentication Key Refresh",
    content: "We are completing the migration to the new role-based permission database tables today between 11:00 PM and 1:00 AM. Minor downtime may occur in local sync tools.",
    targetChannels: ["Software & AI"],
    priority: "Normal",
    isPinned: false,
    requiresApproval: true,
    approvalStatus: "Approved",
    approvedBy: "Dinesh Falle",
    createdAt: "2026-07-20T18:00:00Z",
    readCount: 22,
    totalTargetUsers: 25
  }
];
var mockAnnouncementRecipients = [
  { id: 1, announcementId: 1, userId: 101, userName: "Dinesh Falle", isRead: true, readAt: "2026-07-22T10:31:00Z" },
  { id: 2, announcementId: 1, userId: 102, userName: "Paardheev", isRead: true, readAt: "2026-07-22T10:45:00Z" },
  { id: 3, announcementId: 1, userId: 103, userName: "Gunja Tejaswi", isRead: true, readAt: "2026-07-22T11:02:00Z" },
  { id: 4, announcementId: 1, userId: 104, userName: "Kanikicharla Vedasree", isRead: false },
  { id: 5, announcementId: 1, userId: 105, userName: "V Pravas", isRead: false }
];
var mockEvents = [
  {
    id: 201,
    clubId: 1,
    title: "Inter-IIT Tech Meet Hackathon 2026",
    description: "48-hour continuous technical hackathon problem statement briefing and team formation event.",
    banner: "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&q=80&w=800",
    organizer: "CFI Core Committee",
    venue: "CRC Building Hall 101, IIT Madras",
    eventDate: "2026-08-05T09:00:00Z",
    registrationDeadline: "2026-08-02T23:59:00Z",
    capacity: 200,
    registeredCount: 142,
    category: "Hackathon",
    status: "Registration Open",
    requiredVolunteers: 12,
    assignedVolunteersCount: 9,
    contactPerson: "Paardheev",
    contactPhone: "+91 98765 43211",
    timeline: [
      { id: 1, title: "Event Created", status: "completed", date: "2026-07-15" },
      { id: 2, title: "Registrations Open", status: "current", date: "2026-07-20" },
      { id: 3, title: "Volunteer Selection", status: "upcoming", date: "2026-08-01" },
      { id: 4, title: "Venue Confirmed", status: "upcoming", date: "2026-08-03" },
      { id: 5, title: "Event Day", status: "upcoming", date: "2026-08-05" },
      { id: 6, title: "Report Uploaded", status: "upcoming" },
      { id: 7, title: "Closed", status: "upcoming" }
    ]
  },
  {
    id: 202,
    clubId: 1,
    title: "Autonomous Mobile Robot (AMR) Hardware Workshop",
    description: "Hands-on training session covering ROS2 navigation, LiDAR mapping, and motor driver calibration.",
    banner: "https://images.unsplash.com/photo-1485827404703-89b55fcc595e?auto=format&fit=crop&q=80&w=800",
    organizer: "Robotics Club Lead",
    venue: "CFI Robotics Workshop Lab",
    eventDate: "2026-07-18T14:00:00Z",
    registrationDeadline: "2026-07-16T18:00:00Z",
    capacity: 50,
    registeredCount: 50,
    category: "Workshop",
    status: "Completed",
    requiredVolunteers: 5,
    assignedVolunteersCount: 5,
    contactPerson: "Gunja Tejaswi",
    contactPhone: "+91 98765 43212",
    timeline: [
      { id: 1, title: "Event Created", status: "completed", date: "2026-07-01" },
      { id: 2, title: "Registrations Open", status: "completed", date: "2026-07-05" },
      { id: 3, title: "Volunteer Selection", status: "completed", date: "2026-07-10" },
      { id: 4, title: "Venue Confirmed", status: "completed", date: "2026-07-12" },
      { id: 5, title: "Event Day", status: "completed", date: "2026-07-18" },
      { id: 6, title: "Report Uploaded", status: "completed", date: "2026-07-19" },
      { id: 7, title: "Closed", status: "completed", date: "2026-07-20" }
    ],
    report: {
      summary: "Successfully trained 50 participants on ROS2 Navigation stack and custom differential drive robot kits.",
      photos: [
        "https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&q=80&w=400",
        "https://images.unsplash.com/photo-1581092335397-9583fe92d232?auto=format&fit=crop&q=80&w=400"
      ],
      attendanceCount: 48,
      expenditure: 12500,
      feedbackScore: 4.9,
      winners: ["Team CyberDyne (1st)", "Team RoboPulse (2nd)"],
      reportPdfUrl: "/reports/amr_workshop_2026_final.pdf"
    }
  }
];
var mockTasks = [
  {
    id: 301,
    clubId: 1,
    creatorId: 101,
    creatorName: "Dinesh Falle",
    assigneeId: 103,
    assigneeName: "Gunja Tejaswi",
    assigneeRole: "Coordinator",
    reviewerId: 102,
    reviewerName: "Paardheev",
    title: "Design Promotional Posters & Social Banners for Tech Meet 2026",
    description: "Create standardized graphic assets in Figma using official primary palette and vector icon set.",
    department: "Media & Design",
    priority: "High",
    deadline: "2026-07-28",
    estimatedHours: 12,
    status: "In Progress",
    progressPercent: 60,
    createdAt: "2026-07-20",
    checkpoints: [
      { id: 1, taskId: 301, sequenceNumber: 1, title: "Draft Wireframe & Color Selection", completed: true },
      { id: 2, taskId: 301, sequenceNumber: 2, title: "Review by Core Team", completed: true },
      { id: 3, taskId: 301, sequenceNumber: 3, title: "Corrections and Typography Adjustments", completed: true },
      { id: 4, taskId: 301, sequenceNumber: 4, title: "Final High-Res Export", completed: false, requiredProofType: "image" },
      { id: 5, taskId: 301, sequenceNumber: 5, title: "Uploaded to Resource Repository", completed: false, requiredProofType: "link" }
    ]
  },
  {
    id: 302,
    clubId: 1,
    creatorId: 102,
    creatorName: "Paardheev",
    assigneeId: 104,
    assigneeName: "Kanikicharla Vedasree",
    assigneeRole: "Team Lead",
    reviewerId: 101,
    reviewerName: "Dinesh Falle",
    title: "Implement Role-Based Delegated Permission Checks in API Gateway",
    description: "Build backend middleware verifying membership token roles and customized permission flags.",
    department: "Software & AI",
    priority: "Critical",
    deadline: "2026-07-26",
    estimatedHours: 16,
    status: "Waiting Review",
    progressPercent: 90,
    createdAt: "2026-07-18",
    checkpoints: [
      { id: 10, taskId: 302, sequenceNumber: 1, title: "Schema Definition & Drizzle Migration", completed: true },
      { id: 11, taskId: 302, sequenceNumber: 2, title: "Express Middleware Logic", completed: true },
      { id: 12, taskId: 302, sequenceNumber: 3, title: "Unit Tests for Edge Cases", completed: true, requiredProofType: "PDF", submittedProof: { fileUrl: "https://example.com/test-report.pdf", remarks: "Passed all 24 unit test suites with 98% coverage.", submittedAt: "2026-07-22T16:00:00Z", submittedBy: "Kanikicharla Vedasree", approvalStatus: "Pending" } }
    ]
  },
  {
    id: 303,
    clubId: 1,
    creatorId: 101,
    creatorName: "Dinesh Falle",
    assigneeId: 105,
    assigneeName: "V Pravas",
    assigneeRole: "Member",
    reviewerId: 103,
    reviewerName: "Gunja Tejaswi",
    title: "Venue Logistics & Sound Equipment Procurement",
    description: "Coordinate with Dean of Students Office for CRC Hall sound system clearance.",
    department: "Events & Operations",
    priority: "Medium",
    deadline: "2026-08-01",
    estimatedHours: 8,
    status: "Pending",
    progressPercent: 0,
    createdAt: "2026-07-21",
    checkpoints: [
      { id: 20, taskId: 303, sequenceNumber: 1, title: "Submit Requisition Form", completed: false, requiredProofType: "PDF" },
      { id: 21, taskId: 303, sequenceNumber: 2, title: "Collect Hall Keys & Sound Desk Approval", completed: false }
    ]
  }
];
var mockDiscussionPosts = [
  {
    id: 401,
    clubId: 1,
    authorId: 102,
    authorName: "Paardheev",
    authorRole: "Super Coordinator",
    authorAvatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=250",
    category: "Ideas",
    title: "How should we structure the QR Attendance validation for latecomers?",
    content: "We noticed in previous events that students arriving 30 minutes late still scanned the standard QR code. Should we introduce dynamic 30-second rotating QR hashes or manual coordinator override badges?",
    upvotes: 18,
    hasUpvoted: true,
    isPinned: true,
    isAnswered: true,
    createdAt: "2026-07-21T11:20:00Z",
    commentsCount: 5,
    poll: {
      question: "Preferred Latecomer Verification System:",
      options: [
        { text: "Dynamic Rotating QR Code (30s refresh)", votes: 14 },
        { text: "Manual Coordinator Badge Override", votes: 6 },
        { text: "GPS Geo-fencing + Timestamp", votes: 8 }
      ],
      userVotedIndex: 0
    }
  },
  {
    id: 402,
    clubId: 1,
    authorId: 103,
    authorName: "Gunja Tejaswi",
    authorRole: "Coordinator",
    authorAvatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=250",
    category: "Design",
    title: "Proposed Dark & Light Mode Color Tokens for Club Portal",
    content: "Here is the CSS token structure we are proposing for high-contrast accessibility. Feedback on font scaling (Perfect Fourth vs. Major Second) is welcome!",
    upvotes: 12,
    hasUpvoted: false,
    isPinned: false,
    isAnswered: false,
    createdAt: "2026-07-19T09:10:00Z",
    commentsCount: 3,
    codeSnippet: {
      language: "css",
      code: `:root {
  --color-brand-primary: #2563eb;
  --color-surface-bg: #f8fafc;
  --color-text-main: #0f172a;
}`
    }
  }
];
var mockComments = [
  {
    id: 501,
    discussionId: 401,
    authorId: 101,
    authorName: "Dinesh Falle",
    authorRole: "Club Head",
    authorAvatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=250",
    content: "The dynamic rotating QR code with a 15-minute grace window is the cleanest solution. Let us proceed with that for the August hackathon.",
    isAnswer: true,
    createdAt: "2026-07-21T12:00:00Z"
  },
  {
    id: 502,
    discussionId: 401,
    authorId: 105,
    authorName: "V Pravas",
    authorRole: "Member",
    authorAvatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=250",
    content: "Agreed! Dynamic QR also prevents students from taking photos of the projector screen and sharing them on WhatsApp groups.",
    isAnswer: false,
    createdAt: "2026-07-21T12:30:00Z"
  }
];
var mockResources = [
  {
    id: 601,
    clubId: 1,
    department: "Media & Design",
    year: 2026,
    category: "Brand Assets",
    title: "Vector Stack & CFI Official Logo Pack (SVG, PNG, EPS)",
    description: "High-resolution vector logos, monochrome badges, and transparent background banners.",
    filePath: "/resources/media/2026/logo_pack_vector_stack.zip",
    fileSize: "14.2 MB",
    fileType: "ZIP Archive",
    uploadedBy: "Gunja Tejaswi",
    uploadDate: "2026-07-15T10:00:00Z",
    version: 2,
    downloadCount: 142,
    tags: ["logo", "brand", "vector", "figma"],
    isArchived: false
  },
  {
    id: 602,
    clubId: 1,
    department: "Software & AI",
    year: 2026,
    category: "Documentation",
    title: "Database Schema & System Design Specification (Milestone 1)",
    description: "Complete 31-class entity relation diagram, ERD tables, and normalization notes.",
    filePath: "/resources/software/2026/database_design_doc.pdf",
    fileSize: "3.8 MB",
    fileType: "PDF Document",
    uploadedBy: "Paardheev",
    uploadDate: "2026-07-10T16:20:00Z",
    version: 1,
    downloadCount: 89,
    tags: ["database", "erd", "architecture", "sql"],
    isArchived: false
  },
  {
    id: 603,
    clubId: 1,
    department: "Robotics & Hardware",
    year: 2025,
    category: "CAD Models",
    title: "2025 Formula Racecar Chassis SolidWorks Model",
    description: "Archived tubular spaceframe chassis CAD assemblies and finite element analysis (FEA) reports.",
    filePath: "/resources/hardware/2025/raftar_chassis_v4.step",
    fileSize: "48.5 MB",
    fileType: "STEP 3D CAD",
    uploadedBy: "Kanikicharla Vedasree",
    uploadDate: "2025-09-01T12:00:00Z",
    version: 4,
    downloadCount: 210,
    tags: ["cad", "solidworks", "chassis", "raftar"],
    isArchived: true
  }
];
var mockAttendanceSessions = [
  {
    id: 701,
    eventId: 202,
    eventTitle: "Autonomous Mobile Robot (AMR) Hardware Workshop",
    date: "2026-07-18",
    sessionType: "Workshop",
    attendanceMethod: "QR Code",
    qrCodeUrl: "https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=CFI_ATTENDANCE_SESSION_701",
    totalMembers: 50,
    presentCount: 45,
    lateCount: 3,
    createdBy: "Gunja Tejaswi"
  },
  {
    id: 702,
    eventTitle: "CFI Core Committee Weekly Sync Meeting",
    date: "2026-07-22",
    sessionType: "Meeting",
    attendanceMethod: "Manual",
    qrCodeUrl: "https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=CFI_ATTENDANCE_SESSION_702",
    totalMembers: 20,
    presentCount: 18,
    lateCount: 1,
    createdBy: "Dinesh Falle"
  }
];
var mockAttendanceRecords = [
  { id: 801, sessionId: 701, userId: 101, userName: "Dinesh Falle", department: "Core Team", checkInTime: "13:55", status: "Present" },
  { id: 802, sessionId: 701, userId: 102, userName: "Paardheev", department: "Software & AI", checkInTime: "14:02", status: "Present" },
  { id: 803, sessionId: 701, userId: 103, userName: "Gunja Tejaswi", department: "Media & Design", checkInTime: "13:50", status: "Present" },
  { id: 804, sessionId: 701, userId: 104, userName: "Kanikicharla Vedasree", department: "Software & AI", checkInTime: "14:22", status: "Late" },
  { id: 805, sessionId: 701, userId: 105, userName: "V Pravas", department: "Events & Operations", checkInTime: "14:01", status: "Present" }
];
var mockCompetitions = [
  {
    id: 901,
    clubId: 1,
    title: "European Hyperloop Week (EHW) 2026",
    organizer: "EHW Global Consortium",
    deadline: "2026-08-30",
    eventDate: "2026-10-12",
    registrationLink: "https://hyperloopweek.com/register",
    mentorName: "Prof. Chandhrasekar",
    expensesTotal: 185e3,
    documentsCount: 8,
    teamMembersCount: 18,
    result: "Finals Qualifier",
    stages: [
      { id: 1, name: "Registration", status: "Completed", deadline: "2026-05-15" },
      { id: 2, name: "Technical Proposal", status: "Completed", deadline: "2026-06-30" },
      { id: 3, name: "Subsystem Round 1", status: "Completed", deadline: "2026-07-15" },
      { id: 4, name: "Safety Review Round 2", status: "Current", deadline: "2026-08-30" },
      { id: 5, name: "Finals Demonstration", status: "Upcoming", deadline: "2026-10-12" }
    ]
  },
  {
    id: 902,
    clubId: 1,
    title: "Formula Student Germany (FSG) Electric 2026",
    organizer: "VDI e.V. Germany",
    deadline: "2026-09-10",
    eventDate: "2026-11-20",
    registrationLink: "https://formulastudent.de",
    mentorName: "Prof. Nishad Kothari",
    expensesTotal: 34e4,
    documentsCount: 14,
    teamMembersCount: 24,
    stages: [
      { id: 1, name: "Registration & Quiz", status: "Completed", deadline: "2026-04-10" },
      { id: 2, name: "Structural Equivalent Spreadsheet (SES)", status: "Current", deadline: "2026-08-01" },
      { id: 3, name: "Electrical System Form (ESF)", status: "Upcoming", deadline: "2026-09-10" },
      { id: 4, name: "On-Track Competition", status: "Upcoming", deadline: "2026-11-20" }
    ]
  }
];
var mockNotifications = [
  {
    id: 1001,
    senderName: "Dinesh Falle",
    receiverId: 103,
    title: "New Urgent Announcement",
    message: "Mid-Semester CFI All-Hands Review scheduled for Saturday at 5:00 PM in CRC Hall.",
    type: "announcement",
    priority: "Critical",
    groupCategory: "Core Team",
    isRead: false,
    createdAt: "2 minutes ago"
  },
  {
    id: 1002,
    senderName: "Paardheev",
    receiverId: 103,
    title: "Task Assigned",
    message: "Design Promotional Posters & Social Banners for Tech Meet 2026 has been assigned to you.",
    type: "task_assigned",
    priority: "High",
    groupCategory: "Media Team",
    isRead: false,
    createdAt: "1 hour ago"
  },
  {
    id: 1003,
    senderName: "Kanikicharla Vedasree",
    receiverId: 103,
    title: "Proof Review Requested",
    message: "Checkpoint proof uploaded for API Gateway Permission Middleware.",
    type: "checkpoint_due",
    priority: "Medium",
    groupCategory: "Software & AI",
    isRead: true,
    createdAt: "3 hours ago"
  },
  {
    id: 1004,
    senderName: "System",
    receiverId: 103,
    title: "Competition Deadline Alert",
    message: "Structural Equivalent Spreadsheet submission for FSG Electric due in 8 days.",
    type: "competition_deadline",
    priority: "High",
    groupCategory: "Raftar Formula Racing",
    isRead: true,
    createdAt: "Yesterday"
  }
];
var mockAuditLogs = [
  {
    id: 1101,
    userName: "Dinesh Falle",
    userRole: "Club Head",
    action: "Granted Delegated Permission",
    target: "Gunja Tejaswi -> Resource Upload & Event Management",
    timestamp: "Today at 09:14 AM",
    category: "Permissions"
  },
  {
    id: 1102,
    userName: "Paardheev",
    userRole: "Super Coordinator",
    action: "Updated Task Status",
    target: "Task #302: API Gateway Middleware -> Waiting Review",
    timestamp: "Yesterday at 04:30 PM",
    category: "Tasks"
  },
  {
    id: 1103,
    userName: "Gunja Tejaswi",
    userRole: "Coordinator",
    action: "Uploaded New Resource",
    target: "Media/2026/Brand Assets -> Logo Pack v2.zip",
    timestamp: "2 days ago at 10:15 AM",
    category: "Resources"
  }
];
var mockUserSkills = [
  { skillId: 1, skillName: "Figma", proficiencyLevel: "Expert" },
  { skillId: 3, skillName: "React", proficiencyLevel: "Expert" },
  { skillId: 6, skillName: "Video Editing / Premiere", proficiencyLevel: "Intermediate" }
];
var mockAvailabilitySlots = [
  { id: 1, weekday: "Monday", timeSlot: "6\u20138 PM", status: "Available" },
  { id: 2, weekday: "Tuesday", timeSlot: "All Day", status: "Busy" },
  { id: 3, weekday: "Wednesday", timeSlot: "After 5 PM", status: "Available" },
  { id: 4, weekday: "Thursday", timeSlot: "4\u20137 PM", status: "Available" },
  { id: 5, weekday: "Friday", timeSlot: "6\u20139 PM", status: "Available" },
  { id: 6, weekday: "Saturday", timeSlot: "All Day", status: "Available" },
  { id: 7, weekday: "Sunday", timeSlot: "Morning", status: "Available" }
];

// src/server/relationalStore.ts
var import_meta = {};
var require2 = (0, import_module.createRequire)(import_meta.url);
var { DatabaseSync } = require2("node:sqlite");
var dataDirectory = (0, import_path.join)(process.cwd(), "data");
var databasePath = (0, import_path.join)(dataDirectory, "vector-stack.sqlite");
if (!(0, import_fs.existsSync)(dataDirectory)) {
  (0, import_fs.mkdirSync)(dataDirectory, { recursive: true });
}
var database = new DatabaseSync(databasePath);
var schemaStatements = [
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
  )`
];
var toJson = (value) => JSON.stringify(value ?? null);
var parseJsonArray = (value, fallback = []) => {
  if (!value) return fallback;
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
};
var parseJsonValue = (value, fallback) => {
  if (!value) return fallback;
  try {
    return JSON.parse(value);
  } catch {
    return fallback;
  }
};
var boolInt = (value) => value ? 1 : 0;
var rowBool = (value) => Number(value) === 1;
var findUserByName = (name) => store.users.find((user) => user.fullName.toLowerCase() === name.toLowerCase()) ?? null;
var clone = (value) => JSON.parse(JSON.stringify(value));
var defaultRolesPermissions = [
  { roleName: "Club Head", canManageTasks: true, canApproveProofs: true, canPostAnnouncements: true, canManageMembers: true, canUploadResources: true, canTakeAttendance: true, canCreateEvents: true, canAccessAuditLogs: true },
  { roleName: "Super Coordinator", canManageTasks: true, canApproveProofs: true, canPostAnnouncements: true, canManageMembers: true, canUploadResources: true, canTakeAttendance: true, canCreateEvents: true, canAccessAuditLogs: true },
  { roleName: "Coordinator", canManageTasks: true, canApproveProofs: false, canPostAnnouncements: true, canManageMembers: false, canUploadResources: true, canTakeAttendance: true, canCreateEvents: true, canAccessAuditLogs: false },
  { roleName: "Team Lead", canManageTasks: true, canApproveProofs: false, canPostAnnouncements: false, canManageMembers: false, canUploadResources: true, canTakeAttendance: false, canCreateEvents: false, canAccessAuditLogs: false },
  { roleName: "Member", canManageTasks: false, canApproveProofs: false, canPostAnnouncements: false, canManageMembers: false, canUploadResources: false, canTakeAttendance: false, canCreateEvents: false, canAccessAuditLogs: false },
  { roleName: "Volunteer", canManageTasks: false, canApproveProofs: false, canPostAnnouncements: false, canManageMembers: false, canUploadResources: false, canTakeAttendance: true, canCreateEvents: false, canAccessAuditLogs: false },
  { roleName: "Faculty Advisor", canManageTasks: false, canApproveProofs: true, canPostAnnouncements: false, canManageMembers: true, canUploadResources: false, canTakeAttendance: false, canCreateEvents: false, canAccessAuditLogs: true }
];
var seedAuthPasswords = (users) => {
  const passwords = /* @__PURE__ */ new Map();
  users.forEach((user, index) => passwords.set(user.id, index === 0 ? "password123" : `password${user.id}`));
  return passwords;
};
var deriveClubMemberships = (users) => users.map((user) => ({
  id: user.id,
  clubId: user.currentClubId,
  userId: user.id,
  role: user.role,
  department: user.department,
  joinedDate: user.joinedDate,
  status: "Active",
  delegatedPermissions: []
}));
var createInitialStore = () => {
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
    authTokens: /* @__PURE__ */ new Map()
  };
};
var loadLegacyStore = () => {
  const row = database.prepare("SELECT payload FROM app_state WHERE state_key = ?").get("backend_store");
  if (!row?.payload) return null;
  try {
    return JSON.parse(row.payload);
  } catch {
    return null;
  }
};
var hasRelationalData = () => {
  const row = database.prepare("SELECT COUNT(*) AS count FROM users").get();
  return Number(row?.count ?? 0) > 0;
};
var loadUsers = () => {
  const rows = database.prepare("SELECT * FROM users ORDER BY id").all();
  return rows.map((row) => ({
    id: Number(row.id),
    fullName: String(row.full_name),
    email: String(row.email),
    phone: String(row.phone),
    department: row.department,
    academicYear: Number(row.academic_year),
    profilePicture: String(row.profile_picture),
    role: row.role,
    currentClubId: Number(row.current_club_id),
    joinedDate: String(row.joined_date),
    bio: row.bio ? String(row.bio) : void 0,
    achievements: parseJsonArray(row.achievements_json),
    certifications: parseJsonArray(row.certifications_json),
    status: row.status
  }));
};
var loadClubs = () => {
  const rows = database.prepare("SELECT * FROM clubs ORDER BY id").all();
  return rows.map((row) => ({
    id: Number(row.id),
    name: row.name,
    code: String(row.code),
    description: String(row.description),
    logo: String(row.logo),
    category: String(row.category),
    memberCount: Number(row.member_count),
    createdDate: String(row.created_date)
  }));
};
var loadPermissions = () => {
  const rows = database.prepare("SELECT * FROM permissions ORDER BY id").all();
  return rows.map((row) => ({
    id: Number(row.id),
    name: String(row.name),
    category: row.category,
    description: String(row.description)
  }));
};
var loadRolesPermissions = () => {
  const rows = database.prepare("SELECT * FROM roles_permissions ORDER BY role_name").all();
  return rows.map((row) => ({
    roleName: String(row.role_name),
    canManageTasks: rowBool(row.can_manage_tasks),
    canApproveProofs: rowBool(row.can_approve_proofs),
    canPostAnnouncements: rowBool(row.can_post_announcements),
    canManageMembers: rowBool(row.can_manage_members),
    canUploadResources: rowBool(row.can_upload_resources),
    canTakeAttendance: rowBool(row.can_take_attendance),
    canCreateEvents: rowBool(row.can_create_events),
    canAccessAuditLogs: rowBool(row.can_access_audit_logs)
  }));
};
var loadClubMemberships = () => {
  const rows = database.prepare("SELECT * FROM club_memberships ORDER BY id").all();
  return rows.map((row) => ({
    id: Number(row.id),
    clubId: Number(row.club_id),
    userId: Number(row.user_id),
    role: row.role,
    department: row.department,
    joinedDate: String(row.joined_date),
    status: row.status,
    delegatedPermissions: parseJsonArray(row.delegated_permissions_json)
  }));
};
var loadAnnouncementRecipients = () => {
  const rows = database.prepare("SELECT * FROM announcement_recipients ORDER BY id").all();
  return rows.map((row) => ({
    id: Number(row.id),
    announcementId: Number(row.announcement_id),
    userId: Number(row.user_id),
    userName: String(row.user_name),
    isRead: rowBool(row.is_read),
    readAt: row.read_at ? String(row.read_at) : void 0
  }));
};
var loadAnnouncements = () => {
  const rows = database.prepare("SELECT * FROM announcements ORDER BY id DESC").all();
  return rows.map((row) => ({
    id: Number(row.id),
    clubId: Number(row.club_id),
    creatorId: Number(row.creator_id),
    creatorName: String(row.creator_name),
    creatorRole: row.creator_role,
    title: String(row.title),
    content: String(row.content),
    targetChannels: parseJsonArray(row.target_channels_json),
    priority: row.priority,
    isPinned: rowBool(row.is_pinned),
    requiresApproval: rowBool(row.requires_approval),
    approvalStatus: row.approval_status,
    approvedBy: row.approved_by ? String(row.approved_by) : void 0,
    createdAt: String(row.created_at),
    readCount: Number(row.read_count),
    totalTargetUsers: Number(row.total_target_users)
  }));
};
var loadTimeline = (timelineJson) => parseJsonArray(timelineJson, []);
var loadEvents = () => {
  const rows = database.prepare("SELECT * FROM events ORDER BY id DESC").all();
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
    category: row.category,
    status: row.status,
    requiredVolunteers: Number(row.required_volunteers),
    assignedVolunteersCount: Number(row.assigned_volunteers_count),
    contactPerson: String(row.contact_person),
    contactPhone: String(row.contact_phone),
    timeline: loadTimeline(row.timeline_json),
    report: row.report_json ? parseJsonValue(row.report_json, void 0) : void 0
  }));
};
var loadEventRegistrations = () => {
  const rows = database.prepare("SELECT * FROM event_registrations ORDER BY id").all();
  return rows.map((row) => ({
    id: Number(row.id),
    eventId: Number(row.event_id),
    userId: Number(row.user_id),
    userName: String(row.user_name),
    userEmail: String(row.user_email),
    registrationDate: String(row.registration_date),
    attendanceStatus: rowBool(row.attendance_status),
    role: row.role
  }));
};
var loadCheckpointsForTasks = () => {
  const rows = database.prepare("SELECT * FROM task_checkpoints ORDER BY task_id, sequence_number").all();
  const grouped = /* @__PURE__ */ new Map();
  rows.forEach((row) => {
    const taskId = Number(row.task_id);
    const checkpoints = grouped.get(taskId) ?? [];
    checkpoints.push({
      id: Number(row.id),
      taskId,
      sequenceNumber: Number(row.sequence_number),
      title: String(row.title),
      completed: rowBool(row.completed),
      requiredProofType: row.required_proof_type ? row.required_proof_type : void 0,
      submittedProof: row.submitted_proof_json ? parseJsonValue(row.submitted_proof_json, void 0) : void 0
    });
    grouped.set(taskId, checkpoints);
  });
  return grouped;
};
var loadTasks = () => {
  const checkpointsByTask = loadCheckpointsForTasks();
  const rows = database.prepare("SELECT * FROM tasks ORDER BY id DESC").all();
  return rows.map((row) => ({
    id: Number(row.id),
    clubId: Number(row.club_id),
    creatorId: Number(row.creator_id),
    creatorName: String(row.creator_name),
    assigneeId: Number(row.assignee_id),
    assigneeName: String(row.assignee_name),
    assigneeRole: row.assignee_role,
    reviewerId: Number(row.reviewer_id),
    reviewerName: String(row.reviewer_name),
    title: String(row.title),
    description: String(row.description),
    department: row.department,
    priority: row.priority,
    deadline: String(row.deadline),
    estimatedHours: Number(row.estimated_hours),
    status: row.status,
    progressPercent: Number(row.progress_percent),
    checkpoints: checkpointsByTask.get(Number(row.id)) ?? [],
    dependencies: parseJsonArray(row.dependencies_json),
    createdAt: String(row.created_at)
  }));
};
var loadDiscussions = () => {
  const rows = database.prepare("SELECT * FROM discussions ORDER BY id DESC").all();
  return rows.map((row) => ({
    id: Number(row.id),
    clubId: Number(row.club_id),
    authorId: Number(row.author_id),
    authorName: String(row.author_name),
    authorRole: row.author_role,
    authorAvatar: String(row.author_avatar),
    category: row.category,
    title: String(row.title),
    content: String(row.content),
    upvotes: Number(row.upvotes),
    hasUpvoted: rowBool(row.has_upvoted),
    isPinned: rowBool(row.is_pinned),
    isAnswered: rowBool(row.is_answered),
    poll: row.poll_json ? parseJsonValue(row.poll_json, void 0) : void 0,
    attachments: row.attachments_json ? parseJsonValue(row.attachments_json, void 0) : void 0,
    codeSnippet: row.code_snippet_json ? parseJsonValue(row.code_snippet_json, void 0) : void 0,
    createdAt: String(row.created_at),
    commentsCount: Number(row.comments_count)
  }));
};
var loadComments = () => {
  const rows = database.prepare("SELECT * FROM comments ORDER BY id DESC").all();
  return rows.map((row) => ({
    id: Number(row.id),
    discussionId: Number(row.discussion_id),
    authorId: Number(row.author_id),
    authorName: String(row.author_name),
    authorRole: row.author_role,
    authorAvatar: String(row.author_avatar),
    content: String(row.content),
    isAnswer: rowBool(row.is_answer),
    createdAt: String(row.created_at),
    parentId: row.parent_id === null || row.parent_id === void 0 ? void 0 : Number(row.parent_id)
  }));
};
var loadResources = () => {
  const rows = database.prepare("SELECT * FROM resources ORDER BY id DESC").all();
  return rows.map((row) => ({
    id: Number(row.id),
    clubId: Number(row.club_id),
    department: row.department,
    year: Number(row.year),
    category: row.category,
    title: String(row.title),
    description: String(row.description),
    filePath: String(row.file_path),
    fileSize: String(row.file_size),
    fileType: String(row.file_type),
    uploadedBy: String(row.uploaded_by),
    uploadedByName: row.uploaded_by_name ? String(row.uploaded_by_name) : void 0,
    uploadDate: String(row.upload_date),
    uploadedAt: row.uploaded_at ? String(row.uploaded_at) : void 0,
    version: row.version,
    downloadCount: Number(row.download_count),
    tags: parseJsonArray(row.tags_json),
    isArchived: rowBool(row.is_archived),
    fileUrl: row.file_url ? String(row.file_url) : void 0
  }));
};
var loadAttendanceSessions = () => {
  const rows = database.prepare("SELECT * FROM attendance_sessions ORDER BY id DESC").all();
  return rows.map((row) => ({
    id: Number(row.id),
    eventId: row.event_id === null || row.event_id === void 0 ? void 0 : Number(row.event_id),
    eventTitle: String(row.event_title),
    date: String(row.date),
    sessionType: row.session_type,
    attendanceMethod: row.attendance_method,
    qrCodeUrl: String(row.qr_code_url),
    totalMembers: Number(row.total_members),
    presentCount: Number(row.present_count),
    lateCount: Number(row.late_count),
    createdBy: String(row.created_by)
  }));
};
var loadAttendanceRecords = () => {
  const rows = database.prepare("SELECT * FROM attendance_records ORDER BY id DESC").all();
  return rows.map((row) => ({
    id: Number(row.id),
    sessionId: Number(row.session_id),
    userId: Number(row.user_id),
    userName: String(row.user_name),
    department: row.department,
    checkInTime: String(row.check_in_time),
    status: row.status
  }));
};
var loadCompetitions = () => {
  const rows = database.prepare("SELECT * FROM competitions ORDER BY id DESC").all();
  return rows.map((row) => ({
    id: Number(row.id),
    clubId: Number(row.club_id),
    title: String(row.title),
    organizer: String(row.organizer),
    deadline: String(row.deadline),
    eventDate: String(row.event_date),
    registrationLink: String(row.registration_link),
    mentorName: String(row.mentor_name),
    stages: parseJsonArray(row.stages_json),
    result: row.result ? String(row.result) : void 0,
    certificatesUrl: row.certificates_url ? String(row.certificates_url) : void 0
  }));
};
var loadCompetitionTeams = () => {
  const rows = database.prepare("SELECT * FROM competition_teams ORDER BY id DESC").all();
  return rows.map((row) => ({
    id: Number(row.id),
    competitionId: Number(row.competition_id),
    teamName: String(row.team_name),
    memberNamesJson: String(row.member_names_json),
    createdAt: String(row.created_at)
  }));
};
var loadNotifications = () => {
  const rows = database.prepare("SELECT * FROM notifications ORDER BY id DESC").all();
  return rows.map((row) => ({
    id: Number(row.id),
    senderId: row.sender_id === null || row.sender_id === void 0 ? void 0 : Number(row.sender_id),
    senderName: String(row.sender_name),
    receiverId: Number(row.receiver_id),
    title: String(row.title),
    message: String(row.message),
    type: row.type,
    priority: row.priority,
    groupCategory: row.group_category ? String(row.group_category) : void 0,
    isRead: rowBool(row.is_read),
    isSnoozed: rowBool(row.is_snoozed),
    createdAt: String(row.created_at)
  }));
};
var loadAuditLogs = () => {
  const rows = database.prepare("SELECT * FROM audit_logs ORDER BY id DESC").all();
  return rows.map((row) => ({
    id: Number(row.id),
    userName: String(row.user_name),
    userRole: row.user_role,
    action: String(row.action),
    target: String(row.target),
    timestamp: String(row.timestamp),
    category: row.category
  }));
};
var loadUserSkills = () => {
  const rows = database.prepare("SELECT * FROM user_skills ORDER BY id").all();
  return rows.map((row) => ({
    skillId: Number(row.user_id),
    skillName: String(row.skill_name),
    proficiencyLevel: row.proficiency_level
  }));
};
var loadAvailabilitySlots = () => {
  const rows = database.prepare("SELECT * FROM availability_slots ORDER BY id").all();
  return rows.map((row) => ({
    id: Number(row.id),
    weekday: row.weekday,
    timeSlot: String(row.time_slot),
    status: row.status
  }));
};
var loadAuthPasswords = () => {
  const rows = database.prepare("SELECT * FROM auth_passwords").all();
  return new Map(rows.map((row) => [Number(row.user_id), String(row.password)]));
};
var loadAuthTokens = () => {
  const rows = database.prepare("SELECT * FROM auth_tokens").all();
  return new Map(rows.map((row) => [String(row.token), Number(row.user_id)]));
};
var loadStoreFromTables = () => ({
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
  authTokens: loadAuthTokens()
});
var insertPermissions = (permissions) => {
  const stmt = database.prepare("INSERT INTO permissions (id, name, category, description) VALUES (?, ?, ?, ?)");
  permissions.forEach((permission) => stmt.run(permission.id, permission.name, permission.category, permission.description));
};
var insertRolesPermissions = (rows) => {
  const stmt = database.prepare(
    `INSERT INTO roles_permissions (
      role_name, can_manage_tasks, can_approve_proofs, can_post_announcements, can_manage_members,
      can_upload_resources, can_take_attendance, can_create_events, can_access_audit_logs
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
  );
  rows.forEach(
    (row) => stmt.run(
      row.roleName,
      boolInt(row.canManageTasks),
      boolInt(row.canApproveProofs),
      boolInt(row.canPostAnnouncements),
      boolInt(row.canManageMembers),
      boolInt(row.canUploadResources),
      boolInt(row.canTakeAttendance),
      boolInt(row.canCreateEvents),
      boolInt(row.canAccessAuditLogs)
    )
  );
};
var insertClubs = (clubs) => {
  const stmt = database.prepare("INSERT INTO clubs (id, name, code, description, logo, category, member_count, created_date) VALUES (?, ?, ?, ?, ?, ?, ?, ?)");
  clubs.forEach((club) => stmt.run(club.id, club.name, club.code, club.description, club.logo, club.category, club.memberCount, club.createdDate));
};
var insertUsers = (users) => {
  const stmt = database.prepare(
    `INSERT INTO users (
      id, full_name, email, phone, department, academic_year, profile_picture, role, current_club_id,
      joined_date, bio, achievements_json, certifications_json, status
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  );
  users.forEach(
    (user) => stmt.run(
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
      user.status
    )
  );
};
var insertClubMemberships = (memberships) => {
  const stmt = database.prepare(
    `INSERT INTO club_memberships (
      id, club_id, user_id, role, department, joined_date, status, delegated_permissions_json
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
  );
  memberships.forEach(
    (membership) => stmt.run(
      membership.id,
      membership.clubId,
      membership.userId,
      membership.role,
      membership.department,
      membership.joinedDate,
      membership.status,
      toJson(membership.delegatedPermissions ?? [])
    )
  );
};
var insertAnnouncements = (announcements) => {
  const stmt = database.prepare(
    `INSERT INTO announcements (
      id, club_id, creator_id, creator_name, creator_role, title, content, target_channels_json, priority,
      is_pinned, requires_approval, approval_status, approved_by, created_at, read_count, total_target_users
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  );
  announcements.forEach(
    (announcement) => stmt.run(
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
      announcement.totalTargetUsers
    )
  );
};
var insertAnnouncementRecipients = (recipients) => {
  const stmt = database.prepare("INSERT INTO announcement_recipients (id, announcement_id, user_id, user_name, is_read, read_at) VALUES (?, ?, ?, ?, ?, ?)");
  recipients.forEach((recipient) => stmt.run(recipient.id, recipient.announcementId, recipient.userId, recipient.userName, boolInt(recipient.isRead), recipient.readAt ?? null));
};
var insertAnnouncementReadReceipts = (recipients) => {
  const stmt = database.prepare("INSERT INTO announcement_read_receipts (id, announcement_id, user_id, read_at) VALUES (?, ?, ?, ?)");
  recipients.filter((recipient) => recipient.isRead).forEach((recipient) => stmt.run(recipient.id, recipient.announcementId, recipient.userId, recipient.readAt ?? null));
};
var insertEvents = (events) => {
  const stmt = database.prepare(
    `INSERT INTO events (
      id, club_id, title, description, banner, organizer, venue, event_date, registration_deadline, capacity,
      registered_count, category, status, required_volunteers, assigned_volunteers_count, contact_person,
      contact_phone, timeline_json, report_json
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  );
  events.forEach(
    (event) => stmt.run(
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
      event.report ? toJson(event.report) : null
    )
  );
};
var insertEventRegistrations = (registrations) => {
  const stmt = database.prepare("INSERT INTO event_registrations (id, event_id, user_id, user_name, user_email, registration_date, attendance_status, role) VALUES (?, ?, ?, ?, ?, ?, ?, ?)");
  registrations.forEach((registration) => stmt.run(registration.id, registration.eventId, registration.userId, registration.userName, registration.userEmail, registration.registrationDate, boolInt(registration.attendanceStatus), registration.role));
};
var insertTasks = (tasks) => {
  const stmt = database.prepare(
    `INSERT INTO tasks (
      id, club_id, creator_id, creator_name, assignee_id, assignee_name, assignee_role, reviewer_id, reviewer_name,
      title, description, department, priority, deadline, estimated_hours, status, progress_percent,
      dependencies_json, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  );
  tasks.forEach(
    (task) => stmt.run(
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
      task.createdAt
    )
  );
};
var insertTaskCheckpoints = (tasks) => {
  const stmt = database.prepare("INSERT INTO task_checkpoints (id, task_id, sequence_number, title, completed, required_proof_type, submitted_proof_json) VALUES (?, ?, ?, ?, ?, ?, ?)");
  tasks.forEach(
    (task) => task.checkpoints.forEach(
      (checkpoint) => stmt.run(
        checkpoint.id,
        checkpoint.taskId,
        checkpoint.sequenceNumber,
        checkpoint.title,
        boolInt(checkpoint.completed),
        checkpoint.requiredProofType ?? null,
        checkpoint.submittedProof ? toJson(checkpoint.submittedProof) : null
      )
    )
  );
};
var insertTaskProofSubmissions = (tasks) => {
  const stmt = database.prepare(
    `INSERT INTO task_proof_submissions (
      id, checkpoint_id, submitted_by, image_url, notes, approval_status, reviewed_by, review_notes, submitted_at, reviewed_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  );
  let generatedId = 1;
  tasks.forEach((task) => {
    task.checkpoints.forEach((checkpoint) => {
      if (!checkpoint.submittedProof) return;
      const submittedUser = findUserByName(checkpoint.submittedProof.submittedBy);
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
        null
      );
    });
  });
};
var insertDiscussions = (discussions) => {
  const stmt = database.prepare(
    `INSERT INTO discussions (
      id, club_id, author_id, author_name, author_role, author_avatar, category, title, content, upvotes,
      has_upvoted, is_pinned, is_answered, poll_json, attachments_json, code_snippet_json, created_at, comments_count
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  );
  discussions.forEach(
    (discussion) => stmt.run(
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
      discussion.commentsCount
    )
  );
};
var insertComments = (comments) => {
  const stmt = database.prepare("INSERT INTO comments (id, discussion_id, author_id, author_name, author_role, author_avatar, content, is_answer, created_at, parent_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)");
  comments.forEach((comment) => stmt.run(comment.id, comment.discussionId, comment.authorId, comment.authorName, comment.authorRole, comment.authorAvatar, comment.content, boolInt(comment.isAnswer), comment.createdAt, comment.parentId ?? null));
};
var insertDiscussionComments = (comments) => {
  const stmt = database.prepare("INSERT INTO discussion_comments (id, discussion_id, author_id, content, created_at) VALUES (?, ?, ?, ?, ?)");
  comments.forEach((comment) => stmt.run(comment.id, comment.discussionId, comment.authorId, comment.content, comment.createdAt));
};
var insertResources = (resources) => {
  const stmt = database.prepare(
    `INSERT INTO resources (
      id, club_id, department, year, category, title, description, file_path, file_size, file_type, uploaded_by,
      uploaded_by_name, upload_date, uploaded_at, version, download_count, tags_json, is_archived, file_url
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  );
  resources.forEach(
    (resource) => stmt.run(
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
      resource.fileUrl ?? null
    )
  );
};
var insertAttendanceSessions = (sessions) => {
  const stmt = database.prepare("INSERT INTO attendance_sessions (id, event_id, event_title, date, session_type, attendance_method, qr_code_url, total_members, present_count, late_count, created_by) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)");
  sessions.forEach((session) => stmt.run(session.id, session.eventId ?? null, session.eventTitle, session.date, session.sessionType, session.attendanceMethod, session.qrCodeUrl, session.totalMembers, session.presentCount, session.lateCount, session.createdBy));
};
var insertAttendanceRecords = (records) => {
  const stmt = database.prepare("INSERT INTO attendance_records (id, session_id, user_id, user_name, department, check_in_time, status) VALUES (?, ?, ?, ?, ?, ?, ?)");
  records.forEach((record) => stmt.run(record.id, record.sessionId, record.userId, record.userName, record.department, record.checkInTime, record.status));
};
var insertCompetitions = (competitions) => {
  const stmt = database.prepare("INSERT INTO competitions (id, club_id, title, organizer, deadline, event_date, registration_link, mentor_name, stages_json, result, certificates_url) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)");
  competitions.forEach((competition) => stmt.run(competition.id, competition.clubId, competition.title, competition.organizer, competition.deadline, competition.eventDate, competition.registrationLink, competition.mentorName, toJson(competition.stages), competition.result ?? null, competition.certificatesUrl ?? null));
};
var insertCompetitionTeams = (teams) => {
  const stmt = database.prepare("INSERT INTO competition_teams (id, competition_id, team_name, member_names_json, created_at) VALUES (?, ?, ?, ?, ?)");
  teams.forEach((team) => stmt.run(team.id, team.competitionId, team.teamName, team.memberNamesJson, team.createdAt));
};
var insertCompetitionTeamMembers = (teams) => {
  const stmt = database.prepare("INSERT INTO competition_team_members (id, team_id, user_email, joined_at) VALUES (?, ?, ?, ?)");
  let generatedId = 1;
  teams.forEach((team) => {
    const memberNames = parseJsonArray(team.memberNamesJson, []);
    memberNames.forEach((memberName) => {
      const user = findUserByName(memberName);
      stmt.run(generatedId++, team.id, user?.email ?? `${memberName.toLowerCase().replace(/\s+/g, ".")}@example.com`, team.createdAt);
    });
  });
};
var insertNotifications = (notifications) => {
  const stmt = database.prepare("INSERT INTO notifications (id, sender_id, sender_name, receiver_id, title, message, type, priority, group_category, is_read, is_snoozed, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)");
  notifications.forEach((notification) => stmt.run(notification.id, notification.senderId ?? null, notification.senderName, notification.receiverId, notification.title, notification.message, notification.type, notification.priority, notification.groupCategory ?? null, boolInt(notification.isRead), boolInt(Boolean(notification.isSnoozed)), notification.createdAt));
};
var insertAuditLogs = (logs) => {
  const stmt = database.prepare("INSERT INTO audit_logs (id, user_name, user_role, action, target, timestamp, category) VALUES (?, ?, ?, ?, ?, ?, ?)");
  logs.forEach((log) => stmt.run(log.id, log.userName, log.userRole, log.action, log.target, log.timestamp, log.category));
};
var insertUserSkills = (skills) => {
  const stmt = database.prepare("INSERT INTO user_skills (id, user_id, skill_name, proficiency_level) VALUES (?, ?, ?, ?)");
  skills.forEach((skill, index) => stmt.run(index + 1, skill.skillId, skill.skillName, skill.proficiencyLevel));
};
var insertAvailabilitySlots = (slots) => {
  const stmt = database.prepare("INSERT INTO availability_slots (id, weekday, time_slot, status) VALUES (?, ?, ?, ?)");
  slots.forEach((slot) => stmt.run(slot.id, slot.weekday, slot.timeSlot, slot.status));
};
var insertAuthPasswords = (authPasswords) => {
  const stmt = database.prepare("INSERT INTO auth_passwords (user_id, password) VALUES (?, ?)");
  authPasswords.forEach((password, userId) => stmt.run(userId, password));
};
var insertAuthTokens = (authTokens) => {
  const stmt = database.prepare("INSERT INTO auth_tokens (token, user_id) VALUES (?, ?)");
  authTokens.forEach((userId, token) => stmt.run(token, userId));
};
var clearTables = () => {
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
    "permissions"
  ];
  tables.forEach((table) => database.exec(`DELETE FROM ${table}`));
};
var writeStoreToTables = (store2) => {
  database.exec("BEGIN IMMEDIATE TRANSACTION");
  try {
    clearTables();
    insertPermissions(store2.permissions);
    insertRolesPermissions(store2.rolesPermissions);
    insertClubs(store2.clubs);
    insertUsers(store2.users);
    insertClubMemberships(store2.clubMemberships);
    insertAnnouncements(store2.announcements);
    insertAnnouncementRecipients(store2.announcementRecipients);
    insertAnnouncementReadReceipts(store2.announcementRecipients);
    insertEvents(store2.events);
    insertEventRegistrations(store2.eventRegistrations);
    insertTasks(store2.tasks);
    insertTaskCheckpoints(store2.tasks);
    insertTaskProofSubmissions(store2.tasks);
    insertDiscussions(store2.discussions);
    insertComments(store2.comments);
    insertDiscussionComments(store2.comments);
    insertResources(store2.resources);
    insertAttendanceSessions(store2.attendanceSessions);
    insertAttendanceRecords(store2.attendanceRecords);
    insertCompetitions(store2.competitions);
    insertCompetitionTeams(store2.competitionTeams);
    insertCompetitionTeamMembers(store2.competitionTeams);
    insertNotifications(store2.notifications);
    insertAuditLogs(store2.auditLogs);
    insertUserSkills(store2.userSkills);
    insertAvailabilitySlots(store2.availabilitySlots);
    insertAuthPasswords(store2.authPasswords);
    insertAuthTokens(store2.authTokens);
    database.exec("COMMIT");
  } catch (error) {
    database.exec("ROLLBACK");
    throw error;
  }
};
var seedAndReturn = (store2) => {
  writeStoreToTables(store2);
  database.prepare("DELETE FROM app_state WHERE state_key = ?").run("backend_store");
  return loadStoreFromTables();
};
var createSchema = () => {
  schemaStatements.forEach((statement) => database.exec(statement));
};
createSchema();
var store = hasRelationalData() ? loadStoreFromTables() : loadLegacyStore() ? seedAndReturn(hydrateLegacyStore(loadLegacyStore())) : seedAndReturn(createInitialStore());
persistStore(store);
function hydrateLegacyStore(legacy) {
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
      createdAt: team.createdAt
    })),
    notifications: legacy.notifications ?? [],
    auditLogs: legacy.auditLogs ?? [],
    userSkills: legacy.userSkills ?? [],
    availabilitySlots: legacy.availabilitySlots ?? [],
    authPasswords: new Map(legacy.authPasswords ?? []),
    authTokens: new Map(legacy.authTokens ?? [])
  };
}
function persistStore(nextStore = store) {
  writeStoreToTables(nextStore);
}

// src/server/backendRoutes.ts
var nowIso = () => (/* @__PURE__ */ new Date()).toISOString();
var commit = () => {
  persistStore();
};
var nextId = (items) => items.length ? Math.max(...items.map((item) => item.id)) + 1 : 1;
var parseId = (value) => Number.parseInt(value, 10);
var getBearerToken = (req) => {
  const header = req.header("authorization");
  if (!header) return null;
  const [scheme, token] = header.split(" ");
  if (scheme?.toLowerCase() !== "bearer" || !token) return null;
  return token;
};
var getSessionUser = (req) => {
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
var addAuditLog = (actor, action, target, category) => {
  store.auditLogs.unshift({
    id: nextId(store.auditLogs),
    userName: actor.fullName,
    userRole: actor.role,
    action,
    target,
    timestamp: nowIso(),
    category
  });
};
var addNotification = (input) => {
  store.notifications.unshift({
    ...input,
    id: nextId(store.notifications),
    isRead: false,
    createdAt: nowIso()
  });
};
var makeQrCodeUrl = (token) => `data:image/svg+xml;base64,${Buffer.from(
  `<svg xmlns="http://www.w3.org/2000/svg" width="280" height="280" viewBox="0 0 280 280"><rect width="280" height="280" fill="#ffffff"/><rect x="20" y="20" width="240" height="240" fill="none" stroke="#111827" stroke-width="8"/><text x="50%" y="48%" font-family="Arial, sans-serif" font-size="18" text-anchor="middle" fill="#111827">QR</text><text x="50%" y="58%" font-family="Arial, sans-serif" font-size="12" text-anchor="middle" fill="#374151">${token}</text></svg>`
).toString("base64")}`;
var applyTaskProgress = (task) => {
  const completedCount = task.checkpoints.filter((checkpoint) => checkpoint.completed).length;
  const progressPercent = task.checkpoints.length ? Math.round(completedCount / task.checkpoints.length * 100) : 0;
  const waitingForReview = task.checkpoints.some((checkpoint) => checkpoint.submittedProof?.approvalStatus === "Pending");
  const status = progressPercent === 100 ? waitingForReview ? "Waiting Review" : "Completed" : task.status === "Rejected" ? "Rejected" : "In Progress";
  task.progressPercent = progressPercent;
  task.status = status;
};
var createTaskDefaultCheckpoints = (taskId) => [
  { id: 1, taskId, sequenceNumber: 1, title: "Initial Draft & Plan", completed: false },
  { id: 2, taskId, sequenceNumber: 2, title: "Review & Corrections", completed: false },
  {
    id: 3,
    taskId,
    sequenceNumber: 3,
    title: "Final Submission & Proof Upload",
    completed: false,
    requiredProofType: "PDF"
  }
];
var seedNotificationForTask = (task, actor) => {
  addNotification({
    senderId: actor.id,
    senderName: actor.fullName,
    receiverId: task.assigneeId,
    title: "New Task Assigned",
    message: `You were assigned: ${task.title}. Due date: ${task.deadline}`,
    type: "task_assigned",
    priority: task.priority === "Critical" ? "Critical" : "High",
    groupCategory: task.department
  });
};
var registerAnnouncementRoutes = (router) => {
  router.get("/announcements", (req, res) => {
    const clubId = req.query.clubId ? Number(req.query.clubId) : null;
    const results = clubId ? store.announcements.filter((announcement) => announcement.clubId === clubId) : store.announcements;
    res.json(results);
  });
  router.post("/announcements", (req, res) => {
    const actor = getSessionUser(req);
    if (!actor) return res.status(401).json({ error: "No active user found" });
    const activeClub = store.clubs[0];
    const announcement = {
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
      approvedBy: req.body.requiresApproval ? void 0 : actor.fullName,
      createdAt: nowIso(),
      readCount: 1,
      totalTargetUsers: activeClub.memberCount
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
        readAt: user.id === actor.id ? nowIso() : void 0
      }))
    );
    addNotification({
      senderId: actor.id,
      senderName: actor.fullName,
      receiverId: 0,
      title: `Announcement: ${announcement.title}`,
      message: announcement.content.slice(0, 120),
      type: "announcement",
      priority: announcement.priority === "Urgent" ? "Critical" : "High",
      groupCategory: announcement.targetChannels.join(", ")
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
      approvedBy: req.body.approvedBy ?? announcement.approvedBy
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
      (item) => item.announcementId === announcement.id && item.userId === (actor?.id ?? announcement.creatorId)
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
      totalTargetUsers: recipients.length
    });
  });
};
var registerEventRoutes = (router) => {
  router.get("/events", (_req, res) => res.json(store.events));
  router.post("/events", (req, res) => {
    const actor = getSessionUser(req);
    if (!actor) return res.status(401).json({ error: "No active user found" });
    const event = {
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
        { id: 1, title: "Event Created", status: "completed", date: (/* @__PURE__ */ new Date()).toLocaleDateString() },
        { id: 2, title: "Registrations Open", status: "current", date: (/* @__PURE__ */ new Date()).toLocaleDateString() },
        { id: 3, title: "Event Day", status: "upcoming" }
      ],
      report: req.body.report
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
      groupCategory: String(event.category)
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
    const registration = {
      id: nextId(store.eventRegistrations),
      eventId: event.id,
      userId: req.body.userId ?? actor?.id ?? store.users[0].id,
      userName: req.body.userName ?? actor?.fullName ?? store.users[0].fullName,
      userEmail: req.body.userEmail ?? actor?.email ?? store.users[0].email,
      registrationDate: nowIso(),
      attendanceStatus: false,
      role: req.body.role ?? "Participant"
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
var registerTaskRoutes = (router) => {
  router.get("/tasks", (_req, res) => res.json(store.tasks));
  router.post("/tasks", (req, res) => {
    const actor = getSessionUser(req);
    if (!actor) return res.status(401).json({ error: "No active user found" });
    const taskId = nextId(store.tasks);
    const task = {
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
      deadline: req.body.deadline ?? (/* @__PURE__ */ new Date()).toLocaleDateString(),
      estimatedHours: req.body.estimatedHours ?? 8,
      status: req.body.status ?? "In Progress",
      progressPercent: 0,
      checkpoints: req.body.checkpoints ?? createTaskDefaultCheckpoints(taskId),
      dependencies: req.body.dependencies,
      createdAt: nowIso()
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
      checkpoint.submittedProof = void 0;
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
      approvalStatus: "Pending"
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
var registerDiscussionRoutes = (router) => {
  router.get("/discussions", (_req, res) => res.json(store.discussions));
  router.post("/discussions", (req, res) => {
    const actor = getSessionUser(req);
    if (!actor) return res.status(401).json({ error: "No active user found" });
    const discussion = {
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
      commentsCount: 0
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
    const comment = {
      id: nextId(store.comments),
      discussionId: discussion.id,
      authorId: actor?.id ?? store.users[0].id,
      authorName: actor?.fullName ?? store.users[0].fullName,
      authorRole: actor?.role ?? store.users[0].role,
      authorAvatar: actor?.profilePicture ?? store.users[0].profilePicture,
      content: req.body.content ?? "",
      isAnswer: Boolean(req.body.isAnswer),
      createdAt: nowIso(),
      parentId: req.body.parentId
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
var registerResourceRoutes = (router) => {
  router.get("/resources", (_req, res) => res.json(store.resources));
  router.post("/resources", (req, res) => {
    const actor = getSessionUser(req);
    if (!actor) return res.status(401).json({ error: "No active user found" });
    const resource = {
      id: nextId(store.resources),
      clubId: req.body.clubId ?? store.clubs[0].id,
      department: req.body.department ?? "Software & AI",
      year: req.body.year ?? (/* @__PURE__ */ new Date()).getFullYear(),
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
      fileUrl: req.body.fileUrl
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
      groupCategory: String(resource.category)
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
var registerAttendanceRoutes = (router) => {
  router.get("/attendance/sessions", (_req, res) => res.json(store.attendanceSessions));
  router.post("/attendance/sessions", (req, res) => {
    const actor = getSessionUser(req);
    const sessionId = nextId(store.attendanceSessions);
    const token = `att-${sessionId}-${Math.random().toString(36).slice(2, 10)}`;
    const session = {
      id: sessionId,
      eventId: req.body.eventId,
      eventTitle: req.body.eventTitle ?? "Attendance Session",
      date: req.body.date ?? (/* @__PURE__ */ new Date()).toISOString(),
      sessionType: req.body.sessionType ?? "Meeting",
      attendanceMethod: req.body.attendanceMethod ?? "QR Code",
      qrCodeUrl: makeQrCodeUrl(token),
      totalMembers: req.body.totalMembers ?? store.clubs[0].memberCount,
      presentCount: 0,
      lateCount: 0,
      createdBy: actor?.fullName ?? store.users[0].fullName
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
    const record = {
      id: nextId(store.attendanceRecords),
      sessionId: session.id,
      userId: user.id,
      userName: user.fullName,
      department: user.department,
      checkInTime: nowIso(),
      status: req.body.status ?? "Present"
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
      absentCount: store.attendanceRecords.filter((item) => item.status === "Absent").length
    });
  });
};
var registerCompetitionRoutes = (router) => {
  router.get("/competitions", (_req, res) => res.json(store.competitions));
  router.post("/competitions", (req, res) => {
    const actor = getSessionUser(req);
    if (!actor) return res.status(401).json({ error: "No active user found" });
    const competition = {
      id: nextId(store.competitions),
      clubId: req.body.clubId ?? store.clubs[0].id,
      title: req.body.title ?? "Untitled Competition",
      organizer: req.body.organizer ?? actor.fullName,
      deadline: req.body.deadline ?? (/* @__PURE__ */ new Date()).toISOString(),
      eventDate: req.body.eventDate ?? (/* @__PURE__ */ new Date()).toISOString(),
      registrationLink: req.body.registrationLink ?? "/competitions/register",
      mentorName: req.body.mentorName ?? actor.fullName,
      stages: req.body.stages ?? [],
      result: req.body.result,
      certificatesUrl: req.body.certificatesUrl
    };
    store.competitions.unshift(competition);
    commit();
    res.status(201).json(competition);
  });
  router.post("/competitions/:id/register", (req, res) => {
    const competition = store.competitions.find((item) => item.id === parseId(req.params.id));
    if (!competition) return res.status(404).json({ error: "Competition not found" });
    const team = {
      id: nextId(store.competitionTeams),
      competitionId: competition.id,
      teamName: req.body.teamName ?? "Untitled Team",
      memberNames: req.body.memberNames ?? [],
      createdAt: nowIso()
    };
    store.competitionTeams.unshift(team);
    commit();
    res.status(201).json(team);
  });
};
var registerNotificationRoutes = (router) => {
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
      isSnoozed: Boolean(req.body.isSnoozed)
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
var registerMemberRoutes = (router) => {
  router.get("/members", (req, res) => {
    const skill = typeof req.query.skill === "string" ? req.query.skill.toLowerCase() : null;
    const availability = typeof req.query.availability === "string" ? req.query.availability.toLowerCase() : null;
    const results = store.users.filter((user) => {
      const hasSkill = skill ? store.userSkills.some((entry) => entry.skillName.toLowerCase().includes(skill) && entry.skillId === user.id) : true;
      const matchesAvailability = availability ? true : true;
      return hasSkill && matchesAvailability;
    });
    res.json(results);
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
};
var registerSearchAndAnalyticsRoutes = (router) => {
  router.get("/search", (req, res) => {
    const query = typeof req.query.q === "string" ? req.query.q.trim().toLowerCase() : "";
    if (!query) return res.json([]);
    const results = [
      ...store.users.filter((item) => item.fullName.toLowerCase().includes(query) || item.email.toLowerCase().includes(query)),
      ...store.announcements.filter((item) => item.title.toLowerCase().includes(query) || item.content.toLowerCase().includes(query)),
      ...store.events.filter((item) => item.title.toLowerCase().includes(query) || item.description.toLowerCase().includes(query)),
      ...store.tasks.filter((item) => item.title.toLowerCase().includes(query) || item.description.toLowerCase().includes(query)),
      ...store.discussions.filter((item) => item.title.toLowerCase().includes(query) || item.content.toLowerCase().includes(query)),
      ...store.resources.filter((item) => item.title.toLowerCase().includes(query) || item.description.toLowerCase().includes(query))
    ];
    res.json(results);
  });
  router.get("/analytics/summary", (_req, res) => {
    const taskCompletionRate = store.tasks.length ? Math.round(store.tasks.filter((task) => task.status === "Completed").length / store.tasks.length * 100) : 0;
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
      attendancePresentCount: store.attendanceRecords.filter((record) => record.status === "Present").length
    });
  });
};
var registerAuthRoutes = (router) => {
  router.post("/auth/register", (req, res) => {
    const email = String(req.body.email ?? "").trim().toLowerCase();
    if (!email) return res.status(400).json({ error: "email is required" });
    if (store.users.some((item) => item.email.toLowerCase() === email)) {
      return res.status(409).json({ error: "Email already exists" });
    }
    const user = {
      id: nextId(store.users),
      fullName: req.body.fullName ?? "New Member",
      email,
      phone: req.body.phone ?? "",
      department: req.body.department ?? "Core Team",
      academicYear: req.body.academicYear ?? 1,
      profilePicture: req.body.profilePicture ?? "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=250",
      role: req.body.role ?? "Member",
      currentClubId: req.body.currentClubId ?? store.clubs[0].id,
      joinedDate: nowIso(),
      bio: req.body.bio,
      achievements: req.body.achievements,
      certifications: req.body.certifications,
      status: req.body.status ?? "Active"
    };
    store.users.unshift(user);
    store.authPasswords.set(user.id, String(req.body.password ?? "password123"));
    const token = `token-${user.id}-${Math.random().toString(36).slice(2, 10)}`;
    store.authTokens.set(token, user.id);
    commit();
    res.status(201).json({ token, user });
  });
  router.post("/auth/login", (req, res) => {
    const email = String(req.body.email ?? "").trim().toLowerCase();
    const password = String(req.body.password ?? "");
    const user = store.users.find((item) => item.email.toLowerCase() === email);
    if (!user || store.authPasswords.get(user.id) !== password) {
      return res.status(401).json({ error: "Invalid email or password" });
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
  router.post("/auth/reset-password", (req, res) => {
    const email = String(req.body.email ?? "").trim().toLowerCase();
    const newPassword = String(req.body.newPassword ?? "");
    const user = store.users.find((item) => item.email.toLowerCase() === email);
    if (!user) return res.status(404).json({ error: "User not found" });
    store.authPasswords.set(user.id, newPassword || "password123");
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
    user.role = req.body.role;
    commit();
    res.json(user);
  });
};
var registerDebugRoutes = (router) => {
  router.get("/audit-logs", (_req, res) => res.json(store.auditLogs));
  router.get("/clubs", (_req, res) => res.json(store.clubs));
};
var registerBackendRoutes = (app) => {
  const router = import_express.default.Router();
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

// server.ts
import_dotenv.default.config();
async function startServer() {
  const app = (0, import_express2.default)();
  const PORT = 3e3;
  app.use(import_express2.default.json({ limit: "10mb" }));
  registerBackendRoutes(app);
  const getGeminiClient = () => {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) return null;
    return new import_genai.GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build"
        }
      }
    });
  };
  app.post("/api/gemini/summarize-meeting", async (req, res) => {
    try {
      const { rawNotes } = req.body;
      if (!rawNotes) {
        return res.status(400).json({ error: "rawNotes is required" });
      }
      const ai = getGeminiClient();
      if (!ai) {
        return res.json({
          summary: "\u2022 Agreed on dynamic 30s rotating QR code for attendance.\n\u2022 Finalized Shaastra poster color tokens and typography scale.\n\u2022 Action: Paardheev to complete API permission middleware by Friday.",
          actionItems: [
            { owner: "Paardheev", task: "Complete API Gateway Middleware", deadline: "Friday 5 PM" },
            { owner: "Gunja Tejaswi", task: "Export Figma logo pack SVG", deadline: "Thursday" }
          ]
        });
      }
      const response = await ai.models.generateContent({
        model: "gemini-3.6-flash",
        contents: `Summarize the following student club meeting notes or discussion thread into high-level bullet points and clear actionable assignments:

${rawNotes}`,
        config: {
          systemInstruction: "You are an expert AI Product Manager for student club operations at IIT Madras."
        }
      });
      res.json({ result: response.text });
    } catch (err) {
      console.error("Gemini Error:", err);
      res.status(500).json({ error: err.message || "Failed to generate AI summary" });
    }
  });
  app.post("/api/gemini/task-breakdown", async (req, res) => {
    try {
      const { taskTitle, taskDescription } = req.body;
      const ai = getGeminiClient();
      if (!ai) {
        return res.json({
          checkpoints: [
            { title: "Define Requirements & Scope", estimatedHours: 4 },
            { title: "Initial Prototype & Design Review", estimatedHours: 8 },
            { title: "Implementation & Integration", estimatedHours: 12 },
            { title: "Quality Assurance & Proof Submission", estimatedHours: 4 }
          ]
        });
      }
      const response = await ai.models.generateContent({
        model: "gemini-3.6-flash",
        contents: `Break down the high-level club task titled "${taskTitle}" (${taskDescription || ""}) into 4-6 sequential actionable checkpoints with estimated hours.`
      });
      res.json({ result: response.text });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });
  app.post("/api/gemini/event-planner", async (req, res) => {
    try {
      const { eventTitle, category, capacity } = req.body;
      const ai = getGeminiClient();
      if (!ai) {
        return res.json({
          plan: `### Event Plan for ${eventTitle}
- **Phase 1**: Booking CRC Hall 101 & Dean clearance
- **Phase 2**: Social Media Poster Release
- **Phase 3**: Volunteer Allocation & Sound Check
- **Phase 4**: Event Execution & Dynamic QR Attendance
- **Phase 5**: Post-Event Expenditure Report Upload`
        });
      }
      const response = await ai.models.generateContent({
        model: "gemini-3.6-flash",
        contents: `Generate a comprehensive event plan, timeline, volunteer allocation requirements, and budget template for a college club event titled "${eventTitle}" (Category: ${category}, Target Capacity: ${capacity}).`
      });
      res.json({ result: response.text });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", timestamp: (/* @__PURE__ */ new Date()).toISOString() });
  });
  if (process.env.NODE_ENV !== "production") {
    const vite = await (0, import_vite.createServer)({
      server: { middlewareMode: true },
      appType: "spa"
    });
    app.use(vite.middlewares);
  } else {
    const distPath = import_path2.default.join(process.cwd(), "dist");
    app.use(import_express2.default.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(import_path2.default.join(distPath, "index.html"));
    });
  }
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}
startServer();
//# sourceMappingURL=server.cjs.map
