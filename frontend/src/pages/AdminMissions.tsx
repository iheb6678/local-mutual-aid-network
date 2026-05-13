import { useEffect, useState } from "react";
import axiosInstance from "../api/axiosInstance";
import Badge from "../components/ui/Badge";
import Loader from "../components/ui/Loader";
import { Mission } from "../types";

const AdminMissions = () => {
  const [missions, setMissions] = useState<Mission[]>([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    axiosInstance.get("/admin/missions").then((r) => setMissions(r.data.data)).finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const block = async (id: string) => {
    await axiosInstance.patch(`/missions/${id}/moderate`, { status: "BLOCKED" });
    load();
  };

  return (
    <>
      <h1 className="page-title">Mission Moderation</h1>
      {loading ? <Loader /> : <div className="table-scroll"><table className="table"><thead><tr><th>Title</th><th>Requester</th><th>City</th><th>Status</th><th>Action</th></tr></thead><tbody>{missions.map((m) => <tr key={m._id}><td>{m.title}</td><td>{m.requester?.fullName}</td><td>{m.city}</td><td><Badge value={m.status} /></td><td><button onClick={() => block(m._id)}>Block</button></td></tr>)}</tbody></table></div>}
    </>
  );
};

export default AdminMissions;
