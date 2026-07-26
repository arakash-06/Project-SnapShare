import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { getLeads, createLead, updateLead, deleteLead, getLeadStats } from "../services/leadService";
import { getQuotes, createQuote, updateQuote } from "../services/quoteService";
import { getContracts, createContract, updateContract, ownerSignContract } from "../services/contractService";
import { getInvoices, createInvoice, recordPayment } from "../services/invoiceService";
import DashboardLayout from "../layouts/DashboardLayout";
import Button from "../components/ui/Button";
import Badge from "../components/ui/Badge";
import Card from "../components/ui/Card";
import Input from "../components/ui/Input";
import Modal from "../components/ui/Modal";
import EmptyState from "../components/ui/EmptyState";

const PIPELINE_STAGES = ["New Lead", "Contacted", "Proposal Sent", "Negotiation", "Booked", "Completed"];

const DEFAULT_PACKAGES = [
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
  },
  {
    name: "Custom Package",
    price: 0,
    description: "Define a tailored scope of deliverables for custom customer requirements."
  }
];

const STANDARD_ADDONS = [
  { name: "Drone Coverage", price: 15000, selected: false },
  { name: "Extra Hours", price: 5000, selected: false },
  { name: "Live Streaming", price: 10000, selected: false },
  { name: "Premium Album", price: 12000, selected: false },
  { name: "Same-Day Delivery", price: 8000, selected: false },
];

const DEFAULT_CONTRACT_TEMPLATE = (leadName, eventType, eventDate, location) => `
PHOTOGRAPHY SERVICES AGREEMENT

This Agreement is entered into between SnapShare Studio Representative (hereafter "Photographer") and ${leadName || "[Client Name]"} (hereafter "Client") for photography coverage of their upcoming ${eventType || "Event"} on ${eventDate || "[Event Date]"} at ${location || "[Event Location]"}.

1. Services Provided
The Photographer will provide photography coverage as agreed in the accepted quotation. Delivery will be made in high-resolution digital format via the SnapShare client portal.

2. Quotation & Pricing
The total pricing is based on the accepted package and configured add-ons.

3. Payment Terms
A booking advance is due upon signing. The remaining balance must be paid on or before the event date.

4. Intellectual Property & License
The Photographer retains copyright of all photos. Client is granted a personal, non-commercial license to print and share the images.

5. Signatures
Both parties digitally agree to these terms.
`;

