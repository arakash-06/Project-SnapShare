import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { searchPhotos } from "../services/faceService";
import { getEventById } from "../services/eventService";

function FindMyPhotos() {
  const { eventId } = useParams();
  const navigate = useNavigate();

  const [event, setEvent] = useState(null);
  const [selectedImage, setSelectedImage] = useState(null);
  const [preview, setPreview] = useState(null);
  const [photos, setPhotos] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [dragActive, setDragActive] = useState(false);

  useEffect(() => {
    const fetchEvent = async () => {
      try {
        const res = await getEventById(eventId);
        if (res.data && res.data.success) {
          setEvent(res.data.event);
        }
      } catch (err) {
        console.error("Error loading event:", err);
      }
    };
    if (eventId) fetchEvent();
  }, [eventId]);

  const handleFile = (file) => {
    if (!file || !file.type.startsWith("image/")) {
      setMessage("Please select a valid image file");
      return;
    }
    setSelectedImage(file);
    setPreview(URL.createObjectURL(file));
    setPhotos([]);
    setMessage("");
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) handleFile(file);
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleSearch = async () => {
    if (!selectedImage) {
      setMessage("Please upload a selfie");
      return;
    }

    try {
      setLoading(true);
      setPhotos([]);
      setMessage("");

      const response = await searchPhotos(selectedImage, eventId);

      if (response.data.success) {
        const results = response.data.photos || [];
        setPhotos(results);
        if (results.length === 0) {
          setMessage("No matching photos found in this event.");
        }
      } else {
        setPhotos([]);
        setMessage(response.data.message || "No matching photos found.");
      }
    } catch (error) {
      console.error(error);
      setPhotos([]);
      setMessage("Search failed. Verify connectivity with face indexing service.");
    } finally {
      setLoading(false);
    }
  };

  const downloadPhoto = async (photoUrl, photoId) => {
    try {
      const response = await fetch(photoUrl);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `SnapShare-${photoId}.jpg`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error(error);
      alert("Download Failed");
    }
  };

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-900 flex flex-col p-6 selection:bg-zinc-900 selection:text-white">
      {/* Header */}
      <header className="w-full max-w-5xl mx-auto flex items-center justify-between py-6">
        <div className="flex items-center gap-2 cursor-pointer" onClick={() => navigate("/")}>
          <span className="p-1.5 bg-zinc-900 text-white rounded-lg flex items-center justify-center">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          </span>
          <span className="font-bold tracking-tight text-lg">SnapShare</span>
        </div>

        <button
          onClick={() => navigate(`/event/${eventId}`)}
          className="text-xs font-semibold text-zinc-500 hover:text-zinc-900 flex items-center transition"
        >
          <svg className="w-3.5 h-3.5 mr-1" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
          </svg>
          Event Gate
        </button>
      </header>

      {/* Main card */}
      <main className="flex-1 max-w-2xl w-full mx-auto space-y-6 pt-6">
        <div className="bg-white border border-zinc-200/80 rounded-2xl shadow-xl p-6 md:p-8 space-y-6">
          <div className="text-center space-y-2">
            <h1 className="text-3xl font-bold text-zinc-950 tracking-tight">Find My Photos</h1>
            <p className="text-zinc-500 text-sm max-w-sm mx-auto">
              Secure face search: upload a selfie to find photos you appear in.
            </p>
          </div>

          <div className="bg-zinc-50 border border-zinc-200/60 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
            <div>
              <span className="text-zinc-400 font-semibold uppercase tracking-wider block">Gallery</span>
              <span className="font-bold text-zinc-800">{event ? event.eventName : "Loading details..."}</span>
            </div>
            <div className="text-zinc-400 sm:text-right shrink-0">
              <span className="block uppercase tracking-wider font-semibold">Location</span>
              <span>{event ? event.eventLocation || "—" : "—"}</span>
            </div>
          </div>

          {/* Privacy Note */}
          <div className="bg-zinc-50 border border-zinc-200 rounded-xl p-3 flex items-start gap-2.5 text-[10px] text-zinc-500 leading-normal">
            <svg className="w-4 h-4 text-zinc-400 shrink-0 mt-0.5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.57-.598-3.751h-.013A11.959 11.959 0 0112 2.714z" />
            </svg>
            <p>
              <strong>Privacy-first search:</strong> We process your facial signature securely to search the database. Your search selfie is only used to run the query and is not retained or stored.
            </p>
          </div>

          {/* Dropzone / Upload Selfie */}
          <div
            onDragEnter={handleDrag}
            onDragOver={handleDrag}
            onDragLeave={handleDrag}
            onDrop={handleDrop}
            className={`relative border-2 border-dashed rounded-xl p-8 text-center transition-all ${
              dragActive
                ? "border-zinc-900 bg-zinc-100/50"
                : "border-zinc-200 bg-zinc-50/20 hover:border-zinc-300"
            }`}
          >
            <input
              type="file"
              accept="image/*"
              id="selfie-file"
              onChange={handleImageChange}
              className="hidden"
              disabled={loading}
            />

            {!preview ? (
              <div className="flex flex-col items-center justify-center space-y-3">
                <div className="w-10 h-10 rounded-full bg-white border border-zinc-100 flex items-center justify-center text-zinc-400">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6.827 6.175A2.31 2.31 0 015.186 7.23c-.38.054-.757.112-1.134.175C2.999 7.58 2.25 8.507 2.25 9.574V18a2.25 2.25 0 002.25 2.25h15A2.25 2.25 0 0021.75 18V9.574c0-1.067-.75-1.994-1.802-2.169a47.865 47.865 0 00-1.134-.175 2.31 2.31 0 01-1.64-1.055l-.822-1.316a2.192 2.192 0 00-1.736-1.039 48.774 48.774 0 00-5.232 0 2.192 2.192 0 00-1.736 1.039l-.821 1.316z" />
                    <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 12.75a4.5 4.5 0 11-9 0 4.5 4.5 0 019 0zM18.75 10.5h.008v.008h-.008V10.5z" />
                  </svg>
                </div>
                <div>
                  <label htmlFor="selfie-file" className="font-semibold text-zinc-900 hover:underline cursor-pointer">
                    Click to select selfie
                  </label>
                  <span className="text-zinc-500 text-xs"> or drag photo here</span>
                </div>
                <p className="text-[10px] text-zinc-400">Upload a clear photo showing your face directly</p>
              </div>
            ) : (
              <div className="relative inline-block mx-auto max-w-[280px] w-full rounded-2xl overflow-hidden shadow-md bg-white border border-zinc-100">
                <img
                  src={preview}
                  alt="Selfie Preview"
                  className="w-full h-72 object-cover block"
                />

                {/* Animated Scanning Line */}
                {loading && (
                  <div className="absolute left-0 right-0 h-1 bg-gradient-to-r from-zinc-900/50 via-zinc-950 to-zinc-900/50 shadow-[0_0_8px_rgba(24,24,27,0.8)] animate-scan z-10" />
                )}

                {/* Clear Selfie Button */}
                {!loading && (
                  <button
                    onClick={() => {
                      setPreview(null);
                      setSelectedImage(null);
                      setPhotos([]);
                      setMessage("");
                    }}
                    className="absolute top-2 right-2 p-1.5 bg-black/60 hover:bg-black/80 text-white rounded-lg backdrop-blur-xs transition cursor-pointer"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Search Button */}
          <button
            onClick={handleSearch}
            disabled={loading || !selectedImage}
            className="w-full bg-zinc-900 hover:bg-zinc-800 text-white font-semibold py-3.5 rounded-xl transition duration-200 shadow-md flex items-center justify-center gap-2 cursor-pointer disabled:opacity-55"
          >
            {loading ? (
              <>
                <svg className="animate-spin -ml-1 h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Analyzing facial signatures...
              </>
            ) : (
              "Find My Photos"
            )}
          </button>
        </div>

        {/* Message Indicator */}
        {message && (
          <div className="bg-white border border-zinc-200 text-zinc-700 px-4 py-3 rounded-2xl text-center text-xs font-semibold shadow-xs">
            {message}
          </div>
        )}

        {/* Matching Photos Results */}
        {photos.length > 0 && (
          <div className="space-y-4 pt-4">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold tracking-tight text-zinc-950">Matching Photo Stream</h2>
              <span className="inline-flex items-center px-3 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-100">
                {photos.length} matches found
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {photos.map((photo) => (
                <div
                  key={photo._id}
                  className="group relative bg-white border border-zinc-200/80 rounded-2xl overflow-hidden shadow-xs flex flex-col justify-between"
                >
                  <div className="aspect-square bg-zinc-100 relative overflow-hidden">
                    <img
                      src={photo.photoUrl}
                      alt="Match Result"
                      className="w-full h-full object-cover transition duration-300 group-hover:scale-[1.01]"
                    />
                  </div>

                  <div className="p-3 border-t border-zinc-100">
                    <button
                      onClick={() => downloadPhoto(photo.photoUrl, photo._id)}
                      className="w-full bg-zinc-900 hover:bg-zinc-800 text-white font-semibold py-2 rounded-lg text-xs transition cursor-pointer text-center"
                    >
                      Download Photo
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      <footer className="w-full max-w-5xl mx-auto py-8 text-center text-[10px] text-zinc-400 border-t border-zinc-200/60 mt-12">
        © 2026 SnapShare Secure Retrieval Platform. All vectors indexed.
      </footer>
    </div>
  );
}

export default FindMyPhotos;