import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getEvents, deleteEvent } from "../services/eventService";
import axios from "axios";
import DashboardLayout from "../layouts/DashboardLayout";

function EventList() {
  const [events, setEvents] = useState([]);
  const [photoCounts, setPhotoCounts] = useState({});
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedQR, setSelectedQR] = useState(null);
  const [deletingEventId, setDeletingEventId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  const navigate = useNavigate();

  useEffect(() => {
    loadEvents();
  }, []);

  const loadEvents = async () => {
    try {
      setLoading(true);
      const response = await getEvents();
      const eventsList = response.data.events || [];
      setEvents(eventsList);

      // Fetch photo count for each event
      const counts = {};
      await Promise.all(
        eventsList.map(async (event) => {
          try {
            const photoRes = await axios.get(`http://localhost:5000/photos/event/${event._id}`);
            counts[event._id] = photoRes.data.photos ? photoRes.data.photos.length : 0;
          } catch (err) {
            counts[event._id] = 0;
          }
        })
      );
      setPhotoCounts(counts);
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

  // Filter events based on search query
  const filteredEvents = events.filter((event) => {
    const query = searchQuery.toLowerCase();
    return (
      event.eventName.toLowerCase().includes(query) ||
      (event.eventLocation && event.eventLocation.toLowerCase().includes(query))
    );
  });

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header and Search */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-zinc-900 tracking-tight">Hosted Events</h1>
            <p className="text-zinc-500 text-sm mt-1">Curate and manage access credentials for your active galleries.</p>
          </div>

          <div className="relative max-w-xs w-full sm:w-72">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-zinc-400">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </span>
            <input
              type="text"
              placeholder="Search event name or location..."
              className="w-full bg-white border border-zinc-200 rounded-xl pl-9 pr-4 py-2.5 text-xs focus:outline-none focus:ring-2 focus:ring-zinc-900 focus:border-zinc-900 transition-shadow"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>

        {/* Event Grid */}
        {loading ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-white border border-zinc-200/80 rounded-2xl p-6 space-y-4 animate-pulse">
                <div className="h-6 bg-zinc-200 rounded w-2/3"></div>
                <div className="h-4 bg-zinc-200 rounded w-1/2"></div>
                <div className="h-4 bg-zinc-200 rounded w-1/3"></div>
                <div className="h-10 bg-zinc-200 rounded mt-6"></div>
              </div>
            ))}
          </div>
        ) : filteredEvents.length === 0 ? (
          <div className="text-center py-16 bg-white border border-zinc-200/80 rounded-2xl shadow-2xs">
            <span className="text-4xl">🔍</span>
            <h3 className="font-semibold text-zinc-800 mt-4">No events found</h3>
            <p className="text-zinc-500 text-sm mt-1 max-w-xs mx-auto">
              {searchQuery ? "No events match your search term. Try a different query." : "Register a new event gallery to get started."}
            </p>
            {!searchQuery && (
              <button
                onClick={() => navigate("/create-event")}
                className="mt-6 bg-zinc-900 hover:bg-zinc-800 text-white font-semibold text-xs px-4 py-2.5 rounded-lg transition"
              >
                Register Event
              </button>
            )}
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredEvents.map((event) => (
              <div
                key={event._id}
                className="bg-white border border-zinc-200/80 rounded-2xl p-6 shadow-xs flex flex-col justify-between hover:border-zinc-300 hover:shadow-sm transition-all"
              >
                <div className="space-y-4">
                  <div className="flex justify-between items-start gap-2">
                    <h2 className="text-xl font-bold text-zinc-950 tracking-tight leading-tight line-clamp-1">{event.eventName}</h2>
                    <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-semibold bg-zinc-100 text-zinc-800 border border-zinc-200 shrink-0">
                      {photoCounts[event._id] !== undefined ? photoCounts[event._id] : 0} photos
                    </span>
                  </div>

                  {event.eventDescription && (
                    <p className="text-zinc-500 text-xs line-clamp-2 leading-relaxed">{event.eventDescription}</p>
                  )}

                  <div className="space-y-2 border-t border-zinc-100 pt-3 text-xs text-zinc-600">
                    <div className="flex items-center gap-2">
                      <svg className="w-4 h-4 text-zinc-400 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                      <span>{event.eventDate || "No Date Configured"}</span>
                    </div>

                    <div className="flex items-center gap-2">
                      <svg className="w-4 h-4 text-zinc-400 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                      </svg>
                      <span className="truncate">{event.eventLocation || "No Location Specified"}</span>
                    </div>
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-zinc-100 grid grid-cols-2 gap-2">
                  <button
                    onClick={() => navigate(`/upload-photos/${event._id}`)}
                    className="bg-white hover:bg-zinc-50 text-zinc-800 border border-zinc-200 px-3 py-2 rounded-lg text-xs font-semibold transition cursor-pointer text-center"
                  >
                    Upload Media
                  </button>

                  <button
                    onClick={() => navigate(`/gallery/${event._id}`)}
                    className="bg-zinc-900 hover:bg-zinc-800 text-white px-3 py-2 rounded-lg text-xs font-semibold transition cursor-pointer text-center"
                  >
                    View Gallery
                  </button>

                  <button
                    onClick={() => setSelectedQR(event)}
                    className="bg-zinc-50 hover:bg-zinc-100 text-zinc-700 border border-zinc-200/50 px-3 py-2 rounded-lg text-xs font-medium transition cursor-pointer col-span-2 text-center"
                  >
                    Share Portal (QR Code)
                  </button>
                  
                  <button
                    onClick={() => setDeletingEventId(event._id)}
                    className="text-red-500 hover:text-red-700 font-semibold text-[10px] mt-2 col-span-2 text-center transition cursor-pointer"
                  >
                    Delete Event Gallery
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* QR Details Modal */}
      {selectedQR && (
        <div className="fixed inset-0 bg-zinc-900/60 backdrop-blur-xs flex justify-center items-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl border border-zinc-200/50 max-w-md w-full overflow-hidden animate-fade-in p-6 md:p-8 space-y-6">
            <div className="text-center space-y-2">
              <h2 className="text-2xl font-bold text-zinc-900 tracking-tight">Share Guest Access</h2>
              <p className="text-zinc-500 text-sm">Scan QR or share the URL below for secure face-matching search</p>
            </div>

            <div className="bg-zinc-50 border border-zinc-200/60 rounded-xl p-4 space-y-1">
              <div className="text-xs text-zinc-400 font-semibold uppercase tracking-wider">Event</div>
              <div className="font-bold text-zinc-800 truncate">{selectedQR.eventName}</div>
            </div>

            <div className="flex flex-col items-center justify-center p-4 border border-dashed border-zinc-200 rounded-xl bg-zinc-50/50 space-y-3">
              {selectedQR.qrCodeUrl ? (
                <>
                  <img
                    src={selectedQR.qrCodeUrl}
                    alt="QR Code"
                    className="w-48 h-48 object-contain bg-white p-2 rounded-lg border border-zinc-100 shadow-2xs"
                  />
                  <a
                    href={selectedQR.qrCodeUrl}
                    download={`${selectedQR.eventName}-QR.png`}
                    className="text-xs font-semibold text-zinc-600 hover:text-zinc-900 transition flex items-center"
                  >
                    <svg className="w-4 h-4 mr-1.5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />
                    </svg>
                    Download QR Code Image
                  </a>
                </>
              ) : (
                <div className="text-zinc-400 text-xs">QR Code unavailable</div>
              )}
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">Guest Portal URL</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  readOnly
                  value={`http://localhost:5173/event/${selectedQR._id}`}
                  className="flex-1 bg-zinc-50 border border-zinc-200 rounded-xl px-3 py-2 text-xs text-zinc-600 focus:outline-none"
                />
                <button
                  onClick={() => copyToClipboard(selectedQR._id)}
                  className="bg-white border border-zinc-200 hover:bg-zinc-50 text-zinc-800 px-4 py-2 rounded-xl text-xs font-semibold transition shrink-0 cursor-pointer"
                >
                  {copied ? "Copied" : "Copy"}
                </button>
              </div>
            </div>

            <button
              onClick={() => setSelectedQR(null)}
              className="w-full bg-zinc-900 hover:bg-zinc-800 text-white font-semibold py-3 rounded-xl text-xs transition cursor-pointer text-center"
            >
              Close Panel
            </button>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deletingEventId && (
        <div className="fixed inset-0 bg-zinc-900/60 backdrop-blur-xs flex justify-center items-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl border border-zinc-200/50 max-w-sm w-full p-6 space-y-6 animate-fade-in text-center">
            <div className="w-12 h-12 rounded-full bg-red-50 text-red-600 flex items-center justify-center mx-auto border border-red-100">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>
            
            <div className="space-y-2">
              <h3 className="text-xl font-bold text-zinc-900">Delete Event Gallery?</h3>
              <p className="text-zinc-500 text-xs leading-relaxed">
                Are you sure you want to delete this event? All associated photos and facial indices will be permanently removed. This action cannot be undone.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => setDeletingEventId(null)}
                className="bg-white border border-zinc-200 hover:bg-zinc-50 text-zinc-800 font-semibold py-2.5 rounded-xl text-xs transition cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                className="bg-red-600 hover:bg-red-700 text-white font-semibold py-2.5 rounded-xl text-xs transition cursor-pointer"
              >
                Delete Permanently
              </button>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}

export default EventList;