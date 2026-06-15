import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getEventById } from "../services/eventService";

function EventPage() {
  const { eventId } = useParams();
  const navigate = useNavigate();
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchEvent = async () => {
      try {
        setLoading(true);
        const res = await getEventById(eventId);
        if (res.data && res.data.success) {
          setEvent(res.data.event);
        }
      } catch (err) {
        console.error("Error loading event:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchEvent();
  }, [eventId]);

  return (
    <div className="min-h-screen bg-zinc-50 flex flex-col justify-center items-center p-6 text-zinc-900 selection:bg-zinc-900 selection:text-white">
      {/* Brand Header */}
      <div className="flex items-center gap-2 mb-10">
        <span className="p-1.5 bg-zinc-900 text-white rounded-lg flex items-center justify-center">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
        </span>
        <span className="font-bold tracking-tight text-lg">SnapShare</span>
      </div>

      {/* Main card */}
      <div className="max-w-md w-full bg-white border border-zinc-200/80 rounded-2xl shadow-xl p-8 space-y-6">
        {loading ? (
          <div className="space-y-4 animate-pulse">
            <div className="h-6 bg-zinc-200 rounded w-3/4 mx-auto"></div>
            <div className="h-4 bg-zinc-200 rounded w-1/2 mx-auto"></div>
            <div className="h-12 bg-zinc-200 rounded mt-6"></div>
          </div>
        ) : !event ? (
          <div className="text-center space-y-3">
            <span className="text-3xl">⚠️</span>
            <h2 className="text-xl font-bold text-zinc-800">Event Not Found</h2>
            <p className="text-zinc-500 text-sm">The event link you followed is invalid or has been deactivated.</p>
            <button
              onClick={() => navigate("/")}
              className="mt-4 text-xs font-semibold text-zinc-900 hover:underline cursor-pointer"
            >
              Back to Home
            </button>
          </div>
        ) : (
          <>
            <div className="text-center space-y-2">
              <span className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">Welcome Guest</span>
              <h1 className="font-serif text-3xl font-bold text-zinc-950 tracking-tight leading-tight">{event.eventName}</h1>
              {event.eventDescription && (
                <p className="text-zinc-500 text-xs leading-relaxed max-w-xs mx-auto">{event.eventDescription}</p>
              )}
            </div>

            <div className="border-t border-b border-zinc-100 py-4 space-y-2.5 text-xs text-zinc-600">
              <div className="flex items-center gap-2.5 justify-center">
                <svg className="w-4 h-4 text-zinc-400" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                <span>{event.eventDate || "No Date Set"}</span>
              </div>
              <div className="flex items-center gap-2.5 justify-center">
                <svg className="w-4 h-4 text-zinc-400" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                <span>{event.eventLocation || "No Location Specified"}</span>
              </div>
            </div>

            <div className="space-y-3">
              <button
                onClick={() => navigate(`/find-my-photos/${eventId}`)}
                className="w-full bg-zinc-900 hover:bg-zinc-800 text-white font-semibold py-3.5 rounded-xl transition duration-200 shadow-sm flex items-center justify-center gap-2 cursor-pointer"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
                </svg>
                Find My Photos
              </button>
            </div>
          </>
        )}
      </div>

      <footer className="mt-16 text-center text-[10px] text-zinc-400">
        Powered by SnapShare Secure Photo Discovery
      </footer>
    </div>
  );
}

export default EventPage;