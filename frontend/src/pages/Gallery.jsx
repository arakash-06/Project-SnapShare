import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getEventById } from "../services/eventService";
import axios from "axios";
import DashboardLayout from "../layouts/DashboardLayout";

function Gallery() {
  const { eventId } = useParams();
  const navigate = useNavigate();

  const [event, setEvent] = useState(null);
  const [photos, setPhotos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [lightboxIndex, setLightboxIndex] = useState(null);

  useEffect(() => {
    fetchEventAndPhotos();
  }, [eventId]);

  const fetchEventAndPhotos = async () => {
    try {
      setLoading(true);
      
      // Load event info
      const eventRes = await getEventById(eventId);
      if (eventRes.data && eventRes.data.success) {
        setEvent(eventRes.data.event);
      }

      // Load photos
      const photoRes = await axios.get(`http://localhost:5000/photos/event/${eventId}`);
      setPhotos(photoRes.data.photos || []);
    } catch (error) {
      console.error("Error loading gallery data:", error);
    } finally {
      setLoading(false);
    }
  };

  // Keyboard navigation for lightbox
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (lightboxIndex === null) return;
      if (e.key === "ArrowRight") {
        setLightboxIndex((prev) => (prev + 1) % photos.length);
      } else if (e.key === "ArrowLeft") {
        setLightboxIndex((prev) => (prev - 1 + photos.length) % photos.length);
      } else if (e.key === "Escape") {
        setLightboxIndex(null);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [lightboxIndex, photos]);

  const downloadPhoto = async (photoUrl, fileName, e) => {
    if (e) e.stopPropagation();
    try {
      const response = await fetch(photoUrl);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = fileName || "SnapShare-Photo.jpg";
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Download failed:", error);
      alert("Download Failed");
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header Navigation */}
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate("/events")}
              className="p-2 border border-zinc-200 hover:bg-zinc-50 rounded-xl transition bg-white text-zinc-600 cursor-pointer"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
              </svg>
            </button>
            <div>
              <h1 className="text-3xl font-bold text-zinc-900 tracking-tight">Event Gallery</h1>
              <p className="text-zinc-500 text-sm mt-0.5">
                Browse memories for <span className="font-semibold text-zinc-800">{event ? event.eventName : "Loading event..."}</span>
              </p>
            </div>
          </div>

          <button
            onClick={() => navigate(`/upload-photos/${eventId}`)}
            className="inline-flex items-center justify-center bg-zinc-900 hover:bg-zinc-800 text-white font-semibold px-4 py-2.5 rounded-xl text-xs transition shadow-sm cursor-pointer"
          >
            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v6m3-3H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            Add Photos
          </button>
        </div>

        {/* Gallery Grid */}
        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="bg-zinc-100 border border-zinc-200/50 rounded-2xl aspect-square animate-pulse"></div>
            ))}
          </div>
        ) : photos.length === 0 ? (
          <div className="text-center py-20 bg-white border border-zinc-200/80 rounded-2xl shadow-2xs">
            <span className="text-4xl">🖼️</span>
            <h3 className="font-semibold text-zinc-800 mt-4">Gallery is Empty</h3>
            <p className="text-zinc-500 text-sm mt-1 max-w-xs mx-auto">No photos have been uploaded to this event gallery yet.</p>
            <button
              onClick={() => navigate(`/upload-photos/${eventId}`)}
              className="mt-6 bg-zinc-900 hover:bg-zinc-800 text-white font-semibold text-xs px-4 py-2.5 rounded-lg transition"
            >
              Upload First Photo
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {photos.map((photo, index) => (
              <div
                key={photo._id}
                onClick={() => setLightboxIndex(index)}
                className="group relative aspect-square bg-zinc-100 border border-zinc-200/60 rounded-xl overflow-hidden shadow-2xs hover:shadow-sm hover:scale-[1.01] transition-all cursor-pointer"
              >
                <img
                  src={photo.photoUrl}
                  alt="event"
                  className="w-full h-full object-cover group-hover:opacity-95 transition"
                />

                {/* Overlaid Action Bar on Hover */}
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/60 to-transparent p-3 opacity-0 group-hover:opacity-100 transition-opacity flex justify-between items-center">
                  <span className="text-[10px] text-white/95 font-medium truncate max-w-[120px]">{photo.fileName}</span>
                  <button
                    onClick={(e) => downloadPhoto(photo.photoUrl, photo.fileName, e)}
                    className="p-1.5 bg-white/25 hover:bg-white/40 text-white rounded-lg backdrop-blur-xs transition"
                  >
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />
                    </svg>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Lightbox Slider Modal */}
      {lightboxIndex !== null && photos.length > 0 && (
        <div className="fixed inset-0 bg-zinc-950/95 z-50 flex items-center justify-center p-4 select-none">
          {/* Close Lightbox */}
          <button
            onClick={() => setLightboxIndex(null)}
            className="absolute top-4 right-4 p-2 bg-white/10 hover:bg-white/20 text-white rounded-full transition z-55 cursor-pointer"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>

          {/* Previous Arrow */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              setLightboxIndex((prev) => (prev - 1 + photos.length) % photos.length);
            }}
            className="absolute left-4 p-3 bg-white/10 hover:bg-white/20 text-white rounded-full transition z-55 cursor-pointer"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
            </svg>
          </button>

          {/* Active Photo Container */}
          <div className="max-w-4xl max-h-[80vh] w-full h-full flex flex-col justify-center items-center relative">
            <img
              src={photos[lightboxIndex].photoUrl}
              alt="Lightbox View"
              className="max-w-full max-h-full object-contain rounded-lg shadow-2xl animate-fade-in"
            />
            
            {/* Metadata Footer */}
            <div className="mt-4 flex items-center justify-between w-full max-w-2xl px-2">
              <div className="text-left">
                <p className="text-sm font-semibold text-white truncate max-w-xs">{photos[lightboxIndex].fileName}</p>
                <p className="text-xs text-zinc-400 mt-0.5">Photo {lightboxIndex + 1} of {photos.length}</p>
              </div>
              <button
                onClick={(e) => downloadPhoto(photos[lightboxIndex].photoUrl, photos[lightboxIndex].fileName, e)}
                className="inline-flex items-center gap-2 bg-white/15 hover:bg-white/25 text-white px-4 py-2 rounded-xl text-xs font-semibold backdrop-blur-xs transition cursor-pointer"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />
                </svg>
                Download Original
              </button>
            </div>
          </div>

          {/* Next Arrow */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              setLightboxIndex((prev) => (prev + 1) % photos.length);
            }}
            className="absolute right-4 p-3 bg-white/10 hover:bg-white/20 text-white rounded-full transition z-55 cursor-pointer"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
            </svg>
          </button>
        </div>
      )}
    </DashboardLayout>
  );
}

export default Gallery;