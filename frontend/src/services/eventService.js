import axios from "axios";

const API = "http://localhost:5000";

export const createEvent = (eventData) => {
  return axios.post(
    `${API}/event`,
    eventData
  );
};

export const getEvents = () => {
  return axios.get(
    `${API}/event`
  );
};

export const getEventById = (id) => {
  return axios.get(
    `${API}/event/${id}`
  );
};

export const deleteEvent = (id) => {
  return axios.delete(
    `${API}/event/${id}`
  );
};