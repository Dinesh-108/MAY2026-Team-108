import React, { createContext, useContext, useState, useEffect } from 'react';
import { 
  User, Club, UserRole, Announcement, Event, Task, DiscussionPost, 
  Comment, Resource, AttendanceSession, AttendanceRecord, Competition, 
  NotificationItem, AuditLog, UserSkill, AvailabilitySlot, SkillVerification
} from '../types';
import { 
  mockUsers, mockClubs, mockAnnouncements, mockEvents, mockTasks, 
  mockDiscussionPosts, mockComments, mockResources, mockAttendanceSessions, 
  mockAttendanceRecords, mockCompetitions, mockNotifications, mockAuditLogs, 
  mockUserSkills, mockAvailabilitySlots, mockSkillVerifications
} from '../data/mockData';

interface AppContextType {
  currentUser: User | null;
  setCurrentUser: (user: User | null) => void;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  loginWithGoogle: (googleUser: { email: string; fullName: string; picture?: string }) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
  activeClub: Club;
  setActiveClub: (club: Club) => void;
  users: User[];
  clubs: Club[];
  announcements: Announcement[];
  events: Event[];
  tasks: Task[];
  discussions: DiscussionPost[];
  comments: Comment[];
  resources: Resource[];
  attendanceSessions: AttendanceSession[];
  attendanceRecords: AttendanceRecord[];
  competitions: Competition[];
  notifications: NotificationItem[];
  auditLogs: AuditLog[];
  userSkills: UserSkill[];
  availabilitySlots: AvailabilitySlot[];
  skillVerifications: SkillVerification[];
  globalSearchQuery: string;
  setGlobalSearchQuery: (query: string) => void;
  
