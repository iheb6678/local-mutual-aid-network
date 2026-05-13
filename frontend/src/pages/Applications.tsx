import { useEffect, useState } from "react";
import axiosInstance from "../api/axiosInstance";
import Badge from "../components/ui/Badge";
import ConfirmModal from "../components/ui/ConfirmModal";
import Loader from "../components/ui/Loader";
import { useAuth } from "../context/AuthContext";
import { Application } from "../types";

const Applications = () => {
  const { user } = useAuth();
  const [apps, setApps] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [pendingAction, setPendingAction] = useState<{ id: string; status: "ACCEPTED" | "REJECTED" } | null>(null);

  const load = () => {
    setLoading(true);
    axiosInstance
      .get("/applications")
      .then((r) => setApps(r.data.data))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const update = async () => {
    if (!pendingAction) return;
    setActionLoading(true);
    try {
      await axiosInstance.patch(`/applications/${pendingAction.id}/status`, { status: pendingAction.status });
      setPendingAction(null);
      load();
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <>
      <h1 className="page-title">Applications</h1>
      <p className="page-subtitle">Track applications and validation.</p>

      {loading ? (
        <Loader />
      ) : (
        <div className="table-scroll">
          <table className="table">
            <thead><tr><th>Mission</th><th>Volunteer</th><th>Message</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              {apps.map((a) => (
                <tr key={a._id}>
                  <td>{a.mission?.title}</td>
                  <td>{a.volunteer?.fullName}</td>
                  <td>{a.message}</td>
                  <td><Badge value={a.status} /></td>
                  <td>
                    {user?.role !== "VOLUNTEER" && a.status === "PENDING" && (
                      <div className="table-actions">
                        <button onClick={() => setPendingAction({ id: a._id, status: "ACCEPTED" })}>Accept</button>
                        <button onClick={() => setPendingAction({ id: a._id, status: "REJECTED" })}>Reject</button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <ConfirmModal
        isOpen={!!pendingAction}
        title={pendingAction?.status === "ACCEPTED" ? "Accept application" : "Reject application"}
        message={pendingAction?.status === "ACCEPTED" ? "Accepting this application will create a real-time conversation between the requester and volunteer." : "Are you sure you want to reject this application?"}
        confirmText={pendingAction?.status === "ACCEPTED" ? "Accept" : "Reject"}
        loading={actionLoading}
        onConfirm={update}
        onClose={() => setPendingAction(null)}
      />
    </>
  );
};

export default Applications;
