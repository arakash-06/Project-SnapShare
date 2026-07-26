import api from "./api";

export const getStudios = () => api.get("/api/studios");

export const getMyStudio = () => api.get("/api/studios/me");

export const getPublicStudio = (slug) => api.get(`/api/studios/public/${slug}`);

export const getPublicStudioById = (id) => api.get(`/api/studios/public/${id}`);

export const getStudioById = (id) => api.get(`/api/studios/${id}`);

export const createStudio = (data) => api.post("/api/studios", data);

export const updateStudio = (id, data) => api.patch(`/api/studios/${id}`, data);

export const getPublicStudios = () => api.get("/api/studios/public");

export const deleteStudio = (id) => api.delete(`/api/studios/${id}`);
