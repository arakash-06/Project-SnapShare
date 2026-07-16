import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getDashboardStats } from "../services/userService";
import { getEvents } from "../services/eventService";
import { useAuth } from "../context/AuthContext";
import { isPlatformAdmin, isManager, isStaff, canCreateEvents, getRoleLabel } from "../services/authService";
import DashboardLayout from "../layouts/DashboardLayout";
import Button from "../components/ui/Button";
import Card from "../components/ui/Card";
import useCountUp from "../hooks/useCountUp";
import { useTheme } from "../context/ThemeContext";
import { useStudio } from "../context/StudioContext";

function StatCell({ label, value, icon, loading }) {
  const animated = useCountUp(value, 1400, 0, !loading);
  const { theme } = useTheme();
  const isDark = theme === "dark";

  return (
    <div className={`rounded-2xl p-5 card-premium group relative overflow-hidden transition-colors duration-500 ${
      isDark ? "gradient-border bg-noir-800/40" : "bg-white border border-brand-200/60 card-shadow"
    }`}>
      <div className="absolute top-0 right-0 w-20 h-20 bg-champagne-500/5 rounded-full -translate-y-1/2 translate-x-1/2 group-hover:scale-[2] transition-transform duration-700" />
      <div className="flex items-start justify-between relative">
        <div>
          <p className={`text-[10px] font-semibold uppercase tracking-wider ${isDark ? "text-white/40" : "text-brand-400"}`}>{label}</p>
          <p className={`text-3xl font-bold mt-2 tabular-nums ${isDark ? "text-white" : "text-brand-900"}`}>
            {loading ? "—" : animated.toLocaleString()}
          </p>
        </div>
        <div className="w-10 h-10 rounded-xl bg-champagne-500/10 border border-champagne-500/20 flex items-center justify-center text-champagne-600 group-hover:scale-110 transition-transform">
          {icon}
        </div>
      </div>
    </div>
  );
}

