import { useEffect, useState, useMemo } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { getEvents, deleteEvent } from "../services/eventService";
import { getStudios } from "../services/studioService";
import { getFoldersByEvent } from "../services/folderService";
import { getPhotosByEvent } from "../services/photoService";
import { useAuth } from "../context/AuthContext";
import { isPlatformAdmin, canCreateEvents, canDeleteEvents, canManageEventGalleries } from "../services/authService";
import DashboardLayout from "../layouts/DashboardLayout";
import Button from "../components/ui/Button";
import Badge from "../components/ui/Badge";
import Modal from "../components/ui/Modal";
import EmptyState from "../components/ui/EmptyState";
import { useTheme } from "../context/ThemeContext";

function EventList() {
  const { user } = useAuth();
  const platformAdmin = isPlatformAdmin(user);
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const [searchParams, setSearchParams] = useSearchParams();
  const selectedStudioId = searchParams.get("studioId") || "";

  const [events, setEvents] = useState([]);
  const [studios, setStudios] = useState([]);
  const [photoCounts, setPhotoCounts] = useState({});
  const [folderCounts, setFolderCounts] = useState({});
  const [searchQuery, setSearchQuery] = useState("");
  const [filterBy, setFilterBy] = useState("latest");
  const [sortBy, setSortBy] = useState("latest");
  const [selectedQR, setSelectedQR] = useState(null);
  const [deletingEventId, setDeletingEventId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  const navigate = useNavigate();

  useEffect(() => {
    loadEvents();
  }, [selectedStudioId, platformAdmin]);

  const loadEvents = async () => {
    try {
      setLoading(true);

      if (platformAdmin) {
        const studiosRes = await getStudios();
        if (studiosRes.data?.success) setStudios(studiosRes.data.studios || []);
      }

      const response = await getEvents(platformAdmin && selectedStudioId ? selectedStudioId : undefined);
      const eventsList = response.data.events || [];
      setEvents(eventsList);

      const counts = {};
      const fCounts = {};
      if (!platformAdmin) {
        await Promise.all(
          eventsList.map(async (event) => {
            try {
              const [photoRes, foldersRes] = await Promise.all([
                getPhotosByEvent(event._id),
                getFoldersByEvent(event._id),
              ]);
              counts[event._id] = photoRes.data?.photos ? photoRes.data.photos.length : 0;
              fCounts[event._id] = foldersRes.data?.folders ? foldersRes.data.folders.length : 0;
            } catch {
              counts[event._id] = 0;
              fCounts[event._id] = 0;
            }
          })
        );
      }
      setPhotoCounts(counts);
      setFolderCounts(fCounts);
    } catch (error) {
      console.error("Error loading events:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!deletingEventId) return;
    try {
      await deleteEvent(deletingEventId);
      setDeletingEventId(null);
      loadEvents();
    } catch (error) {
      console.error(error);
      alert("Error Deleting Event");
    }
  };

  const copyToClipboard = (eventId) => {
    const guestUrl = `http://localhost:5173/event/${eventId}`;
    navigator.clipboard.writeText(guestUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const applyFiltersAndSort = (list) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    let result = list.filter((event) => {
      const query = searchQuery.toLowerCase();
      const matchesSearch =
        event.eventName.toLowerCase().includes(query) ||
        (event.eventLocation && event.eventLocation.toLowerCase().includes(query)) ||
        (event.eventHallName && event.eventHallName.toLowerCase().includes(query)) ||
        (event.brideName && event.brideName.toLowerCase().includes(query)) ||
        (event.groomName && event.groomName.toLowerCase().includes(query));

      if (!matchesSearch) return false;

      if (filterBy === "upcoming") {
        return event.eventDate && new Date(event.eventDate) >= today;
      }
      if (filterBy === "completed") {
        return event.eventDate && new Date(event.eventDate) < today;
      }
      return true;
    });

    return [...result].sort((a, b) => {
      switch (sortBy) {
        case "name-asc":
          return a.eventName.localeCompare(b.eventName);
        case "name-desc":
          return b.eventName.localeCompare(a.eventName);
        case "date":
          return (b.eventDate || "").localeCompare(a.eventDate || "");
        case "updated":
          return new Date(b.updatedAt) - new Date(a.updatedAt);
        case "oldest":
          return new Date(a.createdAt) - new Date(b.createdAt);
        case "recent-created":
          return new Date(b.createdAt) - new Date(a.createdAt);
        case "latest":
        default:
          return new Date(b.createdAt) - new Date(a.createdAt);
      }
    });
  };

  const filteredEvents = useMemo(
    () => applyFiltersAndSort(events),
    [events, searchQuery, filterBy, sortBy]
  );

  const eventsByStudio = useMemo(() => {
    if (!platformAdmin) return null;

    const groups = new Map();

    filteredEvents.forEach((event) => {
      const studio = event.studioId;
      const studioKey = studio?._id || studio || "unknown";
      const studioName = studio?.studioName || "Unassigned Studio";

      if (!groups.has(String(studioKey))) {
        groups.set(String(studioKey), { studioId: studioKey, studioName, events: [] });
      }
      groups.get(String(studioKey)).events.push(event);
    });

    return Array.from(groups.values());
  }, [filteredEvents, platformAdmin]);

  const renderEventCard = (event, i) => (
    <div
      key={event._id}
      className={`relative rounded-2xl p-6 card-premium photo-reveal overflow-hidden group flex flex-col justify-between transition-colors duration-500 ${
        isDark ? "gradient-border bg-noir-800/40" : "bg-white border border-brand-200/60 card-shadow"
      }`}
      style={{ animationDelay: `${i * 80}ms` }}
    >
      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-champagne-500/0 via-champagne-500/50 to-champagne-500/0 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
      <div className="space-y-4">
        <div className="flex justify-between items-start gap-2">
          <h2 className={`text-xl font-display tracking-tight leading-tight line-clamp-1 group-hover:text-champagne-500 transition-colors ${isDark ? "text-white" : "text-brand-900"}`}>
            {event.eventName}
          </h2>
          <Badge variant="accent" className="shrink-0 text-[10px]">
            {folderCounts[event._id] ?? 0} folders · {photoCounts[event._id] ?? 0} photos
          </Badge>
        </div>

        {(event.brideName || event.groomName) && (
          <p className="text-xs text-brand-500">
            {event.brideName && event.groomName
              ? `${event.brideName} & ${event.groomName}`
              : event.brideName || event.groomName}
          </p>
        )}

        {event.eventDescription && (
          <p className="text-brand-500 text-xs line-clamp-2 leading-relaxed">{event.eventDescription}</p>
        )}

        <div className="space-y-2 border-t border-brand-100 pt-3 text-xs text-brand-600">
          <div className="flex items-center gap-2">
            <svg className="w-4 h-4 text-brand-400 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <span>{event.eventDate || "No Date Configured"}</span>
          </div>
          <div className="flex items-center gap-2">
            <svg className="w-4 h-4 text-brand-400 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            <span className="truncate">{event.eventLocation || "No Location Specified"}</span>
          </div>
          {event.eventHallName && (
            <div className="flex items-center gap-2">
              <svg className="w-4 h-4 text-brand-400 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 21h19.5m-18-18v18m10.5-18v18m6-13.5V21M6.75 6.75h.75m-.75 3h.75m-.75 3h.75m3-6h.75m-.75 3h.75m-.75 3h.75M6.75 21v-3.375c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21M3 3h12m-.75 4.5H21m-3.75 3.75h.008v.008H17.25v-.008z" />
              </svg>
              <span className="truncate">{event.eventHallName}</span>
            </div>
          )}
        </div>
      </div>

      <div className="mt-6 pt-4 border-t border-brand-100 grid grid-cols-2 gap-2">
        {canManageEventGalleries(user) && (
          <Button variant="accent" size="sm" className="col-span-2" onClick={() => navigate(`/events/${event._id}/folders`)}>
            Manage Folders
          </Button>
        )}
        {canManageEventGalleries(user) && (
          <Button
            variant="ghost"
            size="sm"
            className="col-span-2 border border-brand-200"
            onClick={() => setSelectedQR(event)}
          >
            Share Portal (QR Code)
          </Button>
        )}
        {canDeleteEvents(user) && (
          <button
            onClick={() => setDeletingEventId(event._id)}
            className="text-red-500 hover:text-red-700 font-semibold text-[10px] mt-2 col-span-2 text-center transition cursor-pointer"
          >
            Delete Event Gallery
          </button>
        )}
      </div>
    </div>
  );

  const handleStudioFilter = (studioId) => {
    if (studioId) {
      setSearchParams({ studioId });
    } else {
      setSearchParams({});
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-brand-900 tracking-tight">
              {platformAdmin ? "Events by Studio" : "Hosted Events"}
            </h1>
            <p className="text-brand-500 text-sm mt-1">
              {platformAdmin
                ? "View events organized under each photography studio. No unassigned events are shown."
                : "Curate and manage access credentials for your active galleries."}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full sm:w-auto">
            {platformAdmin && (
              <select
                value={selectedStudioId}
                onChange={(e) => handleStudioFilter(e.target.value)}
                className="bg-white border border-brand-200 rounded-xl px-3 py-2.5 text-xs text-brand-700 focus:outline-none focus:ring-2 focus:ring-accent-400/50"
              >
                <option value="">All Studios</option>
                {studios.map((studio) => (
                  <option key={studio._id} value={studio._id}>
                    {studio.studioName}
                  </option>
                ))}
              </select>
            )}
            <div className="relative w-full sm:w-56">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-brand-400">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </span>
              <input
                type="text"
                placeholder="Search events..."
                className="w-full bg-white border border-brand-200 rounded-xl pl-9 pr-4 py-2.5 text-xs focus:outline-none focus:ring-2 focus:ring-accent-400/50 focus:border-accent-400 transition-shadow"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <select
              value={filterBy}
              onChange={(e) => setFilterBy(e.target.value)}
              className="bg-white border border-brand-200 rounded-xl px-3 py-2.5 text-xs text-brand-700 focus:outline-none focus:ring-2 focus:ring-accent-400/50"
            >
              <option value="latest">Latest Events</option>
              <option value="oldest">Oldest Events</option>
              <option value="upcoming">Upcoming Events</option>
              <option value="completed">Completed Events</option>
              <option value="recent-created">Recently Created</option>
            </select>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="bg-white border border-brand-200 rounded-xl px-3 py-2.5 text-xs text-brand-700 focus:outline-none focus:ring-2 focus:ring-accent-400/50"
            >
              <option value="latest">Sort: Created (Newest)</option>
              <option value="name-asc">Sort: Name (A-Z)</option>
              <option value="name-desc">Sort: Name (Z-A)</option>
              <option value="date">Sort: Event Date</option>
              <option value="updated">Sort: Recently Updated</option>
            </select>
            {canCreateEvents(user) && (
              <Button variant="accent" shine onClick={() => navigate("/create-event")} className="shrink-0">
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                </svg>
                Create Event
              </Button>
            )}
          </div>
        </div>

        {loading ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-white border border-brand-200/80 rounded-2xl p-6 space-y-4 animate-pulse">
                <div className="h-6 bg-brand-200 rounded w-2/3"></div>
                <div className="h-4 bg-brand-200 rounded w-1/2"></div>
                <div className="h-10 bg-brand-200 rounded mt-6"></div>
              </div>
            ))}
          </div>
        ) : filteredEvents.length === 0 ? (
          <EmptyState
            icon={
              <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            }
            title="No events found"
            description={
              platformAdmin
                ? searchQuery || selectedStudioId
                  ? "No studio events match your filters."
                  : "No events have been created under any studio yet."
                : searchQuery
                  ? "No events match your search term. Try a different query."
                  : "Register a new event gallery to get started."
            }
            action={
              canCreateEvents(user) && !searchQuery && (
                <Button variant="accent" onClick={() => navigate("/create-event")}>
                  Register Event
                </Button>
              )
            }
          />
        ) : platformAdmin ? (
          <div className="space-y-10">
            {eventsByStudio.map((group) => (
              <section key={group.studioId} className="space-y-4">
                <div className="flex items-center justify-between gap-4 border-b border-brand-100 pb-3">
                  <div>
                    <h2 className="text-xl font-display text-brand-900">{group.studioName}</h2>
                    <p className="text-xs text-brand-500 mt-0.5">
                      {group.events.length} event{group.events.length !== 1 ? "s" : ""} under this studio
                    </p>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="border border-brand-200"
                    onClick={() => handleStudioFilter(String(group.studioId))}
                  >
                    Filter Studio
                  </Button>
                </div>
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {group.events.map((event, i) => renderEventCard(event, i))}
                </div>
              </section>
            ))}
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredEvents.map((event, i) => renderEventCard(event, i))}
          </div>
        )}
      </div>

      {selectedQR && (
        <Modal maxWidth="max-w-md">
          <Modal.Body>
            <div className="text-center space-y-2">
              <h2 className="text-2xl font-bold text-brand-900 tracking-tight">Share Guest Access</h2>
              <p className="text-brand-500 text-sm">Scan QR or share the URL below for guests to browse folders and find photos</p>
            </div>

            <div className="bg-brand-50 border border-brand-200/60 rounded-xl p-4 space-y-1">
              <div className="text-xs text-brand-400 font-semibold uppercase tracking-wider">Event</div>
              <div className="font-bold text-brand-800 truncate">{selectedQR.eventName}</div>
            </div>

            <div className="flex flex-col items-center justify-center p-4 border border-dashed border-brand-200 rounded-xl bg-brand-50/50 space-y-3">
              {selectedQR.qrCodeUrl ? (
                <>
                  <img
                    src={selectedQR.qrCodeUrl}
                    alt="QR Code"
                    className="w-48 h-48 object-contain bg-white p-2 rounded-lg border border-brand-100 card-shadow"
                  />
                  <a
                    href={selectedQR.qrCodeUrl}
                    download={`${selectedQR.eventName}-QR.png`}
                    className="text-xs font-semibold text-accent-600 hover:text-accent-500 transition flex items-center"
                  >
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
                  value={`http://localhost:5173/event/${selectedQR._id}`}
                  className="flex-1 bg-brand-50 border border-brand-200 rounded-xl px-3 py-2 text-xs text-brand-600 focus:outline-none"
                />
                <Button variant="secondary" size="sm" onClick={() => copyToClipboard(selectedQR._id)}>
                  {copied ? "Copied" : "Copy"}
                </Button>
              </div>
            </div>

            <Button variant="accent" className="w-full" onClick={() => setSelectedQR(null)}>
              Close Panel
            </Button>
          </Modal.Body>
        </Modal>
      )}

      {deletingEventId && (
        <Modal maxWidth="max-w-sm">
          <Modal.Body className="text-center">
            <div className="w-12 h-12 rounded-full bg-red-50 text-red-600 flex items-center justify-center mx-auto border border-red-100">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>

            <div className="space-y-2">
              <h3 className="text-xl font-bold text-brand-900">Delete Event Gallery?</h3>
              <p className="text-brand-500 text-xs leading-relaxed">
                Are you sure you want to delete this event? All associated photos and facial indices will be permanently removed. This action cannot be undone.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <Button variant="secondary" onClick={() => setDeletingEventId(null)}>
                Cancel
              </Button>
              <Button variant="danger" onClick={handleDelete}>
                Delete Permanently
              </Button>
            </div>
          </Modal.Body>
        </Modal>
      )}
    </DashboardLayout>
  );
}

export default EventList;
