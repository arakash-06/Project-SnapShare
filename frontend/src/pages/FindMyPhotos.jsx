import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { searchPhotos } from "../services/faceService";
import { getEventById } from "../services/eventService";
import BrandLogo from "../components/ui/BrandLogo";
import Button from "../components/ui/Button";
import Badge from "../components/ui/Badge";
import PageWrapper from "../components/ui/PageWrapper";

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
    <PageWrapper>
      <div className="min-h-screen bg-canvas text-brand-900 flex flex-col p-6 relative overflow-hidden">
        <div className="absolute inset-0 hero-premium opacity-60 pointer-events-none" />
        <div className="absolute top-1/3 right-0 w-80 h-80 bg-accent-200/30 rounded-full blur-3xl animate-pulse-glow pointer-events-none" />

        <header className="w-full max-w-3xl mx-auto flex items-center justify-between py-4 relative z-10 animate-fade-down">
          <BrandLogo onClick={() => navigate("/")} />
          <button onClick={() => navigate(`/event/${eventId}`)} className="text-[10px] uppercase tracking-widest text-brand-500 hover:text-accent-600 flex items-center gap-1 transition">
            ← Back
          </button>
        </header>

        <main className="flex-1 max-w-2xl w-full mx-auto space-y-6 pt-8 relative z-10">
          <div className="gradient-border rounded-3xl p-6 md:p-8 space-y-6 animate-scale-in bg-white/90 backdrop-blur-xl premium-shadow">
            <div className="text-center space-y-2">
              <p className="text-[10px] uppercase tracking-[0.25em] text-accent-500/80">Face Recognition</p>
              <h1 className="font-display text-4xl font-light text-brand-900">Find My Photos</h1>
              <p className="text-brand-500 text-sm max-w-sm mx-auto">Upload a selfie — we'll find every photo you're in.</p>
            </div>

            <div className="bg-brand-50 border border-brand-200/80 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
              <div>
                <span className="text-brand-400 uppercase tracking-wider block text-[10px]">Event</span>
                <span className="font-semibold text-accent-600">{event ? event.eventName : "Loading..."}</span>
              </div>
              <div className="sm:text-right">
                <span className="text-brand-400 uppercase tracking-wider block text-[10px]">Location</span>
                <span className="text-brand-600">{event?.eventLocation || "—"}</span>
              </div>
            </div>

            <div className="bg-accent-50/50 border border-accent-100 rounded-xl p-3 flex items-start gap-2 text-[10px] text-brand-600 leading-relaxed">
              <svg className="w-4 h-4 text-accent-500 shrink-0 mt-0.5" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.57-.598-3.751h-.013A11.959 11.959 0 0112 2.714z" />
              </svg>
              <p><strong className="text-brand-800">Private search:</strong> Your selfie is used only for this query and never stored.</p>
            </div>

            <div
              onDragEnter={handleDrag}
              onDragOver={handleDrag}
              onDragLeave={handleDrag}
              onDrop={handleDrop}
              className={`relative border-2 border-dashed rounded-2xl p-8 text-center transition-all duration-300 ${
                dragActive ? "border-accent-500 bg-accent-50 scale-[1.02] premium-glow" : "border-brand-200 hover:border-accent-300"
              }`}
            >
              <input type="file" accept="image/*" id="selfie-file" onChange={handleImageChange} className="hidden" disabled={loading} />

              {!preview ? (
                <div className="flex flex-col items-center space-y-3">
                  <div className="w-14 h-14 rounded-2xl bg-accent-50 border border-accent-100 flex items-center justify-center text-accent-600 animate-float">
                    <svg className="w-7 h-7" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M6.827 6.175A2.31 2.31 0 015.186 7.23c-.38.054-.757.112-1.134.175C2.999 7.58 2.25 8.507 2.25 9.574V18a2.25 2.25 0 002.25 2.25h15A2.25 2.25 0 0021.75 18V9.574c0-1.067-.75-1.994-1.802-2.169a47.865 47.865 0 00-1.134-.175 2.31 2.31 0 01-1.64-1.055l-.822-1.316a2.192 2.192 0 00-1.736-1.039 48.774 48.774 0 00-5.232 0 2.192 2.192 0 00-1.736 1.039l-.821 1.316z" />
                      <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 12.75a4.5 4.5 0 11-9 0 4.5 4.5 0 019 0z" />
                    </svg>
                  </div>
                  <label htmlFor="selfie-file" className="font-semibold text-accent-600 hover:text-accent-500 cursor-pointer transition">
                    Select your selfie
                  </label>
                  <span className="text-brand-400 text-xs">or drag & drop here</span>
                </div>
              ) : (
                <div className="relative inline-block max-w-[280px] w-full rounded-2xl overflow-hidden animate-scale-in border border-brand-200">
                  <img src={preview} alt="Selfie" className="w-full h-72 object-cover" />
                  <div className="absolute inset-3 pointer-events-none">
                    {["tl","tr","bl","br"].map((c, i) => (
                      <div key={c} className={`absolute ${c.includes("t") ? "top-0" : "bottom-0"} ${c.includes("l") ? "left-0" : "right-0"} w-7 h-7 border-accent-500 ${c.includes("t") ? "border-t-2" : "border-b-2"} ${c.includes("l") ? "border-l-2" : "border-r-2"} ${loading ? "scan-bracket" : ""}`} style={{ animationDelay: `${i * 0.2}s` }} />
                    ))}
                  </div>
                  {loading && (
                    <>
                      <div className="absolute left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-accent-500 to-transparent animate-scan z-10 shadow-[0_0_16px_rgba(194,120,90,0.5)]" />
                      <div className="absolute inset-0 bg-accent-500/5 animate-pulse" />
                    </>
                  )}
                  {!loading && (
                    <button onClick={() => { setPreview(null); setSelectedImage(null); setPhotos([]); setMessage(""); }} className="absolute top-2 right-2 p-2 bg-white/90 text-brand-700 rounded-lg hover:bg-white transition cursor-pointer shadow-sm">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
                    </button>
                  )}
                </div>
              )}
            </div>

            <Button variant="accent" size="lg" shine className="w-full" onClick={handleSearch} disabled={loading || !selectedImage}>
              {loading ? "Analyzing face signature..." : "Search My Photos"}
            </Button>
          </div>

          {message && (
            <div className="bg-white border border-brand-200 rounded-2xl px-4 py-3 text-center text-xs text-brand-600 animate-bounce-in shadow-sm">{message}</div>
          )}

          {photos.length > 0 && (
            <div className="space-y-4 animate-fade-up">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-2xl text-brand-900">Your Matches</h2>
                <Badge variant="accent">{photos.length} found</Badge>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {photos.map((photo, i) => (
                  <div key={photo._id} className="gradient-border rounded-xl overflow-hidden card-premium photo-reveal group bg-white" style={{ animationDelay: `${i * 60}ms` }}>
                    <div className="aspect-square overflow-hidden">
                      <img src={photo.photoUrl} alt="Match" className="w-full h-full object-cover group-hover:scale-105 transition duration-500" />
                    </div>
                    <button onClick={() => downloadPhoto(photo.photoUrl, photo._id)} className="w-full py-2.5 text-[10px] uppercase tracking-wider font-semibold text-accent-600 hover:bg-accent-50 transition cursor-pointer">
                      Download
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </main>
      </div>
    </PageWrapper>
  );
}

export default FindMyPhotos;
