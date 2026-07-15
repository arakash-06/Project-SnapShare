import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getStudios, createStudio, updateStudio, deleteStudio } from "../services/studioService";
import DashboardLayout from "../layouts/DashboardLayout";
import Button from "../components/ui/Button";
import Badge from "../components/ui/Badge";
import Card from "../components/ui/Card";
import Input from "../components/ui/Input";
import Modal from "../components/ui/Modal";
import EmptyState from "../components/ui/EmptyState";

function Studios() {
  const navigate = useNavigate();
  const [studios, setStudios] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState("");
  const [form, setForm] = useState({
    studioName: "",
    phone: "",
    email: "",
    address: "",
    ownerName: "",
    ownerEmail: "",
    ownerPassword: "",
    ownerPhone: "",
  });

  const loadStudios = async () => {
    try {
      setLoading(true);
      const res = await getStudios();
      if (res.data?.success) setStudios(res.data.studios || []);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStudios();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setCreateError("");
    try {
      setCreating(true);
      await createStudio(form);
      setShowCreate(false);
      setCreateError("");
      setForm({
        studioName: "",
        phone: "",
        email: "",
        address: "",
        ownerName: "",
        ownerEmail: "",
        ownerPassword: "",
        ownerPhone: "",
      });
      loadStudios();
    } catch (error) {
      const status = error.response?.status;
      const message = error.response?.data?.message;

      if (status === 404) {
        setCreateError("Studio API not found. Please restart the backend server and try again.");
      } else if (status === 409) {
        setCreateError(message || "Owner email is already registered. Use a different owner email.");
      } else if (status === 403) {
        setCreateError("You do not have permission to create studios. Sign in as Platform Admin.");
      } else {
        setCreateError(message || "Failed to create studio. Check your connection and try again.");
      }
    } finally {
      setCreating(false);
    }
  };

  const toggleActive = async (studio) => {
    try {
      await updateStudio(studio._id, { isActive: !studio.isActive });
      loadStudios();
    } catch (error) {
      alert("Failed to update studio");
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("Delete this studio and all its users?")) return;
    try {
      await deleteStudio(id);
      loadStudios();
    } catch (error) {
      alert("Failed to delete studio");
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-brand-900 tracking-tight">Studios</h1>
            <p className="text-brand-500 text-sm mt-1">Manage photography studios on the SnapShare platform.</p>
          </div>
          <Button variant="accent" shine onClick={() => { setCreateError(""); setShowCreate(true); }}>
            + Create Studio
          </Button>
        </div>

        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => <div key={i} className="skeleton h-20 w-full rounded-2xl" />)}
          </div>
        ) : studios.length === 0 ? (
          <EmptyState
            title="No studios yet"
            description="Create your first studio to onboard a photography business."
            action={<Button variant="accent" onClick={() => setShowCreate(true)}>Create Studio</Button>}
          />
        ) : (
          <div className="grid md:grid-cols-2 gap-4">
            {studios.map((studio) => (
              <Card key={studio._id} premium>
                <div className="flex justify-between items-start gap-2">
                  <div>
                    <h2 className="text-xl font-display text-brand-900">{studio.studioName}</h2>
                    <p className="text-xs text-brand-500 mt-1">{studio.email || studio.phone || "No contact info"}</p>
                  </div>
                  <Badge variant={studio.isActive ? "success" : "neutral"} className="text-[10px]">
                    {studio.isActive ? "Active" : "Suspended"}
                  </Badge>
                </div>
                <div className="mt-4 grid grid-cols-3 gap-2 text-center text-xs">
                  <button
                    type="button"
                    onClick={() => navigate(`/events?studioId=${studio._id}`)}
                    className="bg-brand-50 rounded-lg p-2 hover:bg-accent-50 hover:border-accent-200 border border-transparent transition cursor-pointer"
                  >
                    <p className="font-bold text-brand-900">{studio.stats?.eventCount ?? 0}</p>
                    <p className="text-brand-400">Events</p>
                  </button>
                  <div className="bg-brand-50 rounded-lg p-2">
                    <p className="font-bold text-brand-900">{studio.stats?.photoCount ?? 0}</p>
                    <p className="text-brand-400">Photos</p>
                  </div>
                  <div className="bg-brand-50 rounded-lg p-2">
                    <p className="font-bold text-brand-900">{studio.stats?.memberCount ?? 0}</p>
                    <p className="text-brand-400">Team</p>
                  </div>
                </div>
                {studio.ownerId && (
                  <p className="text-xs text-brand-500 mt-3">
                    Owner: {studio.ownerId.name} ({studio.ownerId.email})
                  </p>
                )}
                <div className="mt-4 flex flex-wrap gap-2">
                  <Button variant="accent" size="sm" onClick={() => navigate(`/events?studioId=${studio._id}`)}>
                    View Events
                  </Button>
                  <Button variant="secondary" size="sm" onClick={() => toggleActive(studio)}>
                    {studio.isActive ? "Suspend" : "Activate"}
                  </Button>
                  <Button variant="danger" size="sm" onClick={() => handleDelete(studio._id)}>
                    Delete
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>

      {showCreate && (
        <Modal maxWidth="max-w-lg">
          <Modal.Body>
            <h2 className="text-2xl font-bold text-brand-900 mb-4">Create Studio</h2>
            <form onSubmit={handleCreate} className="space-y-4">
              <Input label="Studio Name" required value={form.studioName} onChange={(e) => setForm({ ...form, studioName: e.target.value })} />
              <div className="grid grid-cols-2 gap-3">
                <Input label="Studio Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
                <Input label="Studio Email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
              </div>
              <Input label="Address" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
              <hr className="border-brand-100" />
              <p className="text-xs font-semibold text-brand-400 uppercase tracking-wider">Studio Owner Account</p>
              <Input label="Owner Name" required value={form.ownerName} onChange={(e) => setForm({ ...form, ownerName: e.target.value })} />
              <div className="grid grid-cols-2 gap-3">
                <Input label="Owner Email" type="email" required value={form.ownerEmail} onChange={(e) => setForm({ ...form, ownerEmail: e.target.value })} />
                <Input label="Owner Phone" value={form.ownerPhone} onChange={(e) => setForm({ ...form, ownerPhone: e.target.value })} />
              </div>
              <Input label="Owner Password" type="password" required value={form.ownerPassword} onChange={(e) => setForm({ ...form, ownerPassword: e.target.value })} />

              {createError && (
                <p className="text-red-600 text-xs font-medium bg-red-50 border border-red-100 rounded-xl px-3 py-2">
                  {createError}
                </p>
              )}

              <div className="grid grid-cols-2 gap-3 pt-2">
                <Button type="button" variant="secondary" onClick={() => { setShowCreate(false); setCreateError(""); }}>Cancel</Button>
                <Button type="submit" variant="accent" disabled={creating}>{creating ? "Creating..." : "Create Studio"}</Button>
              </div>
            </form>
          </Modal.Body>
        </Modal>
      )}
    </DashboardLayout>
  );
}

export default Studios;
