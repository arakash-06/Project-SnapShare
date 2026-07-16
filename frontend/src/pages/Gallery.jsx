import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useParams, useNavigate } from "react-router-dom";
import { getEventById } from "../services/eventService";
import { getPhotosByFolder, deletePhoto } from "../services/photoService";
import { getFolderById, updateFolderCover, deleteFolder } from "../services/folderService";
import { useAuth } from "../context/AuthContext";
import { useStudio } from "../context/StudioContext";
import { canUpload, canManageFolders, canDeletePhotos } from "../services/authService";
import DashboardLayout from "../layouts/DashboardLayout";
import Button from "../components/ui/Button";
import EmptyState from "../components/ui/EmptyState";
import PageWrapper from "../components/ui/PageWrapper";
import BrandLogo from "../components/ui/BrandLogo";
import Modal from "../components/ui/Modal";
import PhotoWatermark from "../components/ui/PhotoWatermark";

const PAGE_SIZE = 24;

function formatDate(dateStr) {
  if (!dateStr) return "—";
  return new Date(dateStr).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

function PhotoOptionsMenu({ onDelete }) {
  const [open, setOpen] = useState(false);
  const buttonRef = useRef(null);
  const menuRef = useRef(null);
  const [menuPos, setMenuPos] = useState({ top: 0, left: 0 });

  const updateMenuPos = () => {
    if (!buttonRef.current) return;
    const rect = buttonRef.current.getBoundingClientRect();
    setMenuPos({
      top: rect.bottom + 6,
      left: Math.max(8, rect.right - 148),
    });
  };

  useEffect(() => {
    if (!open) return;

    updateMenuPos();

    const handleOutside = (e) => {
      const target = e.target;
      if (
        buttonRef.current?.contains(target) ||
        menuRef.current?.contains(target)
      ) {
        return;
      }
      setOpen(false);
    };

    const handleScroll = () => setOpen(false);

    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("touchstart", handleOutside);
    window.addEventListener("scroll", handleScroll, true);
    window.addEventListener("resize", updateMenuPos);

    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("touchstart", handleOutside);
      window.removeEventListener("scroll", handleScroll, true);
      window.removeEventListener("resize", updateMenuPos);
    };
  }, [open]);

  const toggleMenu = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setOpen((v) => !v);
  };

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        onClick={toggleMenu}
        onMouseDown={(e) => e.stopPropagation()}
        onTouchStart={(e) => e.stopPropagation()}
        className="absolute top-2 right-2 z-30 p-2 rounded-full bg-black/60 hover:bg-black/80 text-white backdrop-blur-sm transition shadow-lg"
        aria-label="Photo options"
        aria-expanded={open}
      >
        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
          <circle cx="12" cy="5" r="2" />
          <circle cx="12" cy="12" r="2" />
          <circle cx="12" cy="19" r="2" />
        </svg>
      </button>

      {open &&
        createPortal(
          <div
            ref={menuRef}
            className="fixed z-[200] min-w-[148px] rounded-xl bg-white border border-brand-200 shadow-2xl overflow-hidden animate-fade-up"
            style={{ top: menuPos.top, left: menuPos.left }}
            onMouseDown={(e) => e.stopPropagation()}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setOpen(false);
                onDelete();
              }}
              className="w-full text-left px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 transition flex items-center gap-2"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
              </svg>
              Move to Bin
            </button>
          </div>,
          document.body
        )}
    </>
  );
}

