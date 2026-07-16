import api from "./api";



export const createEvent = (eventData) => api.post("/event", eventData);



export const getEvents = (studioId) =>

  api.get("/event", { params: studioId ? { studioId } : {} });



export const getEventById = (id) => api.get(`/event/${id}`);



export const updateEvent = (id, data) => api.patch(`/event/${id}`, data);



export const assignEventTeam = (id, data) => api.patch(`/event/${id}/assignments`, data);



export const deleteEvent = (id) => api.delete(`/event/${id}`);

