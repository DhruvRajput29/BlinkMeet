export const PAGE_PERMISSIONS = {
  home: { admin: false, user: true, guest: true },
  about: { admin: false, user: true, guest: true },
  safety: { admin: false, user: true, guest: true },
  contact: { admin: false, user: true, guest: true },
  legal: { admin: false, user: true, guest: true },
  talkToStrangers: { admin: false, user: true, guest: true },
  chatRooms: { admin: false, user: true, guest: true },
  randomChat: { admin: false, user: true, guest: false },
  members: { admin: false, user: true, guest: false },
  dashboard: { admin: false, user: true, guest: false },
  profile: { admin: false, user: true, guest: false },
  settings: { admin: false, user: true, guest: false },
  messages: { admin: false, user: true, guest: false },
  profileViews: { admin: false, user: true, guest: false },
  notifications: { admin: false, user: true, guest: false },
  admin: { admin: true, user: false, guest: false },
  activityLogs: { admin: true, user: false, guest: false },
};

export function getRoleKey(user) {
  if (!user) return "guest";
  return user.role === "admin" ? "admin" : "user";
}

export function canAccessPage(user, pageKey) {
  const role = getRoleKey(user);
  return PAGE_PERMISSIONS[pageKey]?.[role] === true;
}
