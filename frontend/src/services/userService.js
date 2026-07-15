import api from "./api";

export const getDashboardStats = () => api.get("/api/users/dashboard/stats");

export const getTeamMembers = (studioId) =>
  api.get("/api/users", { params: studioId ? { studioId } : {} });

export const createTeamMember = (data) => api.post("/api/users", data);

export const updateTeamMember = (id, data) => api.patch(`/api/users/${id}`, data);

export const deleteTeamMember = (id) => api.delete(`/api/users/${id}`);

export const resetTeamMemberPassword = (id, newPassword) =>
  api.patch(`/api/users/${id}/reset-password`, { newPassword });
