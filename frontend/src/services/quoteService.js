import api from "./api";

export const getQuotes = () => api.get("/api/quotes");
export const createQuote = (quoteData) => api.post("/api/quotes", quoteData);
export const updateQuote = (id, quoteData) => api.patch(`/api/quotes/${id}`, quoteData);
export const deleteQuote = (id) => api.delete(`/api/quotes/${id}`);

// Public client response to quote
export const respondToPublicQuote = (leadId, action, selectedAddons, packageName, packagePrice, packageDescription) =>
  api.post(`/api/leads/public/portal/${leadId}/quote`, { action, selectedAddons, packageName, packagePrice, packageDescription });