function Leads() {
  const { user } = useAuth();
  const [leads, setLeads] = useState([]);
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);
  const [selectedTab, setSelectedTab] = useState("pipeline");
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState("");
  
  // Lead detailed view/edit modal states
  const [viewingLead, setViewingLead] = useState(null);
  const [activeSubTab, setActiveSubTab] = useState("details"); // details, quote, contract, invoice
  const [savingLead, setSavingLead] = useState(false);
  const [editForm, setEditForm] = useState({
    name: "",
    email: "",
    phone: "",
    eventDate: "",
    eventType: "",
    location: "",
    budget: "",
    notes: "",
    status: "New Lead",
  });

  // Quote Builder states inside modal
  const [leadQuote, setLeadQuote] = useState(null);
  const [quoteForm, setQuoteForm] = useState({
    packageName: "Pending Selection",
    packagePrice: 0,
    packageDescription: "Please select your preferred package option below.",
    addons: STANDARD_ADDONS.map(a => ({ ...a, selected: true })), // Pre-check all addons as available to offer
    notes: "",
  });

  // Contract states inside modal
  const [leadContract, setLeadContract] = useState(null);
  const [contractForm, setContractForm] = useState({
    title: "Photography Services Agreement",
    content: "",
  });
  const [ownerSignName, setOwnerSignName] = useState("");
  const [signingOwner, setSigningOwner] = useState(false);

  // Invoice & Payment states inside modal
  const [leadInvoice, setLeadInvoice] = useState(null);
  const [paymentForm, setPaymentForm] = useState({
    amount: "",
    paymentMethod: "UPI",
    referenceId: "",
  });

  // Manual creation form
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    eventDate: "",
    eventType: "",
    location: "",
    budget: "",
    notes: "",
    status: "New Lead",
  });

  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedPortal, setCopiedPortal] = useState(false);

  const loadData = async () => {
    try {
      setLoading(true);
      const [leadsRes, statsRes] = await Promise.all([
        getLeads(),
        getLeadStats(),
      ]);

      if (leadsRes.data?.success) setLeads(leadsRes.data.leads || []);
      if (statsRes.data?.success) setStats(statsRes.data.stats || {});
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user?.studioId) loadData();
  }, [user]);

  const handleCreate = async (e) => {
    e.preventDefault();
    setError("");

    if (!form.name.trim() || !form.email.trim() || !form.phone.trim() || !form.eventType.trim() || !form.location.trim()) {
      setError("Name, email, phone, event type, and location are required.");
      return;
    }

    try {
      setCreating(true);
      const res = await createLead({
        ...form,
        budget: Number(form.budget) || 0,
      });

      if (res.data?.success) {
        setShowCreateModal(false);
        setForm({
          name: "",
          email: "",
          phone: "",
          eventDate: "",
          eventType: "",
          location: "",
          budget: "",
          notes: "",
          status: "New Lead",
        });
        loadData();
      }
    } catch (err) {
      setError(err.response?.data?.message || "Failed to create lead.");
    } finally {
      setCreating(false);
    }
  };

  const handleStatusChange = async (leadId, newStatus) => {
    try {
      const res = await updateLead(leadId, { status: newStatus });
      if (res.data?.success) {
        setLeads((prev) =>
          prev.map((l) => (l._id === leadId ? { ...l, status: newStatus } : l))
        );
        const statsRes = await getLeadStats();
        if (statsRes.data?.success) setStats(statsRes.data.stats || {});
      }
    } catch (err) {
      console.error(err);
      alert("Failed to update status.");
    }
  };

  const loadSubTabData = async (leadId) => {
    try {
      // Simulate/get matching quote, contract, invoice for the viewing lead
      const quotesRes = await getQuotes();
      const contractsRes = await getContracts();
      const invoicesRes = await getInvoices();

      const leadQ = quotesRes.data?.quotes?.find((q) => q.leadId?._id === leadId);
      const leadC = contractsRes.data?.contracts?.find((c) => c.leadId?._id === leadId);
      const leadI = invoicesRes.data?.invoices?.find((i) => i.leadId?._id === leadId);

      setLeadQuote(leadQ || null);
      setLeadContract(leadC || null);
      setLeadInvoice(leadI || null);

      if (!leadC) {
        setContractForm({
          title: "Photography Services Agreement",
          content: DEFAULT_CONTRACT_TEMPLATE(
            editForm.name,
            editForm.eventType,
            editForm.eventDate,
            editForm.location
          ),
        });
      }
    } catch (err) {
      console.error("Error loading sub tab details:", err);
    }
  };

  const openLeadDetails = (lead) => {
    setViewingLead(lead);
    setActiveSubTab("details");
    const initForm = {
      name: lead.name || "",
      email: lead.email || "",
      phone: lead.phone || "",
      eventDate: lead.eventDate || "",
      eventType: lead.eventType || "",
      location: lead.location || "",
      budget: lead.budget || "",
      notes: lead.notes || "",
      status: lead.status || "New Lead",
    };
    setEditForm(initForm);
    // Load associated quotes, contracts, invoices
    loadSubTabData(lead._id);
  };

  const handleUpdateLead = async (e) => {
    e.preventDefault();
    if (!viewingLead) return;
    try {
      setSavingLead(true);
      const res = await updateLead(viewingLead._id, {
        ...editForm,
        budget: Number(editForm.budget) || 0,
      });
      if (res.data?.success) {
        setViewingLead(null);
        loadData();
      }
    } catch (err) {
      alert(err.response?.data?.message || "Failed to update lead details.");
    } finally {
      setSavingLead(false);
    }
  };

  const handleDeleteLead = async (leadId) => {
    if (!window.confirm("Are you sure you want to delete this lead?")) return;
    try {
      const res = await deleteLead(leadId);
      if (res.data?.success) {
        setViewingLead(null);
        loadData();
      }
    } catch (err) {
      alert("Failed to delete lead.");
    }
  };

  // Quote actions inside modal
  const handleSaveQuote = async (e) => {
    e.preventDefault();
    try {
      const res = await createQuote({
        leadId: viewingLead._id,
        packageName: quoteForm.packageName,
        packagePrice: quoteForm.packagePrice,
        packageDescription: quoteForm.packageDescription,
        addons: quoteForm.addons,
        notes: quoteForm.notes,
      });
      if (res.data?.success) {
        alert("Quote proposal created and sent to client!");
        loadSubTabData(viewingLead._id);
        loadData();
      }
    } catch (err) {
      alert("Failed to create quote.");
    }
  };

  // Contract actions inside modal
  const handleSaveContract = async (e) => {
    e.preventDefault();
    try {
      const res = await createContract({
        leadId: viewingLead._id,
        title: contractForm.title,
        content: contractForm.content,
      });
      if (res.data?.success) {
        alert("Contract terms generated and sent to client!");
        loadSubTabData(viewingLead._id);
      }
    } catch (err) {
      alert("Failed to create contract.");
    }
  };

  const handleOwnerSignContract = async (e) => {
    e.preventDefault();
    if (!ownerSignName.trim() || !leadContract) return;

    try {
      setSigningOwner(true);
      const res = await ownerSignContract(leadContract._id, ownerSignName);
      if (res.data?.success) {
        alert("Contract signed successfully as Studio Owner!");
        loadSubTabData(viewingLead._id);
        setOwnerSignName("");
      }
    } catch (err) {
      alert("Signature registration failed.");
    } finally {
      setSigningOwner(false);
    }
  };

  // Invoice actions inside modal
  const handleCreateInvoiceFromQuote = async () => {
    if (!leadQuote) return;
    try {
      const items = [
        { description: `${leadQuote.packageName} (Base)`, amount: leadQuote.packagePrice }
      ];
      leadQuote.addons.forEach(a => {
        if (a.selected) {
          items.push({ description: `${a.name} (Add-on)`, amount: a.price * a.quantity });
        }
      });

      const res = await createInvoice({
        leadId: viewingLead._id,
        items,
        dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000), // 14 days due
      });
      if (res.data?.success) {
        alert("Invoice statement generated successfully!");
        loadSubTabData(viewingLead._id);
      }
    } catch (err) {
      alert("Failed to generate invoice.");
    }
  };

  const handleRecordPayment = async (e) => {
    e.preventDefault();
    if (!paymentForm.amount || !leadInvoice) return;

    try {
      const res = await recordPayment(leadInvoice._id, {
        amount: Number(paymentForm.amount),
        paymentMethod: paymentForm.paymentMethod,
        referenceId: paymentForm.referenceId,
      });
      if (res.data?.success) {
        alert("Payment milestone transaction logged!");
        setPaymentForm({ amount: "", paymentMethod: "UPI", referenceId: "" });
        loadSubTabData(viewingLead._id);
      }
    } catch (err) {
      alert("Failed to record payment.");
    }
  };

  const copyConnectLink = () => {
    const connectUrl = `${window.location.origin}/connect/${user?.studioId || ""}`;
    navigator.clipboard.writeText(connectUrl);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const copyClientPortalLink = (leadId) => {
    const portalUrl = `${window.location.origin}/portal/${leadId}`;
    navigator.clipboard.writeText(portalUrl);
    setCopiedPortal(true);
    setTimeout(() => setCopiedPortal(false), 2000);
  };

  const getScoreBadgeColor = (score) => {
    if (score >= 70) return "bg-green-50 text-green-700 border-green-200";
    if (score >= 40) return "bg-orange-50 text-orange-700 border-orange-200";
    return "bg-slate-50 text-slate-600 border-slate-200";
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-brand-900 tracking-tight">Leads & Inquiries</h1>
            <p className="text-brand-500 text-sm mt-1">Manage customer acquisition, event bookings, and lead scoring.</p>
          </div>
          <Button variant="accent" shine onClick={() => setShowCreateModal(true)}>
            + Add Manual Lead
          </Button>
        </div>

        {/* Social sharing lead capture link banner */}
        {user?.studioId && (
          <Card className="p-5 bg-white border border-brand-200/60 shadow-sm flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="space-y-1">
              <h4 className="font-semibold text-brand-900 text-sm">Bio & Social Media Booking Link</h4>
              <p className="text-brand-500 text-xs font-light">Copy this link and share it in your Instagram bio or WhatsApp profile. Clients can submit event inquiries directly without creating an account.</p>
            </div>
            <div className="flex items-center gap-2">
              <span className="bg-brand-50 border border-brand-100 rounded-xl px-3 py-2 text-xs text-brand-700 font-mono select-all truncate max-w-[200px] sm:max-w-none">
                {`${window.location.origin}/connect/${user.studioId}`}
              </span>
              <Button variant="accent" size="sm" onClick={copyConnectLink}>
                {copiedLink ? "Copied!" : "Copy Share Link"}
              </Button>
            </div>
          </Card>
        )}

        {/* Tab Selection */}
        <div className="border-b border-brand-100 flex gap-6 text-sm font-medium">
          <button
            onClick={() => setSelectedTab("pipeline")}
            className={`pb-3 transition cursor-pointer relative ${
              selectedTab === "pipeline" ? "text-accent-500 font-bold border-b-2 border-accent-500" : "text-brand-500 hover:text-brand-700"
            }`}
          >
            Sales Pipeline
          </button>
          <button
            onClick={() => setSelectedTab("list")}
            className={`pb-3 transition cursor-pointer relative ${
              selectedTab === "list" ? "text-accent-500 font-bold border-b-2 border-accent-500" : "text-brand-500 hover:text-brand-700"
            }`}
          >
            All Leads List
          </button>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="w-10 h-10 border-4 border-brand-200 border-t-accent-500 rounded-full animate-spin" />
          </div>
        ) : selectedTab === "pipeline" ? (
          /* Kanban Board View */
          <div className="grid grid-cols-1 md:grid-cols-3 xl:grid-cols-6 gap-4 items-start overflow-x-auto pb-4">
            {PIPELINE_STAGES.map((stage) => {
              const stageLeads = leads.filter((l) => l.status === stage);
              return (
                <div key={stage} className="bg-brand-50/40 border border-brand-100 rounded-2xl p-4 space-y-4 min-w-[220px]">
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold text-brand-900 text-sm">{stage}</h3>
                    <Badge variant="neutral" className="text-[10px]">
                      {stageLeads.length}
                    </Badge>
                  </div>

                  <div className="space-y-3 max-h-[600px] overflow-y-auto pr-1">
                    {stageLeads.length === 0 ? (
                      <div className="text-[10px] text-brand-400 text-center py-8 bg-white border border-dashed border-brand-200 rounded-xl">
                        No leads in stage
                      </div>
                    ) : (
                      stageLeads.map((lead) => (
                        <div
                          key={lead._id}
                          onClick={() => openLeadDetails(lead)}
                          className="bg-white border border-brand-200 rounded-xl p-3 shadow-sm hover:shadow-md hover:border-accent-300 transition cursor-pointer space-y-2.5"
                        >
                          <div className="flex items-start justify-between gap-1.5">
                            <span className="font-semibold text-brand-900 text-xs truncate max-w-[130px]">
                              {lead.name}
                            </span>
                            <span
                              className={`text-[9px] font-bold border px-1.5 py-0.5 rounded-full ${getScoreBadgeColor(
                                lead.score
                              )}`}
                            >
                              {lead.score}
                            </span>
                          </div>

                          <div className="text-[10px] text-brand-500 space-y-0.5">
                            {lead.eventType && <p>🎉 {lead.eventType}</p>}
                            {lead.eventDate && <p>📅 {lead.eventDate}</p>}
                            {lead.location && <p>📍 {lead.location}</p>}
                          </div>

                          <div className="flex items-center justify-between border-t border-brand-100 pt-2 text-[9px] text-brand-400">
                            <Badge variant={lead.source === "widget" ? "accent" : "neutral"} className="capitalize text-[8px] px-1.5 py-0">
                              {lead.source}
                            </Badge>
                            
                            {/* Pipeline Shift Controls */}
                            <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                              {PIPELINE_STAGES.indexOf(stage) > 0 && (
                                <button
                                  onClick={() =>
                                    handleStatusChange(
                                      lead._id,
                                      PIPELINE_STAGES[PIPELINE_STAGES.indexOf(stage) - 1]
                                    )
                                  }
                                  className="p-1 border border-brand-200 hover:border-accent-500 rounded bg-white font-bold"
                                >
                                  ←
                                </button>
                              )}
                              {PIPELINE_STAGES.indexOf(stage) < PIPELINE_STAGES.length - 1 && (
                                <button
                                  onClick={() =>
                                    handleStatusChange(
                                      lead._id,
                                      PIPELINE_STAGES[PIPELINE_STAGES.indexOf(stage) + 1]
                                    )
                                  }
                                  className="p-1 border border-brand-200 hover:border-accent-500 rounded bg-white font-bold"
                                >
                                  →
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          /* List View Table */
          leads.length === 0 ? (
            <EmptyState
              title="No Leads Found"
              description="Start capturing inquiries using manual additions or social connect links."
              action={
                <Button variant="accent" onClick={() => setShowCreateModal(true)}>
                  Add First Lead
                </Button>
              }
            />
          ) : (
            <Card padding={false}>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="bg-brand-50/50 border-b border-brand-100 text-[10px] font-semibold uppercase tracking-wider text-brand-500">
                      <th className="px-6 py-4">Name</th>
                      <th className="px-6 py-4">Email</th>
                      <th className="px-6 py-4">Phone</th>
                      <th className="px-6 py-4">Event Type</th>
                      <th className="px-6 py-4">Event Date</th>
                      <th className="px-6 py-4">Location</th>
                      <th className="px-6 py-4">Score</th>
                      <th className="px-6 py-4">Status</th>
                      <th className="px-6 py-4">Source</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-brand-100">
                    {leads.map((lead) => (
                      <tr
                        key={lead._id}
                        onClick={() => openLeadDetails(lead)}
                        className="hover:bg-brand-50/20 cursor-pointer transition"
                      >
                        <td className="px-6 py-4 font-semibold text-brand-900">{lead.name}</td>
                        <td className="px-6 py-4 text-brand-600">{lead.email}</td>
                        <td className="px-6 py-4 text-brand-500">{lead.phone}</td>
                        <td className="px-6 py-4 text-brand-600">{lead.eventType || "—"}</td>
                        <td className="px-6 py-4 text-brand-600">{lead.eventDate || "—"}</td>
                        <td className="px-6 py-4 text-brand-600">{lead.location || "—"}</td>
                        <td className="px-6 py-4">
                          <span
                            className={`text-xs px-2.5 py-1 rounded-full border ${getScoreBadgeColor(
                              lead.score
                            )} font-semibold`}
                          >
                            {lead.score}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <Badge variant="accent">{lead.status}</Badge>
                        </td>
                        <td className="px-6 py-4 text-xs font-semibold uppercase text-brand-400 tracking-wider">
                          {lead.source}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          )
        )}
      </div>

      {/* Manual Lead Creation Modal */}
      {showCreateModal && (
        <Modal maxWidth="max-w-md">
          <Modal.Body>
            <h2 className="text-2xl font-bold text-brand-900 mb-4 font-display">Add Manual Lead</h2>
            {error && (
              <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs text-red-700 font-medium mb-4">
                {error}
              </div>
            )}
            <form onSubmit={handleCreate} className="space-y-4">
              <Input
                label="Client Name *"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
              <div className="grid grid-cols-2 gap-4">
                <Input
                  label="Email *"
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                />
                <Input
                  label="Phone *"
                  required
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <Input
                  label="Event Type *"
                  required
                  placeholder="e.g. Wedding"
                  value={form.eventType}
                  onChange={(e) => setForm({ ...form, eventType: e.target.value })}
                />
                <Input
                  label="Event Date"
                  type="date"
                  value={form.eventDate}
                  onChange={(e) => setForm({ ...form, eventDate: e.target.value })}
                />
              </div>

              <Input
                label="Location *"
                required
                placeholder="e.g. Bangalore"
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
              />

              <div>
                <label className="text-xs font-semibold text-brand-400 uppercase tracking-wider block mb-1">Pipeline Stage</label>
                <select
                  value={form.status}
                  onChange={(e) => setForm({ ...form, status: e.target.value })}
                  className="w-full bg-white border border-brand-200 rounded-xl px-3 py-2.5 text-sm"
                >
                  {PIPELINE_STAGES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>

              <Input.Textarea
                label="Requirements / Notes"
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
              />

              <div className="grid grid-cols-2 gap-3 pt-2">
                <Button type="button" variant="secondary" onClick={() => setShowCreateModal(false)}>
                  Cancel
                </Button>
                <Button type="submit" variant="accent" disabled={creating}>
                  {creating ? "Adding..." : "Add Lead"}
                </Button>
              </div>
            </form>
          </Modal.Body>
        </Modal>
      )}

      {/* Viewing / Editing Lead Details & Lifecycle Management Modal */}
      {viewingLead && (
        <Modal maxWidth="max-w-3xl">
          <Modal.Body>
            <div className="flex items-center justify-between mb-4 border-b border-brand-100 pb-3">
              <div>
                <h2 className="text-2xl font-bold text-brand-900 font-display">Manage Client Lifecycle</h2>
                <p className="text-brand-400 text-xs mt-0.5">Lead: {viewingLead.name}</p>
              </div>
              <div className="flex items-center gap-3">
                <span className={`text-xs px-2.5 py-1 rounded-full border ${getScoreBadgeColor(viewingLead.score)} font-semibold`}>
                  Score: {viewingLead.score} / 100
                </span>
                <button
                  type="button"
                  onClick={() => setViewingLead(null)}
                  className="text-brand-400 hover:text-brand-700 text-xl font-light p-1 transition cursor-pointer hover:bg-brand-50 rounded-lg w-8 h-8 flex items-center justify-center border border-brand-100/50"
                  aria-label="Close"
                >
                  ✕
                </button>
              </div>
            </div>

            {/* Modal Internal Navigation */}
            <div className="flex gap-4 border-b border-brand-100 pb-3 mb-4 text-xs font-semibold uppercase tracking-wider">
              {["details", "quote", "contract", "invoice"].map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveSubTab(tab)}
                  className={`pb-1.5 transition cursor-pointer relative ${
                    activeSubTab === tab ? "text-accent-500 font-bold border-b-2 border-accent-500" : "text-brand-400 hover:text-brand-700"
                  }`}
                >
                  {tab === "details" ? "Lead Info" : tab === "quote" ? "Quote Builder" : tab === "contract" ? "Contract" : "Billing Invoice"}
                </button>
              ))}
            </div>

            {activeSubTab === "details" && (
              <form onSubmit={handleUpdateLead} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <Input
                    label="Client Name"
                    required
                    value={editForm.name}
                    onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                  />
                  <div className="flex flex-col">
                    <label className="text-xs font-semibold text-brand-400 uppercase tracking-wider block mb-1">Client Portal Link</label>
                    <div className="flex gap-2">
                      <span className="bg-brand-50 border border-brand-100 rounded-xl px-3 py-2 text-[10px] text-brand-700 font-mono select-all truncate flex-1 self-center">
                        {`${window.location.origin}/portal/${viewingLead._id}`}
                      </span>
                      <Button type="button" variant="light" size="sm" onClick={() => copyClientPortalLink(viewingLead._id)}>
                        {copiedPortal ? "Copied!" : "Copy"}
                      </Button>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <Input
                    label="Email"
                    type="email"
                    required
                    value={editForm.email}
                    onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
                  />
                  <Input
                    label="Phone"
                    required
                    value={editForm.phone}
                    onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
                  />
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <Input
                    label="Event Type"
                    value={editForm.eventType}
                    onChange={(e) => setEditForm({ ...editForm, eventType: e.target.value })}
                  />
                  <Input
                    label="Event Date"
                    type="date"
                    value={editForm.eventDate}
                    onChange={(e) => setEditForm({ ...editForm, eventDate: e.target.value })}
                  />
                  <Input
                    label="Location"
                    value={editForm.location}
                    onChange={(e) => setEditForm({ ...editForm, location: e.target.value })}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-semibold text-brand-400 uppercase tracking-wider block">Pipeline Stage</label>
                    <select
                      value={editForm.status}
                      onChange={(e) => setEditForm({ ...editForm, status: e.target.value })}
                      className="mt-1 w-full bg-white border border-brand-200 rounded-xl px-3 py-2.5 text-sm"
                    >
                      {PIPELINE_STAGES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <Input.Textarea
                  label="Requirements / Notes"
                  value={editForm.notes}
                  onChange={(e) => setEditForm({ ...editForm, notes: e.target.value })}
                />

                <div className="flex flex-col sm:flex-row gap-3 pt-2">
                  <Button type="button" variant="secondary" className="sm:flex-1" onClick={() => setViewingLead(null)}>
                    Cancel
                  </Button>
                  <Button type="button" variant="danger" className="sm:flex-1" onClick={() => handleDeleteLead(viewingLead._id)}>
                    Delete Lead
                  </Button>
                  <Button type="submit" variant="accent" className="sm:flex-1" disabled={savingLead}>
                    {savingLead ? "Saving..." : "Save Changes"}
                  </Button>
                </div>
              </form>
            )}

            {activeSubTab === "quote" && (
              <div className="space-y-6">
                {leadQuote ? (
                  <div className="space-y-4">
                    <div className="flex justify-between items-center bg-brand-50 p-4 rounded-xl border border-brand-100">
                      <div>
                        <h4 className="font-semibold text-sm text-brand-900">{leadQuote.packageName}</h4>
                        <p className="text-brand-500 text-xs mt-0.5">Total Quote Price: <strong>₹{leadQuote.totalPrice.toLocaleString("en-IN")}</strong></p>
                      </div>
                      <Badge variant={leadQuote.status === "accepted" ? "accent" : leadQuote.status === "declined" ? "neutral" : "warning"}>
                        {leadQuote.status}
                      </Badge>
                    </div>

                    <div className="text-xs space-y-2">
                      <p><strong>Package Description:</strong> {leadQuote.packageDescription}</p>
                      <p><strong>Configured Add-ons:</strong></p>
                      <ul className="list-disc pl-5 space-y-1 text-brand-600">
                        {leadQuote.addons.map((addon) => (
                          <li key={addon.name}>
                            {addon.name} — ₹{addon.price.toLocaleString("en-IN")} {addon.selected ? "(Selected by Client)" : "(Optional)"}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleSaveQuote} className="space-y-4">
                    <h3 className="text-sm font-semibold text-brand-900 font-display">Generate Quote Proposal Link</h3>
                    <p className="text-brand-500 text-xs leading-relaxed font-light">
                      This will initialize a custom proposal board for the client. The client will be able to select their preferred package (Bronze, Silver, or Gold) and configure any optional add-ons directly from their portal.
                    </p>

                    {/* Standard Addons select */}
                    <div>
                      <label className="text-xs font-semibold text-brand-400 uppercase tracking-wider block mb-2">Enable Optional Add-ons</label>
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                        {quoteForm.addons.map((addon, index) => (
                          <label key={addon.name} className="flex items-center gap-2 text-xs p-2 border border-brand-100 rounded-lg hover:bg-brand-50 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={addon.selected}
                              className="accent-accent-500"
                              onChange={(e) => {
                                const newAddons = [...quoteForm.addons];
                                newAddons[index].selected = e.target.checked;
                                setQuoteForm({ ...quoteForm, addons: newAddons });
                              }}
                            />
                            <span>{addon.name} (₹{addon.price.toLocaleString("en-IN")})</span>
                          </label>
                        ))}
                      </div>
                    </div>

                    <Button type="submit" variant="accent" className="w-full">
                      Generate & Send Quote Proposal
                    </Button>
                  </form>
                )}
              </div>
            )}

            {activeSubTab === "contract" && (
              <div className="space-y-6">
                {leadContract ? (
                  <div className="space-y-4">
                    <div className="flex justify-between items-center bg-brand-50 p-4 rounded-xl border border-brand-100">
                      <div>
                        <h4 className="font-semibold text-sm text-brand-900">{leadContract.title}</h4>
                        <p className="text-brand-500 text-xs mt-0.5">Agreement Status: <strong>{leadContract.status === "signed" ? "Signed" : "Sent / Pending Signature"}</strong></p>
                      </div>
                      <Badge variant={leadContract.status === "signed" ? "accent" : "warning"}>
                        {leadContract.status}
                      </Badge>
                    </div>

                    {/* Signature Statuses */}
                    <div className="grid grid-cols-2 gap-4 text-xs">
                      <div className="border border-brand-100 p-3 rounded-xl bg-brand-50/20">
                        <p className="font-semibold text-brand-500 uppercase tracking-wider text-[9px] mb-1">Studio Owner Signature</p>
                        {leadContract.ownerSignature?.name ? (
                          <div className="text-brand-800">
                            <p>🖋 Signed by: {leadContract.ownerSignature.name}</p>
                            <p className="text-[10px] text-brand-400">{new Date(leadContract.ownerSignature.signedAt).toLocaleDateString()}</p>
                          </div>
                        ) : (
                          <form onSubmit={handleOwnerSignContract} className="flex gap-2 items-center">
                            <input
                              type="text"
                              required
                              placeholder="Your Sign Name"
                              value={ownerSignName}
                              onChange={(e) => setOwnerSignName(e.target.value)}
                              className="border border-brand-200 rounded-xl px-2 py-1 text-xs bg-white flex-1"
                            />
                            <Button size="sm" type="submit" disabled={signingOwner}>Sign</Button>
                          </form>
                        )}
                      </div>

                      <div className="border border-brand-100 p-3 rounded-xl bg-brand-50/20">
                        <p className="font-semibold text-brand-500 uppercase tracking-wider text-[9px] mb-1">Client Signature</p>
                        {leadContract.clientSignature?.name ? (
                          <div className="text-brand-800">
                            <p>🖋 Signed by: {leadContract.clientSignature.name}</p>
                            <p className="text-[10px] text-brand-400">{new Date(leadContract.clientSignature.signedAt).toLocaleDateString()}</p>
                          </div>
                        ) : (
                          <p className="text-brand-400 italic pt-1">Awaiting client signature...</p>
                        )}
                      </div>
                    </div>

                    {/* Audit log logs */}
                    {leadContract.auditLog && leadContract.auditLog.length > 0 && (
                      <div className="space-y-1">
                        <p className="font-semibold text-brand-400 text-[10px] uppercase tracking-wider">Contract Log History</p>
                        <div className="text-[10px] font-mono border border-brand-100 bg-brand-50/10 p-2.5 rounded-xl space-y-1 max-h-[120px] overflow-y-auto">
                          {leadContract.auditLog.map((log, idx) => (
                            <div key={idx} className="flex justify-between py-0.5 border-b border-brand-50">
                              <span>⏱ {new Date(log.timestamp).toLocaleString()} — {log.details}</span>
                              <span className="text-brand-400">IP: {log.ipAddress}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <form onSubmit={handleSaveContract} className="space-y-4">
                    <h3 className="text-sm font-semibold text-brand-900">Generate Agreement Contract</h3>
                    <Input
                      label="Contract Title"
                      value={contractForm.title}
                      onChange={(e) => setContractForm({ ...contractForm, title: e.target.value })}
                    />
                    <Input.Textarea
                      label="Contract Body Agreement Terms"
                      rows={8}
                      value={contractForm.content}
                      onChange={(e) => setContractForm({ ...contractForm, content: e.target.value })}
                    />
                    <Button type="submit" variant="accent" className="w-full">
                      Generate Agreement Terms
                    </Button>
                  </form>
                )}
              </div>
            )}

            {activeSubTab === "invoice" && (
              <div className="space-y-6">
                {leadInvoice ? (
                  <div className="space-y-6">
                    {/* Invoice detail stats */}
                    <div className="grid grid-cols-3 gap-4 text-center border border-brand-100 p-4 rounded-xl bg-brand-50/20">
                      <div>
                        <p className="text-[10px] font-semibold text-brand-400 uppercase tracking-widest">Total Invoice</p>
                        <p className="text-lg font-bold text-brand-900 mt-1">₹{leadInvoice.totalAmount.toLocaleString("en-IN")}</p>
                      </div>
                      <div>
                        <p className="text-[10px] font-semibold text-brand-400 uppercase tracking-widest">Paid Amount</p>
                        <p className="text-lg font-bold text-emerald-600 mt-1">₹{leadInvoice.paidAmount.toLocaleString("en-IN")}</p>
                      </div>
                      <div>
                        <p className="text-[10px] font-semibold text-brand-400 uppercase tracking-widest">Remaining Balance</p>
                        <p className="text-lg font-bold text-accent-600 mt-1">
                          ₹{(leadInvoice.totalAmount - leadInvoice.paidAmount).toLocaleString("en-IN")}
                        </p>
                      </div>
                    </div>

                    {/* Items table */}
                    <div className="space-y-2">
                      <p className="font-semibold text-brand-900 text-xs">Invoice Items</p>
                      <div className="border border-brand-100 rounded-xl overflow-hidden text-xs">
                        <table className="w-full text-left">
                          <thead className="bg-brand-50 text-[10px] uppercase font-semibold text-brand-500">
                            <tr>
                              <th className="px-4 py-2">Description</th>
                              <th className="px-4 py-2 text-right">Amount</th>
                            </tr>
                          </thead>
                          <tbody>
                            {leadInvoice.items.map((item, i) => (
                              <tr key={i} className="border-b border-brand-50">
                                <td className="px-4 py-2 text-brand-800">{item.description}</td>
                                <td className="px-4 py-2 text-right text-brand-900 font-semibold">₹{item.amount.toLocaleString("en-IN")}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>

                    {/* Payments log */}
                    <div className="grid md:grid-cols-2 gap-4">
                      {/* Recorded Payments list */}
                      <div className="space-y-2">
                        <p className="font-semibold text-brand-900 text-xs">Logged Payments</p>
                        <div className="space-y-2 max-h-[160px] overflow-y-auto pr-1">
                          {leadInvoice.payments && leadInvoice.payments.length > 0 ? (
                            leadInvoice.payments.map((p, i) => (
                              <div key={i} className="p-2.5 border border-brand-100 bg-white rounded-xl text-xs flex justify-between items-center">
                                <div>
                                  <p className="font-bold text-brand-900">₹{p.amount.toLocaleString("en-IN")}</p>
                                  <p className="text-[9px] text-brand-400">{p.paymentMethod} {p.referenceId ? `· Ref: ${p.referenceId}` : ""}</p>
                                </div>
                                <span className="text-[9px] text-brand-500">{new Date(p.date).toLocaleDateString()}</span>
                              </div>
                            ))
                          ) : (
                            <p className="text-xs text-brand-400 italic">No payments logged yet.</p>
                          )}
                        </div>
                      </div>

                      {/* Log payment Form */}
                      {leadInvoice.status !== "paid" && (
                        <form onSubmit={handleRecordPayment} className="p-4 border border-brand-100 rounded-xl bg-brand-50/30 space-y-3">
                          <p className="font-semibold text-brand-900 text-xs">Record Payment Transaction</p>
                          <div className="grid grid-cols-2 gap-2">
                            <Input
                              placeholder="Amount (INR)"
                              type="number"
                              required
                              value={paymentForm.amount}
                              onChange={(e) => setPaymentForm({ ...paymentForm, amount: e.target.value })}
                            />
                            <select
                              value={paymentForm.paymentMethod}
                              onChange={(e) => setPaymentForm({ ...paymentForm, paymentMethod: e.target.value })}
                              className="border border-brand-200 bg-white rounded-xl text-xs px-2.5 py-2 focus:outline-none"
                            >
                              {["UPI", "Cash", "Bank Transfer", "Credit Card"].map((m) => (
                                <option key={m} value={m}>{m}</option>
                              ))}
                            </select>
                          </div>
                          <Input
                            placeholder="Reference / Transaction ID"
                            value={paymentForm.referenceId}
                            onChange={(e) => setPaymentForm({ ...paymentForm, referenceId: e.target.value })}
                          />
                          <Button type="submit" variant="accent" size="sm" className="w-full">Record Payment</Button>
                        </form>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="p-8 text-center bg-white space-y-4">
                    <span className="text-3xl">💰</span>
                    <h4 className="font-display text-lg font-light text-brand-700">Billing Invoice Pending</h4>
                    <p className="text-xs text-brand-500 max-w-sm mx-auto">Generate a custom invoice breakdown for billing instalments. You can generate it directly based on the quotation options accepted by the client.</p>
                    <Button
                      variant="accent"
                      disabled={!leadQuote || leadQuote.status !== "accepted"}
                      onClick={handleCreateInvoiceFromQuote}
                    >
                      {!leadQuote
                        ? "Create Quotation First"
                        : leadQuote.status !== "accepted"
                        ? "Awaiting Quote Acceptance"
                        : "Generate Invoice from Accepted Quote"}
                    </Button>
                  </div>
                )}
              </div>
            )}
          </Modal.Body>
        </Modal>
      )}
    </DashboardLayout>
  );
}

export default Leads;
