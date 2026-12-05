/**
 * CoolCloud 27 app spaces.
 *
 * 27 collapses the catalogue into eight working spaces. A space owns the
 * sidebar while one of its apps is open, and each space is built from apps
 * that already ship with CoolCloud instead of a second copy of their code.
 */

export const SPACES = [
  {
    id: 'files',
    name: 'Files',
    icon: 'ri-folder-3-fill',
    accent: '#2f6f8f',
    blurb: 'Every file, folder, share, version and scan in one place.',
    apps: ['cc:files', 'cc:file-hub', 'cc:file-activity', 'cc:secure-sharing', 'cc:pdf-tools', 'cc:media-library', 'cc:templates-library', 'cc:version-compare', 'cc:backup-restore', 'cc:media-inbox'],
    nav: [
      { id: 'all', label: 'All files', icon: 'ri-folder-3-line', route: 'cc:files' },
      { id: 'recent', label: 'Recent', icon: 'ri-history-line', route: 'cc:file-activity' },
      { id: 'shared', label: 'Shared', icon: 'ri-share-forward-line', route: 'cc:secure-sharing' },
      { id: 'templates', label: 'Templates', icon: 'ri-file-copy-2-line', route: 'cc:templates-library' },
      { id: 'trash', label: 'Trash', icon: 'ri-delete-bin-6-line', action: 'files:trash' },
      { id: 'junk', label: 'Junk', icon: 'ri-spam-2-line', route: 'cc:media-inbox' },
      { id: 'versions', label: 'Versions', icon: 'ri-git-branch-line', route: 'cc:version-compare' },
      { id: 'defender', label: 'Defender', icon: 'ri-shield-check-line', route: 'advisor' },
      { id: 'blocked', label: 'Blocked', icon: 'ri-forbid-2-line', action: 'blocked' },
      { id: 'backup', label: 'Backup', icon: 'ri-archive-2-line', route: 'cc:backup-restore' }
    ]
  },
  {
    id: 'mail',
    name: 'Mail',
    icon: 'ri-mail-fill',
    accent: '#4a6485',
    blurb: 'Inbox, compose, drafts and the people behind every thread.',
    apps: ['cc:mail', 'cc:contacts'],
    nav: [
      { id: 'inbox', label: 'Inbox', icon: 'ri-inbox-line', route: 'cc:mail', click: '[data-view="inbox"]' },
      { id: 'sent', label: 'Sent', icon: 'ri-send-plane-line', route: 'cc:mail', click: '[data-view="sent"]' },
      { id: 'drafts', label: 'Drafts', icon: 'ri-draft-line', route: 'cc:mail', click: '[data-view="drafts"]' },
      { id: 'settings', label: 'Mail settings', icon: 'ri-settings-3-line', route: 'cc:mail', click: '[data-view="settings"]' },
      { id: 'contacts', label: 'Contacts', icon: 'ri-contacts-book-2-line', route: 'cc:contacts' }
    ]
  },
  {
    id: 'calendar',
    name: 'Calendar',
    icon: 'ri-calendar-2-fill',
    accent: '#3c6ea5',
    blurb: 'Month, week and the bookings that other people make with you.',
    apps: ['cc:calendar', 'cc:booking', 'cc:resource-booking'],
    nav: [
      { id: 'month', label: 'Month', icon: 'ri-calendar-line', route: 'cc:calendar', click: '[data-view="month"]' },
      { id: 'week', label: 'Week', icon: 'ri-calendar-2-line', route: 'cc:calendar', click: '[data-view="week"]' },
      { id: 'booking', label: 'Booking links', icon: 'ri-calendar-check-line', route: 'cc:booking' },
      { id: 'resources', label: 'Resources', icon: 'ri-building-4-line', route: 'cc:resource-booking' }
    ]
  },
  {
    id: 'work',
    name: 'Work',
    icon: 'ri-layout-grid-fill',
    accent: '#2f7f95',
    blurb: 'Tasks, projects, docs, whiteboards and everything in between.',
    apps: [
      'cc:tasks', 'cc:projects', 'cc:docs', 'cc:workspace', 'cc:sprints', 'cc:goals', 'cc:notes',
      'cc:whiteboards', 'cc:time', 'cc:forms', 'cc:templates', 'cc:automations', 'cc:dashboards',
      'cc:hiring', 'cc:portfolio'
    ],
    nav: [
      { id: 'tasks', label: 'Tasks', icon: 'ri-checkbox-circle-line', route: 'cc:tasks' },
      { id: 'projects', label: 'Projects', icon: 'ri-folder-chart-line', route: 'cc:projects' },
      { id: 'docs', label: 'Docs', icon: 'ri-file-text-line', route: 'cc:docs' },
      { id: 'whiteboards', label: 'Whiteboards', icon: 'ri-artboard-line', route: 'cc:whiteboards' },
      { id: 'goals', label: 'Goals', icon: 'ri-focus-3-line', route: 'cc:goals' },
      { id: 'sprints', label: 'Sprints', icon: 'ri-run-line', route: 'cc:sprints' },
      { id: 'time', label: 'Time', icon: 'ri-timer-line', route: 'cc:time' },
      { id: 'forms', label: 'Forms', icon: 'ri-survey-line', route: 'cc:forms' },
      { id: 'automations', label: 'Automations', icon: 'ri-flashlight-line', route: 'cc:automations' },
      { id: 'dashboards', label: 'Dashboards', icon: 'ri-bar-chart-box-line', route: 'cc:dashboards' },
      { id: 'hiring', label: 'Hiring', icon: 'ri-user-add-line', route: 'cc:hiring' },
      { id: 'portfolio', label: 'Portfolio', icon: 'ri-route-line', route: 'cc:portfolio' }
    ]
  },
  {
    id: 'connect',
    name: 'Connect',
    icon: 'ri-chat-3-fill',
    accent: '#2b6fb5',
    blurb: 'Channels, direct messages and rooms that turn into meetings.',
    apps: ['cc:connect', 'cc:meet', 'meet'],
    nav: [
      { id: 'channels', label: 'Channels', icon: 'ri-hashtag', route: 'cc:connect' },
      { id: 'meet', label: 'Meet', icon: 'ri-vidicon-line', route: 'cc:meet' },
      { id: 'members', label: 'People', icon: 'ri-group-line', route: 'cc:contacts' }
    ]
  },
  {
    id: 'customers',
    name: 'Customers',
    icon: 'ri-team-fill',
    accent: '#7a5b3f',
    blurb: 'CRM, help desk, surveys and the portal your customers use.',
    apps: [
      'cc:crm', 'cc:helpdesk', 'cc:support-portal', 'cc:help-center', 'cc:feedback-board',
      'cc:surveys', 'cc:customer-community', 'cc:customer-training', 'cc:status-page',
      'cc:service-request', 'cc:service-dashboard', 'cc:quality-checks', 'cc:nonprofit-ops',
      'cc:success', 'cc:contracts'
    ],
    nav: [
      { id: 'crm', label: 'CRM', icon: 'ri-contacts-line', route: 'cc:crm' },
      { id: 'helpdesk', label: 'Help desk', icon: 'ri-customer-service-2-line', route: 'cc:helpdesk' },
      { id: 'portal', label: 'Support portal', icon: 'ri-door-open-line', route: 'cc:support-portal' },
      { id: 'help', label: 'Help center', icon: 'ri-question-answer-line', route: 'cc:help-center' },
      { id: 'feedback', label: 'Feedback', icon: 'ri-feedback-line', route: 'cc:feedback-board' },
      { id: 'surveys', label: 'Surveys', icon: 'ri-survey-line', route: 'cc:surveys' },
      { id: 'success', label: 'Success', icon: 'ri-heart-pulse-line', route: 'cc:success' },
      { id: 'contracts', label: 'Contracts', icon: 'ri-file-paper-2-line', route: 'cc:contracts' },
      { id: 'status', label: 'Status page', icon: 'ri-signal-tower-line', route: 'cc:status-page' }
    ]
  },
  {
    id: 'developer',
    name: 'Developer',
    icon: 'ri-code-s-slash-fill',
    accent: '#55679b',
    blurb: 'Backlog, releases, on-call, API catalog and device fleet.',
    apps: [
      'cc:eng-tracker', 'cc:backlog', 'cc:issues', 'cc:code-review', 'cc:release-manager',
      'cc:api-catalog', 'cc:adr', 'cc:dev-portal', 'cc:oncall', 'cc:feature-flags',
      'cc:tech-debt', 'cc:eng-capacity', 'cc:compliance', 'uem'
    ],
    nav: [
      { id: 'backlog', label: 'Backlog', icon: 'ri-list-check-3', route: 'cc:backlog' },
      { id: 'issues', label: 'Issues', icon: 'ri-bug-line', route: 'cc:issues' },
      { id: 'reviews', label: 'Code review', icon: 'ri-git-pull-request-line', route: 'cc:code-review' },
      { id: 'releases', label: 'Releases', icon: 'ri-rocket-line', route: 'cc:release-manager' },
      { id: 'apis', label: 'API catalog', icon: 'ri-plug-line', route: 'cc:api-catalog' },
      { id: 'adr', label: 'Decisions', icon: 'ri-git-commit-line', route: 'cc:adr' },
      { id: 'flags', label: 'Feature flags', icon: 'ri-toggle-line', route: 'cc:feature-flags' },
      { id: 'oncall', label: 'On-call', icon: 'ri-alarm-warning-line', route: 'cc:oncall' },
      { id: 'compliance', label: 'Compliance', icon: 'ri-shield-star-line', route: 'cc:compliance' },
      { id: 'devices', label: 'Devices', icon: 'ri-device-line', route: 'uem' }
    ]
  },
  {
    id: 'cody',
    name: 'Cody',
    icon: 'ri-sparkling-2-fill',
    accent: '#4facfe',
    blurb: 'One AI assistant with the whole workspace, review-first and cited.',
    apps: ['cc:assistant'],
    nav: []
  }
];

