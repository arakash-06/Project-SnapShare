import { useState } from "react";
import { createEvent } from "../services/eventService";
import { useNavigate } from "react-router-dom";
import DashboardLayout from "../layouts/DashboardLayout";

function CreateEvent() {
  const navigate = useNavigate();
  const [eventName, setEventName] = useState("");
  const [eventDate, setEventDate] = useState("");
  const [eventLocation, setEventLocation] = useState("");
  const [eventDescription, setEventDescription] = useState("");
  
  const [loading, setLoading] = useState(false);
  const [createdEvent, setCreatedEvent] = useState(null);
  const [copied, setCopied] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!eventName.trim()) {
      alert("Event Name is required");
      return;
    }

    try {
      setLoading(true);
      const res = await createEvent({
        eventName,
        eventDate,
        eventLocation,
        eventDescription,
      });

      if (res.data && res.data.success) {
        setCreatedEvent(res.data.event);
      } else {
        alert("Error Creating Event");
      }
    } catch (error) {
      console.error(error);
      alert("Error Creating Event");
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = () => {
    if (!createdEvent) return;
    const guestUrl = `http://localhost:5173/event/${createdEvent._id}`;
    navigator.clipboard.writeText(guestUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <DashboardLayout>
      <div className="max-w-2xl mx-auto space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-zinc-900 tracking-tight">Register New Event</h1>
          <p className="text-zinc-500 text-sm mt-1">Setup a new photo gallery and generate a guest access code.</p>
        </div>

        <div className="bg-white border border-zinc-200/80 rounded-2xl p-6 md:p-8 shadow-xs">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <label className="text-sm font-semibold text-zinc-700">Event Title <span className="text-red-500">*</span></label>
              <input
                type="text"
                placeholder="e.g. Smith Wedding Ceremony"
                className="w-full bg-white border border-zinc-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-zinc-900 focus:border-zinc-900 transition-shadow"
                value={eventName}
                onChange={(e) => setEventName(e.target.value)}
                required
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-semibold text-zinc-700">Date</label>
                <input
                  type="date"
                  className="w-full bg-white border border-zinc-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-zinc-900 focus:border-zinc-900 transition-shadow"
                  value={eventDate}
                  onChange={(e) => setEventDate(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-semibold text-zinc-700">Location</label>
                <input
                  type="text"
                  placeholder="e.g. Napa Valley, CA"
                  className="w-full bg-white border border-zinc-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-zinc-900 focus:border-zinc-900 transition-shadow"
                  value={eventLocation}
                  onChange={(e) => setEventLocation(e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-semibold text-zinc-700">Description</label>
              <textarea
                placeholder="Describe your event memories..."
                rows="4"
                className="w-full bg-white border border-zinc-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-zinc-900 focus:border-zinc-900 transition-shadow"
                value={eventDescription}
                onChange={(e) => setEventDescription(e.target.value)}
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-zinc-900 hover:bg-zinc-800 text-white font-semibold py-3.5 rounded-xl transition duration-200 shadow-sm flex items-center justify-center cursor-pointer disabled:opacity-55"
            >
              {loading ? (
                <span className="flex items-center">
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Registering Event...
                </span>
              ) : (
                "Create Event & Generate QR"
              )}
            </button>
          </form>
        </div>
      </div>

      {/* Success Sharing Modal */}
      {createdEvent && (
        <div className="fixed inset-0 bg-zinc-900/60 backdrop-blur-xs flex justify-center items-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl border border-zinc-200/50 max-w-lg w-full overflow-hidden animate-fade-in p-6 md:p-8 space-y-6">
            <div className="text-center space-y-2">
              <div className="w-12 h-12 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto border border-emerald-100">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                </svg>
              </div>
              <h2 className="text-2xl font-bold text-zinc-900 tracking-tight">Event Registered Successfully</h2>
              <p className="text-zinc-500 text-sm">Guests can scan the QR code to search or browse photos</p>
            </div>

            <div className="bg-zinc-50 border border-zinc-200/60 rounded-xl p-4 space-y-1">
              <div className="text-xs text-zinc-400 font-semibold uppercase tracking-wider">Event Name</div>
              <div className="font-bold text-zinc-800">{createdEvent.eventName}</div>
            </div>

            <div className="flex flex-col items-center justify-center p-4 border border-dashed border-zinc-200 rounded-xl bg-zinc-50/50 space-y-3">
              {createdEvent.qrCodeUrl ? (
                <>
                  <img
                    src={createdEvent.qrCodeUrl}
                    alt="QR Code"
                    className="w-48 h-48 object-contain bg-white p-2 rounded-lg border border-zinc-100 shadow-2xs"
                  />
                  <a
                    href={createdEvent.qrCodeUrl}
                    download={`${createdEvent.eventName}-QR.png`}
                    className="text-xs font-semibold text-zinc-600 hover:text-zinc-900 transition flex items-center"
                  >
                    <svg className="w-4 h-4 mr-1.5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />
                    </svg>
                    Download QR Code Image
                  </a>
                </>
              ) : (
                <div className="text-zinc-400 text-xs">QR Code generation failed</div>
              )}
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">Shareable Guest Portal URL</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  readOnly
                  value={`http://localhost:5173/event/${createdEvent._id}`}
                  className="flex-1 bg-zinc-50 border border-zinc-200 rounded-xl px-3 py-2 text-xs text-zinc-600 focus:outline-none"
                />
                <button
                  onClick={copyToClipboard}
                  className="bg-white border border-zinc-200 hover:bg-zinc-50 text-zinc-800 px-4 py-2 rounded-xl text-xs font-semibold transition flex items-center cursor-pointer"
                >
                  {copied ? "Copied" : "Copy Link"}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2">
              <button
                onClick={() => navigate(`/upload-photos/${createdEvent._id}`)}
                className="bg-zinc-900 hover:bg-zinc-800 text-white font-semibold py-3 rounded-xl text-xs transition cursor-pointer text-center"
              >
                Upload Photos
              </button>
              <button
                onClick={() => {
                  setCreatedEvent(null);
                  setEventName("");
                  setEventDate("");
                  setEventLocation("");
                  setEventDescription("");
                }}
                className="bg-white border border-zinc-200 hover:bg-zinc-50 text-zinc-800 font-semibold py-3 rounded-xl text-xs transition cursor-pointer text-center"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}

export default CreateEvent;