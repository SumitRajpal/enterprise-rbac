import type { EntityDefinition } from './types';

export const ENTITY_MASTER_LIST: EntityDefinition[] = [
  {
    id: 'lectures',
    label: 'Lectures',
    icon: 'Video',
    features: ['youtube', 'download', 'subtitles', 'live_stream', 'recording', 'captions'],
  },
  {
    id: 'courses',
    label: 'Courses',
    icon: 'BookOpen',
    features: ['bulk_enroll', 'prerequisites', 'waitlist', 'certificate_gen', 'progress_track', 'drip_content'],
  },
  {
    id: 'users',
    label: 'Users',
    icon: 'Users',
    features: ['bulk_import', 'export', 'impersonate', 'deactivate', 'audit_log', 'sso'],
  },
  {
    id: 'assignments',
    label: 'Assignments',
    icon: 'ClipboardList',
    features: ['plagiarism_check', 'auto_grade', 'peer_review', 'rubrics', 'submission_history', 'bulk_assign'],
  },
  {
    id: 'reports',
    label: 'Reports',
    icon: 'BarChart3',
    features: ['export_pdf', 'export_csv', 'scheduled_reports', 'custom_columns', 'share', 'embed'],
  },
  {
    id: 'announcements',
    label: 'Announcements',
    icon: 'Megaphone',
    features: ['email_notify', 'sms_notify', 'schedule', 'pin', 'archive', 'target_groups'],
  },
  {
    id: 'quizzes',
    label: 'Quizzes',
    icon: 'HelpCircle',
    features: ['randomize', 'time_limit', 'proctoring', 'retake', 'leaderboard', 'analytics'],
  },
  {
    id: 'grades',
    label: 'Grades',
    icon: 'Star',
    features: ['weighted_avg', 'grade_book', 'transcript', 'override', 'curve', 'parent_view'],
  },
  {
    id: 'schedules',
    label: 'Schedules',
    icon: 'Calendar',
    features: ['calendar_sync', 'reminders', 'recurring', 'conflict_detect', 'timezone', 'ical_export'],
  },
  {
    id: 'payments',
    label: 'Payments',
    icon: 'CreditCard',
    features: ['stripe', 'invoicing', 'refunds', 'discounts', 'subscriptions', 'tax'],
  },
  {
    id: 'certificates',
    label: 'Certificates',
    icon: 'Award',
    features: ['custom_template', 'auto_issue', 'verify_qr', 'bulk_issue', 'expiry', 'blockchain'],
  },
  {
    id: 'forums',
    label: 'Forums',
    icon: 'MessageSquare',
    features: ['moderation', 'voting', 'pinning', 'anonymous', 'tagging', 'ai_summarize'],
  },
  {
    id: 'library',
    label: 'Library',
    icon: 'Library',
    features: ['drm', 'watermark', 'streaming', 'download', 'collections', 'version_control'],
  },
  {
    id: 'attendance',
    label: 'Attendance',
    icon: 'UserCheck',
    features: ['qr_checkin', 'geofence', 'bulk_mark', 'reports', 'alerts', 'integration'],
  },
  {
    id: 'messaging',
    label: 'Messaging',
    icon: 'Mail',
    features: ['group_chat', 'file_share', 'video_call', 'translate', 'archive', 'ai_assist'],
  },
  {
    id: 'analytics',
    label: 'Analytics',
    icon: 'TrendingUp',
    features: ['real_time', 'cohort', 'funnel', 'ab_test', 'export', 'embed'],
  },
  {
    id: 'settings',
    label: 'Settings',
    icon: 'Settings',
    features: ['white_label', 'custom_domain', 'sso_config', 'webhooks', 'api_keys', 'audit'],
  },
  {
    id: 'integrations',
    label: 'Integrations',
    icon: 'Puzzle',
    features: ['zapier', 'slack', 'zoom', 'google', 'lms', 'webhook'],
  },
  {
    id: 'notifications',
    label: 'Notifications',
    icon: 'Bell',
    features: ['push', 'email', 'sms', 'in_app', 'digest', 'quiet_hours'],
  },
  {
    id: 'media',
    label: 'Media',
    icon: 'Image',
    features: ['upload', 'transcoding', 'cdn', 'watermark', 'compression', 'ai_tag'],
  },
];

export const ENTITY_MAP = Object.fromEntries(
  ENTITY_MASTER_LIST.map((e) => [e.id, e])
) as Record<string, EntityDefinition>;