export const SPACE_BY_ID = Object.fromEntries(SPACES.map((space) => [space.id, space]));

const APP_TO_SPACE = new Map();
for (const space of SPACES) for (const app of space.apps) APP_TO_SPACE.set(app, space.id);

export function spaceForApp(appId) {
  const id = String(appId || '');
  if (APP_TO_SPACE.has(id)) return SPACE_BY_ID[APP_TO_SPACE.get(id)];
  if (id === 'home') return SPACE_BY_ID.files;
  return null;
}

/**
 * Remix icons for every installed app, keyed by route id.
 *
 * Each app gets an icon that says what it is at 20px, not a generic cube or
 * grid: a shipped catalogue where half the cards show the same glyph reads as
 * an unfinished menu. Keep new ids here when a manifest is added.
 */
export const APP_ICONS = {
  /* shell */
  home: 'ri-home-5-fill',
  apps: 'ri-apps-2-fill',
  setup: 'ri-route-fill',
  me: 'ri-user-settings-fill',
  admin: 'ri-settings-5-fill',
  store: 'ri-store-3-fill',
  search: 'ri-search-line',
  viewer: 'ri-eye-line',
  activity: 'ri-notification-3-fill',
  cody: 'ri-sparkling-2-fill',
  // Keep a record of every manifest icon so an app added tomorrow still has a
  // fallback that is not the generic grid.
  assistant: 'ri-sparkling-2-fill',

  /* files */
  files: 'ri-folder-3-fill',
  'cc:files': 'ri-folder-3-fill',
  'cc:file-hub': 'ri-folders-fill',
  'cc:file-activity': 'ri-pulse-fill',
  'cc:secure-sharing': 'ri-lock-2-fill',
  'cc:pdf-tools': 'ri-file-pdf-2-fill',
  'cc:media-library': 'ri-gallery-fill',
  'cc:media': 'ri-image-2-fill',
  'cc:templates-library': 'ri-booklet-fill',
  'cc:version-compare': 'ri-git-branch-fill',
  'cc:backup-restore': 'ri-archive-2-fill',
  'cc:backup-checklist': 'ri-shield-check-fill',
  'cc:media-inbox': 'ri-inbox-unarchive-fill',
  'cc:media-diary': 'ri-calendar-event-fill',

  /* communication */
  'cc:mail': 'ri-mail-fill',
  'cc:contacts': 'ri-contacts-book-2-fill',
  'cc:calendar': 'ri-calendar-2-fill',
  'cc:booking': 'ri-calendar-check-fill',
  'cc:resource-booking': 'ri-building-4-fill',
  'cc:connect': 'ri-chat-3-fill',
  'cc:meet': 'ri-vidicon-fill',
  meet: 'ri-vidicon-fill',
  'cc:dialer': 'ri-phone-fill',
  'cc:whatsapp': 'ri-whatsapp-fill',

  /* work */
  'cc:tasks': 'ri-checkbox-circle-fill',
  'cc:projects': 'ri-folder-chart-fill',
  'cc:docs': 'ri-file-text-fill',
  'cc:workspace': 'ri-layout-grid-fill',
  'cc:sprints': 'ri-run-fill',
  'cc:goals': 'ri-focus-3-fill',
  'cc:notes': 'ri-sticky-note-fill',
  'cc:whiteboards': 'ri-artboard-2-fill',
  'cc:time': 'ri-timer-fill',
  'cc:forms': 'ri-survey-fill',
  'cc:templates': 'ri-file-copy-fill',
  'cc:automations': 'ri-flashlight-fill',
  'cc:automation-library': 'ri-book-open-fill',
  'cc:dashboards': 'ri-bar-chart-box-fill',
  'cc:editor': 'ri-quill-pen-fill',
  'cc:portfolio': 'ri-route-fill',
  'cc:hiring': 'ri-user-add-fill',
  'cc:contracts': 'ri-file-paper-2-fill',
  'cc:success': 'ri-heart-pulse-fill',
  'cc:compliance': 'ri-shield-star-fill',

  /* customers */
  'cc:crm': 'ri-contacts-fill',
  'cc:helpdesk': 'ri-customer-service-2-fill',
  'cc:support-portal': 'ri-door-open-fill',
  'cc:help-center': 'ri-question-answer-fill',
  'cc:feedback-board': 'ri-feedback-fill',
  'cc:surveys': 'ri-bar-chart-horizontal-fill',
  'cc:customer-community': 'ri-group-2-fill',
  'cc:customer-training': 'ri-graduation-cap-fill',
  'cc:status-page': 'ri-signal-tower-fill',
  'cc:service-request': 'ri-service-fill',
  'cc:service-dashboard': 'ri-dashboard-2-fill',
  'cc:quality-checks': 'ri-check-double-fill',
  'cc:nonprofit-ops': 'ri-heart-3-fill',

  /* developer */
  'cc:eng-tracker': 'ri-code-box-fill',
  'cc:backlog': 'ri-list-check-3',
  'cc:issues': 'ri-bug-fill',
  'cc:code-review': 'ri-git-pull-request-fill',
  'cc:release-manager': 'ri-rocket-fill',
  'cc:api-catalog': 'ri-plug-fill',
  'cc:adr': 'ri-git-commit-fill',
  'cc:dev-portal': 'ri-terminal-box-fill',
  'cc:oncall': 'ri-alarm-warning-fill',
  'cc:feature-flags': 'ri-toggle-fill',
  'cc:tech-debt': 'ri-scales-3-fill',
  'cc:eng-capacity': 'ri-speed-up-fill',
  uem: 'ri-device-fill',
  'cc:uptime': 'ri-ping-pong-fill',
  'cc:studio': 'ri-code-s-slash-fill',

  /* personal & home (26 only, but still needs a face) */
  'cc:club-hub': 'ri-community-fill',
  'cc:emergency-info': 'ri-alarm-warning-fill',
  'cc:event-operations': 'ri-calendar-todo-fill',
  'cc:family-calendar': 'ri-calendar-2-fill',
  'cc:family-media': 'ri-image-fill',
  'cc:game-library': 'ri-gamepad-fill',
  'cc:home-inventory': 'ri-home-4-fill',
  'cc:home-lab-changelog': 'ri-git-branch-fill',
  'cc:home-lab-inventory': 'ri-server-fill',
  'cc:home-maintenance': 'ri-tools-fill',
  'cc:household-chores': 'ri-brush-fill',
  'cc:maintenance-calendar': 'ri-calendar-schedule-fill',
  'cc:meal-planner': 'ri-restaurant-2-fill',
  'cc:music-library': 'ri-music-2-fill',
  'cc:neighborhood-requests': 'ri-map-pin-user-fill',
  'cc:personal-admin': 'ri-passport-fill',
  'cc:personal-media': 'ri-movie-2-fill',
  'cc:pet-care': 'ri-bear-smile-fill',
  'cc:photos-memories': 'ri-image-circle-fill',
  'cc:podcast-shelf': 'ri-mic-fill',
  'cc:reading-library': 'ri-book-2-fill',
  'cc:service-directory': 'ri-phone-book-fill',
  'cc:trip-organizer': 'ri-suitcase-2-fill',
  'cc:vehicle-manager': 'ri-car-fill',
  'cc:volunteer-coordinator': 'ri-hand-heart-fill',
  'cc:watchlist': 'ri-film-fill',
  'cc:inventory': 'ri-stack-fill',
  'cc:finance': 'ri-money-dollar-circle-fill',

  /* sites & publishing */
  'cc:sitebuilder': 'ri-layout-masonry-fill',
  'cc:site-blog': 'ri-article-fill',
  'cc:site-forum': 'ri-chat-smile-2-fill',
  'cc:wiki': 'ri-book-read-fill',
  'cc:assistant': 'ri-sparkling-2-fill',
  'example:hello': 'ri-hand-heart-fill'
};

