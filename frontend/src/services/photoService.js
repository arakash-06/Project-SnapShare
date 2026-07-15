import api from "./api";

export const uploadPhoto = (formData, onUploadProgress) =>
  api.post("/photos/upload", formData, {
    headers: { "Content-Type": "multipart/form-data" },
    onUploadProgress,
  });

export const getPhotosByFolder = (folderId) => api.get(`/photos/folder/${folderId}`);

export const getPhotosByEvent = (eventId) => api.get(`/photos/event/${eventId}`);

export const getBinPhotosByFolder = (folderId) => api.get(`/photos/bin/folder/${folderId}`);

export const deletePhoto = (photoId) => api.delete(`/photos/${photoId}`);

export const restorePhoto = (photoId) => api.patch(`/photos/${photoId}/restore`);

export const permanentDeletePhoto = (photoId) => api.delete(`/photos/${photoId}/permanent`);
