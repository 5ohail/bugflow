export interface User {
  id: string;
  fullName: string;
  email: string;
  isVerified: boolean;
  token?: string;
  createdAt?: string;
  updatedAt?: string;
}

export type ProjectStatus = 'Active' | 'Completed' | 'On Hold' | 'Archived' | 'On Track' | 'Delayed';

export interface Project {
  _id: string;
  name: string;
  projectCode: string;
  lead: string;
  team: string[];
  status: ProjectStatus;
  description?: string;
  createdAt: string;
  updatedAt: string;
}

export type BugPriority = 'Low' | 'Medium' | 'High' | 'Critical';
export type BugStatus = 'Open' | 'In Progress' | 'Resolved' | 'Closed';

export interface BugActivity {
  _id?: string;
  action: string;
  from: string;
  to: string;
  userName: string;
  timestamp: string;
  actionType?: string;
}

export interface Bug {
  _id: string;
  bugId: string;
  projectId: string | { _id: string; name: string; projectCode: string };
  project?: string;
  title: string;
  description?: string;
  priority: BugPriority;
  status: BugStatus;
  activity: BugActivity[];
  assignee?: string;
  createdAt: string;
  updatedAt: string;
}

export type NotificationType = 'BUG_ASSIGNED' | 'COMMENT_ADDED' | 'STATUS_CHANGED' | 'PROJECT_INVITE';

export interface Notification {
  _id: string;
  recipientId: string;
  recipient?: User;
  senderId: string;
  sender?: User;
  type: NotificationType;
  title: string;
  content: string;
  relatedEntityId: string;
  onModel: 'Bug' | 'Project';
  isRead: boolean;
  createdAt: string;
}