/**
 * One accent per app, used for the icon tile wash, the pin target and the
 * space header. Values are hex so they can be mixed in CSS; space membership
 * still wins so an app inherits its space's colour family.
 */
export const APP_ACCENTS = {
  'cc:files': '#2f6f8f',
  'cc:file-hub': '#3a7d9c',
  'cc:file-activity': '#3f86a6',
  'cc:secure-sharing': '#2c5f7c',
  'cc:pdf-tools': '#b34a4a',
  'cc:media-library': '#8a5fa8',
  'cc:media': '#8a5fa8',
  'cc:templates-library': '#5d7fa3',
  'cc:version-compare': '#4f7a8f',
  'cc:backup-restore': '#4a6f66',
  'cc:backup-checklist': '#3f7a63',
  'cc:media-inbox': '#7c6a9a',
  'cc:media-diary': '#8f6a7c',
  'cc:mail': '#4a6485',
  'cc:contacts': '#557a8f',
  'cc:calendar': '#3c6ea5',
  'cc:booking': '#3f7f96',
  'cc:resource-booking': '#7a6a8f',
  'cc:connect': '#2b6fb5',
  'cc:meet': '#2f7fb8',
  meet: '#2f7fb8',
  'cc:dialer': '#3f8a6a',
  'cc:whatsapp': '#3f8a63',
  'cc:tasks': '#2f7f95',
  'cc:projects': '#3a7a86',
  'cc:docs': '#5a6f9c',
  'cc:workspace': '#4a7a8f',
  'cc:sprints': '#477f7f',
  'cc:goals': '#5f7f5a',
  'cc:notes': '#a08a4a',
  'cc:whiteboards': '#7a6fa8',
  'cc:time': '#8f7a4f',
  'cc:forms': '#4f8f7a',
  'cc:templates': '#6a7fa3',
  'cc:automations': '#a0763f',
  'cc:automation-library': '#8f6a4a',
  'cc:dashboards': '#3f7a9c',
  'cc:editor': '#6a6fa3',
  'cc:portfolio': '#4f7a6a',
  'cc:hiring': '#6a5fa0',
  'cc:contracts': '#8a5a4a',
  'cc:success': '#9a5a6a',
  'cc:compliance': '#4a6a7a',
  'cc:crm': '#7a5b3f',
  'cc:helpdesk': '#8a6a4a',
  'cc:support-portal': '#7f6048',
  'cc:help-center': '#6f7a4f',
  'cc:feedback-board': '#8f5f7a',
  'cc:surveys': '#7a6a9a',
  'cc:customer-community': '#7a5f8f',
  'cc:customer-training': '#5f7a8f',
  'cc:status-page': '#4f7f6a',
  'cc:service-request': '#7f6a5a',
  'cc:service-dashboard': '#5f7a7a',
  'cc:quality-checks': '#4f7a5f',
  'cc:nonprofit-ops': '#9a5a5a',
  'cc:eng-tracker': '#55679b',
  'cc:backlog': '#4f629a',
  'cc:issues': '#9a4f5f',
  'cc:code-review': '#5a6f9c',
  'cc:release-manager': '#8a5f9c',
  'cc:api-catalog': '#4f7a9a',
  'cc:adr': '#5f6a8a',
  'cc:dev-portal': '#4a5f7f',
  'cc:oncall': '#9a6a4a',
  'cc:feature-flags': '#4f8a6a',
  'cc:tech-debt': '#7a5f4a',
  'cc:eng-capacity': '#5f7f9a',
  uem: '#5a6f8f',
  'cc:uptime': '#3f8a7a',
  'cc:studio': '#6a5a9a',
  'cc:sitebuilder': '#3f7a8f',
  'cc:site-blog': '#5f7a4f',
  'cc:site-forum': '#6a7f9a',
  'cc:wiki': '#5a7a5f',
  'cc:inventory': '#7a6a4a',
  'cc:finance': '#4a7a5f',
  'cc:assistant': '#4facfe',
  'example:hello': '#8c6f4f'
};