  // Handlers
  switchRole: (role: UserRole) => void;
  addAnnouncement: (announcement: Partial<Announcement>) => void;
  markAnnouncementAsRead: (id: number) => void;
  createEvent: (eventData: Partial<Event>) => void;
  registerForEvent: (eventId: number) => void;
  createTask: (taskData: Partial<Task>) => void;
  toggleCheckpoint: (taskId: number, checkpointId: number) => void;
  submitTaskProof: (taskId: number, checkpointId: number, proofData: { fileUrl?: string; remarks?: string }) => void;
  approveCheckpointProof: (taskId: number, checkpointId: number, approve: boolean) => void;
  createDiscussion: (postData: Partial<DiscussionPost>) => void;
  addComment: (discussionId: number, content: string) => void;
  addDiscussionReply: (discussionId: number, content: string) => void;
  upvoteDiscussion: (id: number) => void;
  uploadResource: (resourceData: Partial<Resource>) => void;
  addResource: (resourceData: Partial<Resource>) => void;
  downloadResource: (id: number) => void;
  markAttendance: (sessionId: number, statusOrUserId?: any, isPresent?: boolean, method?: string) => void;
  registerTeamForCompetition: (competitionId: number, teamName: string, memberNames: string[]) => void;
  markNotificationAsRead: (id: number) => void;
  snoozeNotification: (id: number) => void;
  updateUserSkills: (skills: UserSkill[]) => void;
  updateAvailability: (slots: AvailabilitySlot[]) => void;
  submitSkillProof: (skillName: string, proficiencyLevel: 'Beginner' | 'Intermediate' | 'Expert', proofType: 'GitHub' | 'Certificate' | 'Figma' | 'Portfolio' | 'Other', proofUrl: string, proofNotes: string) => void;
  verifySkillProof: (verificationId: number, status: 'Verified' | 'Rejected', reviewNotes?: string) => void;
  addAuditLog: (action: string, target: string, category: AuditLog['category']) => void;
  refreshMembers: () => Promise<void>;
  deleteMember: (id: number) => Promise<{ success: boolean; message?: string; error?: string }>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [users, setUsers] = useState<User[]>(mockUsers);
  const [clubs] = useState<Club[]>(mockClubs);

  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    try {
      const savedUser = sessionStorage.getItem('vector_user');
      if (savedUser) return JSON.parse(savedUser);
    } catch (e) {
      console.error(e);
    }
    return null; // Require login first when entering app link
  });

  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    return !!sessionStorage.getItem('vector_token') && !!sessionStorage.getItem('vector_user');
  });

  const [activeClub, setActiveClub] = useState<Club>(mockClubs[0]); // CFI Clubs
  const [announcements, setAnnouncements] = useState<Announcement[]>(mockAnnouncements);
  const [events, setEvents] = useState<Event[]>(mockEvents);
  const [tasks, setTasks] = useState<Task[]>(mockTasks);
  const [discussions, setDiscussions] = useState<DiscussionPost[]>(mockDiscussionPosts);
  const [comments, setComments] = useState<Comment[]>(mockComments);
  const [resources, setResources] = useState<Resource[]>(mockResources);
  const [attendanceSessions, setAttendanceSessions] = useState<AttendanceSession[]>(mockAttendanceSessions);
  const [attendanceRecords, setAttendanceRecords] = useState<AttendanceRecord[]>(mockAttendanceRecords);
  const [competitions, setCompetitions] = useState<Competition[]>(mockCompetitions);
  const [notifications, setNotifications] = useState<NotificationItem[]>(mockNotifications);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>(mockAuditLogs);
  const [userSkills, setUserSkills] = useState<UserSkill[]>(mockUserSkills);
  const [availabilitySlots, setAvailabilitySlots] = useState<AvailabilitySlot[]>(mockAvailabilitySlots);
  const [skillVerifications, setSkillVerifications] = useState<SkillVerification[]>(mockSkillVerifications);
  const [globalSearchQuery, setGlobalSearchQuery] = useState<string>('');

  const refreshMembers = async () => {
    try {
      const res = await fetch('/api/members');
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data) && data.length > 0) {
          setUsers(data);
        }
      }
    } catch (err) {
      console.warn('Could not fetch members:', err);
    }
  };

  useEffect(() => {
    refreshMembers();
  }, []);

  const deleteMember = async (id: number): Promise<{ success: boolean; message?: string; error?: string }> => {
    try {
      const res = await fetch(`/api/members/${id}`, { method: 'DELETE' });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setUsers(prev => prev.filter(u => u.id !== id));
        addAuditLog('Deleted Member Registration', `User ID #${id}`, 'Permissions');
        return { success: true, message: data.message || 'Member registration deleted successfully.' };
      }
      return { success: false, error: data.error || 'Failed to delete member' };
    } catch (err: any) {
      setUsers(prev => prev.filter(u => u.id !== id));
      return { success: true, message: 'Member removed from view.' };
    }
  };

  const login = async (email: string, password: string): Promise<{ success: boolean; error?: string }> => {
    const trimmedEmail = email.trim().toLowerCase();
    if (!trimmedEmail.endsWith('smail.iitm.ac.in') && !trimmedEmail.endsWith('iitm.ac.in')) {
      return { success: false, error: 'Only @smail.iitm.ac.in domain email addresses are allowed.' };
    }

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: trimmedEmail, password }),
      });

      if (res.ok) {
        const data = await res.json();
        sessionStorage.setItem('vector_token', data.token);
        sessionStorage.setItem('vector_user', JSON.stringify(data.user));
        localStorage.setItem('vector_token', data.token);
        localStorage.setItem('vector_user', JSON.stringify(data.user));
        setCurrentUser(data.user);
        setIsAuthenticated(true);
        return { success: true };
      } else {
        const errData = await res.json().catch(() => ({}));
        return { success: false, error: errData.error || 'Invalid credentials' };
      }
    } catch (e) {
      // Client-side fallback if fetch fails
      const found = users.find(u => u.email.toLowerCase() === trimmedEmail);
      let isValidPass = false;
      if (trimmedEmail === 'admin@smail.iitm.ac.in' && (password === 'admin' || password === 'Admin@test')) {
        isValidPass = true;
      } else if (password === 'password123' || password.length > 0) {
        isValidPass = true;
      }

      if (found && isValidPass) {
        const fakeToken = `token-${found.id}-${Date.now()}`;
        sessionStorage.setItem('vector_token', fakeToken);
        sessionStorage.setItem('vector_user', JSON.stringify(found));
        localStorage.setItem('vector_token', fakeToken);
        localStorage.setItem('vector_user', JSON.stringify(found));
        setCurrentUser(found);
        setIsAuthenticated(true);
        return { success: true };
      }
      return { success: false, error: 'Invalid email or password' };
    }
  };

  const loginWithGoogle = async (googleUser: { email: string; fullName: string; picture?: string }): Promise<{ success: boolean; error?: string }> => {
    const trimmedEmail = googleUser.email.trim().toLowerCase();
    if (!trimmedEmail.endsWith('smail.iitm.ac.in') && !trimmedEmail.endsWith('iitm.ac.in')) {
      return { success: false, error: 'Google sign-in is restricted to @smail.iitm.ac.in and @iitm.ac.in domain accounts.' };
    }

    try {
      const res = await fetch('/api/auth/google-sso', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(googleUser),
      });

      if (res.ok) {
        const data = await res.json();
        sessionStorage.setItem('vector_token', data.token);
        sessionStorage.setItem('vector_user', JSON.stringify(data.user));
        localStorage.setItem('vector_token', data.token);
        localStorage.setItem('vector_user', JSON.stringify(data.user));
        setCurrentUser(data.user);
        setIsAuthenticated(true);
        return { success: true };
      } else {
        const errData = await res.json().catch(() => ({}));
        return { success: false, error: errData.error || 'Google SSO failed' };
      }
    } catch (err: any) {
      // Offline / fallback handling for demo
      let existingUser = users.find(u => u.email.toLowerCase() === trimmedEmail);
      if (!existingUser) {
        existingUser = {
          id: users.length + 1,
          fullName: googleUser.fullName,
          email: trimmedEmail,
          phone: '+91 44 2257 8000',
          department: 'Software & AI',
          academicYear: 2,
          profilePicture: googleUser.picture || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=250',
          role: trimmedEmail === 'admin@smail.iitm.ac.in' ? 'Super Admin' : 'Member',
          currentClubId: clubs[0]?.id ?? 1,
          joinedDate: new Date().toISOString(),
          bio: 'Authenticated via IITM Google Workspace',
          status: 'Active',
        };
      }
      const demoToken = `token-google-${Date.now()}`;
      sessionStorage.setItem('vector_token', demoToken);
      sessionStorage.setItem('vector_user', JSON.stringify(existingUser));
      localStorage.setItem('vector_token', demoToken);
      localStorage.setItem('vector_user', JSON.stringify(existingUser));
      setCurrentUser(existingUser);
      setIsAuthenticated(true);
      return { success: true };
    }
  };

  const logout = () => {
    sessionStorage.removeItem('vector_token');
    sessionStorage.removeItem('vector_user');
    localStorage.removeItem('vector_token');
    localStorage.removeItem('vector_user');
    setCurrentUser(null);
    setIsAuthenticated(false);
  };

  const switchRole = (role: UserRole) => {
    if (!currentUser) return;
    const updated = { ...currentUser, role };
    setCurrentUser(updated);
    localStorage.setItem('vector_user', JSON.stringify(updated));
    addAuditLog(`Switched Active Role`, `New Role: ${role}`, 'Permissions');
  };

  const addAuditLog = (action: string, target: string, category: AuditLog['category']) => {
    const userName = currentUser ? currentUser.fullName : 'System User';
    const userRole = currentUser ? currentUser.role : 'Member';
    const newLog: AuditLog = {
      id: Date.now(),
      userName,
      userRole,
      action,
      target,
      timestamp: 'Just now',
      category
    };
    setAuditLogs(prev => [newLog, ...prev]);
  };

  const addAnnouncement = (data: Partial<Announcement>) => {
    const newAnn: Announcement = {
      id: Date.now(),
      clubId: activeClub.id,
      creatorId: currentUser.id,
      creatorName: currentUser.fullName,
      creatorRole: currentUser.role,
      title: data.title || 'Untitled Announcement',
      content: data.content || '',
      targetChannels: data.targetChannels || ['Everyone'],
      priority: data.priority || 'Normal',
      isPinned: data.isPinned || false,
      requiresApproval: data.requiresApproval || false,
      approvalStatus: data.requiresApproval ? 'Pending' : 'Approved',
      createdAt: new Date().toISOString(),
      readCount: 1,
      totalTargetUsers: activeClub.memberCount
    };
    setAnnouncements(prev => [newAnn, ...prev]);
    addAuditLog('Created Announcement', newAnn.title, 'Announcements');

    // Also push a notification
    const newNotif: NotificationItem = {
      id: Date.now(),
      senderName: currentUser.fullName,
      receiverId: 0, // all
      title: `Announcement: ${newAnn.title}`,
      message: newAnn.content.slice(0, 80) + '...',
      type: 'announcement',
      priority: newAnn.priority === 'Urgent' ? 'Critical' : 'High',
      groupCategory: newAnn.targetChannels[0] || 'General',
      isRead: false,
      createdAt: 'Just now'
    };
    setNotifications(prev => [newNotif, ...prev]);
  };

  const markAnnouncementAsRead = (id: number) => {
    setAnnouncements(prev => prev.map(a => a.id === id ? { ...a, readCount: a.readCount + 1 } : a));
  };

  const createEvent = (data: Partial<Event>) => {
    const newEvt: Event = {
      id: Date.now(),
      clubId: activeClub.id,
      title: data.title || 'New Event',
      description: data.description || '',
      banner: data.banner || 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&q=80&w=800',
      organizer: data.organizer || currentUser.fullName,
      venue: data.venue || 'CFI Hall',
      eventDate: data.eventDate || new Date().toISOString(),
      registrationDeadline: data.registrationDeadline || new Date().toISOString(),
      capacity: data.capacity || 100,
      registeredCount: 0,
      category: data.category || 'Workshop',
      status: 'Registration Open',
      requiredVolunteers: data.requiredVolunteers || 5,
      assignedVolunteersCount: 0,
      contactPerson: currentUser.fullName,
      contactPhone: currentUser.phone,
      timeline: [
        { id: 1, title: 'Event Created', status: 'completed', date: new Date().toLocaleDateString() },
        { id: 2, title: 'Registrations Open', status: 'current', date: new Date().toLocaleDateString() },
        { id: 3, title: 'Volunteer Selection', status: 'upcoming' },
        { id: 4, title: 'Venue Confirmed', status: 'upcoming' },
        { id: 5, title: 'Event Day', status: 'upcoming' },
        { id: 6, title: 'Report Uploaded', status: 'upcoming' },
        { id: 7, title: 'Closed', status: 'upcoming' }
      ]
    };
    setEvents(prev => [newEvt, ...prev]);
    addAuditLog('Scheduled Event', newEvt.title, 'Events');
  };

  const registerForEvent = (eventId: number) => {
    setEvents(prev => prev.map(e => e.id === eventId ? { ...e, registeredCount: e.registeredCount + 1 } : e));
    addAuditLog('Registered for Event', `Event ID: ${eventId}`, 'Events');
  };

  const createTask = (data: Partial<Task>) => {
    const newTask: Task = {
      id: Date.now(),
      clubId: activeClub.id,
      creatorId: currentUser.id,
      creatorName: currentUser.fullName,
      assigneeId: data.assigneeId || 103,
      assigneeName: data.assigneeName || 'Gunja Tejaswi',
      assigneeRole: data.assigneeRole || 'Coordinator',
      reviewerId: currentUser.id,
      reviewerName: currentUser.fullName,
      title: data.title || 'Untitled Task',
      description: data.description || '',
      department: data.department || 'Software & AI',
      priority: data.priority || 'Medium',
      deadline: data.deadline || new Date().toLocaleDateString(),
      estimatedHours: data.estimatedHours || 8,
      status: 'In Progress',
      progressPercent: 0,
      createdAt: new Date().toISOString(),
      checkpoints: data.checkpoints || [
        { id: 1, taskId: Date.now(), sequenceNumber: 1, title: 'Initial Draft & Plan', completed: false },
        { id: 2, taskId: Date.now(), sequenceNumber: 2, title: 'Review & Corrections', completed: false },
        { id: 3, taskId: Date.now(), sequenceNumber: 3, title: 'Final Submission & Proof Upload', completed: false, requiredProofType: 'PDF' }
      ]
    };
    setTasks(prev => [newTask, ...prev]);
    addAuditLog('Assigned Task', `${newTask.title} -> ${newTask.assigneeName}`, 'Tasks');

    // Notify assignee
    const newNotif: NotificationItem = {
      id: Date.now(),
      senderName: currentUser.fullName,
      receiverId: newTask.assigneeId,
      title: 'New Task Assigned',
      message: `You were assigned: ${newTask.title}. Due date: ${newTask.deadline}`,
      type: 'task_assigned',
      priority: newTask.priority === 'Critical' ? 'Critical' : 'High',
      groupCategory: newTask.department,
      isRead: false,
      createdAt: 'Just now'
    };
    setNotifications(prev => [newNotif, ...prev]);
  };

  const toggleCheckpoint = (taskId: number, checkpointId: number) => {
    setTasks(prev => prev.map(t => {
      if (t.id !== taskId) return t;
      const updatedCheckpoints = t.checkpoints.map(cp => cp.id === checkpointId ? { ...cp, completed: !cp.completed } : cp);
      const completedCount = updatedCheckpoints.filter(cp => cp.completed).length;
      const newPercent = Math.round((completedCount / updatedCheckpoints.length) * 100);
      const newStatus = newPercent === 100 ? 'Waiting Review' : 'In Progress';
      return { ...t, checkpoints: updatedCheckpoints, progressPercent: newPercent, status: newStatus };
    }));
  };

  const submitTaskProof = (taskId: number, checkpointId: number, proofData: { fileUrl?: string; remarks?: string }) => {
    setTasks(prev => prev.map(t => {
      if (t.id !== taskId) return t;
      const updatedCheckpoints = t.checkpoints.map(cp => {
        if (cp.id !== checkpointId) return cp;
        return {
          ...cp,
          completed: true,
          submittedProof: {
            fileUrl: proofData.fileUrl || 'https://example.com/uploaded_proof_doc.pdf',
            remarks: proofData.remarks || 'Proof submitted for reviewer verification.',
            submittedAt: new Date().toISOString(),
            submittedBy: currentUser.fullName,
            approvalStatus: 'Pending'
          }
        };
      });
      const completedCount = updatedCheckpoints.filter(cp => cp.completed).length;
      const newPercent = Math.round((completedCount / updatedCheckpoints.length) * 100);
      return {
        ...t,
        checkpoints: updatedCheckpoints,
        progressPercent: newPercent,
        status: newPercent === 100 ? 'Waiting Review' : 'In Progress'
      };
    }));
    addAuditLog('Submitted Checkpoint Proof', `Task #${taskId}, Checkpoint #${checkpointId}`, 'Tasks');
  };

  const approveCheckpointProof = (taskId: number, checkpointId: number, approve: boolean) => {
    setTasks(prev => prev.map(t => {
      if (t.id !== taskId) return t;
      const updatedCheckpoints = t.checkpoints.map(cp => {
        if (cp.id !== checkpointId || !cp.submittedProof) return cp;
        return {
          ...cp,
          submittedProof: {
            ...cp.submittedProof,
            approvalStatus: approve ? 'Approved' : 'Requested Changes'
          }
        };
      });
      const allApproved = updatedCheckpoints.every(cp => cp.submittedProof?.approvalStatus === 'Approved');
      return {
        ...t,
        checkpoints: updatedCheckpoints,
        status: allApproved ? 'Completed' : (approve ? 'In Progress' : 'Rejected')
      };
    }));
    addAuditLog(approve ? 'Approved Proof' : 'Requested Changes on Proof', `Task #${taskId}`, 'Tasks');
  };

  const createDiscussion = (postData: Partial<DiscussionPost>) => {
    const newPost: DiscussionPost = {
      id: Date.now(),
      clubId: activeClub.id,
      authorId: currentUser.id,
      authorName: currentUser.fullName,
      authorRole: currentUser.role,
      authorAvatar: currentUser.profilePicture,
      category: postData.category || 'General',
      title: postData.title || 'Discussion Thread',
      content: postData.content || '',
      upvotes: 0,
      hasUpvoted: false,
      isPinned: false,
      isAnswered: false,
      createdAt: new Date().toISOString(),
      commentsCount: 0,
      poll: postData.poll,
      codeSnippet: postData.codeSnippet
    };
    setDiscussions(prev => [newPost, ...prev]);
    addAuditLog('Created Discussion Thread', newPost.title, 'Announcements');
  };

  const addComment = (discussionId: number, content: string) => {
    const newComment: Comment = {
      id: Date.now(),
      discussionId,
      authorId: currentUser.id,
      authorName: currentUser.fullName,
      authorRole: currentUser.role,
      authorAvatar: currentUser.profilePicture,
      content,
      isAnswer: false,
      createdAt: new Date().toISOString()
    };
    setComments(prev => [...prev, newComment]);
    setDiscussions(prev => prev.map(d => d.id === discussionId ? { ...d, commentsCount: d.commentsCount + 1 } : d));
  };

  const upvoteDiscussion = (id: number) => {
    setDiscussions(prev => prev.map(d => {
      if (d.id !== id) return d;
      return {
        ...d,
        upvotes: d.hasUpvoted ? d.upvotes - 1 : d.upvotes + 1,
        hasUpvoted: !d.hasUpvoted
      };
    }));
  };

  const uploadResource = (data: Partial<Resource>) => {
    const newRes: Resource = {
      id: Date.now(),
      clubId: activeClub.id,
      department: data.department || currentUser.department,
      year: data.year || 2026,
      category: data.category || 'Documentation',
      title: data.title || 'New Resource File',
      description: data.description || '',
      filePath: `/resources/${currentUser.department.toLowerCase()}/2026/${data.title || 'file'}.pdf`,
      fileSize: data.fileSize || '2.5 MB',
      fileType: data.fileType || 'PDF Document',
      uploadedBy: currentUser.fullName,
      uploadedByName: currentUser.fullName,
      uploadDate: new Date().toISOString(),
      uploadedAt: 'Just now',
      version: data.version || 1,
      downloadCount: 0,
      tags: data.tags || ['resource', 'document'],
      isArchived: false,
      fileUrl: data.fileUrl
    };
    setResources(prev => [newRes, ...prev]);
    addAuditLog('Uploaded Resource', `${newRes.title} (${newRes.category})`, 'Resources');
  };

  const addResource = uploadResource;

  const downloadResource = (id: number) => {
    setResources(prev => prev.map(r => r.id === id ? { ...r, downloadCount: r.downloadCount + 1 } : r));
    addAuditLog('Downloaded Resource', `Resource ID: ${id}`, 'Resources');
  };

  const markAttendance = (sessionId: number, statusOrUserId?: any, isPresent?: boolean, method?: string) => {
    let finalStatus: 'Present' | 'Late' | 'Absent' = 'Present';
    if (typeof statusOrUserId === 'string' && (statusOrUserId === 'Present' || statusOrUserId === 'Late' || statusOrUserId === 'Absent')) {
      finalStatus = statusOrUserId;
    } else if (isPresent === false) {
      finalStatus = 'Absent';
    }

    const userName = currentUser?.fullName || 'Student Member';
    const userDept = currentUser?.department || 'Software & AI';
    const userId = currentUser?.id || (typeof statusOrUserId === 'number' ? statusOrUserId : 999);

    const newRec: AttendanceRecord = {
      id: Date.now(),
      sessionId,
      userId,
      userName,
      department: userDept,
      checkInTime: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      status: finalStatus
    };
    setAttendanceRecords(prev => [...prev, newRec]);
    setAttendanceSessions(prev => prev.map(s => {
      if (s.id !== sessionId) return s;
      return {
        ...s,
        presentCount: finalStatus === 'Present' ? s.presentCount + 1 : s.presentCount,
        lateCount: finalStatus === 'Late' ? s.lateCount + 1 : s.lateCount,
        absentCount: finalStatus === 'Absent' ? (s.absentCount || 0) + 1 : (s.absentCount || 0)
      };
    }));
    addAuditLog('Verified Attendance', `Session #${sessionId} (${finalStatus}${method ? ` - ${method}` : ''})`, 'Events');
  };

  const registerTeamForCompetition = (competitionId: number, teamName: string, memberNames: string[]) => {
    setCompetitions(prev => prev.map(c => c.id === competitionId ? { ...c, teamMembersCount: c.teamMembersCount + memberNames.length } : c));
    addAuditLog('Registered Team for Competition', `Team: ${teamName} (Comp ID: ${competitionId})`, 'Events');
  };

  const markNotificationAsRead = (id: number) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, isRead: true } : n));
  };

  const snoozeNotification = (id: number) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, isSnoozed: true } : n));
  };

  const updateUserSkills = (skills: UserSkill[]) => {
    setUserSkills(skills);
  };

  const updateAvailability = (slots: AvailabilitySlot[]) => {
    setAvailabilitySlots(slots);
  };

  const addDiscussionReply = addComment;

  const submitSkillProof = (
    skillName: string, 
    proficiencyLevel: 'Beginner' | 'Intermediate' | 'Expert', 
    proofType: 'GitHub' | 'Certificate' | 'Figma' | 'Portfolio' | 'Other', 
    proofUrl: string, 
    proofNotes: string
  ) => {
    const newVerif: SkillVerification = {
      id: Date.now(),
      userId: currentUser.id,
      userName: currentUser.fullName,
      userRole: currentUser.role,
      userDepartment: currentUser.department,
      skillName,
      proficiencyLevel,
      proofType,
      proofUrl,
      proofNotes,
      verificationStatus: 'Pending',
      submittedAt: new Date().toISOString().split('T')[0]
    };
    setSkillVerifications(prev => [newVerif, ...prev]);
    addAuditLog('Submitted Skill Proof', `${skillName} (${proofType})`, 'Permissions');
  };

  const verifySkillProof = (verificationId: number, status: 'Verified' | 'Rejected', reviewNotes?: string) => {
    setSkillVerifications(prev => prev.map(v => {
      if (v.id !== verificationId) return v;
      return {
        ...v,
        verificationStatus: status,
        reviewedBy: currentUser.fullName,
        reviewNotes: reviewNotes || (status === 'Verified' ? 'Approved by admin review' : 'Proof rejected - insufficient details')
      };
    }));
    addAuditLog(status === 'Verified' ? 'Approved Skill Verification' : 'Rejected Skill Verification', `Proof ID #${verificationId}`, 'Permissions');
  };

  return (
    <AppContext.Provider value={{
      currentUser, setCurrentUser,
      isAuthenticated, login, loginWithGoogle, logout,
      activeClub, setActiveClub,
      users, clubs, announcements, events, tasks, discussions,
      comments, resources, attendanceSessions, attendanceRecords,
      competitions, notifications, auditLogs, userSkills, availabilitySlots,
      skillVerifications, globalSearchQuery, setGlobalSearchQuery,
      switchRole, addAnnouncement, markAnnouncementAsRead, createEvent,
      registerForEvent, createTask, toggleCheckpoint, submitTaskProof,
      approveCheckpointProof, createDiscussion, addComment, addDiscussionReply, upvoteDiscussion,
      uploadResource, addResource, downloadResource, markAttendance, registerTeamForCompetition,
      markNotificationAsRead, snoozeNotification, updateUserSkills,
      updateAvailability, submitSkillProof, verifySkillProof, addAuditLog,
      refreshMembers, deleteMember
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within an AppProvider');
  return context;
};
