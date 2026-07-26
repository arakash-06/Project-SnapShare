import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { createPublicLead } from "../services/leadService";
import { getPublicStudioById } from "../services/studioService";
import PageWrapper from "../components/ui/PageWrapper";
import Spotlight from "../components/ui/Spotlight";
import Card from "../components/ui/Card";
import Input from "../components/ui/Input";
import Button from "../components/ui/Button";
import BrandLogo from "../components/ui/BrandLogo";

function PublicLeadForm() {
  const { studioId } = useParams();
  const [studio, setStudio] = useState(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [eventType, setEventType] = useState("");
  const [eventDate, setEventDate] = useState("");
  const [location, setLocation] = useState("");

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (studioId) {
      getPublicStudioById(studioId)
        .then((res) => {
          if (res.data?.success) {
            setStudio(res.data.studio);
          }
        })
        .catch((err) => {
          console.error("Error loading studio info:", err);
        });
    }
  }, [studioId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!name.trim() || !email.trim() || !phone.trim() || !eventType.trim() || !location.trim() || !eventDate.trim()) {
      setError("Please fill in all the required fields.");
      return;
    }

    try {
      setLoading(true);
      const res = await createPublicLead(studioId, {
        name: name.trim(),
        email: email.toLowerCase().trim(),
        phone: phone.trim(),
        eventDate: eventDate.trim(),
        eventType: eventType.trim(),
        location: location.trim(),
        notes: `Connect Page submission. Type: ${eventType}, Loc: ${location}`,
      });

      if (res.data?.success) {
        setSuccess(true);
      } else {
        setError(res.data?.message || "Failed to submit inquiry. Please try again.");
      }
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || "An error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <PageWrapper>
        <Spotlight className="min-h-screen hero-premium flex flex-col items-center justify-center p-6">
          <div className="mb-8 animate-fade-down">
            {studio?.logo ? (
              <img src={studio.logo} alt={studio.studioName} className="h-12 w-auto object-contain mx-auto" />
            ) : (
              <BrandLogo />
            )}
          </div>
          <Card premium animate className="w-full max-w-md text-center p-8 space-y-6">
            <div className="mx-auto w-16 h-16 bg-champagne-500/10 border border-champagne-500/30 rounded-full flex items-center justify-center text-accent-500 text-3xl">
              ✓
            </div>
            <h2 className="text-2xl font-bold text-brand-900 tracking-tight">Details Submitted!</h2>
            <p className="text-sm text-brand-500 leading-relaxed font-light">
              Thank you for reaching out to <strong>{studio?.studioName || "us"}</strong>. We have received your inquiry and will be in touch shortly.
            </p>
          </Card>
        </Spotlight>
      </PageWrapper>
    );
  }

  return (
    <PageWrapper>
      <Spotlight className="min-h-screen hero-premium flex flex-col items-center justify-center p-6">
        <div className="mb-6 animate-fade-down text-center">
          {studio?.logo ? (
            <img src={studio.logo} alt={studio.studioName} className="h-12 w-auto object-contain mx-auto mb-3" />
          ) : (
            <BrandLogo />
          )}
          {studio && (
            <h3 className="font-display text-xl text-champagne-500 uppercase tracking-widest mt-1">
              {studio.studioName}
            </h3>
          )}
        </div>

        <Card premium animate className="w-full max-w-md p-6 sm:p-8">
          <div className="text-center mb-6">
            <h1 className="text-2xl font-bold text-brand-900 tracking-tight">Let's Connect</h1>
            <p className="text-brand-500 text-xs mt-1">
              No account creation or login required. Just fill in your details and submit directly.
            </p>
          </div>

          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs text-red-700 font-medium mb-4">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Full Name *"
              required
              placeholder="e.g. John Doe"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Email Address *"
                type="email"
                required
                placeholder="you@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              <Input
                label="Phone Number *"
                required
                placeholder="e.g. +91 98765 43210"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Event Type *"
                required
                placeholder="e.g. Wedding, Birthday"
                value={eventType}
                onChange={(e) => setEventType(e.target.value)}
              />
              <Input
                label="Event Date *"
                type="date"
                required
                value={eventDate}
                onChange={(e) => setEventDate(e.target.value)}
              />
            </div>

            <Input
              label="Event Location *"
              required
              placeholder="e.g. Bangalore Palace, Goa"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
            />

            <Button type="submit" variant="accent" size="lg" shine disabled={loading} className="w-full mt-2">
              {loading ? "Submitting Inquiry..." : "Submit Inquiry"}
            </Button>
          </form>
        </Card>
      </Spotlight>
    </PageWrapper>
  );
}

export default PublicLeadForm;
