import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getEventById, assignEventTeam, updateEvent } from "../services/eventService";
import { getFoldersByEvent, createFolder, deleteFolder } from "../services/folderService";
import { getTeamMembers } from "../services/userService";
import DashboardLayout from "../layouts/DashboardLayout";
import Button from "../components/ui/Button";
import Badge from "../components/ui/Badge";
import Modal from "../components/ui/Modal";
import Input from "../components/ui/Input";
import EmptyState from "../components/ui/EmptyState";
import PageHeader from "../components/ui/PageHeader";
import { useTheme } from "../context/ThemeContext";
import { useAuth } from "../context/AuthContext";
import { canManageFolders, canUpload, isStudioOwner, isManager } from "../services/authService";

const SUGGESTED_FOLDERS = [
  "Pre Wedding",
  "Engagement",
  "Haldi",
  "Mehendi",
  "Reception",
  "Wedding",
  "Post Wedding",
];

function FolderManagement() {
  const { eventId } = useParams();
  const navigate = useNavigate();
  const { theme } = useTheme();
  const { user } = useAuth();
  const isDark = theme === "dark";
  const canManage = canManageFolders(user);
  const canUploadPhotos = canUpload(user);

  const [event, setEvent] = useState(null);
  const [folders, setFolders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [folderName, setFolderName] = useState("");
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState("");
  const [deletingFolder, setDeletingFolder] = useState(null);
  const [selectedQR, setSelectedQR] = useState(false);
  const [copied, setCopied] = useState(false);
  const [teamStaff, setTeamStaff] = useState([]);
  const [assigningStaff, setAssigningStaff] = useState(false);
  const [teamManagers, setTeamManagers] = useState([]);
  const [assigningManager, setAssigningManager] = useState(false);
  const [showEditEvent, setShowEditEvent] = useState(false);
  const [editForm, setEditForm] = useState({});
  const [savingEvent, setSavingEvent] = useState(false);

  const loadData = async () => {
    try {
      setLoading(true);
      const [eventRes, foldersRes] = await Promise.all([
        getEventById(eventId),
        getFoldersByEvent(eventId),
      ]);

      if (eventRes.data?.success) setEvent(eventRes.data.event);
      if (foldersRes.data?.success) setFolders(foldersRes.data.folders || []);

      if (canManage) {
        const teamRes = await getTeamMembers();
        const users = teamRes.data?.users || [];
        const staffList = users.filter((u) =>
          ["staff", "photographer"].includes(u.role)
        );
        const managerList = users.filter((u) =>
          ["manager", "lead_editor"].includes(u.role)
        );
        setTeamStaff(staffList);
        setTeamManagers(managerList);
      }
    } catch (error) {
      console.error("Error loading folder data:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [eventId]);

  const openEditEvent = () => {
    if (!event) return;
    setEditForm({
      eventName: event.eventName || "",
      eventDate: event.eventDate || "",
      eventLocation: event.eventLocation || "",
      eventHallName: event.eventHallName || "",
      eventDescription: event.eventDescription || "",
      brideName: event.brideName || "",
      groomName: event.groomName || "",
      clientPhone: event.clientPhone || "",
      clientEmail: event.clientEmail || "",
    });
    setShowEditEvent(true);
  };

  const handleSaveEvent = async (e) => {
    e.preventDefault();
    try {
      setSavingEvent(true);
      const res = await updateEvent(eventId, editForm);
      if (res.data?.success) {
        setEvent(res.data.event);
        setShowEditEvent(false);
      }
    } catch (error) {
      alert(error.response?.data?.message || "Failed to update event");
    } finally {
      setSavingEvent(false);
    }
  };

  const handleAssignStaff = async (staffId) => {
    if (!event) return;
    const current = (event.assignedStaffIds || []).map((s) => s._id || s);
    const next = current.includes(staffId)
      ? current.filter((id) => String(id) !== String(staffId))
      : [...current, staffId];

    try {
      setAssigningStaff(true);
      const res = await assignEventTeam(eventId, { assignedStaffIds: next });
      if (res.data?.success) setEvent(res.data.event);
    } catch (error) {
      alert(error.response?.data?.message || "Failed to assign staff");
    } finally {
      setAssigningStaff(false);
    }
  };

  const handleAssignManager = async (managerId) => {
    if (!event) return;
    const current = (event.assignedManagerIds || []).map((m) => m._id || m);
    const next = current.includes(managerId)
      ? current.filter((id) => String(id) !== String(managerId))
      : [...current, managerId];

    try {
      setAssigningManager(true);
      const res = await assignEventTeam(eventId, { assignedManagerIds: next });
      if (res.data?.success) setEvent(res.data.event);
    } catch (error) {
      alert(error.response?.data?.message || "Failed to assign manager");
    } finally {
      setAssigningManager(false);
    }
  };

  const handleCreateFolder = async (e) => {
    e.preventDefault();
    const trimmed = folderName.trim();
    if (!trimmed) {
      setCreateError("Folder name is required");
      return;
    }

    try {
      setCreating(true);
      setCreateError("");
      const res = await createFolder({ eventId, folderName: trimmed });
      if (res.data?.success) {
        setShowCreateModal(false);
        setFolderName("");
        loadData();
      }
    } catch (error) {
      const status = error.response?.status;
      const message = error.response?.data?.message;

      if (status === 404) {
        setCreateError("Folder API not found. Restart the backend server and try again.");
      } else if (status === 403) {
        setCreateError("You do not have permission to create folders for this event.");
      } else if (status === 401) {
        setCreateError("Session expired. Please sign in again.");
      } else {
        setCreateError(message || "Failed to create folder");
      }
    } finally {
      setCreating(false);
    }
  };

  const handleDeleteFolder = async () => {
    if (!deletingFolder) return;
    try {
      await deleteFolder(deletingFolder._id);
      setDeletingFolder(null);
      loadData();
    } catch (error) {
      console.error(error);
      alert("Error deleting folder");
    }
  };

  const copyGuestLink = () => {
    navigator.clipboard.writeText(`http://localhost:5173/event/${eventId}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return "—";
    return new Date(dateStr).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  const existingNames = folders.map((f) => f.folderName.toLowerCase());
  const suggestions = SUGGESTED_FOLDERS.filter(
    (name) => !existingNames.includes(name.toLowerCase())
  );

  return (
    <DashboardLayout>
      <div className="space-y-6 pb-24">
        <PageHeader
          title="Event Details"
          subtitle={
            <>
              Manage folders and share access for{" "}
              <span className="font-semibold text-brand-700">
                {event ? event.eventName : "..."}
              </span>
            </>
          }
          onBack={() => navigate("/events")}
            action={
              canManage ? (
                <div className="flex gap-2">
                  <Button variant="secondary" size="sm" onClick={openEditEvent}>
                    Edit Details
                  </Button>
                  <Button variant="ghost" size="sm" className="border border-brand-200" onClick={() => setSelectedQR(true)}>
                    Share Event
                  </Button>
                </div>
              ) : null
            }
        />

        {event && !loading && (
          <div className={`rounded-2xl p-6 card-premium ${isDark ? "gradient-border bg-noir-800/40" : "bg-white border border-brand-200/60 card-shadow"}`}>
            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-3">
                {(event.brideName || event.groomName) && (
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-brand-400">Couple</p>
                    <p className="text-lg font-display text-brand-900">
                      {event.brideName && event.groomName
                        ? `${event.brideName} & ${event.groomName}`
                        : event.brideName || event.groomName}
                    </p>
                  </div>
                )}
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-brand-400">Client Phone</p>
                  <p className="text-sm text-brand-700">{event.clientPhone || "—"}</p>
                </div>
                {event.clientEmail && (
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-brand-400">Client Email</p>
                    <p className="text-sm text-brand-700">{event.clientEmail}</p>
                  </div>
                )}
              </div>
              <div className="space-y-3">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-brand-400">Event Date</p>
                  <p className="text-sm text-brand-700">{event.eventDate || "—"}</p>
                </div>
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-brand-400">Location</p>
                  <p className="text-sm text-brand-700">{event.eventLocation || "—"}</p>
                </div>
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-brand-400">Event Hall</p>
                  <p className="text-sm text-brand-700">
                    {event.eventHallName?.trim() ? event.eventHallName : "—"}
                  </p>
                </div>
                {event.eventDescription && (
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-brand-400">Description</p>
                    <p className="text-sm text-brand-600 leading-relaxed">{event.eventDescription}</p>
                  </div>
                )}
              </div>
            </div>
            <div className="mt-4 pt-4 border-t border-brand-100 flex flex-wrap gap-2">
              <Button variant="accent" size="sm" onClick={() => setSelectedQR(true)}>
                Share Event Portal
              </Button>
              <Button variant="secondary" size="sm" onClick={copyGuestLink}>
                {copied ? "Link Copied!" : "Copy Share Link"}
              </Button>
            </div>
            {(isStudioOwner(user) || isManager(user)) && teamStaff.length > 0 && (
              <div className="mt-4 pt-4 border-t border-brand-100">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-brand-400 mb-2">Assign Staff (Click to select)</p>
                <div className="flex flex-wrap gap-2">
                  {teamStaff.map((member) => {
                    const assigned = (event.assignedStaffIds || []).some(
                      (s) => String(s._id || s) === String(member._id)
                    );
                    return (
                      <button
                        key={member._id}
                        type="button"
                        disabled={assigningStaff}
                        onClick={() => handleAssignStaff(member._id)}
                        className={`text-xs px-3 py-1.5 rounded-full border transition ${
                          assigned
                            ? "bg-accent-50 border-accent-200 text-accent-700 font-semibold"
                            : "bg-white border-brand-200 text-brand-600 hover:border-accent-200"
                        }`}
                      >
                        {member.name} {assigned ? "✓" : ""}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
            {isStudioOwner(user) && teamManagers.length > 0 && (
              <div className="mt-4 pt-4 border-t border-brand-100">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-brand-400 mb-2">Assign Managers (Click to select)</p>
                <div className="flex flex-wrap gap-2">
                  {teamManagers.map((member) => {
                    const assigned = (event.assignedManagerIds || []).some(
                      (m) => String(m._id || m) === String(member._id)
                    );
                    return (
                      <button
                        key={member._id}
                        type="button"
                        disabled={assigningManager}
                        onClick={() => handleAssignManager(member._id)}
                        className={`text-xs px-3 py-1.5 rounded-full border transition ${
                          assigned
                            ? "bg-accent-50 border-accent-200 text-accent-700 font-semibold"
                            : "bg-white border-brand-200 text-brand-600 hover:border-accent-200"
                        }`}
                      >
                        {member.name} {assigned ? "✓" : ""}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}

        <h2 className="text-lg font-display text-brand-900">Event Folders</h2>

        {loading ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-white border border-brand-200/80 rounded-2xl p-6 space-y-4 animate-pulse">
                <div className="h-6 bg-brand-200 rounded w-2/3" />
                <div className="h-4 bg-brand-200 rounded w-1/2" />
                <div className="h-10 bg-brand-200 rounded mt-6" />
              </div>
            ))}
          </div>
        ) : folders.length === 0 ? (
          <EmptyState
            icon={
              <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
              </svg>
            }
            title="No folders yet"
            description="Create your first folder to start uploading photos. Try Pre Wedding, Engagement, or Wedding."
            action={
              canManage ? (
                <Button variant="accent" onClick={() => setShowCreateModal(true)}>
                  Create First Folder
                </Button>
              ) : null
            }
          />
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {folders.map((folder, i) => (
              <div
                key={folder._id}
                className={`relative rounded-2xl p-6 card-premium photo-reveal overflow-hidden group flex flex-col justify-between transition-colors duration-500 ${
                  isDark ? "gradient-border bg-noir-800/40" : "bg-white border border-brand-200/60 card-shadow"
                }`}
                style={{ animationDelay: `${i * 80}ms` }}
              >
                <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-champagne-500/0 via-champagne-500/50 to-champagne-500/0 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

                <div className="space-y-4">
                  <div className="flex justify-between items-start gap-2">
                    <div className="w-10 h-10 rounded-xl bg-accent-400/10 border border-accent-400/20 flex items-center justify-center text-accent-600 shrink-0">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
                      </svg>
                    </div>
                    <Badge variant="accent" className="shrink-0 text-[10px]">
                      {folder.photoCount ?? 0} photos
                    </Badge>
                  </div>

                  <h2 className={`text-xl font-display tracking-tight leading-tight group-hover:text-champagne-500 transition-colors ${isDark ? "text-white" : "text-brand-900"}`}>
                    {folder.folderName}
                  </h2>

                  <div className="flex items-center gap-2 text-xs text-brand-500">
                    <svg className="w-4 h-4 text-brand-400 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    Created {formatDate(folder.createdAt)}
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-brand-100 grid grid-cols-2 gap-2">
                  {canUploadPhotos && (
                    <Button variant="light" size="sm" onClick={() => navigate(`/upload-photos/${eventId}/${folder._id}`)}>
                      Upload Photos
                    </Button>
                  )}
                  <Button variant="accent" size="sm" className={canUploadPhotos ? "" : "col-span-2"} onClick={() => navigate(`/gallery/${eventId}/${folder._id}`)}>
                    View Gallery
                  </Button>
                  {canManage && (
                    <button
                      onClick={() => setDeletingFolder(folder)}
                      className="text-red-500 hover:text-red-700 font-semibold text-[10px] mt-2 col-span-2 text-center transition cursor-pointer"
                    >
                      Delete Folder
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {canManage && (
      <button
        onClick={() => setShowCreateModal(true)}
        className="fixed bottom-6 right-6 z-40 flex items-center gap-2 bg-accent-500 hover:bg-accent-600 text-primary-900 font-semibold text-sm px-5 py-3.5 rounded-full shadow-lg shadow-accent-500/25 hover:shadow-accent-500/40 hover:scale-105 transition-all duration-300 cursor-pointer"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
        </svg>
        Create Folder
      </button>
      )}

      {showEditEvent && (
        <Modal maxWidth="max-w-lg">
          <Modal.Body>
            <h2 className="text-2xl font-bold text-brand-900 mb-4">Edit Event Details</h2>
            <form onSubmit={handleSaveEvent} className="space-y-4">
              <Input
                label="Event Title"
                required
                value={editForm.eventName}
                onChange={(e) => setEditForm({ ...editForm, eventName: e.target.value })}
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="Event Date"
                  type="date"
                  value={editForm.eventDate}
                  onChange={(e) => setEditForm({ ...editForm, eventDate: e.target.value })}
                />
                <Input
                  label="Location"
                  placeholder="City or area"
                  value={editForm.eventLocation}
                  onChange={(e) => setEditForm({ ...editForm, eventLocation: e.target.value })}
                />
              </div>
              <Input
                label="Event Hall Name"
                placeholder="e.g. Grand Ballroom, Royal Convention Hall"
                value={editForm.eventHallName}
                onChange={(e) => setEditForm({ ...editForm, eventHallName: e.target.value })}
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="Bride Name"
                  value={editForm.brideName}
                  onChange={(e) => setEditForm({ ...editForm, brideName: e.target.value })}
                />
                <Input
                  label="Groom Name"
                  value={editForm.groomName}
                  onChange={(e) => setEditForm({ ...editForm, groomName: e.target.value })}
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="Client Phone"
                  required
                  value={editForm.clientPhone}
                  onChange={(e) => setEditForm({ ...editForm, clientPhone: e.target.value })}
                />
                <Input
                  label="Client Email"
                  type="email"
                  value={editForm.clientEmail}
                  onChange={(e) => setEditForm({ ...editForm, clientEmail: e.target.value })}
                />
              </div>
              <Input.Textarea
                label="Description"
                value={editForm.eventDescription}
                onChange={(e) => setEditForm({ ...editForm, eventDescription: e.target.value })}
              />
              <div className="grid grid-cols-2 gap-3 pt-2">
                <Button type="button" variant="secondary" onClick={() => setShowEditEvent(false)}>
                  Cancel
                </Button>
                <Button type="submit" variant="accent" disabled={savingEvent}>
                  {savingEvent ? "Saving..." : "Save Changes"}
                </Button>
              </div>
            </form>
          </Modal.Body>
        </Modal>
      )}

      {/* Create Folder Modal */}
      {showCreateModal && (
        <Modal maxWidth="max-w-md">
          <Modal.Body>
            <div className="text-center space-y-2">
              <h2 className="text-2xl font-bold text-brand-900 tracking-tight">Create Folder</h2>
              <p className="text-brand-500 text-sm">Add a new album to organize photos for this event</p>
            </div>

            <form onSubmit={handleCreateFolder} className="space-y-4">
              <Input
                label="Folder Name"
                required
                type="text"
                placeholder="e.g. Pre Wedding, Haldi, Reception"
                value={folderName}
                onChange={(e) => {
                  setFolderName(e.target.value);
                  setCreateError("");
                }}
              />

              {createError && (
                <p className="text-red-600 text-xs font-medium">{createError}</p>
              )}

              {suggestions.length > 0 && (
                <div className="space-y-2">
                  <p className="text-[10px] font-semibold text-brand-400 uppercase tracking-wider">Suggestions</p>
                  <div className="flex flex-wrap gap-2">
                    {suggestions.map((name) => (
                      <button
                        key={name}
                        type="button"
                        onClick={() => {
                          setFolderName(name);
                          setCreateError("");
                        }}
                        className="text-xs px-3 py-1.5 rounded-full border border-brand-200 bg-brand-50 text-brand-600 hover:border-accent-400 hover:bg-accent-400/10 hover:text-accent-700 transition cursor-pointer"
                      >
                        {name}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-2 gap-3 pt-2">
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => {
                    setShowCreateModal(false);
                    setFolderName("");
                    setCreateError("");
                  }}
                >
                  Cancel
                </Button>
                <Button type="submit" variant="accent" disabled={creating}>
                  {creating ? "Creating..." : "Create Folder"}
                </Button>
              </div>
            </form>
          </Modal.Body>
        </Modal>
      )}

      {/* Delete Confirmation Modal */}
      {deletingFolder && (
        <Modal maxWidth="max-w-sm">
          <Modal.Body className="text-center">
            <div className="w-12 h-12 rounded-full bg-red-50 text-red-600 flex items-center justify-center mx-auto border border-red-100">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>

            <div className="space-y-2">
              <h3 className="text-xl font-bold text-brand-900">Delete Folder?</h3>
              <p className="text-brand-500 text-xs leading-relaxed">
                Are you sure you want to delete &ldquo;{deletingFolder.folderName}&rdquo;? All {deletingFolder.photoCount ?? 0} photos in this folder will be permanently removed.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <Button variant="secondary" onClick={() => setDeletingFolder(null)}>
                Cancel
              </Button>
              <Button variant="danger" onClick={handleDeleteFolder}>
                Delete Folder
              </Button>
            </div>
          </Modal.Body>
        </Modal>
      )}

      {/* Share Portal Modal */}
      {selectedQR && event && (
        <Modal maxWidth="max-w-md">
          <Modal.Body>
            <div className="text-center space-y-2">
              <h2 className="text-2xl font-bold text-brand-900 tracking-tight">Share Guest Access</h2>
              <p className="text-brand-500 text-sm">Guests can browse folders and find their photos</p>
            </div>

            <div className="bg-brand-50 border border-brand-200/60 rounded-xl p-4 space-y-1">
              <div className="text-xs text-brand-400 font-semibold uppercase tracking-wider">Event</div>
              <div className="font-bold text-brand-800 truncate">{event.eventName}</div>
            </div>

            <div className="flex flex-col items-center justify-center p-4 border border-dashed border-brand-200 rounded-xl bg-brand-50/50 space-y-3">
              {event.qrCodeUrl ? (
                <>
                  <img
                    src={event.qrCodeUrl}
                    alt="QR Code"
                    className="w-48 h-48 object-contain bg-white p-2 rounded-lg border border-brand-100 card-shadow"
                  />
                  <a
                    href={event.qrCodeUrl}
                    download={`${event.eventName}-QR.png`}
                    className="text-xs font-semibold text-accent-600 hover:text-accent-500 transition flex items-center"
                  >
                    <svg className="w-4 h-4 mr-1.5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />
                    </svg>
                    Download QR Code Image
                  </a>
                </>
              ) : (
                <div className="text-brand-400 text-xs">QR Code unavailable</div>
              )}
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold text-brand-400 uppercase tracking-wider">Guest Portal URL</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  readOnly
                  value={`http://localhost:5173/event/${eventId}`}
                  className="flex-1 bg-brand-50 border border-brand-200 rounded-xl px-3 py-2 text-xs text-brand-600 focus:outline-none"
                />
                <Button variant="secondary" size="sm" onClick={copyGuestLink}>
                  {copied ? "Copied" : "Copy"}
                </Button>
              </div>
            </div>

            <Button variant="accent" className="w-full" onClick={() => setSelectedQR(false)}>
              Close Panel
            </Button>
          </Modal.Body>
        </Modal>
      )}
    </DashboardLayout>
  );
}

export default FolderManagement;