export function iconFor(appId) {
  return APP_ICONS[appId] || 'ri-apps-2-line';
}

/**
 * One brand blue for every app.
 *
 * The workspace used to tint each app differently, which made a page of tiles
 * look like a colour wheel. 27 is blue and white: the icon shape carries the
 * identity and the tile stays on-brand. APP_ACCENTS is kept because plugins
 * and older prefs still refer to it, but nothing reads it for paint any more.
 */
export const APP_BLUE = '#1f5bd8';

export function accentFor() {
  return APP_BLUE;
}

/**
 * Pins can point at an app or at a whole space. `space:` ids are resolved here
 * so the drawer and the menu agree on the label, icon and first route.
 */
export function resolvePin(id) {
  const key = String(id || '');
  if (key.startsWith('space:')) {
    const space = SPACE_BY_ID[key.slice(6)];
    if (!space) return null;
    const route = space.nav.find((entry) => entry.route && !entry.action)?.route || space.apps[0];
    return { id: key, label: space.name, icon: space.icon, accent: APP_BLUE, route, space: true };
  }
  const space = spaceForApp(key);
  const fallback = String(key).replace(/^cc:/, '').replace(/[-_]/g, ' ');
  return {
    id: key,
    label: fallback.charAt(0).toUpperCase() + fallback.slice(1),
    icon: iconFor(key),
    accent: APP_BLUE,
    route: key,
    space: false
  };
}

