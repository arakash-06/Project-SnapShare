import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getEventById } from "../services/eventService";
import { getFoldersByEvent } from "../services/folderService";
import BrandLogo from "../components/ui/BrandLogo";
import Button from "../components/ui/Button";
import Badge from "../components/ui/Badge";
import Spotlight from "../components/ui/Spotlight";
import PageWrapper from "../components/ui/PageWrapper";
import { useTheme } from "../context/ThemeContext";

function EventPage() {
  const { eventId } = useParams();
  const navigate = useNavigate();
  const { theme } = useTheme();
  const isDark = theme === "dark";

  const [event, setEvent] = useState(null);
  const [folders, setFolders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [eventRes, foldersRes] = await Promise.all([
          getEventById(eventId),
          getFoldersByEvent(eventId),
        ]);

        if (eventRes.data?.success) setEvent(eventRes.data.event);
        if (foldersRes.data?.success) setFolders(foldersRes.data.folders || []);
      } catch (err) {
        console.error("Error loading event:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [eventId]);

  const coupleName =
    event?.brideName && event?.groomName
      ? `${event.brideName} & ${event.groomName}`
      : event?.brideName || event?.groomName || null;

  return (
    <PageWrapper>
      <Spotlight className="min-h-screen hero-premium flex flex-col items-center p-6 relative overflow-hidden">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-accent-200/30 rounded-full blur-3xl animate-pulse-glow pointer-events-none" />
        <div className="absolute bottom-1/4 right-1/4 w-64 h-64 bg-rose-gold/10 rounded-full blur-3xl animate-float-slow pointer-events-none" />

        <div className="mb-8 animate-fade-down relative z-10">
          <BrandLogo />
        </div>

        <div className="w-full max-w-3xl relative z-10 space-y-8">
          {loading ? (
            <div className="gradient-border rounded-3xl p-8 md:p-10 premium-shadow bg-white/90 backdrop-blur-xl space-y-4">
              <div className="skeleton h-8 w-3/4 mx-auto" />
              <div className="skeleton h-4 w-1/2 mx-auto" />
              <div className="grid grid-cols-2 gap-4 mt-6">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="skeleton h-24 rounded-2xl" />
                ))}
              </div>
            </div>
          ) : !event ? (
            <div className="gradient-border rounded-3xl p-8 md:p-10 max-w-md mx-auto premium-shadow bg-white/90 backdrop-blur-xl text-center space-y-4 animate-bounce-in">
              <div className="w-14 h-14 rounded-2xl bg-red-50 border border-red-100 flex items-center justify-center mx-auto text-red-500">
                <svg className="w-7 h-7" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
                </svg>
              </div>
              <h2 className="font-display text-2xl text-brand-900">Event Not Found</h2>
              <p className="text-brand-500 text-sm">This link is invalid or has expired.</p>
              <Button variant="secondary" size="sm" onClick={() => navigate("/")}>Back to Home</Button>
            </div>
          ) : (
            <>
              {/* Event Header */}
              <div className="gradient-border rounded-3xl p-8 md:p-10 premium-shadow bg-white/90 backdrop-blur-xl animate-scale-in text-center space-y-4">
                <span className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.2em] text-accent-600">
                  <span className="w-1 h-1 rounded-full bg-accent-500 animate-pulse" />
                  You're invited
                </span>

                {coupleName && (
                  <p className="font-display text-lg text-accent-600 animate-fade-up">{coupleName}</p>
                )}

                <h1 className="font-display text-4xl md:text-5xl font-light text-brand-900 leading-tight animate-fade-up delay-100">
                  {event.eventName}
                </h1>

                {event.eventDescription && (
                  <p className="text-brand-500 text-sm leading-relaxed max-w-md mx-auto animate-fade-up delay-150">
                    {event.eventDescription}
                  </p>
                )}

                <div className="flex flex-wrap items-center justify-center gap-4 pt-2 text-sm text-brand-600 animate-fade-up delay-200">
                  {event.eventDate && (
                    <div className="flex items-center gap-2">
                      <svg className="w-4 h-4 text-accent-500" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                      {event.eventDate}
                    </div>
                  )}
                  {event.eventLocation && (
                    <div className="flex items-center gap-2">
                      <svg className="w-4 h-4 text-accent-500" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z" />
                      </svg>
                      {event.eventLocation}
                    </div>
                  )}
                  {event.eventHallName && (
                    <div className="flex items-center gap-2">
                      <svg className="w-4 h-4 text-accent-500" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 21h19.5m-18-18v18m10.5-18v18m6-13.5V21M6.75 6.75h.75m-.75 3h.75m-.75 3h.75m3-6h.75m-.75 3h.75m-.75 3h.75M6.75 21v-3.375c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21M3 3h12m-.75 4.5H21m-3.75 3.75h.008v.008H17.25v-.008z" />
                      </svg>
                      {event.eventHallName}
                    </div>
                  )}
                </div>

                <div className="pt-4 animate-fade-up delay-300">
                  <Button variant="accent" size="md" shine onClick={() => navigate(`/find-my-photos/${eventId}`)}>
                    <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
                    </svg>
                    Find My Photos
                  </Button>
                </div>
              </div>

              {/* Folders Grid */}
              <div className="animate-fade-up delay-400">
                <h2 className="font-display text-2xl text-brand-900 text-center mb-6">Browse Albums</h2>

                {folders.length === 0 ? (
                  <div className="text-center py-12 rounded-2xl border border-dashed border-brand-200 bg-white/60 backdrop-blur-sm">
                    <p className="text-brand-500 text-sm">Photos will appear here once albums are added.</p>
                  </div>
                ) : (
                  <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {folders.map((folder, i) => (
                      <button
                        key={folder._id}
                        onClick={() => navigate(`/event/${eventId}/folder/${folder._id}`)}
                        className={`text-left rounded-2xl p-5 card-premium photo-reveal overflow-hidden group transition-all duration-300 hover:scale-[1.02] cursor-pointer ${
                          isDark ? "gradient-border bg-noir-800/40" : "bg-white/90 backdrop-blur-sm border border-brand-200/60 card-shadow"
                        }`}
                        style={{ animationDelay: `${i * 60}ms` }}
                      >
                        <div className="flex items-start justify-between gap-2 mb-3">
                          <div className="w-10 h-10 rounded-xl bg-accent-400/10 border border-accent-400/20 flex items-center justify-center text-accent-600">
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
                            </svg>
                          </div>
                          <Badge variant="accent" className="text-[10px]">
                            {folder.photoCount ?? 0} photos
                          </Badge>
                        </div>
                        <h3 className={`text-lg font-display tracking-tight group-hover:text-champagne-500 transition-colors ${isDark ? "text-white" : "text-brand-900"}`}>
                          {folder.folderName}
                        </h3>
                        <p className="text-xs text-brand-400 mt-2 flex items-center gap-1">
                          View Gallery
                          <svg className="w-3 h-3 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
                          </svg>
                        </p>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}
        </div>

        <p className="mt-12 text-[10px] text-brand-400 uppercase tracking-[0.2em] relative z-10 animate-fade-up delay-500">
          SnapShare Studio · Secure Photo Discovery
        </p>
      </Spotlight>
    </PageWrapper>
  );
}

export default EventPage;
