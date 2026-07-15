import api from "./api";

export const searchPhotos = (image, eventId) => {
  const formData = new FormData();
  formData.append("image", image);
  formData.append("eventId", eventId);

  return api.post("/api/face/search", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
};
