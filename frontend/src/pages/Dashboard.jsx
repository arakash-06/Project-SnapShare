import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getDashboardStats } from "../services/userService";
import { getEvents } from "../services/eventService";
import { useAuth } from "../context/AuthContext";
import { isPlatformAdmin, isManager, isStaff, isClient, canCreateEvents, getRoleLabel } from "../services/authService";
import { getClientLeads, createClientLead } from "../services/leadService";
import { getPublicStudios } from "../services/studioService";
import DashboardLayout from "../layouts/DashboardLayout";
import Button from "../components/ui/Button";
import Card from "../components/ui/Card";
import Input from "../components/ui/Input";
import Badge from "../components/ui/Badge";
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

  // Client Specific States
  const [clientLeads, setClientLeads] = useState([]);
  const [studiosList, setStudiosList] = useState([]);
  const [selectedStudioId, setSelectedStudioId] = useState("");
  const [eventDate, setEventDate] = useState("");
  const [budget, setBudget] = useState("");
  const [notes, setNotes] = useState("");
  const [submittingInquiry, setSubmittingInquiry] = useState(false);
  const [inquirySuccess, setInquirySuccess] = useState(false);
  const [inquiryError, setInquiryError] = useState("");

  const platformAdmin = isPlatformAdmin(user);
  const manager = isManager(user);
  const staff = isStaff(user);
  const client = isClient(user);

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

  const loadClientDashboardData = async () => {
    try {
      setLoading(true);
      const [statsRes, eventsRes, leadsRes, studiosRes] = await Promise.all([
        getDashboardStats(),
        getEvents(),
        getClientLeads(),
        getPublicStudios(),
      ]);

      if (statsRes.data?.success) setStats(statsRes.data.stats);
      if (eventsRes.data?.success) setEvents(eventsRes.data.events || []);
      if (leadsRes.data?.success) setClientLeads(leadsRes.data.leads || []);
      if (studiosRes.data?.success) {
        const list = studiosRes.data.studios || [];
        setStudiosList(list);
        if (list.length > 0) setSelectedStudioId(list[0]._id);
      }
    } catch (error) {
      console.error("Error loading client dashboard:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (client) {
      loadClientDashboardData();
    } else {
      loadDashboardData();
    }
  }, [user]);

  const handleCreateClientInquiry = async (e) => {
    e.preventDefault();
    setInquiryError("");
    setInquirySuccess(false);

    if (!selectedStudioId) {
      setInquiryError("Please select a photography studio.");
      return;
    }

    try {
      setSubmittingInquiry(true);
      const res = await createClientLead({
        studioId: selectedStudioId,
        eventDate,
        budget: Number(budget) || 0,
        notes,
      });

      if (res.data?.success) {
        setInquirySuccess(true);
        setEventDate("");
        setBudget("");
        setNotes("");
        // Reload inquiries tracking
        const leadsRes = await getClientLeads();
        if (leadsRes.data?.success) setClientLeads(leadsRes.data.leads || []);
      } else {
        setInquiryError(res.data?.message || "Failed to submit inquiry.");
      }
    } catch (err) {
      setInquiryError(err.response?.data?.message || "An error occurred.");
    } finally {
      setSubmittingInquiry(false);
    }
  };

  const getStatusStep = (status) => {
    switch (status) {
      case "New Lead":
        return 1;
      case "Contacted":
      case "Proposal Sent":
      case "Negotiation":
        return 2;
      case "Booked":
      case "Completed":
        return 3;
      default:
        return 1;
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

  const renderClientDashboard = () => {
    return (
      <div className="space-y-6">
        {/* Banner */}
        <div className="relative rounded-2xl overflow-hidden bg-noir-900 text-white p-8 md:p-10 animate-fade-up premium-shadow">
          <div className="absolute inset-0 bg-gradient-to-br from-champagne-500/10 via-transparent to-rose-gold/5" />
          <div className="absolute top-0 right-0 w-64 h-64 bg-champagne-500/5 rounded-full blur-3xl" />
          <div className="relative">
            <p className="text-champagne-500/70 text-xs uppercase tracking-[0.2em]">{formattedDate}</p>
            <h1 className="font-display text-4xl md:text-5xl font-light mt-2">
              Welcome, <span className="italic text-gradient-champagne">{firstName}.</span>
            </h1>
            <p className="text-white/40 mt-2 text-sm">
              View your event photos, download memories, and check inquiry statuses.
            </p>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <StatCell
            label="Events Attended"
            value={stats.events ?? 0}
            loading={loading}
            icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>}
          />
          <StatCell
            label="Photos Collected"
            value={stats.photos ?? 0}
            loading={loading}
            icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 001.5-1.5V6a1.5 1.5 0 00-1.5-1.5H3.75A1.5 1.5 0 002.25 6v12a1.5 1.5 0 001.5 1.5zm10.5-11.25h.008v.008h-.008V8.25zm.375 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z" /></svg>}
          />
          <StatCell
            label="Inquiries Submitted"
            value={clientLeads.length}
            loading={loading}
            icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>}
          />
        </div>

        {/* main sections */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* Left block: Inquiries status & attended events */}
          <div className="lg:col-span-8 space-y-6">
            
            {/* Status Tracking */}
            <Card spacey>
              <h2 className="text-xl font-bold text-brand-900 tracking-tight">Your Inquiries & Bookings</h2>
              <p className="text-brand-500 text-xs">Real-time progress status of your inquiries updated by the studio owners.</p>
              
              {clientLeads.length === 0 ? (
                <div className="text-center py-10 bg-slate-50 border border-dashed border-brand-200 rounded-2xl">
                  <p className="text-sm text-brand-500">No active inquiries. Submit the form on the right to connect with a studio!</p>
                </div>
              ) : (
                <div className="space-y-6">
                  {clientLeads.map((lead) => {
                    const activeStep = getStatusStep(lead.status);
                    return (
                      <div key={lead._id} className="border border-brand-100 rounded-2xl p-5 space-y-4 bg-white shadow-sm hover:shadow transition duration-300">
                        <div className="flex justify-between items-start">
                          <div>
                            <h3 className="font-semibold text-brand-900 text-sm">
                              Inquiry with {lead.studioId?.studioName || "Studio"}
                            </h3>
                            <p className="text-[10px] text-brand-400 mt-0.5">Submitted on: {new Date(lead.createdAt).toLocaleDateString()}</p>
                          </div>
                          <Badge variant="accent" className="text-xs">
                            {lead.status === "New Lead" ? "Application Sent" : lead.status === "Contacted" ? "Contacted You" : lead.status}
                          </Badge>
                        </div>
                        {lead.notes && (
                          <p className="text-xs text-brand-500 bg-brand-50/50 p-2.5 rounded-xl border border-brand-100 italic">
                            "{lead.notes}"
                          </p>
                        )}
                        <div className="grid grid-cols-2 gap-4 text-xs text-brand-500">
                          {lead.eventDate && <p>📅 Event Date: <span className="font-semibold text-brand-800">{lead.eventDate}</span></p>}
                          {lead.budget > 0 && <p>💰 Budget: <span className="font-semibold text-brand-800">₹{lead.budget.toLocaleString("en-IN")}</span></p>}
                        </div>

                        {/* Visual Progress Stepper */}
                        <div className="pt-2">
                          <p className="text-[9px] font-semibold uppercase tracking-wider text-brand-400 mb-3">Status Tracking</p>
                          <div className="relative flex items-center justify-between w-full">
                            
                            {/* Connector Line */}
                            <div className="absolute left-0 right-0 top-1/2 -translate-y-1/2 h-1 bg-slate-100 -z-10 rounded" />
                            <div 
                              className="absolute left-0 top-1/2 -translate-y-1/2 h-1 bg-indigo-500 -z-10 rounded transition-all duration-500"
                              style={{ width: activeStep === 1 ? "0%" : activeStep === 2 ? "50%" : "100%" }}
                            />

                            {/* Step 1 */}
                            <div className="flex flex-col items-center">
                              <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs border-2 shadow transition ${
                                activeStep >= 1 ? "bg-indigo-600 border-indigo-600 text-white" : "bg-white border-slate-200 text-slate-400"
                              }`}>
                                1
                              </div>
                              <span className="text-[10px] mt-1.5 font-semibold text-brand-700">Application Sent</span>
                            </div>

                            {/* Step 2 */}
                            <div className="flex flex-col items-center">
                              <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs border-2 shadow transition ${
                                activeStep >= 2 ? "bg-indigo-600 border-indigo-600 text-white" : "bg-white border-slate-200 text-slate-400"
                              }`}>
                                2
                              </div>
                              <span className="text-[10px] mt-1.5 font-semibold text-brand-700">Contacted You</span>
                            </div>

                            {/* Step 3 */}
                            <div className="flex flex-col items-center">
                              <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs border-2 shadow transition ${
                                activeStep >= 3 ? "bg-indigo-600 border-indigo-600 text-white" : "bg-white border-slate-200 text-slate-400"
                              }`}>
                                3
                              </div>
                              <span className="text-[10px] mt-1.5 font-semibold text-brand-700">Booked & Confirmed</span>
                            </div>

                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </Card>

            {/* Attended Events */}
            <Card spacey>
              <h2 className="text-xl font-bold text-brand-900 tracking-tight">Attended Events</h2>
              <p className="text-brand-500 text-xs">Galleries you are registered in. Click to browse your digital memories.</p>

              {events.length === 0 ? (
                <div className="text-center py-10 bg-slate-50 border border-dashed border-brand-200 rounded-2xl">
                  <p className="text-sm text-brand-500">No events matched to your profile yet.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {events.map((event) => (
                    <div key={event._id} className="border border-brand-100 rounded-2xl p-4 bg-white hover:border-accent-400 transition-all duration-300 flex flex-col justify-between space-y-4">
                      <div>
                        <div className="flex justify-between items-start">
                          <h3 className="font-semibold text-brand-900 text-sm truncate max-w-[150px]">{event.eventName}</h3>
                          <Badge variant="neutral" className="text-[9px]">{event.studioId?.studioName || "Studio"}</Badge>
                        </div>
                        <p className="text-xs text-brand-400 mt-1">📅 {event.eventDate || "No date"}</p>
                        {event.eventLocation && <p className="text-xs text-brand-500 mt-0.5">📍 {event.eventLocation}</p>}
                      </div>
                      <Button variant="accent" size="sm" className="w-full text-center" onClick={() => navigate(`/event/${event._id}`)}>
                        Open Gallery
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </Card>

          </div>

          {/* Right block: Let's Connect Form */}
          <div className="lg:col-span-4">
            <Card spacey className="sticky top-20 bg-white">
              <div>
                <h2 className="text-xl font-bold text-brand-900 tracking-tight">Let's Connect</h2>
                <p className="text-xs text-brand-500 mt-1">Submit an inquiry directly to any photography studio.</p>
              </div>

              {inquirySuccess && (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs text-emerald-700 font-medium animate-reveal">
                  Inquiry submitted successfully! The studio owner will contact you shortly.
                </div>
              )}

              {inquiryError && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs text-red-700 font-medium">
                  {inquiryError}
                </div>
              )}

              <form onSubmit={handleCreateClientInquiry} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Select Photography Studio *</label>
                  <select
                    required
                    value={selectedStudioId}
                    onChange={(e) => setSelectedStudioId(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-indigo-500 focus:bg-white transition"
                  >
                    {studiosList.map((studio) => (
                      <option key={studio._id} value={studio._id}>
                        {studio.studioName}
                      </option>
                    ))}
                  </select>
                </div>

                <Input
                  label="Target Event Date"
                  type="date"
                  value={eventDate}
                  onChange={(e) => setEventDate(e.target.value)}
                />

                <Input
                  label="Estimated Budget (INR)"
                  type="number"
                  placeholder="e.g. 50000"
                  value={budget}
                  onChange={(e) => setBudget(e.target.value)}
                />

                <Input.Textarea
                  label="Describe Requirements"
                  placeholder="Type event details here..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />

                <Button
                  type="submit"
                  variant="accent"
                  shine
                  disabled={submittingInquiry}
                  className="w-full text-center"
                >
                  {submittingInquiry ? "Submitting..." : "Send Inquiry"}
                </Button>
              </form>
            </Card>
          </div>

        </div>
      </div>
    );
  };

  return (
    <DashboardLayout>
      {client ? renderClientDashboard() : (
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
                  {!platformAdmin && user?.studioId && (
                    <Button
                      variant="secondary"
                      size="md"
                      onClick={() => {
                        const connectUrl = `${window.location.origin}/connect/${user.studioId}`;
                        navigator.clipboard.writeText(connectUrl);
                        alert("Social Inquiry Link copied to clipboard! Share this URL on your social media bios.");
                      }}
                    >
                      🔗 Copy Social Booking Link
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
                  icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 001.5-1.5V6a1.5 1.5 0 00-1.5-1.5H3.75A1.5 1.5 0 002.25 6v12a1.5 1.5 0 001.5 1.5zm10.5-11.25h.008v.008h-.008V8.25zm.375 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z" /></svg>}
                />
                <StatCell
                  label="Total Members"
                  value={stats.managers + stats.staff ?? 0}
                  loading={loading}
                  icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M18 18.72a9.094 9.094 0 003.741-.479 3 3 0 00-4.682-2.72m.94 3.198a.001.001 0 00-.021 0l-.008-.002A9.086 9.086 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" /></svg>}
                />
                <StatCell
                  label="Total Clients"
                  value={stats.clients ?? 0}
                  loading={loading}
                  icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0" /></svg>}
                />
              </>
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
      )}
    </DashboardLayout>
  );
}

export default Dashboard;
