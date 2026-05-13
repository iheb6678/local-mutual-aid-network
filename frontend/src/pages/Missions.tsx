import { FormEvent, useEffect, useState } from "react";
import axiosInstance from "../api/axiosInstance";
import Badge from "../components/ui/Badge";
import Loader from "../components/ui/Loader";
import Modal from "../components/ui/Modal";
import { useAuth } from "../context/AuthContext";
import { Mission } from "../types";

const Missions = () => {
  const { user } = useAuth();
  const [missions, setMissions] = useState<Mission[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [applyLoading, setApplyLoading] = useState(false);
  const [selectedMission, setSelectedMission] = useState<Mission | null>(null);
  const [applicationMessage, setApplicationMessage] = useState("I would like to help.");
  const [filters, setFilters] = useState({ search: "", city: "", category: "" });
  const [form, setForm] = useState({
    title: "",
    description: "",
    category: "SHOPPING",
    city: "",
    address: "",
    date: "",
    durationHours: 1,
  });

  const load = () => {
    setLoading(true);
    axiosInstance
      .get("/missions", { params: { ...filters, status: "ALL" } })
      .then((r) => setMissions(r.data.data))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const create = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await axiosInstance.post("/missions", form);
      setForm({ ...form, title: "", description: "" });
      load();
    } finally {
      setSubmitting(false);
    }
  };

  const apply = async () => {
    if (!selectedMission) return;
    setApplyLoading(true);
    try {
      await axiosInstance.post(`/applications/missions/${selectedMission._id}`, {
        message: applicationMessage,
      });
      setSelectedMission(null);
      setApplicationMessage("I would like to help.");
    } finally {
      setApplyLoading(false);
    }
  };

  return (
    <>
      <h1 className="page-title">Missions</h1>
      <p className="page-subtitle">Search, filter, publish and apply to local help missions.</p>

      {user?.role !== "VOLUNTEER" && (
        <div className="card section">
          <h2>Publish a mission</h2>
          <form onSubmit={create} className="form-grid">
            <input placeholder="Title" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
            <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
              <option>SHOPPING</option>
              <option>ACCOMPANIMENT</option>
              <option>ADMIN_HELP</option>
              <option>TUTORING</option>
              <option>SOCIAL_VISIT</option>
              <option>TRANSPORT</option>
              <option>OTHER</option>
            </select>
            <input placeholder="City" required value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
            <input type="datetime-local" required value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
            <textarea placeholder="Description" required value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
            <button className="btn" disabled={submitting}>{submitting ? "Publishing..." : "Publish"}</button>
          </form>
        </div>
      )}

      <div className="card section">
        <div className="filters">
          <input placeholder="Search" value={filters.search} onChange={(e) => setFilters({ ...filters, search: e.target.value })} />
          <input placeholder="City" value={filters.city} onChange={(e) => setFilters({ ...filters, city: e.target.value })} />
          <button onClick={load}>Filter</button>
        </div>

        {loading ? (
          <Loader />
        ) : (
          <div className="grid-list">
            {missions.map((m) => (
              <div className="mission-card" key={m._id}>
                <div><h3>{m.title}</h3><Badge value={m.status} /></div>
                <p>{m.description}</p>
                <small>{m.city} • {m.category.split("_").join(" ")} • {new Date(m.date).toLocaleString()}</small>
                {user?.role === "VOLUNTEER" && m.status === "OPEN" && (
                  <button onClick={() => setSelectedMission(m)}>Apply</button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      <Modal
        isOpen={!!selectedMission}
        title={`Apply to: ${selectedMission?.title || "Mission"}`}
        onClose={() => setSelectedMission(null)}
      >
        <label className="field-label">Message to requester</label>
        <textarea
          className="modal-textarea"
          value={applicationMessage}
          onChange={(e) => setApplicationMessage(e.target.value)}
        />
        <div className="modal-actions">
          <button className="btn btn-secondary" type="button" onClick={() => setSelectedMission(null)} disabled={applyLoading}>Cancel</button>
          <button className="btn" type="button" onClick={apply} disabled={applyLoading}>{applyLoading ? "Sending..." : "Send application"}</button>
        </div>
      </Modal>
    </>
  );
};

export default Missions;
