import api from "./api";

export const getContracts = () => api.get("/api/contracts");
export const createContract = (contractData) => api.post("/api/contracts", contractData);
export const updateContract = (id, contractData) => api.patch(`/api/contracts/${id}`, contractData);
export const ownerSignContract = (id, name) => api.post(`/api/contracts/${id}/sign`, { name });
export const deleteContract = (id) => api.delete(`/api/contracts/${id}`);

// Public client contract signing
export const signPublicContract = (leadId, name, ipAddress) =>
  api.post(`/api/leads/public/portal/${leadId}/contract/sign`, { name, ipAddress });
