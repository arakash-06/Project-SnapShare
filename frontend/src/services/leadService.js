import api from "./api";

export const getLeads = () => api.get("/api/leads");
export const getLeadStats = () => api.get("/api/leads/stats");
export const createLead = (leadData) => api.post("/api/leads", leadData);
export const updateLead = (id, leadData) => api.put(`/api/leads/${id}`, leadData);
export const deleteLead = (id) => api.delete(`/api/leads/${id}`);

// Public widget submissions
export const createPublicLead = (studioId, leadData) =>
  api.post(`/api/leads/public/${studioId}`, leadData);

export const getClientLeads = () => api.get("/api/leads/client");
export const createClientLead = (leadData) => api.post("/api/leads/client", leadData);

// Public client portal data
export const getPublicPortalData = (leadId) =>
  api.get(`/api/leads/public/portal/${leadId}`);
