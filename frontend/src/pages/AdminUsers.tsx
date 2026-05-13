import { useEffect, useState } from "react";
import axiosInstance from "../api/axiosInstance";
import Badge from "../components/ui/Badge";
import Loader from "../components/ui/Loader";
import { User } from "../types";

const AdminUsers = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    axiosInstance.get("/admin/users").then((r) => setUsers(r.data.data)).finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const toggle = async (u: User) => {
    await axiosInstance.patch(`/admin/users/${u._id}/status`, { isActive: !u.isActive });
    load();
  };

  return (
    <>
      <h1 className="page-title">Admin Users</h1>
      {loading ? <Loader /> : <div className="table-scroll"><table className="table"><thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Status</th><th>Action</th></tr></thead><tbody>{users.map((u) => <tr key={u._id}><td>{u.fullName}</td><td>{u.email}</td><td><Badge value={u.role} /></td><td>{u.isActive ? "Active" : "Inactive"}</td><td><button onClick={() => toggle(u)}>{u.isActive ? "Disable" : "Enable"}</button></td></tr>)}</tbody></table></div>}
    </>
  );
};

export default AdminUsers;
