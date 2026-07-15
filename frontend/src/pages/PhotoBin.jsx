import { useCallback, useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getFolderById } from "../services/folderService";
import { getBinPhotosByFolder, restorePhoto, permanentDeletePhoto } from "../services/photoService";
import DashboardLayout from "../layouts/DashboardLayout";
import Button from "../components/ui/Button";
import EmptyState from "../components/ui/EmptyState";
import PageHeader from "../components/ui/PageHeader";
import PhotoWatermark from "../components/ui/PhotoWatermark";
import { useStudio } from "../context/StudioContext";

function PhotoBin() {
  const { eventId, folderId } = useParams();
  const navigate = useNavigate();
  const { studioName } = useStudio();

  const [folder, setFolder] = useState(null);
  const [photos, setPhotos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const [folderRes, binRes] = await Promise.all([
        getFolderById(folderId),
        getBinPhotosByFolder(folderId),
      ]);
      if (folderRes.data?.success) setFolder(folderRes.data.folder);
      setPhotos(binRes.data?.photos || []);
    } catch (error) {
      console.error("Error loading bin:", error);
    } finally {
      setLoading(false);
    }
  }, [folderId]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const watermarkText = studioName || folder?.folderName || "SnapShare";

  const handleRestore = async (photoId) => {
    try {
      setBusyId(photoId);
      await restorePhoto(photoId);
      setPhotos((prev) => prev.filter((p) => p._id !== photoId));
    } catch (error) {
      alert(error.response?.data?.message || "Failed to restore photo");
    } finally {
      setBusyId(null);
    }
  };

  const handlePermanentDelete = async (photoId) => {
    if (!window.confirm("Permanently delete this photo? This cannot be undone.")) return;
    try {
      setBusyId(photoId);
      await permanentDeletePhoto(photoId);
      setPhotos((prev) => prev.filter((p) => p._id !== photoId));
    } catch (error) {
      alert(error.response?.data?.message || "Failed to delete photo");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <DashboardLayout>
      <div className="pb-16 animate-fade-up px-4 md:px-6 pt-6">
        <PageHeader
          title="Recycle Bin"
          subtitle={`Deleted photos from ${folder?.folderName || "this folder"}`}
          onBack={() => navigate(`/gallery/${eventId}/${folderId}`)}
        />

        <div className="max-w-6xl mx-auto py-6">
          {loading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="skeleton h-48 rounded-2xl" />
              ))}
            </div>
          ) : photos.length === 0 ? (
            <EmptyState
              title="Bin is Empty"
              description="Deleted photos will appear here. Use the 3-dot menu on any gallery photo to move it to the bin."
              action={
                <Button variant="secondary" onClick={() => navigate(`/gallery/${eventId}/${folderId}`)}>
                  Back to Gallery
                </Button>
              }
            />
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {photos.map((photo) => (
                <div key={photo._id} className="relative rounded-2xl overflow-hidden border border-brand-200/60 bg-white card-shadow">
                  <div className="aspect-[4/5] overflow-hidden bg-brand-100 relative">
                    <img src={photo.photoUrl} alt="" className="w-full h-full object-cover opacity-90" />
                    <PhotoWatermark text={watermarkText} />
                  </div>
                  <div className="p-3 space-y-2">
                    <p className="text-xs font-medium text-brand-900 truncate">{photo.fileName || "Photo"}</p>
                    <div className="flex gap-2">
                      <Button variant="accent" size="sm" className="flex-1 text-xs" disabled={busyId === photo._id} onClick={() => handleRestore(photo._id)}>
                        Restore
                      </Button>
                      <Button variant="danger" size="sm" className="flex-1 text-xs" disabled={busyId === photo._id} onClick={() => handlePermanentDelete(photo._id)}>
                        Delete
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}

export default PhotoBin;