function Dashboard() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { studioName } = useStudio();
  const [events, setEvents] = useState([]);
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);
  const platformAdmin = isPlatformAdmin(user);
  const manager = isManager(user);
  const staff = isStaff(user);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      const [statsRes, eventsRes] = await Promise.all([
        getDashboardStats(),
        getEvents(),
      ]);

      if (statsRes.data?.success) setStats(statsRes.data.stats);
      if (eventsRes.data?.success) setEvents(eventsRes.data.events || []);
    } catch (error) {
      console.error("Error loading dashboard:", error);
    } finally {
      setLoading(false);
    }
  };

  const formattedDate = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });

  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
  const firstName = user?.name?.split(" ")[0] || "Host";
  const dashboardTitle = !platformAdmin && studioName ? studioName : firstName;

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="grid lg:grid-cols-3 gap-4">
          <div className="lg:col-span-2 relative rounded-2xl overflow-hidden bg-noir-900 text-white p-8 md:p-10 animate-fade-up premium-shadow">
            <div className="absolute inset-0 bg-gradient-to-br from-champagne-500/10 via-transparent to-rose-gold/5" />
            <div className="absolute top-0 right-0 w-64 h-64 bg-champagne-500/5 rounded-full blur-3xl animate-pulse-glow" />
            <div className="relative">
              <p className="text-champagne-500/70 text-xs uppercase tracking-[0.2em]">{formattedDate}</p>
              <h1 className="font-display text-4xl md:text-5xl font-light mt-2">
                {greeting}, <span className="italic text-gradient-champagne">{dashboardTitle}.</span>
              </h1>
              {!platformAdmin && studioName && (
                <p className="text-champagne-500/60 text-xs uppercase tracking-[0.15em] mt-2">
                  {user?.name} · {getRoleLabel(user?.role)}
                </p>
              )}
              <p className="text-white/40 mt-3 text-sm max-w-md">
                {platformAdmin
                  ? "Monitor studios, subscriptions, and platform-wide analytics across SnapShare."
                  : manager
                    ? "Manage your assigned events, staff, and photo uploads for your studio."
                    : staff
                      ? "View your assigned events, upload photos, and manage gallery deliveries."
                      : "Manage your event galleries, organize folders, upload photos, and share QR access with guests."}
              </p>
              <div className="flex flex-wrap gap-3 mt-6">
                {canCreateEvents(user) && (
                  <Button variant="accent" size="md" shine onClick={() => navigate("/create-event")}>
                    + Register New Event
                  </Button>
                )}
                {platformAdmin && (
                  <Button variant="accent" size="md" shine onClick={() => navigate("/studios")}>
                    Manage Studios
                  </Button>
                )}
                {platformAdmin && (
                  <Button variant="secondary" size="md" onClick={() => navigate("/events")}>
                    Events Overview
                  </Button>
                )}
              </div>
            </div>
          </div>

          <div className="grid grid-rows-2 gap-4 animate-fade-up delay-200">
            {platformAdmin ? (
              <>
                <StatCell
                  label="Studios"
                  value={stats.studios ?? 0}
                  loading={loading}
                  icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M2.25 21h19.5m-18-18v18m10.5-18v18m6-13.5V21M6.75 6.75h.75m-.75 3h.75m-.75 3h.75m3-6h.75m-.75 3h.75m-.75 3h.75M6.75 21v-3.375c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21M3 3h12m-.75 4.5H21m-3.75 3.75h.008v.008H17.25v-.008z" /></svg>}
                />
                <StatCell
                  label="Studio Owners"
                  value={stats.studioOwners ?? 0}
                  loading={loading}
                  icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0" /></svg>}
                />
              </>
            ) : manager ? (
              <>
                <StatCell
                  label="Assigned Events"
                  value={stats.events ?? 0}
                  loading={loading}
                  icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>}
                />
                <StatCell
                  label="Assigned Staff"
                  value={stats.assignedStaff ?? stats.staff ?? 0}
                  loading={loading}
                  icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M18 18.72a9.094 9.094 0 003.741-.479 3 3 0 00-4.682-2.72m.94 3.198a.001.001 0 00-.021 0l-.008-.002A9.086 9.086 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" /></svg>}
                />
              </>
            ) : staff ? (
              <>
                <StatCell
                  label="Assigned Events"
                  value={stats.events ?? 0}
                  loading={loading}
                  icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>}
                />
                <StatCell
                  label="Today's Uploads"
                  value={stats.todayUploads ?? 0}
                  loading={loading}
                  icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" /></svg>}
                />
              </>
            ) : (
              <>
                <StatCell
                  label="Events"
                  value={stats.events ?? 0}
                  loading={loading}
                  icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>}
                />
                <StatCell
                  label="Photos"
                  value={stats.photos ?? 0}
                  loading={loading}
                  icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>}
                />
              </>
            )}
          </div>
        </div>

        <div className={`grid gap-4 animate-fade-up delay-300 ${platformAdmin ? "sm:grid-cols-2 lg:grid-cols-4" : "sm:grid-cols-3"}`}>
          {platformAdmin && (
            <>
              <StatCell
                label="Total Events"
                value={stats.events ?? 0}
                loading={loading}
                icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>}
              />
              <StatCell
                label="Total Photos"
                value={stats.photos ?? 0}
                loading={loading}
                icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>}
              />
              <StatCell
                label="Clients"
                value={stats.clients ?? 0}
                loading={loading}
                icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0" /></svg>}
              />
              <StatCell
                label="Storage Used"
                value={stats.storageUsed ?? stats.photos ?? 0}
                loading={loading}
                icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M20.25 6.375c0 2.278-3.694 4.125-8.25 4.125S3.75 8.653 3.75 6.375m16.5 0c0-2.278-3.694-4.125-8.25-4.125S3.75 4.097 3.75 6.375m16.5 0v11.25c0 2.278-3.694 4.125-8.25 4.125s-8.25-1.847-8.25-4.125V6.375" /></svg>}
              />
            </>
          )}
          {!platformAdmin && (
            <StatCell
              label="Photos"
              value={stats.photos ?? 0}
              loading={loading}
              icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>}
            />
          )}
          {!staff && (
          <StatCell
            label="Managers"
            value={stats.managers ?? 0}
            loading={loading}
            icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z" /></svg>}
          />
          )}
          {!manager && !staff && (
          <StatCell
            label="Staff"
            value={stats.staff ?? 0}
            loading={loading}
            icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M18 18.72a9.094 9.094 0 003.741-.479 3 3 0 00-4.682-2.72m.94 3.198a.001.001 0 00-.021 0l-.008-.002A9.086 9.086 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" /><path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0" /></svg>}
          />
          )}
        </div>

        <Card padding={false} className="animate-fade-up delay-400">
          <div className="px-6 py-5 border-b border-brand-100 flex items-center justify-between">
            <div>
              <h3 className="font-display text-xl text-brand-900">
                {platformAdmin ? "Recent Studio Events" : "Recent Galleries"}
              </h3>
              <p className="text-brand-400 text-xs mt-0.5">
                {platformAdmin ? "Latest events across all studios" : "Your latest event collections"}
              </p>
            </div>
            <button onClick={() => navigate("/events")} className="text-xs font-semibold text-champagne-600 hover:text-champagne-500 transition">
              View all →
            </button>
          </div>

          {loading ? (
            <div className="p-8 space-y-3">
              {[1, 2, 3].map((i) => <div key={i} className="skeleton h-12 w-full" />)}
            </div>
          ) : events.length === 0 ? (
            <div className="p-12 text-center">
              <p className="font-display text-2xl text-brand-400">No events yet</p>
              <p className="text-brand-500 text-sm mt-2">
                {platformAdmin
                  ? "Events will appear here once studios create them."
                  : "Create your first gallery to get started."}
              </p>
              {canCreateEvents(user) && (
                <Button variant="light" className="mt-4" onClick={() => navigate("/create-event")}>Create Event</Button>
              )}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="text-[10px] uppercase tracking-wider text-brand-400 border-b border-brand-100">
                    {platformAdmin && <th className="px-6 py-3 font-semibold">Studio</th>}
                    <th className="px-6 py-3 font-semibold">Event</th>
                    <th className="px-6 py-3 font-semibold">Date</th>
                    <th className="px-6 py-3 font-semibold">Location</th>
                    <th className="px-6 py-3 font-semibold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {events.slice(0, 5).map((event, i) => (
                    <tr
                      key={event._id}
                      className="border-b border-brand-50 hover:bg-champagne-500/5 transition-colors duration-200 photo-reveal"
                      style={{ animationDelay: `${i * 60}ms` }}
                    >
                      {platformAdmin && (
                        <td className="px-6 py-4 text-brand-600 text-sm">
                          {event.studioId?.studioName || "—"}
                        </td>
                      )}
                      <td className="px-6 py-4 font-semibold text-brand-900">{event.eventName}</td>
                      <td className="px-6 py-4 text-brand-500 text-sm">{event.eventDate || "—"}</td>
                      <td className="px-6 py-4 text-brand-500 text-sm">{event.eventLocation || "—"}</td>
                      <td className="px-6 py-4 text-right">
                        {!platformAdmin ? (
                          <Button variant="accent" size="sm" onClick={() => navigate(`/events/${event._id}/folders`)}>
                            Manage
                          </Button>
                        ) : (
                          <span className="text-xs text-brand-400">Read-only</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </div>
    </DashboardLayout>
  );
}

export default Dashboard;
