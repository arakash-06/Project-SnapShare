const axios = require("axios");
const FormData = require("form-data");

const Photo = require("../models/Photo");

const searchPhotos = async (req, res) => {
  try {
    console.log("STEP 1 - Request Received");

    const { eventId } = req.body;

    console.log("STEP 2 - Event ID:", eventId);

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please upload a selfie",
      });
    }

    console.log("STEP 3 - Extracting Selfie Embedding");

    const formData = new FormData();

    formData.append(
      "image",
      req.file.buffer,
      req.file.originalname
    );

    const embeddingResponse =
      await axios.post(
        "http://127.0.0.1:8000/extract-face",
        formData,
        {
          headers: formData.getHeaders(),
          timeout: 30000,
        }
      );

    if (!embeddingResponse.data.success) {
      return res.json({
        success: false,
        message: "Face Not Found",
      });
    }

    const selfieEmbedding =
      embeddingResponse.data.embedding;

    console.log("STEP 4 - Selfie Embedding Ready");

    const photos = await Photo.find({
      eventId,
    });

    console.log(
      "STEP 5 - Photos Found:",
      photos.length
    );

    const matchedPhotos = [];

    for (const photo of photos) {

      console.log(
        "Checking:",
        photo.fileName
      );

      if (
        !photo.embeddings ||
        photo.embeddings.length === 0
      ) {
        console.log(
          "Skipping - No Embeddings"
        );
        continue;
      }

      let photoMatched = false;

      for (const faceEmbedding of photo.embeddings) {

        console.log(
          "Comparing Face..."
        );

        const compareResponse =
          await axios.post(
            "http://127.0.0.1:8000/compare-face",
            {
              selfieEmbedding,
              photoEmbedding:
                faceEmbedding,
            },
            {
              timeout: 30000,
            }
          );

        const similarity =
          compareResponse.data.similarity;

        console.log(
          "Similarity:",
          similarity
        );

        // InsightFace threshold
        if (similarity >= 0.45) {

          console.log(
            "MATCH FOUND"
          );

          matchedPhotos.push({
            _id: photo._id,
            photoUrl: photo.photoUrl,
            similarity:
              compareResponse.data.matchPercentage,
          });

          photoMatched = true;

          break;
        }
      }

      if (photoMatched) {
        continue;
      }
    }

    console.log(
      "STEP 6 - Matching Completed"
    );

    if (matchedPhotos.length === 0) {
      return res.json({
        success: false,
        message: "Photo Not Found",
        photos: [],
      });
    }

    return res.json({
      success: true,
      totalMatches:
        matchedPhotos.length,
      photos: matchedPhotos,
    });

  } catch (error) {

    console.log(
      "FACE SEARCH ERROR"
    );

    console.log(error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });

  }
};

module.exports = {
  searchPhotos,
};