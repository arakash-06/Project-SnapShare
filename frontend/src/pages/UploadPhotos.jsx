import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getEventById } from "../services/eventService";
import { getFoldersByEvent } from "../services/folderService";
import { uploadPhoto } from "../services/photoService";
import DashboardLayout from "../layouts/DashboardLayout";
import Button from "../components/ui/Button";
import Card from "../components/ui/Card";
import PageHeader from "../components/ui/PageHeader";
import Badge from "../components/ui/Badge";

function UploadPhotos() {
  const { eventId, folderId } = useParams();
  const navigate = useNavigate();

  const [event, setEvent] = useState(null);
  const [folderName, setFolderName] = useState("");
  const [queue, setQueue] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [dragActive, setDragActive] = useState(false);

  useEffect(() => {
    const fetchEvent = async () => {
      try {
        const res = await getEventById(eventId);
        if (res.data?.success) {
          setEvent(res.data.event);
        }
      } catch (err) {
        console.error("Error loading event info:", err);
      }
    };
    fetchEvent();
  }, [eventId]);

  useEffect(() => {
    const fetchFolder = async () => {
      try {
        const res = await getFoldersByEvent(eventId);
        if (res.data?.success) {
          const folder = res.data.folders.find((f) => f._id === folderId);
          if (folder) setFolderName(folder.folderName);
        }
      } catch (err) {
        console.error("Error loading folder info:", err);
      }
    };
    if (folderId) fetchFolder();
  }, [eventId, folderId]);

  const handleFileSelection = (selectedFiles) => {
    const newItems = Array.from(selectedFiles).map((file, idx) => ({
      id: `${Date.now()}-${idx}-${file.name}`,
      file,
      name: file.name,
      size: (file.size / (1024 * 1024)).toFixed(2) + " MB",
      preview: URL.createObjectURL(file),
      status: "pending",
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
      formData.append("folderId", folderId);
      formData.append("photo", item.file);

      try {
        await uploadPhoto(formData, (progressEvent) => {
          const pct = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          setQueue((prev) =>
            prev.map((q) => (q.id === item.id ? { ...q, progress: pct } : q))
          );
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
        <PageHeader
          title="Upload Photos"
          subtitle={
            <>
              Import media to{" "}
              <span className="font-semibold text-brand-700">
                {folderName || "Folder"}
              </span>
              {event && (
                <span className="text-brand-400"> · {event.eventName}</span>
              )}
            </>
          }
          onBack={() => navigate(`/events/${eventId}/folders`)}
          action={
            <Button variant="secondary" size="sm" onClick={() => navigate(`/gallery/${eventId}/${folderId}`)}>
              View Gallery
            </Button>
          }
        />

        <div
          onDragEnter={handleDrag}
          onDragOver={handleDrag}
          onDragLeave={handleDrag}
          onDrop={handleDrop}
          className={`border-2 border-dashed rounded-2xl p-10 text-center transition-all duration-300 ${
            dragActive
              ? "border-accent-400 bg-accent-400/5 scale-[1.01] shadow-lg shadow-accent-400/10"
              : "border-brand-200 bg-white hover:border-accent-400/50 card-shadow"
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
            <div className="w-12 h-12 rounded-full bg-accent-400/10 border border-accent-400/20 flex items-center justify-center text-accent-600">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v6m3-3H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div>
              <label htmlFor="file-upload" className="font-semibold text-brand-900 hover:text-accent-600 cursor-pointer transition">
                Click to upload photos
              </label>
              <span className="text-brand-500 text-sm"> or drag and drop images here</span>
            </div>
            <p className="text-[10px] text-brand-400">Supports JPG, PNG, WEBP files up to 10MB each</p>
          </div>
        </div>

        {queue.length > 0 && (
          <Card padding={false} className="overflow-hidden">
            <div className="px-6 py-4 border-b border-brand-100 bg-brand-50/30 flex items-center justify-between">
              <div>
                <h3 className="font-bold text-brand-900 text-sm">Upload Queue</h3>
                <p className="text-brand-500 text-[10px] mt-0.5">
                  {queue.filter((q) => q.status === "success").length} of {queue.length} uploaded successfully
                </p>
              </div>
              {queue.some((q) => q.status === "success") && !uploading && (
                <button
                  onClick={clearCompleted}
                  className="text-xs font-semibold text-brand-500 hover:text-brand-800 transition cursor-pointer"
                >
                  Clear Uploaded
                </button>
              )}
            </div>

            <div className="divide-y divide-brand-100 max-h-96 overflow-y-auto px-6">
              {queue.map((item) => (
                <div key={item.id} className="py-4 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={item.preview}
                      alt="preview"
                      className="w-10 h-10 object-cover rounded-lg border border-brand-100"
                    />
                    <div className="min-w-0">
                      <div className="font-semibold text-xs text-brand-900 truncate max-w-xs">{item.name}</div>
                      <div className="text-[10px] text-brand-400">{item.size}</div>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 shrink-0">
                    {item.status === "pending" && (
                      <Badge variant="neutral" className="text-[10px]">Waiting</Badge>
                    )}

                    {item.status === "uploading" && (
                      <div className="flex items-center gap-2">
                        <div className="w-16 bg-brand-100 rounded-full h-1.5 overflow-hidden">
                          <div
                            className="bg-accent-400 h-1.5 rounded-full transition-all duration-300"
                            style={{ width: `${item.progress}%` }}
                          />
                        </div>
                        <span className="text-[10px] font-bold text-brand-800">{item.progress}%</span>
                      </div>
                    )}

                    {item.status === "success" && (
                      <Badge variant="success" className="text-[10px]">Completed</Badge>
                    )}

                    {item.status === "failed" && (
                      <Badge className="text-[10px] bg-red-50 text-red-700 border-red-100">Failed</Badge>
                    )}

                    {item.status === "pending" && (
                      <button
                        onClick={() => removeItem(item.id)}
                        className="text-brand-400 hover:text-brand-600 transition cursor-pointer"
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

            <Card.Footer className="flex justify-end gap-2">
              <Button variant="secondary" size="sm" onClick={() => setQueue([])} disabled={uploading}>
                Clear All
              </Button>
              <Button
                variant="accent"
                size="sm"
                onClick={handleUploadQueue}
                disabled={uploading || queue.filter((item) => item.status === "pending").length === 0}
              >
                {uploading ? "Uploading Queue..." : "Start Upload"}
              </Button>
            </Card.Footer>
          </Card>
        )}
      </div>
    </DashboardLayout>
  );
}

export default UploadPhotos;
