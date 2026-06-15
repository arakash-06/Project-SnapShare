import axios from "axios";

const API = "http://localhost:5000/api/face";

export const searchPhotos = (
  image,
  eventId
) => {

  const formData = new FormData();

  formData.append(
    "image",
    image
  );

  formData.append(
    "eventId",
    eventId
  );

  return axios.post(
    `${API}/search`,
    formData,
    {
      headers: {
        "Content-Type":
          "multipart/form-data",
      },
    }
  );
};