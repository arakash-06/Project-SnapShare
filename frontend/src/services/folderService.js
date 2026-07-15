import api from "./api";



export const createFolder = (folderData) => api.post("/folder/create", folderData);



export const getFoldersByEvent = (eventId) => api.get(`/folder/event/${eventId}`);



export const getFolderById = (folderId) => api.get(`/folder/${folderId}`);



export const updateFolderCover = (folderId, coverImageUrl) =>

  api.patch(`/folder/${folderId}/cover`, { coverImageUrl });



export const deleteFolder = (folderId) => api.delete(`/folder/${folderId}`);