/** The eight apps a new v27 workspace starts with, in order. */
export const STARTER_SPACES = SPACES.filter((space) => space.id !== 'cody');
export const BASIC_APPS = ['cc:files', 'cc:mail', 'cc:calendar', 'cc:tasks', 'cc:projects', 'cc:connect', 'meet', 'cc:assistant'];

/**
 * Consumer and hobby apps that 27 leaves out of the business workspace. They
 * stay installed for anyone who opens 26; 27 simply does not surface them.
 * Anything merged into a space is hidden as well, so the catalogue shows the
 * space instead of two copies of the same idea.
 */
export const HIDDEN_APPS = new Set([
  'cc:file-hub',
  'cc:file-activity',
  'cc:media-library',
  'cc:templates-library',
  'cc:version-compare',
  'cc:media-inbox',
  'cc:media',
  'cc:media-diary',
  'cc:automation-library',
  'cc:backup-checklist',
  'cc:emergency-info',
  'cc:family-calendar',
  'cc:family-media',
  'cc:game-library',
  'cc:home-inventory',
  'cc:home-lab-changelog',
  'cc:home-lab-inventory',
  'cc:home-maintenance',
  'cc:household-chores',
  'cc:maintenance-calendar',
  'cc:meal-planner',
  'cc:music-library',
  'cc:neighborhood-requests',
  'cc:personal-admin',
  'cc:personal-media',
  'cc:pet-care',
  'cc:photos-memories',
  'cc:podcast-shelf',
  'cc:reading-library',
  'cc:music-library',
  'cc:service-directory',
  'cc:trip-organizer',
  'cc:vehicle-manager',
  'cc:volunteer-coordinator',
  'cc:watchlist',
  'cc:club-hub',
  'cc:event-operations',
  'cc:resource-booking'
]);

