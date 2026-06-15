const minioClient = require("../config/minio");

const uploadToMinio = async (
  fileName,
  buffer,
  size,
  mimeType
) => {

  await minioClient.putObject(
    process.env.MINIO_BUCKET,
    fileName,
    buffer,
    size,
    {
      "Content-Type": mimeType,
    }
  );

  return `http://${process.env.MINIO_ENDPOINT}:${process.env.MINIO_PORT}/${process.env.MINIO_BUCKET}/${fileName}`;
};

module.exports = {
  uploadToMinio,
};