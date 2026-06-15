const minioClient = require("./src/config/minio");

async function test() {
  try {
    const buckets = await minioClient.listBuckets();

    console.log("CONNECTED");
    console.log(buckets);
  } catch (error) {
    console.log(error);
  }
}

test();