import { useState } from "react";
import { createEvent } from "../services/eventService";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { canCreateEvents, isPlatformAdmin } from "../services/authService";
import DashboardLayout from "../layouts/DashboardLayout";
import Button from "../components/ui/Button";
import Card from "../components/ui/Card";
import Input from "../components/ui/Input";
import Modal from "../components/ui/Modal";

function CreateEvent() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [eventName, setEventName] = useState("");
  const [eventDate, setEventDate] = useState("");
  const [eventLocation, setEventLocation] = useState("");
  const [eventHallName, setEventHallName] = useState("");
  const [eventDescription, setEventDescription] = useState("");
  const [brideName, setBrideName] = useState("");
  const [groomName, setGroomName] = useState("");
  const [clientPhone, setClientPhone] = useState("");
  const [clientEmail, setClientEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [createdEvent, setCreatedEvent] = useState(null);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState("");

  const validateForm = () => {
    if (!eventName.trim()) {
      setError("Event title is required.");
      return false;
    }
    if (!clientPhone.trim()) {
      setError("Client phone number is required.");
      return false;
    }
    if (clientEmail.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clientEmail.trim())) {
      setError("Please enter a valid client email or leave it empty.");
      return false;
    }
    if (!canCreateEvents(user)) {
      setError(
        isPlatformAdmin(user)
          ? "Platform admins cannot create events. Sign in as a Studio Owner or Manager."
          : "Your account cannot create events. Sign in as a Studio Owner or Manager."
      );
      return false;
    }
    if (!user?.studioId && !isPlatformAdmin(user)) {
      setError("Your account is not linked to a studio. Sign out and sign in again.");
      return false;
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!validateForm()) return;

    try {
      setLoading(true);
      const res = await createEvent({
        eventName: eventName.trim(),
        eventDate,
        eventLocation,
        eventHallName,
        eventDescription,
        brideName,
        groomName,
        clientPhone: clientPhone.trim(),
        clientEmail: clientEmail.trim(),
      });

      if (res.data?.success) {
        setCreatedEvent(res.data.event);
      } else {
        setError(res.data?.message || "Failed to create event. Please try again.");
      }
    } catch (err) {
      console.error(err);
      const status = err.response?.status;
      const msg = err.response?.data?.message;

      if (status === 401) {
        setError("Your session expired. Please sign out and sign in again.");
      } else if (status === 403) {
        setError(msg || "You do not have permission to create events.");
      } else if (status === 400) {
        setError(msg || "Please check the form and try again.");
      } else if (!err.response) {
        setError("Cannot reach the server. Make sure the backend is running on port 5000.");
      } else {
        setError(msg || "Failed to create event. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = () => {
    if (!createdEvent) return;
    const guestUrl = `${window.location.origin}/event/${createdEvent._id}`;
    navigator.clipboard.writeText(guestUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const resetForm = () => {
    setCreatedEvent(null);
    setEventName("");
    setEventDate("");
    setEventLocation("");
    setEventHallName("");
    setEventDescription("");
    setBrideName("");
    setGroomName("");
    setClientPhone("");
    setClientEmail("");
    setError("");
  };

  return (
    <DashboardLayout>
      <div className="max-w-2xl mx-auto space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-brand-900 tracking-tight">Register New Event</h1>
          <p className="text-brand-500 text-sm mt-1">Setup a new photo gallery and generate a guest access code.</p>
        </div>

        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        <Card premium animate>
          <form onSubmit={handleSubmit} noValidate className="space-y-6">
            <Input
              label="Event Title"
              required
              type="text"
              placeholder="e.g. Smith Wedding Ceremony"
              value={eventName}
              onChange={(e) => setEventName(e.target.value)}
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Bride Name"
                type="text"
                placeholder="e.g. Priya"
                value={brideName}
                onChange={(e) => setBrideName(e.target.value)}
              />
              <Input
                label="Groom Name"
                type="text"
                placeholder="e.g. Rahul"
                value={groomName}
                onChange={(e) => setGroomName(e.target.value)}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Date"
                type="date"
                value={eventDate}
                onChange={(e) => setEventDate(e.target.value)}
              />
              <Input
                label="Location"
                type="text"
                placeholder="e.g. Namakkal, Tamil Nadu"
                value={eventLocation}
                onChange={(e) => setEventLocation(e.target.value)}
              />
            </div>

            <Input
              label="Event Hall Name"
              type="text"
              placeholder="e.g. Grand Ballroom, Royal Convention Hall"
              value={eventHallName}
              onChange={(e) => setEventHallName(e.target.value)}
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Client Phone Number"
                required
                type="tel"
                placeholder="e.g. +91 98765 43210"
                value={clientPhone}
                onChange={(e) => setClientPhone(e.target.value)}
              />
              <Input
                label="Client Email"
                type="text"
                inputMode="email"
                placeholder="e.g. client@email.com (optional)"
                value={clientEmail}
                onChange={(e) => setClientEmail(e.target.value)}
              />
            </div>

            <Input.Textarea
              label="Description"
              placeholder="Describe your event memories..."
              value={eventDescription}
              onChange={(e) => setEventDescription(e.target.value)}
            />

            <Button type="submit" variant="accent" size="lg" shine disabled={loading} className="w-full">
              {loading ? (
                <span className="flex items-center justify-center">
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  Registering Event...
                </span>
              ) : (
                "Create Event & Generate QR"
              )}
            </Button>
          </form>
        </Card>
      </div>

      {createdEvent && (
        <Modal maxWidth="max-w-lg">
          <Modal.Body>
            <div className="text-center space-y-2">
              <div className="w-12 h-12 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto border border-emerald-100">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                </svg>
              </div>
              <h2 className="text-2xl font-bold text-brand-900 tracking-tight">Event Registered Successfully</h2>
              <p className="text-brand-500 text-sm">Guests can scan the QR code to browse folders and find their photos</p>
            </div>

            <div className="bg-brand-50 border border-brand-200/60 rounded-xl p-4 space-y-1">
              <div className="text-xs text-brand-400 font-semibold uppercase tracking-wider">Event Name</div>
              <div className="font-bold text-brand-800">{createdEvent.eventName}</div>
              {(createdEvent.brideName || createdEvent.groomName) && (
                <div className="text-sm text-brand-600 mt-1">
                  {createdEvent.brideName && createdEvent.groomName
                    ? `${createdEvent.brideName} & ${createdEvent.groomName}`
                    : createdEvent.brideName || createdEvent.groomName}
                </div>
              )}
            </div>

            <div className="flex flex-col items-center justify-center p-4 border border-dashed border-brand-200 rounded-xl bg-brand-50/50 space-y-3">
              {createdEvent.qrCodeUrl ? (
                <>
                  <img
                    src={createdEvent.qrCodeUrl}
                    alt="QR Code"
                    className="w-48 h-48 object-contain bg-white p-2 rounded-lg border border-brand-100 card-shadow"
                  />
                  <a
                    href={createdEvent.qrCodeUrl}
                    download={`${createdEvent.eventName}-QR.png`}
                    className="text-xs font-semibold text-accent-600 hover:text-accent-500 transition flex items-center"
                  >
                    Download QR Code Image
                  </a>
                </>
              ) : (
                <div className="text-brand-500 text-xs text-center">
                  Event created. QR code could not be generated — you can still share the link below.
                </div>
              )}
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold text-brand-400 uppercase tracking-wider">Shareable Guest Portal URL</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  readOnly
                  value={`${window.location.origin}/event/${createdEvent._id}`}
                  className="flex-1 bg-brand-50 border border-brand-200 rounded-xl px-3 py-2 text-xs text-brand-600 focus:outline-none"
                />
                <Button variant="secondary" size="sm" onClick={copyToClipboard}>
                  {copied ? "Copied" : "Copy Link"}
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2">
              <Button variant="accent" onClick={() => navigate(`/events/${createdEvent._id}/folders`)}>
                Manage Folders
              </Button>
              <Button variant="secondary" onClick={resetForm}>
                Done
              </Button>
            </div>
          </Modal.Body>
        </Modal>
      )}
    </DashboardLayout>
  );
}

export default CreateEvent;
