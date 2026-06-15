import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getEvents } from "../services/eventService";
import axios from "axios";
import DashboardLayout from "../layouts/DashboardLayout";

function Dashboard() {
  const navigate = useNavigate();
  const [events, setEvents] = useState([]);
  const [totalPhotos, setTotalPhotos] = useState(0);
  const [totalFaces, setTotalFaces] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      const response = await getEvents();
      const eventsList = response.data.events || [];
      setEvents(eventsList);

      let photoCount = 0;
      let faceCount = 0;

      // Fetch photos for each event to aggregate total photos and faces indexed
      await Promise.all(
        eventsList.map(async (event) => {
          try {
            const photoRes = await axios.get(`http://localhost:5000/photos/event/${event._id}`);
            if (photoRes.data && photoRes.data.photos) {
              photoCount += photoRes.data.photos.length;
              // Sum embeddings length across all photos in the event
              photoRes.data.photos.forEach(photo => {
                if (photo.embeddings) {
                  faceCount += photo.embeddings.length;
                }
              });
            }
          } catch (err) {
            console.error(`Error loading photos for event ${event._id}:`, err);
          }
        })
      );

      setTotalPhotos(photoCount);
      setTotalFaces(faceCount);
    } catch (error) {
      console.error("Error loading dashboard events:", error);
    } finally {
      setLoading(false);
    }
  };

  const formattedDate = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Welcome Section */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-zinc-900 tracking-tight">Console Overview</h1>
            <p className="text-zinc-500 text-sm mt-1">{formattedDate}</p>
          </div>
          <button
            onClick={() => navigate("/create-event")}
            className="inline-flex items-center justify-center bg-zinc-900 hover:bg-zinc-800 text-white font-semibold px-4 py-2.5 rounded-lg text-sm transition shadow-sm cursor-pointer"
          >
            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
            </svg>
            Register Event
          </button>
        </div>

        {/* Statistics Cards */}
        {loading ? (
          <div className="grid md:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-white border border-zinc-200 rounded-2xl p-6 space-y-4 animate-pulse">
                <div className="h-4 bg-zinc-200 rounded w-1/3"></div>
                <div className="h-8 bg-zinc-200 rounded w-1/4"></div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid md:grid-cols-3 gap-6">
            <div className="bg-white border border-zinc-200/80 rounded-2xl p-6 shadow-xs relative overflow-hidden">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">Total Hosted Events</span>
                <span className="text-zinc-400 bg-zinc-50 p-2 rounded-lg border border-zinc-100">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5" />
                  </svg>
                </span>
              </div>
              <h2 className="text-4xl font-bold text-zinc-900 mt-4 tracking-tight">{events.length}</h2>
              <div className="mt-2 text-xs text-zinc-500 flex items-center">
                <span className="text-emerald-600 font-semibold mr-1">Active</span>
                <span>galleries hosted</span>
              </div>
            </div>

            <div className="bg-white border border-zinc-200/80 rounded-2xl p-6 shadow-xs relative overflow-hidden">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">Indexed Photos</span>
                <span className="text-zinc-400 bg-zinc-50 p-2 rounded-lg border border-zinc-100">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 001.5-1.5V6a1.5 1.5 0 00-1.5-1.5H3.75A1.5 1.5 0 002.25 6v12a1.5 1.5 0 001.5 1.5zm10.5-11.25h.008v.008h-.008V8.25zm.375 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z" />
                  </svg>
                </span>
              </div>
              <h2 className="text-4xl font-bold text-zinc-900 mt-4 tracking-tight">{totalPhotos}</h2>
              <div className="mt-2 text-xs text-zinc-500 flex items-center">
                <span className="text-zinc-600 font-semibold mr-1">Storage</span>
                <span>fully synchronized</span>
              </div>
            </div>

            <div className="bg-white border border-zinc-200/80 rounded-2xl p-6 shadow-xs relative overflow-hidden">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">Faces Indexed</span>
                <span className="text-zinc-400 bg-zinc-50 p-2 rounded-lg border border-zinc-100">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
                  </svg>
                </span>
              </div>
              <h2 className="text-4xl font-bold text-zinc-900 mt-4 tracking-tight">{totalFaces}</h2>
              <div className="mt-2 text-xs text-zinc-500 flex items-center">
                <span className="text-emerald-600 font-semibold mr-1">Vector DB</span>
                <span>indexing active</span>
              </div>
            </div>
          </div>
        )}

        {/* Recent Events Table */}
        <div className="bg-white border border-zinc-200/80 rounded-2xl shadow-xs overflow-hidden">
          <div className="px-6 py-5 border-b border-zinc-100 flex items-center justify-between bg-zinc-50/20">
            <div>
              <h3 className="font-bold text-zinc-900 text-lg">Recent Event Galleries</h3>
              <p className="text-zinc-500 text-xs mt-0.5">Quick access to upload media or view guest links</p>
            </div>
            <button
              onClick={() => navigate("/events")}
              className="text-xs font-semibold text-zinc-600 hover:text-zinc-900 transition"
            >
              View All Events
            </button>
          </div>

          <div className="overflow-x-auto">
            {loading ? (
              <div className="p-8 text-center text-zinc-400 text-sm">Loading events...</div>
            ) : events.length === 0 ? (
              <div className="p-12 text-center">
                <span className="text-4xl">📂</span>
                <h4 className="font-semibold text-zinc-800 mt-4">No events found</h4>
                <p className="text-zinc-500 text-sm mt-1 max-w-sm mx-auto">Create your first event gallery to start uploading photos and sharing memories.</p>
                <button
                  onClick={() => navigate("/create-event")}
                  className="mt-6 bg-zinc-900 hover:bg-zinc-800 text-white font-semibold text-xs px-4 py-2.5 rounded-lg transition"
                >
                  Create Event
                </button>
              </div>
            ) : (
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-zinc-50 border-b border-zinc-100 text-zinc-400 font-semibold text-xs uppercase tracking-wider">
                    <th className="px-6 py-4">Event Details</th>
                    <th className="px-6 py-4">Date</th>
                    <th className="px-6 py-4">Location</th>
                    <th className="px-6 py-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100 text-sm">
                  {events.slice(0, 5).map((event) => (
                    <tr key={event._id} className="hover:bg-zinc-50/50 transition-colors">
                      <td className="px-6 py-4">
                        <div>
                          <div className="font-semibold text-zinc-950">{event.eventName}</div>
                          {event.eventDescription && (
                            <div className="text-zinc-400 text-xs mt-0.5 truncate max-w-xs">{event.eventDescription}</div>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-zinc-600">{event.eventDate || "—"}</td>
                      <td className="px-6 py-4 text-zinc-600">{event.eventLocation || "—"}</td>
                      <td className="px-6 py-4 text-right">
                        <div className="inline-flex gap-2">
                          <button
                            onClick={() => navigate(`/upload-photos/${event._id}`)}
                            className="bg-white hover:bg-zinc-50 text-zinc-800 border border-zinc-200 px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer"
                          >
                            Upload
                          </button>
                          <button
                            onClick={() => navigate(`/gallery/${event._id}`)}
                            className="bg-zinc-900 hover:bg-zinc-800 text-white px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer"
                          >
                            Gallery
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}

export default Dashboard;