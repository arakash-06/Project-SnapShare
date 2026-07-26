import api from "./api";



export const login = (credentials) => api.post("/api/auth/login", credentials);



export const register = (userData) => api.post("/api/auth/register", userData);



export const getProfile = () => api.get("/api/auth/profile");



export const bootstrapPlatformAdmin = (data) => api.post("/api/auth/bootstrap", data);



export const logout = () => {

  localStorage.removeItem("snapshare_token");

  localStorage.removeItem("snapshare_user");

};



export const getStoredUser = () => {

  try {

    const raw = localStorage.getItem("snapshare_user");

    return raw ? JSON.parse(raw) : null;

  } catch {

    return null;

  }

};



export const getStoredToken = () => localStorage.getItem("snapshare_token");



export const saveSession = (token, user) => {

  localStorage.setItem("snapshare_token", token);

  localStorage.setItem("snapshare_user", JSON.stringify(user));

};



const normalizeRole = (role) => {

  const map = { super_admin: "platform_admin", photographer: "staff", lead_editor: "manager" };

  return map[role] || role;

};



export const isPlatformAdmin = (user) =>

  user && ["platform_admin", "super_admin"].includes(user.role);



export const isStudioOwner = (user) => normalizeRole(user?.role) === "studio_owner";



export const isManager = (user) =>

  user && ["manager", "lead_editor"].includes(user.role);



export const isStaff = (user) =>

  user && ["staff", "photographer"].includes(user.role);

export const isClient = (user) => user && user.role === "client";

export const isStudioTeam = (user) =>

  user && ["studio_owner", "manager", "lead_editor", "staff", "photographer"].includes(user.role);



export const canManageTeam = (user) =>

  user && ["studio_owner", "manager", "lead_editor"].includes(user.role);



export const canCreateEvents = (user) =>

  user && !isPlatformAdmin(user) && ["studio_owner", "manager", "lead_editor"].includes(user.role);



export const canDeleteEvents = (user) => canCreateEvents(user);



export const canManageFolders = (user) => canCreateEvents(user);

export const canDeletePhotos = (user) => canManageFolders(user);



export const canUpload = (user) =>

  user && !isPlatformAdmin(user) && ["studio_owner", "manager", "staff", "photographer", "lead_editor"].includes(user.role);



export const canAccessStudioEvents = (user) => isStudioTeam(user);



export const canManageEventGalleries = (user) => isStudioTeam(user) && !isPlatformAdmin(user);



export const getRoleLabel = (role) => {

  const labels = {

    platform_admin: "Platform Admin",

    super_admin: "Platform Admin",

    studio_owner: "Studio Owner",

    manager: "Manager",

    lead_editor: "Manager",

    staff: "Staff",

    photographer: "Staff",

    client: "Client",

  };

  return labels[role] || role;

};



export const getDashboardTitle = (user) => {

  if (isPlatformAdmin(user)) return "Platform Dashboard";

  if (isStudioOwner(user)) return "Studio Dashboard";

  if (isManager(user)) return "Manager Dashboard";

  if (isStaff(user)) return "Staff Dashboard";

  return "Dashboard";

};