function LazyPhoto({ photo, index, onOpen, watermarkText, canDelete, onDelete }) {
  const [loaded, setLoaded] = useState(false);
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: "200px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className="group relative break-inside-avoid mb-4 photo-reveal"
      style={{ animationDelay: `${(index % 12) * 40}ms` }}
    >
      <div
        onClick={() => onOpen(index)}
        className="relative rounded-2xl overflow-hidden cursor-pointer bg-brand-100 border border-brand-200/50 card-shadow hover:shadow-xl hover:-translate-y-1 transition-all duration-500"
      >
        {!loaded && <div className="absolute inset-0 skeleton min-h-[180px]" />}
        {visible && (
          <>
            <img
              src={photo.photoUrl}
              alt={photo.fileName || "Gallery photo"}
              loading="lazy"
              onLoad={() => setLoaded(true)}
              className={`w-full h-auto object-cover transition-all duration-700 group-hover:scale-105 ${
                loaded ? "opacity-100" : "opacity-0"
              }`}
            />
            <PhotoWatermark text={watermarkText} />
          </>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-primary-900/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
        {canDelete && <PhotoOptionsMenu onDelete={() => onDelete(photo._id)} />}
      </div>
    </div>
  );
}

function GalleryLightbox({ photos, index, onClose, onNavigate, onDownload, allowDownload, watermarkText, canDelete, onDelete }) {
  const [zoom, setZoom] = useState(1);
  const touchStart = useRef(null);

  useEffect(() => {
    setZoom(1);
  }, [index]);

  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === "ArrowRight") onNavigate(1);
      if (e.key === "ArrowLeft") onNavigate(-1);
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [onClose, onNavigate]);

  const handleTouchStart = (e) => {
    touchStart.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e) => {
    if (touchStart.current === null) return;
    const diff = e.changedTouches[0].clientX - touchStart.current;
    if (Math.abs(diff) > 50) onNavigate(diff > 0 ? -1 : 1);
    touchStart.current = null;
  };

  const photo = photos[index];
  if (!photo) return null;

  return (
    <div
      className="fixed inset-0 bg-primary-900/97 z-[100] flex items-center justify-center animate-backdrop-enter"
      onClick={onClose}
    >
      <button
        type="button"
        onClick={onClose}
        className="absolute top-4 right-4 p-2.5 bg-white/10 hover:bg-white/20 text-white rounded-full transition z-10"
        aria-label="Close"
      >
        <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>

      <button
        type="button"
        onClick={(e) => { e.stopPropagation(); onNavigate(-1); }}
        className="absolute left-3 md:left-6 p-3 bg-white/10 hover:bg-white/20 text-white rounded-full transition z-10"
        aria-label="Previous"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
        </svg>
      </button>

      <div
        className="max-w-6xl max-h-[85vh] w-full px-4 flex flex-col items-center"
        onClick={(e) => e.stopPropagation()}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        <div className="overflow-auto max-h-[70vh] flex items-center justify-center relative">
          <img
            src={photo.photoUrl}
            alt={photo.fileName}
            style={{ transform: `scale(${zoom})` }}
            className="max-w-full max-h-[70vh] object-contain rounded-lg shadow-2xl transition-transform duration-300"
          />
          <div className="absolute inset-0 max-w-full max-h-[70vh] mx-auto pointer-events-none">
            <PhotoWatermark text={watermarkText} />
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 w-full max-w-3xl">
          <div>
            <p className="text-sm font-semibold text-white truncate max-w-xs">{photo.fileName}</p>
            <p className="text-xs text-white/50 mt-0.5">Photo {index + 1} of {photos.length}</p>
          </div>
          <div className="flex items-center gap-2">
            {canDelete && (
              <button
                type="button"
                onClick={() => {
                  onDelete(photo._id);
                  if (photos.length <= 1) onClose();
                }}
                className="inline-flex items-center gap-2 bg-red-500/90 hover:bg-red-500 text-white px-4 py-2 rounded-xl text-xs font-semibold transition"
              >
                Move to Bin
              </button>
            )}
            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(1, z - 0.25))}
              className="px-3 py-2 bg-white/10 hover:bg-white/20 text-white text-xs rounded-xl transition"
            >
              −
            </button>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(3, z + 0.25))}
              className="px-3 py-2 bg-white/10 hover:bg-white/20 text-white text-xs rounded-xl transition"
            >
              +
            </button>
            {allowDownload && (
              <button
                type="button"
                onClick={(e) => onDownload(photo.photoUrl, photo.fileName, e)}
                className="inline-flex items-center gap-2 bg-accent-400 hover:bg-accent-500 text-primary-900 px-4 py-2 rounded-xl text-xs font-semibold transition"
              >
                Download
              </button>
            )}
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={(e) => { e.stopPropagation(); onNavigate(1); }}
        className="absolute right-3 md:right-6 p-3 bg-white/10 hover:bg-white/20 text-white rounded-full transition z-10"
        aria-label="Next"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
        </svg>
      </button>
    </div>
  );
}

