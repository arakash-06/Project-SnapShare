import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getEventById } from "../services/eventService";
import axios from "axios";
import DashboardLayout from "../layouts/DashboardLayout";

function UploadPhotos() {
  const { eventId } = useParams();
  const navigate = useNavigate();

  const [event, setEvent] = useState(null);
  const [queue, setQueue] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [dragActive, setDragActive] = useState(false);

  useEffect(() => {
    const fetchEvent = async () => {
      try {
        const res = await getEventById(eventId);
        if (res.data && res.data.success) {
          setEvent(res.data.event);
        }
      } catch (err) {
        console.error("Error loading event info:", err);
      }
    };
    fetchEvent();
  }, [eventId]);

  const handleFileSelection = (selectedFiles) => {
    const newItems = Array.from(selectedFiles).map((file, idx) => ({
      id: `${Date.now()}-${idx}-${file.name}`,
      file,
      name: file.name,
      size: (file.size / (1024 * 1024)).toFixed(2) + " MB",
      preview: URL.createObjectURL(file),
      status: "pending", // pending, uploading, success, failed
      progress: 0,
    }));
    setQueue((prev) => [...prev, ...newItems]);
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files.length > 0) {
      handleFileSelection(e.target.files);
    }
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
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFileSelection(e.dataTransfer.files);
    }
  };

  const removeItem = (id) => {
    setQueue((prev) => {
      const item = prev.find((q) => q.id === id);
      if (item && item.preview) URL.revokeObjectURL(item.preview);
      return prev.filter((q) => q.id !== id);
    });
  };

  const clearCompleted = () => {
    setQueue((prev) => prev.filter((q) => q.status === "pending"));
  };

  const handleUploadQueue = async () => {
    const pendingItems = queue.filter((item) => item.status === "pending");
    if (pendingItems.length === 0) return;

    setUploading(true);

    for (let i = 0; i < queue.length; i++) {
      const item = queue[i];
      if (item.status !== "pending") continue;

      setQueue((prev) =>
        prev.map((q) => (q.id === item.id ? { ...q, status: "uploading", progress: 0 } : q))
      );

      const formData = new FormData();
      formData.append("eventId", eventId);
      formData.append("photo", item.file);

      try {
        await axios.post("http://localhost:5000/photos/upload", formData, {
          headers: {
            "Content-Type": "multipart/form-data",
          },
          onUploadProgress: (progressEvent) => {
            const pct = Math.round((progressEvent.loaded * 100) / progressEvent.total);
            setQueue((prev) =>
              prev.map((q) => (q.id === item.id ? { ...q, progress: pct } : q))
            );
          },
        });

        setQueue((prev) =>
          prev.map((q) => (q.id === item.id ? { ...q, status: "success", progress: 100 } : q))
        );
      } catch (error) {
        console.error("Error uploading file:", item.name, error);
        setQueue((prev) =>
          prev.map((q) => (q.id === item.id ? { ...q, status: "failed" } : q))
        );
      }
    }

    setUploading(false);
  };

  return (
    <DashboardLayout>
      <div className="space-y-6 max-w-4xl mx-auto">
        {/* Header navigation back */}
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
              <h1 className="text-3xl font-bold text-zinc-900 tracking-tight">Upload Photos</h1>
              <p className="text-zinc-500 text-sm mt-0.5">
                Import media to <span className="font-semibold text-zinc-850">{event ? event.eventName : "Event Gallery"}</span>
              </p>
            </div>
          </div>
          
          <button
            onClick={() => navigate(`/gallery/${eventId}`)}
            className="text-xs font-semibold bg-white border border-zinc-200 hover:bg-zinc-50 px-4 py-2.5 rounded-xl transition cursor-pointer"
          >
            View Gallery
          </button>
        </div>

        {/* Dropzone Area */}
        <div
          onDragEnter={handleDrag}
          onDragOver={handleDrag}
          onDragLeave={handleDrag}
          onDrop={handleDrop}
          className={`border-2 border-dashed rounded-2xl p-10 text-center transition-all ${
            dragActive
              ? "border-zinc-900 bg-zinc-100/50"
              : "border-zinc-200 bg-white hover:border-zinc-300"
          }`}
        >
          <input
            type="file"
            multiple
            accept="image/*"
            onChange={handleFileChange}
            id="file-upload"
            className="hidden"
          />
          <div className="flex flex-col items-center justify-center space-y-4">
            <div className="w-12 h-12 rounded-full bg-zinc-50 border border-zinc-100 flex items-center justify-center text-zinc-500 shadow-2xs">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v6m3-3H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div>
              <label htmlFor="file-upload" className="font-semibold text-zinc-900 hover:underline cursor-pointer">
                Click to upload photos
              </label>
              <span className="text-zinc-500 text-sm"> or drag and drop images here</span>
            </div>
            <p className="text-[10px] text-zinc-400">Supports JPG, PNG, WEBP files up to 10MB each</p>
          </div>
        </div>

        {/* Queue Management Card */}
        {queue.length > 0 && (
          <div className="bg-white border border-zinc-200/80 rounded-2xl shadow-xs overflow-hidden">
            <div className="px-6 py-4 border-b border-zinc-100 bg-zinc-50/30 flex items-center justify-between">
              <div>
                <h3 className="font-bold text-zinc-900 text-sm">Upload Queue</h3>
                <p className="text-zinc-500 text-[10px] mt-0.5">
                  {queue.filter((q) => q.status === "success").length} of {queue.length} uploaded successfully
                </p>
              </div>

              <div className="flex gap-2">
                {queue.some((q) => q.status === "success") && !uploading && (
                  <button
                    onClick={clearCompleted}
                    className="text-xs font-semibold text-zinc-500 hover:text-zinc-800 transition cursor-pointer"
                  >
                    Clear Uploaded
                  </button>
                )}
              </div>
            </div>

            <div className="divide-y divide-zinc-100 max-h-96 overflow-y-auto px-6">
              {queue.map((item) => (
                <div key={item.id} className="py-4 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={item.preview}
                      alt="preview"
                      className="w-10 h-10 object-cover rounded-lg border border-zinc-100"
                    />
                    <div className="min-w-0">
                      <div className="font-semibold text-xs text-zinc-900 truncate max-w-xs">{item.name}</div>
                      <div className="text-[10px] text-zinc-400">{item.size}</div>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 shrink-0">
                    {/* Status Display */}
                    {item.status === "pending" && (
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-zinc-50 text-zinc-600 border border-zinc-200">
                        Waiting
                      </span>
                    )}

                    {item.status === "uploading" && (
                      <div className="flex items-center gap-2">
                        <div className="w-16 bg-zinc-100 rounded-full h-1.5 overflow-hidden">
                          <div
                            className="bg-zinc-900 h-1.5 rounded-full transition-all duration-300"
                            style={{ width: `${item.progress}%` }}
                          />
                        </div>
                        <span className="text-[10px] font-bold text-zinc-800">{item.progress}%</span>
                      </div>
                    )}

                    {item.status === "success" && (
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-100">
                        Completed
                      </span>
                    )}

                    {item.status === "failed" && (
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-red-50 text-red-700 border border-red-100">
                        Failed
                      </span>
                    )}

                    {/* Delete button if pending */}
                    {item.status === "pending" && (
                      <button
                        onClick={() => removeItem(item.id)}
                        className="text-zinc-400 hover:text-zinc-600 transition cursor-pointer"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <div className="p-4 bg-zinc-50/50 border-t border-zinc-100 flex justify-end gap-2">
              <button
                onClick={() => setQueue([])}
                disabled={uploading}
                className="bg-white hover:bg-zinc-50 text-zinc-700 border border-zinc-200 px-4 py-2.5 rounded-xl text-xs font-semibold transition disabled:opacity-55 cursor-pointer"
              >
                Clear All
              </button>
              
              <button
                onClick={handleUploadQueue}
                disabled={uploading || queue.filter((item) => item.status === "pending").length === 0}
                className="bg-zinc-900 hover:bg-zinc-800 text-white px-5 py-2.5 rounded-xl text-xs font-semibold transition disabled:opacity-55 cursor-pointer"
              >
                {uploading ? "Uploading Queue..." : "Start Upload"}
              </button>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}

export default UploadPhotos;