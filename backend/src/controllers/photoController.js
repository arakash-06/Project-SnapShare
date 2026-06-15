const Photo = require("../models/Photo");
const axios = require("axios");
const FormData = require("form-data");

const {
  uploadToMinio,
} = require("../services/minioService");

const uploadPhoto = async (req, res) => {
  try {
    const { eventId } = req.body;

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "No file uploaded",
      });
    }

    const fileName =
      Date.now() +
      "-" +
      req.file.originalname;

    // Upload Photo to MinIO
    const photoUrl =
      await uploadToMinio(
        fileName,
        req.file.buffer,
        req.file.size,
        req.file.mimetype
      );

    // Extract ALL face embeddings from image
    let embeddings = [];

    try {
      const formData = new FormData();

      formData.append(
        "image",
        req.file.buffer,
        req.file.originalname
      );

      const faceResponse =
        await axios.post(
          "http://127.0.0.1:8000/extract-faces",
          formData,
          {
            headers: formData.getHeaders(),
          }
        );

      if (
        faceResponse.data.success
      ) {
        embeddings =
          faceResponse.data.embeddings || [];

        console.log(
          "Faces Found:",
          embeddings.length
        );
      }
    } catch (faceError) {
      console.log(
        "Face Extraction Error:",
        faceError.message
      );
    }

    // Save Photo + All Face Embeddings
    const photo = await Photo.create({
      eventId,
      photoUrl,
      fileName,
      embeddings,
    });

    res.status(201).json({
      success: true,
      photo,
    });

  } catch (error) {
    console.log(error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const getPhotosByEvent = async (req, res) => {
  try {
    const photos = await Photo.find({
      eventId: req.params.eventId,
    });

    res.status(200).json({
      success: true,
      count: photos.length,
      photos,
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  uploadPhoto,
  getPhotosByEvent,
};