const CONSUMER_CATEGORIES = new Set(['Personal & home', 'Community & groups', 'Self-hosting']);

/**
 * Batch 6 of the flagship set is personal by subject but every bit as deep as
 * the business apps: signals, KPIs and a working playbook. They are surfaced
 * in 27 even though the Personal & home category is otherwise catalogue-only.
 */
export const FLAGSHIP_PERSONAL = new Set([
  'cc:household-chores',
  'cc:meal-planner',
  'cc:personal-admin',
  'cc:trip-organizer',
  'cc:pet-care'
]);

export function isHidden(app) {
  if (!app) return false;
  const id = app.id;
  if (FLAGSHIP_PERSONAL.has(id)) return false;
  if (HIDDEN_APPS.has(id)) return true;
  if (CONSUMER_CATEGORIES.has(app.category)) return true;
  return false;
}

/** Name of the space an app belongs to, for a breadcrumb. */
export function spaceName(appId, apps = []) {
  const space = spaceForApp(appId);
  if (space) return space.name;
  const meta = apps.find((app) => app.id === appId);
  if (meta) return meta.name;
  const map = { home: 'Home', apps: 'All apps', setup: 'Setup', search: 'Search', admin: 'Admin', me: 'Account' };
  return map[appId] || String(appId || '').replace(/^cc:/, '');
}
