import { useEffect, useState } from "react";
import { getTeamMembers, createTeamMember, updateTeamMember, deleteTeamMember } from "../services/userService";
import { useAuth } from "../context/AuthContext";
import { canManageTeam, getRoleLabel, isStudioOwner, isManager, isStaff } from "../services/authService";
import DashboardLayout from "../layouts/DashboardLayout";
import Button from "../components/ui/Button";
import Badge from "../components/ui/Badge";
import Card from "../components/ui/Card";
import Input from "../components/ui/Input";
import Modal from "../components/ui/Modal";
import EmptyState from "../components/ui/EmptyState";

function Team() {
  const { user } = useAuth();
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    phone: "",
    role: "staff",
  });

  const loadTeam = async () => {
    try {
      setLoading(true);
      const res = await getTeamMembers();
      if (res.data?.success) setMembers(res.data.users || []);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user && (canManageTeam(user) || isStaff(user))) loadTeam();
  }, [user]);

  const allowedRoles = () => {
    if (user?.role === "studio_owner") return ["manager", "staff"];
    if (user?.role === "manager" || user?.role === "lead_editor") return ["staff"];
    return ["manager", "staff"];
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      setCreating(true);
      await createTeamMember(form);
      setShowCreate(false);
      setForm({ name: "", email: "", password: "", phone: "", role: "staff" });
      loadTeam();
    } catch (error) {
      alert(error.response?.data?.message || "Failed to create team member");
    } finally {
      setCreating(false);
    }
  };

  const handleDelete = async (member) => {
    if (!window.confirm(`Delete ${member.name}? This cannot be undone.`)) return;
    try {
      await deleteTeamMember(member._id);
      loadTeam();
    } catch (error) {
      alert(error.response?.data?.message || "Failed to delete member");
    }
  };

  const toggleActive = async (member) => {
    try {
      await updateTeamMember(member._id, { isActive: !member.isActive });
      loadTeam();
    } catch {
      alert("Failed to update member");
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-brand-900 tracking-tight">Team</h1>
            <p className="text-brand-500 text-sm mt-1">
              {isManager(user)
                ? "Manage staff assigned to you and assign them to events."
                : isStaff(user)
                ? "View managers and team members assigned to your events."
                : "Manage managers and staff for your studio."}
            </p>
          </div>
          {canManageTeam(user) && (
            <Button variant="accent" shine onClick={() => setShowCreate(true)}>
              + Add Member
            </Button>
          )}
        </div>

        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => <div key={i} className="skeleton h-16 w-full rounded-2xl" />)}
          </div>
        ) : members.length === 0 ? (
          <EmptyState
            title="No team members"
            description={isStaff(user) ? "You have no managers or staff assigned to your events." : "Add managers and staff to help manage events and uploads."}
            action={canManageTeam(user) ? <Button variant="accent" onClick={() => setShowCreate(true)}>Add Member</Button> : null}
          />
        ) : (
          <Card padding={false}>
            <div className="divide-y divide-brand-100">
              {members.map((member) => (
                <div key={member._id} className="px-6 py-4 flex items-center justify-between gap-4">
                  <div>
                    <p className="font-semibold text-brand-900">{member.name}</p>
                    <p className="text-xs text-brand-500">{member.email}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <Badge variant="accent" className="text-[10px]">{getRoleLabel(member.role)}</Badge>
                    <Badge variant={member.isActive ? "success" : "neutral"} className="text-[10px]">
                      {member.isActive ? "Active" : "Inactive"}
                    </Badge>
                    {canManageTeam(user) && member.role !== "studio_owner" && (
                      <>
                        <Button variant="secondary" size="sm" onClick={() => toggleActive(member)}>
                          {member.isActive ? "Deactivate" : "Activate"}
                        </Button>
                        <Button variant="secondary" size="sm" onClick={() => handleDelete(member)}>
                          Delete
                        </Button>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </Card>
        )}
      </div>

      {showCreate && (
        <Modal maxWidth="max-w-md">
          <Modal.Body>
            <h2 className="text-2xl font-bold text-brand-900 mb-4">Add Team Member</h2>
            <form onSubmit={handleCreate} className="space-y-4">
              <Input label="Name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              <Input label="Email" type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
              <Input label="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
              <Input label="Password" type="password" required value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
              <div>
                <label className="text-xs font-semibold text-brand-400 uppercase tracking-wider">Role</label>
                <select
                  value={form.role}
                  onChange={(e) => setForm({ ...form, role: e.target.value })}
                  className="mt-1 w-full bg-white border border-brand-200 rounded-xl px-3 py-2.5 text-sm"
                >
                  {allowedRoles().map((r) => (
                    <option key={r} value={r}>{getRoleLabel(r)}</option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3 pt-2">
                <Button type="button" variant="secondary" onClick={() => setShowCreate(false)}>Cancel</Button>
                <Button type="submit" variant="accent" disabled={creating}>{creating ? "Adding..." : "Add Member"}</Button>
              </div>
            </form>
          </Modal.Body>
        </Modal>
      )}
    </DashboardLayout>
  );
}

export default Team;
