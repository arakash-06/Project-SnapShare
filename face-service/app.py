from flask import Flask, request
from flask_cors import CORS
from insightface.app import FaceAnalysis
from compare import cosine_similarity

import cv2
import numpy as np

app = Flask(__name__)
CORS(app)

print("Loading InsightFace Model...")

face_app = FaceAnalysis(
    name="buffalo_l"
)

# Use CPU
face_app.prepare(
    ctx_id=-1,
    det_size=(640, 640)
)

print("Model Loaded Successfully")


# =====================================
# HOME
# =====================================
@app.route("/")
def home():
    return {
        "success": True,
        "message": "Face Service Running"
    }


# =====================================
# FACE DETECTION
# =====================================
@app.route("/detect-face", methods=["POST"])
def detect_face():

    if "image" not in request.files:
        return {
            "success": False,
            "message": "No image uploaded"
        }, 400

    file = request.files["image"]

    image_bytes = file.read()

    image_np = np.frombuffer(
        image_bytes,
        np.uint8
    )

    image = cv2.imdecode(
        image_np,
        cv2.IMREAD_COLOR
    )

    faces = face_app.get(image)

    return {
        "success": True,
        "facesDetected": len(faces)
    }


# =====================================
# EXTRACT SINGLE FACE EMBEDDING
# =====================================
@app.route("/extract-face", methods=["POST"])
def extract_face():

    if "image" not in request.files:
        return {
            "success": False,
            "message": "No image uploaded"
        }, 400

    file = request.files["image"]

    image_bytes = file.read()

    image_np = np.frombuffer(
        image_bytes,
        np.uint8
    )

    image = cv2.imdecode(
        image_np,
        cv2.IMREAD_COLOR
    )

    faces = face_app.get(image)

    if len(faces) == 0:
        return {
            "success": False,
            "message": "No face detected"
        }, 404

    face = faces[0]

    embedding = face.embedding.tolist()

    return {
        "success": True,
        "embedding": embedding
    }


# =====================================
# EXTRACT ALL FACES FROM GROUP PHOTO
# =====================================
@app.route("/extract-faces", methods=["POST"])
def extract_faces():

    if "image" not in request.files:
        return {
            "success": False,
            "message": "No image uploaded"
        }, 400

    file = request.files["image"]

    image_bytes = file.read()

    image_np = np.frombuffer(
        image_bytes,
        np.uint8
    )

    image = cv2.imdecode(
        image_np,
        cv2.IMREAD_COLOR
    )

    faces = face_app.get(image)

    if len(faces) == 0:
        return {
            "success": False,
            "message": "No face detected"
        }, 404

    embeddings = []

    for face in faces:
        embeddings.append(
            face.embedding.tolist()
        )

    return {
        "success": True,
        "totalFaces": len(embeddings),
        "embeddings": embeddings
    }


# =====================================
# FACE COMPARISON
# =====================================
@app.route("/compare-face", methods=["POST"])
def compare_face():

    data = request.json

    selfie_embedding = data["selfieEmbedding"]
    photo_embedding = data["photoEmbedding"]

    similarity = cosine_similarity(
        selfie_embedding,
        photo_embedding
    )

    return {
        "success": True,
        "similarity": similarity,
        "matchPercentage": round(
            similarity * 100,
            2
        )
    }


if __name__ == "__main__":
    app.run(
        host="0.0.0.0",
        port=8000,
        debug=True
    )