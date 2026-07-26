import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getPublicPortalData } from "../services/leadService";
import { respondToPublicQuote } from "../services/quoteService";
import { signPublicContract } from "../services/contractService";
import PageWrapper from "../components/ui/PageWrapper";
import Spotlight from "../components/ui/Spotlight";
import Card from "../components/ui/Card";
import Button from "../components/ui/Button";
import Input from "../components/ui/Input";
import Badge from "../components/ui/Badge";
import BrandLogo from "../components/ui/BrandLogo";

const TRACKER_STAGES = ["New Lead", "Contacted", "Proposal Sent", "Negotiation", "Booked", "Completed"];

const PORTAL_PACKAGES = [
  {
    name: "Bronze Package",
    price: 30000,
    description: "4 Hours Coverage, 1 Photographer, 150 edited high-res digital photos, delivered via private gallery."
  },
  {
    name: "Silver Package",
    price: 50000,
    description: "Full Day Coverage, 2 Photographers, 300 edited high-res digital photos, highlights video teaser."
  },
  {
    name: "Gold Package",
    price: 80000,
    description: "Extended Coverage, 3 Photographers, Unlimited high-res digital photos, 3-minute highlight film, drone photography."
  }
];

function ClientPortal() {
  const { leadId } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedAddons, setSelectedAddons] = useState([]);
  const [selectedPackage, setSelectedPackage] = useState(null);
  const [signName, setSignName] = useState("");
  const [signing, setSigning] = useState(false);
  const [respondingQuote, setRespondingQuote] = useState(false);

  // File Upload states
  const [uploading, setUploading] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState([
    { name: "Event Schedule Brief.pdf", size: "142 KB", date: "2026-07-18" }
  ]);
  const [fileError, setFileError] = useState("");

  const loadPortalData = async () => {
    try {
      setLoading(true);
      const res = await getPublicPortalData(leadId);
      if (res.data?.success) {
        setData(res.data);
        if (res.data.quote) {
          const quotePkg = PORTAL_PACKAGES.find(p => p.name === res.data.quote.packageName) || PORTAL_PACKAGES[1];
          setSelectedPackage(quotePkg);
        }
        // Pre-fill selected addons
        if (res.data.quote?.addons) {
          const preSelected = res.data.quote.addons
            .filter((a) => a.selected)
            .map((a) => a.name);
          setSelectedAddons(preSelected);
        }
      }
    } catch (err) {
      console.error(err);
      setError("Unable to load booking details. Please verify your portal link.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (leadId) loadPortalData();
  }, [leadId]);

  if (loading) {
    return (
      <PageWrapper>
        <div className="min-h-screen flex items-center justify-center bg-canvas">
          <div className="text-center space-y-4">
            <div className="w-12 h-12 border-4 border-champagne-100 border-t-accent-500 rounded-full animate-spin mx-auto" />
            <p className="text-brand-500 font-light text-sm uppercase tracking-widest">Loading Client Portal...</p>
          </div>
        </div>
      </PageWrapper>
    );
  }

  if (error || !data) {
    return (
      <PageWrapper>
        <Spotlight className="min-h-screen hero-premium flex items-center justify-center p-6">
          <Card premium className="max-w-md w-full text-center p-8 space-y-4">
            <div className="w-16 h-16 bg-red-100 text-red-600 rounded-full flex items-center justify-center text-3xl mx-auto">
              ⚠️
            </div>
            <h2 className="text-2xl font-bold text-brand-900 font-display">Access Restricted</h2>
            <p className="text-sm text-brand-500 leading-relaxed font-light">{error || "Client portal link is invalid."}</p>
            <Button variant="secondary" onClick={() => navigate("/")} className="w-full">
              Back to Home
            </Button>
          </Card>
        </Spotlight>
      </PageWrapper>
    );
  }

  const { lead, studio, quote, contract, invoice, event } = data;

  const handleAddonToggle = (addonName) => {
    if (quote?.status !== "sent") return; // Read-only unless in 'sent' proposal status
    setSelectedAddons((prev) =>
      prev.includes(addonName)
        ? prev.filter((name) => name !== addonName)
        : [...prev, addonName]
    );
  };

  // Live total price recalculation based on selected addons
  const getRecalculatedTotal = () => {
    if (!quote) return 0;
    let base = quote.status === "sent" ? (selectedPackage?.price || 0) : (quote.packagePrice || 0);
    quote.addons.forEach((addon) => {
      const isSelected = quote.status === "sent" 
        ? selectedAddons.includes(addon.name) 
        : addon.selected;
      if (isSelected) {
        base += addon.price * (addon.quantity || 1);
      }
    });
    return base;
  };

  const handleQuoteResponse = async (action) => {
    try {
      setRespondingQuote(true);
      const res = await respondToPublicQuote(
        leadId, 
        action, 
        selectedAddons,
        action === "accept" ? selectedPackage?.name : undefined,
        action === "accept" ? selectedPackage?.price : undefined,
        action === "accept" ? selectedPackage?.description : undefined
      );
      if (res.data?.success) {
        alert(`Quote proposal ${action}ed successfully.`);
        loadPortalData();
      }
    } catch (err) {
      alert("Failed to update quote proposal.");
    } finally {
      setRespondingQuote(false);
    }
  };

  const handleSignContract = async (e) => {
    e.preventDefault();
    if (!signName.trim()) return;

    try {
      setSigning(true);
      const res = await signPublicContract(leadId, signName, "Client Digital Signature");
      if (res.data?.success) {
        alert("Contract signed successfully!");
        loadPortalData();
      }
    } catch (err) {
      alert("Contract signature failed.");
    } finally {
      setSigning(false);
    }
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploading(true);
    setFileError("");

    setTimeout(() => {
      setUploadedFiles((prev) => [
        ...prev,
        {
          name: file.name,
          size: `${(file.size / 1024).toFixed(0)} KB`,
          date: new Date().toISOString().split("T")[0]
        }
      ]);
      setUploading(false);
    }, 1500);
  };

  return (
    <div className="min-h-screen bg-canvas text-brand-900 selection:bg-accent-100 pb-20">
      {/* Portal Navbar */}
      <nav className="fixed top-0 inset-x-0 z-50 glass-nav">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            {studio?.logo ? (
              <img src={studio.logo} alt={studio.studioName} className="h-9 w-auto object-contain" />
            ) : (
              <BrandLogo size="sm" />
            )}
            <span className="font-display font-medium text-lg border-l border-brand-200 pl-4 text-brand-900">
              {studio?.studioName} Portal
            </span>
          </div>
          <Badge variant="accent" className="text-[10px] tracking-widest uppercase">
            Client Area
          </Badge>
        </div>
      </nav>

      {/* Main Container */}
      <div className="max-w-5xl mx-auto px-6 pt-24 space-y-8 animate-fade-up">
        {/* Booking Brief Card */}
        <Card premium className="p-6 md:p-8 relative overflow-hidden bg-white">
          <div className="absolute top-0 right-0 w-48 h-48 bg-champagne-500/5 rounded-full -translate-y-1/2 translate-x-1/2" />
          <div className="grid md:grid-cols-3 gap-6 relative">
            <div className="md:col-span-2 space-y-3">
              <span className="text-[10px] font-semibold text-accent-600 uppercase tracking-widest">
                Event Booking Brief
              </span>
              <h1 className="font-display text-3xl font-light leading-tight">
                Welcome, <span className="font-semibold text-gradient-champagne">{lead.name}</span>
              </h1>
              <p className="text-brand-500 text-sm font-light">
                This is your private booking board. You can select package add-ons, view and digitally sign your contracts, track invoice payments, and download event agreements.
              </p>
            </div>
            <div className="border-t md:border-t-0 md:border-l border-brand-100 pt-6 md:pt-0 md:pl-8 flex flex-col justify-center space-y-2 text-xs text-brand-500">
              <p>👤 <strong>Email:</strong> {lead.email}</p>
              <p>📞 <strong>Phone:</strong> {lead.phone}</p>
              {lead.eventType && <p>🎉 <strong>Event:</strong> {lead.eventType}</p>}
              {lead.eventDate && <p>📅 <strong>Date:</strong> {lead.eventDate}</p>}
              {lead.location && <p>📍 <strong>Location:</strong> {lead.location}</p>}
            </div>
          </div>
        </Card>

        {/* 1. Booking Status Step Tracker */}
        <Card className="p-6 bg-white">
          <h3 className="font-display text-lg text-brand-900 mb-6">Booking Lifecycle Status</h3>
          <div className="grid grid-cols-2 sm:grid-cols-6 gap-4 relative">
            {TRACKER_STAGES.map((stage, idx) => {
              const currentIdx = TRACKER_STAGES.indexOf(lead.status);
              const isActive = idx <= currentIdx;
              const isCurrent = idx === currentIdx;

              return (
                <div key={stage} className="flex flex-col items-center text-center space-y-2.5">
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center text-xs font-semibold border transition duration-500 ${
                      isCurrent
                        ? "bg-accent-500 text-white border-accent-500 scale-110 shadow-lg shadow-accent-200"
                        : isActive
                        ? "bg-accent-50 text-accent-600 border-accent-200"
                        : "bg-brand-50 text-brand-400 border-brand-100"
                    }`}
                  >
                    {idx + 1}
                  </div>
                  <span
                    className={`text-[10px] uppercase tracking-wider font-semibold ${
                      isCurrent ? "text-accent-600 font-bold" : isActive ? "text-brand-700" : "text-brand-400"
                    }`}
                  >
                    {stage}
                  </span>
                </div>
              );
            })}
          </div>
        </Card>

        {/* Gallery Shortcut (Visible only when Booked or Completed and event gallery is linked) */}
        {event && (lead.status === "Booked" || lead.status === "Completed") && (
          <Card className="bg-noir-900 border border-brand-200/20 text-white p-6 relative overflow-hidden flex flex-col sm:flex-row items-center justify-between gap-6 shadow-xl premium-glow">
            <div className="absolute inset-0 bg-gradient-to-r from-champagne-500/10 to-transparent" />
            <div className="relative">
              <h3 className="font-display text-2xl font-light text-champagne-300">Your Private Photo Gallery is Ready!</h3>
              <p className="text-white/60 text-xs mt-1">Access your high-resolution event photos and experience instant Face Match search.</p>
            </div>
            <Button variant="accent" shine onClick={() => navigate(`/event/${event._id}`)} className="relative shrink-0">
              View Gallery
            </Button>
          </Card>
        )}

        <div className="grid md:grid-cols-3 gap-8">
          <div className="md:col-span-2 space-y-8">
            {/* 2. Interactive Proposal / Quote Section */}
            {quote ? (
              <Card className="p-6 md:p-8 bg-white space-y-6">
                <div className="flex items-center justify-between border-b border-brand-100 pb-4">
                  <div>
                    <h3 className="font-display text-xl text-brand-900">Quotation Proposal</h3>
                    <p className="text-brand-400 text-xs mt-0.5">Configure package add-ons and accept your package proposal</p>
                  </div>
                  <Badge variant={quote.status === "accepted" ? "accent" : quote.status === "declined" ? "neutral" : "warning"}>
                    {quote.status}
                  </Badge>
                </div>

                {quote.status === "sent" ? (
                  <div className="space-y-4">
                    <h5 className="text-[10px] font-semibold text-brand-400 uppercase tracking-widest block">Choose Your Package</h5>
                    <div className="grid sm:grid-cols-3 gap-4">
                      {PORTAL_PACKAGES.map((pkg) => {
                        const isSelected = selectedPackage?.name === pkg.name;
                        return (
                          <div
                            key={pkg.name}
                            onClick={() => setSelectedPackage(pkg)}
                            className={`p-4 rounded-2xl border transition duration-300 cursor-pointer flex flex-col justify-between ${
                              isSelected
                                ? "border-accent-500 bg-accent-50/20 shadow-md shadow-accent-200/10"
                                : "border-brand-200 hover:border-accent-400/40 bg-white"
                            }`}
                          >
                            <div>
                              <h4 className={`text-xs font-bold ${isSelected ? "text-accent-600" : "text-brand-900"}`}>{pkg.name}</h4>
                              <p className="text-[10px] text-brand-500 font-light mt-1 leading-relaxed line-clamp-3">{pkg.description}</p>
                            </div>
                            <span className="text-sm font-bold text-accent-600 mt-4 block">₹{pkg.price.toLocaleString("en-IN")}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ) : (
                  <div className="bg-brand-50/50 rounded-2xl p-5 border border-brand-100 space-y-2">
                    <div className="flex justify-between items-start">
                      <h4 className="font-bold text-brand-900 text-sm">{quote.packageName}</h4>
                      <span className="font-display text-lg text-accent-600 font-bold">₹{quote.packagePrice.toLocaleString("en-IN")}</span>
                    </div>
                    {quote.packageDescription && (
                      <p className="text-brand-500 text-xs font-light leading-relaxed whitespace-pre-line pt-2">{quote.packageDescription}</p>
                    )}
                  </div>
                )}

                {quote.addons && quote.addons.length > 0 && (
                  <div className="space-y-3">
                    <h5 className="text-[10px] font-semibold text-brand-400 uppercase tracking-widest">Available Add-ons</h5>
                    <div className="divide-y divide-brand-100">
                      {quote.addons.map((addon) => {
                        const isSelected = quote.status === "sent"
                          ? selectedAddons.includes(addon.name)
                          : addon.selected;

                        return (
                          <div
                            key={addon.name}
                            onClick={() => handleAddonToggle(addon.name)}
                            className={`flex items-center justify-between py-3.5 ${
                              quote.status === "sent" ? "cursor-pointer hover:bg-brand-50/30 px-2 rounded-xl transition" : ""
                            }`}
                          >
                            <div className="flex items-center gap-3">
                              <input
                                type="checkbox"
                                checked={isSelected}
                                disabled={quote.status !== "sent"}
                                readOnly
                                className="accent-accent-500 h-4 w-4"
                              />
                              <div>
                                <p className="text-xs font-semibold text-brand-900">{addon.name}</p>
                                <p className="text-[10px] text-brand-400">Qty: {addon.quantity}</p>
                              </div>
                            </div>
                            <span className="text-xs font-bold text-brand-700">₹{addon.price.toLocaleString("en-IN")}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                <div className="flex justify-between items-center border-t border-brand-100 pt-6">
                  <span className="text-sm font-semibold text-brand-500">Estimated Summary:</span>
                  <div className="text-right">
                    <span className="text-2xl font-display text-brand-900 font-bold">
                      ₹{getRecalculatedTotal().toLocaleString("en-IN")}
                    </span>
                    <p className="text-[9px] text-brand-400 uppercase tracking-wider mt-0.5">including selections</p>
                  </div>
                </div>

                {quote.status === "sent" && (
                  <div className="flex gap-4 pt-2">
                    <Button
                      variant="secondary"
                      className="flex-1 bg-red-50 hover:bg-red-100 border-red-200 text-red-700"
                      disabled={respondingQuote}
                      onClick={() => handleQuoteResponse("decline")}
                    >
                      Decline Proposal
                    </Button>
                    <Button
                      variant="accent"
                      className="flex-1"
                      shine
                      disabled={respondingQuote}
                      onClick={() => handleQuoteResponse("accept")}
                    >
                      {respondingQuote ? "Responding..." : "Accept Proposal"}
                    </Button>
                  </div>
                )}

                {quote.notes && (
                  <p className="text-[10px] text-brand-400 italic pt-2">** Note: {quote.notes}</p>
                )}
              </Card>
            ) : (
              <Card className="p-8 text-center bg-white space-y-2">
                <span className="text-3xl">📄</span>
                <h4 className="font-display text-lg font-light text-brand-700">Quote Awaiting Build</h4>
                <p className="text-xs text-brand-500">Your custom service quote is being prepared. It will appear here shortly.</p>
              </Card>
            )}

            {/* 3. Contract & Digital Signature Section */}
            {contract ? (
              <Card className="p-6 md:p-8 bg-white space-y-6">
                <div className="flex items-center justify-between border-b border-brand-100 pb-4">
                  <div>
                    <h3 className="font-display text-xl text-brand-900">{contract.title}</h3>
                    <p className="text-brand-400 text-xs mt-0.5">Review agreements terms and sign the digital contract</p>
                  </div>
                  <Badge variant={contract.status === "signed" ? "accent" : "warning"}>
                    {contract.status === "signed" ? "Signed" : "Pending Signature"}
                  </Badge>
                </div>

                {/* Contract Body Scroll Box */}
                <div className="bg-brand-50/40 border border-brand-100 rounded-2xl p-5 text-xs text-brand-700 leading-relaxed font-light font-mono max-h-[300px] overflow-y-auto whitespace-pre-line">
                  {contract.content}
                </div>

                {/* Digital Signing Input Panel */}
                {contract.status !== "signed" ? (
                  <form onSubmit={handleSignContract} className="bg-brand-50/50 p-5 rounded-2xl border border-brand-100 space-y-4">
                    <h5 className="text-[10px] font-semibold text-brand-600 uppercase tracking-widest">Client Signature Block</h5>
                    <p className="text-[10px] text-brand-500">By typing your name below and clicking sign, you digitally endorse this contract legally under the ITA 2000 digital signature guidelines.</p>
                    <div className="flex flex-col sm:flex-row gap-3">
                      <div className="flex-1">
                        <Input
                          placeholder="Type your full name to sign"
                          required
                          value={signName}
                          onChange={(e) => setSignName(e.target.value)}
                        />
                      </div>
                      <Button type="submit" variant="accent" disabled={signing} className="sm:self-end">
                        {signing ? "Signing..." : "Sign Contract"}
                      </Button>
                    </div>
                  </form>
                ) : (
                  <div className="bg-emerald-50/60 border border-emerald-100 p-5 rounded-2xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <div className="text-xs text-emerald-900">
                      <p>✓ <strong>Digitally Signed:</strong> {contract.clientSignature?.name}</p>
                      <p className="text-[10px] text-emerald-600 mt-0.5">Signed At: {new Date(contract.clientSignature?.signedAt).toLocaleString()}</p>
                    </div>
                    <Badge variant="accent">Verification Logged</Badge>
                  </div>
                )}

                {/* Audit Logs */}
                {contract.auditLog && contract.auditLog.length > 0 && (
                  <div className="space-y-2 pt-2">
                    <h5 className="text-[9px] font-semibold text-brand-400 uppercase tracking-widest">Document Audit Log</h5>
                    <div className="text-[9px] font-mono text-brand-500 divide-y divide-brand-50 bg-brand-50/20 p-3 rounded-xl border border-brand-100">
                      {contract.auditLog.map((log, i) => (
                        <div key={i} className="py-1.5 flex justify-between">
                          <span>⏱ {new Date(log.timestamp).toLocaleString()} — {log.details}</span>
                          <span className="text-brand-400">IP: {log.ipAddress}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </Card>
            ) : (
              <Card className="p-8 text-center bg-white space-y-2">
                <span className="text-3xl">🖋</span>
                <h4 className="font-display text-lg font-light text-brand-700">Contract Pending</h4>
                <p className="text-xs text-brand-500">Your photography contract will be generated once the quotation details are finalized.</p>
              </Card>
            )}
          </div>

          <div className="space-y-8">
            {/* 4. Invoices & Payment Logs */}
            {invoice ? (
              <Card className="p-6 bg-white space-y-6">
                <div className="flex items-center justify-between border-b border-brand-100 pb-3">
                  <div>
                    <h3 className="font-display text-lg text-brand-900">Billing Invoice</h3>
                    <p className="text-brand-400 text-[10px] mt-0.5">Instalments and payment records</p>
                  </div>
                  <Badge variant={invoice.status === "paid" ? "accent" : invoice.status === "partially_paid" ? "warning" : "neutral"}>
                    {invoice.status.replace("_", " ")}
                  </Badge>
                </div>

                <div className="space-y-3">
                  <div className="flex justify-between text-xs text-brand-500">
                    <span>Total Billing:</span>
                    <span className="font-bold text-brand-900">₹{invoice.totalAmount.toLocaleString("en-IN")}</span>
                  </div>
                  <div className="flex justify-between text-xs text-brand-500">
                    <span>Amount Paid:</span>
                    <span className="font-bold text-emerald-600">₹{invoice.paidAmount.toLocaleString("en-IN")}</span>
                  </div>
                  <div className="flex justify-between text-xs border-t border-dashed border-brand-100 pt-2 text-brand-900">
                    <span className="font-semibold">Remaining Balance:</span>
                    <span className="font-bold text-accent-600">
                      ₹{(invoice.totalAmount - invoice.paidAmount).toLocaleString("en-IN")}
                    </span>
                  </div>
                  {invoice.dueDate && (
                    <div className="text-[10px] text-brand-400 text-right pt-1">
                      Due Date: {new Date(invoice.dueDate).toLocaleDateString()}
                    </div>
                  )}
                </div>

                {invoice.payments && invoice.payments.length > 0 && (
                  <div className="space-y-2 border-t border-brand-100 pt-4">
                    <h5 className="text-[9px] font-semibold text-brand-400 uppercase tracking-widest">Payments Received</h5>
                    <div className="space-y-2">
                      {invoice.payments.map((pmt, index) => (
                        <div key={index} className="flex justify-between text-[11px] p-2 bg-brand-50/50 rounded-lg border border-brand-100">
                          <div>
                            <p className="font-semibold text-brand-800">₹{pmt.amount.toLocaleString("en-IN")}</p>
                            <p className="text-[9px] text-brand-400">{pmt.paymentMethod} · {pmt.referenceId || "Direct Record"}</p>
                          </div>
                          <span className="text-[9px] text-brand-500 self-center">{new Date(pmt.date).toLocaleDateString()}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <Button variant="light" size="sm" className="w-full text-xs" onClick={() => window.print()}>
                  🖨 Print Invoice Statement
                </Button>
              </Card>
            ) : (
              <Card className="p-6 text-center bg-white space-y-2">
                <span className="text-2xl">💰</span>
                <h4 className="font-display text-sm font-semibold text-brand-700">Billing Statement</h4>
                <p className="text-[10px] text-brand-500">Invoices will show up here as payment milestones are scheduled.</p>
              </Card>
            )}

            {/* 5. Document Brief / Storage Section */}
            <Card className="p-6 bg-white space-y-4">
              <div>
                <h3 className="font-display text-lg text-brand-900">Briefing & Uploads</h3>
                <p className="text-brand-400 text-[10px] mt-0.5">Share mood boards and event timelines</p>
              </div>

              {/* Brief listing */}
              <div className="space-y-2.5 max-h-[200px] overflow-y-auto pr-1">
                {uploadedFiles.map((file, idx) => (
                  <div key={idx} className="flex items-center justify-between p-2 bg-brand-50/40 rounded-xl border border-brand-100 text-xs">
                    <div className="truncate max-w-[170px]">
                      <p className="font-semibold text-brand-800 truncate">{file.name}</p>
                      <p className="text-[9px] text-brand-400">{file.size} · Uploaded: {file.date}</p>
                    </div>
                    <span className="text-accent-500 hover:text-accent-600 font-semibold cursor-pointer">↓ Download</span>
                  </div>
                ))}
              </div>

              {/* Upload Form */}
              <div className="pt-2 border-t border-brand-100">
                <label className="block w-full border border-dashed border-brand-200 hover:border-accent-400 rounded-xl p-4 text-center cursor-pointer transition">
                  <input type="file" className="hidden" onChange={handleFileUpload} disabled={uploading} />
                  <span className="text-xs text-brand-500 font-light block">
                    {uploading ? "Uploading File..." : "+ Upload Timeline / Mood Board"}
                  </span>
                  <span className="text-[9px] text-brand-400 mt-1 block">PDF, DOCX, JPEG up to 10MB</span>
                </label>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ClientPortal;