export const FEATURE_LABELS: Record<string, string> = {
  // lectures
  youtube: 'YouTube Integration',
  download: 'Download',
  subtitles: 'Subtitles',
  live_stream: 'Live Stream',
  recording: 'Recording',
  captions: 'Captions',
  // courses
  bulk_enroll: 'Bulk Enroll',
  prerequisites: 'Prerequisites',
  waitlist: 'Waitlist',
  certificate_gen: 'Certificate Generation',
  progress_track: 'Progress Tracking',
  drip_content: 'Drip Content',
  // users
  bulk_import: 'Bulk Import',
  export: 'Export',
  impersonate: 'Impersonate',
  deactivate: 'Deactivate',
  audit_log: 'Audit Log',
  sso: 'SSO',
  // assignments
  plagiarism_check: 'Plagiarism Check',
  auto_grade: 'Auto Grade',
  peer_review: 'Peer Review',
  rubrics: 'Rubrics',
  submission_history: 'Submission History',
  bulk_assign: 'Bulk Assign',
  // reports
  export_pdf: 'Export PDF',
  export_csv: 'Export CSV',
  scheduled_reports: 'Scheduled Reports',
  custom_columns: 'Custom Columns',
  share: 'Share',
  embed: 'Embed',
  // announcements
  email_notify: 'Email Notify',
  sms_notify: 'SMS Notify',
  schedule: 'Schedule',
  pin: 'Pin',
  archive: 'Archive',
  target_groups: 'Target Groups',
  // quizzes
  randomize: 'Randomize',
  time_limit: 'Time Limit',
  proctoring: 'Proctoring',
  retake: 'Retake',
  leaderboard: 'Leaderboard',
  analytics: 'Analytics',
  // grades
  weighted_avg: 'Weighted Average',
  grade_book: 'Grade Book',
  transcript: 'Transcript',
  override: 'Override',
  curve: 'Curve',
  parent_view: 'Parent View',
  // schedules
  calendar_sync: 'Calendar Sync',
  reminders: 'Reminders',
  recurring: 'Recurring',
  conflict_detect: 'Conflict Detection',
  timezone: 'Timezone',
  ical_export: 'iCal Export',
  // payments
  stripe: 'Stripe',
  invoicing: 'Invoicing',
  refunds: 'Refunds',
  discounts: 'Discounts',
  subscriptions: 'Subscriptions',
  tax: 'Tax',
  // certificates
  custom_template: 'Custom Template',
  auto_issue: 'Auto Issue',
  verify_qr: 'QR Verification',
  bulk_issue: 'Bulk Issue',
  expiry: 'Expiry',
  blockchain: 'Blockchain',
  // forums
  moderation: 'Moderation',
  voting: 'Voting',
  pinning: 'Pinning',
  anonymous: 'Anonymous',
  tagging: 'Tagging',
  ai_summarize: 'AI Summarize',
  // library
  drm: 'DRM',
  watermark: 'Watermark',
  streaming: 'Streaming',
  collections: 'Collections',
  version_control: 'Version Control',
  // attendance
  qr_checkin: 'QR Check-in',
  geofence: 'Geofencing',
  bulk_mark: 'Bulk Mark',
  reports: 'Reports',
  alerts: 'Alerts',
  integration: 'Integration',
  // messaging
  group_chat: 'Group Chat',
  file_share: 'File Share',
  video_call: 'Video Call',
  translate: 'Translate',
  ai_assist: 'AI Assist',
  // analytics
  real_time: 'Real-time',
  cohort: 'Cohort',
  funnel: 'Funnel',
  ab_test: 'A/B Test',
  // settings
  white_label: 'White Label',
  custom_domain: 'Custom Domain',
  sso_config: 'SSO Config',
  webhooks: 'Webhooks',
  api_keys: 'API Keys',
  audit: 'Audit',
  // integrations
  zapier: 'Zapier',
  slack: 'Slack',
  zoom: 'Zoom',
  google: 'Google',
  lms: 'LMS',
  webhook: 'Webhook',
  // notifications
  push: 'Push',
  email: 'Email',
  sms: 'SMS',
  in_app: 'In-App',
  digest: 'Digest',
  quiet_hours: 'Quiet Hours',
  // media
  upload: 'Upload',
  transcoding: 'Transcoding',
  cdn: 'CDN',
  compression: 'Compression',
  ai_tag: 'AI Tagging',
};

export const PERMISSION_KEYS: PermissionKey[] = ['read', 'write', 'edit', 'delete'];

export type PermissionKey = 'read' | 'write' | 'edit' | 'delete';

export const PERMISSION_LABELS: Record<PermissionKey, string> = {
  read: 'Read',
  write: 'Write',
  edit: 'Edit',
  delete: 'Delete',
};

export const STORAGE_KEY = 'rbac_app_data';
export const SESSION_COOKIE = 'rbac_session';
export const STORAGE_VERSION = 1;

export const DEFAULT_SUPER_ADMIN = {
  id: 'super_admin_001',
  username: 'superadmin',
  password: 'password123',
};