function Gallery({ readOnly = false }) {
  const { eventId, folderId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { studioName } = useStudio();

  const [event, setEvent] = useState(null);
  const [folder, setFolder] = useState(null);
  const [photos, setPhotos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [lightboxIndex, setLightboxIndex] = useState(null);
  const [showCoverPicker, setShowCoverPicker] = useState(false);
  const [copied, setCopied] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const loadMoreRef = useRef(null);

  const canUploadPhotos = !readOnly && canUpload(user);
  const canManage = !readOnly && canManageFolders(user);
  const canDelete = !readOnly && canDeletePhotos(user);
  const allowDownload = true;

  const watermarkText =
    event?.studioId?.studioName || studioName || event?.eventName || "SnapShare";

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const [eventRes, photoRes, folderRes] = await Promise.all([
        getEventById(eventId),
        getPhotosByFolder(folderId),
        getFolderById(folderId),
      ]);

      if (eventRes.data?.success) setEvent(eventRes.data.event);
      if (folderRes.data?.success) setFolder(folderRes.data.folder);
      setPhotos(photoRes.data?.photos || []);
      setVisibleCount(PAGE_SIZE);
    } catch (error) {
      console.error("Error loading gallery:", error);
    } finally {
      setLoading(false);
    }
  }, [eventId, folderId]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const bannerUrl = useMemo(
    () => folder?.coverImageUrl || photos[0]?.photoUrl || null,
    [folder, photos]
  );

  const visiblePhotos = useMemo(
    () => photos.slice(0, visibleCount),
    [photos, visibleCount]
  );

  const latestUploadDate = useMemo(() => {
    if (!photos.length) return folder?.updatedAt;
    const latest = photos.reduce((max, p) =>
      new Date(p.createdAt) > new Date(max.createdAt || 0) ? p : max
    , photos[0]);
    return latest?.createdAt || folder?.updatedAt;
  }, [photos, folder]);

  useEffect(() => {
    const el = loadMoreRef.current;
    if (!el || visibleCount >= photos.length) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisibleCount((c) => Math.min(c + PAGE_SIZE, photos.length));
        }
      },
      { rootMargin: "400px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [visibleCount, photos.length]);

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
    } catch {
      alert("Download failed");
    }
  };

  const handleBack = () => {
    if (readOnly) navigate(`/event/${eventId}`);
    else navigate(`/events/${eventId}/folders`);
  };

  const shareFolder = () => {
    const url = `${window.location.origin}/event/${eventId}/folder/${folderId}`;
    navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSetCover = async (photoUrl) => {
    try {
      const res = await updateFolderCover(folderId, photoUrl);
      if (res.data?.success) {
        setFolder(res.data.folder);
        setShowCoverPicker(false);
      }
    } catch (error) {
      alert(error.response?.data?.message || "Failed to update banner");
    }
  };

  const handleDeleteFolder = async () => {
    if (!window.confirm("Delete this folder and all its photos?")) return;
    try {
      setDeleting(true);
      await deleteFolder(folderId);
      navigate(`/events/${eventId}/folders`);
    } catch (error) {
      alert(error.response?.data?.message || "Failed to delete folder");
      setDeleting(false);
    }
  };

  const handleDeletePhoto = async (photoId) => {
    if (!window.confirm("Move this photo to the recycle bin?")) return;
    try {
      await deletePhoto(photoId);
      setPhotos((prev) => {
        const next = prev.filter((p) => p._id !== photoId);
        setLightboxIndex((lb) => {
          if (lb === null) return null;
          if (!next.length) return null;
          return Math.min(lb, next.length - 1);
        });
        return next;
      });
    } catch (error) {
      alert(error.response?.data?.message || "Failed to delete photo");
    }
  };

  const coupleLabel = event?.brideName && event?.groomName
    ? `${event.brideName} ❤ ${event.groomName}`
    : event?.brideName || event?.groomName || null;

  const galleryBody = (
    <div className="pb-16 animate-fade-up">
      {/* Hero Banner */}
      <section className="relative w-full h-[250px] md:h-[350px] lg:h-[500px] overflow-hidden rounded-none md:rounded-3xl md:mx-auto md:max-w-[calc(100%-2rem)] md:mt-4">
        {bannerUrl ? (
          <img
            src={bannerUrl}
            alt=""
            className="absolute inset-0 w-full h-full object-cover scale-105"
          />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-brand-900 via-brand-800 to-accent-900/80" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-primary-900/90 via-primary-900/40 to-primary-900/20" />
        <div className="absolute inset-0 flex flex-col justify-end p-6 md:p-10 lg:p-12 text-white">
          {readOnly && (
            <button
              type="button"
              onClick={handleBack}
              className="absolute top-4 left-4 md:top-6 md:left-6 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-white/80 hover:text-white transition"
            >
              ← Back to Event
            </button>
          )}
          {!readOnly && (
            <button
              type="button"
              onClick={handleBack}
              className="absolute top-4 left-4 md:top-6 md:left-6 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-white/80 hover:text-white transition"
            >
              ← Back to Folders
            </button>
          )}
          <p className="text-[10px] md:text-xs uppercase tracking-[0.25em] text-champagne-400/90 mb-2">
            {event?.eventName || "Event Gallery"}
          </p>
          {coupleLabel && (
            <h1 className="font-display text-2xl md:text-4xl lg:text-5xl font-light tracking-tight mb-2">
              {coupleLabel}
            </h1>
          )}
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-white/75">
            <span className="font-semibold text-white">{folder?.folderName || "Gallery"}</span>
            {event?.eventDate && <span>{event.eventDate}</span>}
            <span>{photos.length} photo{photos.length !== 1 ? "s" : ""}</span>
          </div>
        </div>
      </section>

      {/* Event Information */}
      <section className="max-w-6xl mx-auto px-4 md:px-6 py-8 md:py-10">
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
          {[
            { label: "Bride", value: event?.brideName },
            { label: "Groom", value: event?.groomName },
            { label: "Folder", value: folder?.folderName },
            { label: "Total Photos", value: photos.length },
            { label: "Last Upload", value: formatDate(latestUploadDate) },
            { label: "Event Date", value: event?.eventDate || "—" },
          ].map((item) => (
            <div
              key={item.label}
              className="rounded-2xl p-4 bg-white/80 backdrop-blur-sm border border-brand-200/60 card-shadow"
            >
              <p className="text-[10px] font-semibold uppercase tracking-wider text-brand-400">{item.label}</p>
              <p className="text-sm font-semibold text-brand-900 mt-1">{item.value || "—"}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Action Bar */}
      <section className="sticky top-0 z-30 bg-brand-50/90 backdrop-blur-md border-y border-brand-200/60">
        <div className="max-w-6xl mx-auto px-4 md:px-6 py-3 flex flex-wrap items-center gap-2 md:gap-3">
          {canUploadPhotos && (
            <Button variant="accent" size="sm" onClick={() => navigate(`/upload-photos/${eventId}/${folderId}`)}>
              Upload Photos
            </Button>
          )}
          {canManage && photos.length > 0 && (
            <Button variant="secondary" size="sm" onClick={() => setShowCoverPicker(true)}>
              Change Banner
            </Button>
          )}
          <Button variant="secondary" size="sm" onClick={shareFolder}>
            {copied ? "Link Copied!" : "Share Folder"}
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => navigate(`/find-my-photos/${eventId}`)}
          >
            AI Face Search
          </Button>
          {canManage && (
            <Button variant="danger" size="sm" onClick={handleDeleteFolder} disabled={deleting}>
              Delete Folder
            </Button>
          )}
          {canDelete && (
            <Button
              variant="secondary"
              size="sm"
              onClick={() => navigate(`/gallery/${eventId}/${folderId}/bin`)}
            >
              Recycle Bin
            </Button>
          )}
        </div>
      </section>

      {/* Photo Gallery */}
      <section className="max-w-6xl mx-auto px-4 md:px-6 py-8 md:py-12">
        {loading ? (
          <div className="columns-2 md:columns-3 lg:columns-4 xl:columns-5 gap-4">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
              <div key={i} className="break-inside-avoid mb-4 skeleton h-48 rounded-2xl" />
            ))}
          </div>
        ) : photos.length === 0 ? (
          <EmptyState
            icon={
              <svg className="w-8 h-8 text-brand-400" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            }
            title="No Photos Uploaded Yet"
            description="This folder is waiting for its first memories. Upload photos to bring this gallery to life."
            action={
              canUploadPhotos ? (
                <Button variant="accent" onClick={() => navigate(`/upload-photos/${eventId}/${folderId}`)}>
                  Upload Photos
                </Button>
              ) : null
            }
          />
        ) : (
          <>
            <div className="columns-2 md:columns-3 lg:columns-4 xl:columns-5 gap-4">
              {visiblePhotos.map((photo, index) => (
                <LazyPhoto
                  key={photo._id}
                  photo={photo}
                  index={index}
                  onOpen={setLightboxIndex}
                  watermarkText={watermarkText}
                  canDelete={canDelete}
                  onDelete={handleDeletePhoto}
                />
              ))}
            </div>
            {visibleCount < photos.length && (
              <div ref={loadMoreRef} className="flex justify-center py-10">
                <div className="skeleton h-10 w-32 rounded-xl" />
              </div>
            )}
          </>
        )}
      </section>

      {lightboxIndex !== null && (
        <GalleryLightbox
          photos={photos}
          index={lightboxIndex}
          onClose={() => setLightboxIndex(null)}
          onNavigate={(dir) =>
            setLightboxIndex((prev) => (prev + dir + photos.length) % photos.length)
          }
          onDownload={downloadPhoto}
          allowDownload={allowDownload}
          watermarkText={watermarkText}
          canDelete={canDelete}
          onDelete={handleDeletePhoto}
        />
      )}

      {showCoverPicker && (
        <Modal maxWidth="max-w-3xl">
          <Modal.Body>
            <h2 className="text-xl font-display text-brand-900 mb-4">Choose Banner Photo</h2>
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-3 max-h-[60vh] overflow-y-auto">
              {photos.map((photo) => (
                <button
                  key={photo._id}
                  type="button"
                  onClick={() => handleSetCover(photo.photoUrl)}
                  className={`aspect-square rounded-xl overflow-hidden border-2 transition hover:scale-105 ${
                    folder?.coverImageUrl === photo.photoUrl
                      ? "border-accent-500 ring-2 ring-accent-200"
                      : "border-transparent"
                  }`}
                >
                  <img src={photo.photoUrl} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
            <div className="mt-4 flex justify-end">
              <Button variant="secondary" onClick={() => setShowCoverPicker(false)}>Cancel</Button>
            </div>
          </Modal.Body>
        </Modal>
      )}
    </div>
  );

  if (readOnly) {
    return (
      <PageWrapper>
        <div className="min-h-screen bg-brand-50/50">
          <div className="max-w-7xl mx-auto">
            <div className="py-6 flex justify-center">
              <BrandLogo size="sm" />
            </div>
            {galleryBody}
          </div>
        </div>
      </PageWrapper>
    );
  }

  return <DashboardLayout>{galleryBody}</DashboardLayout>;
}

export default Gallery;
