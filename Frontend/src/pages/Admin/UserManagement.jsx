import React, { useState, useEffect } from "react";
import { 
  Users, Trash, Eye, ShieldCheck, 
  MagnifyingGlass, UserCircleGear, X 
} from "phosphor-react";
import adminService from "../../services/admin.service";
import "./UserManagement.css";

export default function UserManagement() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedUser, setSelectedUser] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await adminService.getUsers();
      setUsers(res.data.data || []);
    } catch (err) {
      console.error("Lỗi tải danh sách user:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchUsers(); }, []);

  const handleDelete = async (id) => {
    if (window.confirm(`Xác nhận xóa vĩnh viễn User #${id}?`)) {
      try {
        await adminService.deleteUser(id);
        fetchUsers();
      } catch (err) { alert("Lỗi khi xóa!"); }
    }
  };

  const handleViewDetails = async (id) => {
    try {
      const res = await adminService.getUserDetail(id);
      setSelectedUser(res.data);
    } catch (err) { alert("Lỗi tải chi tiết!"); }
  };

  const handleToggleRole = async (user) => {
    const newRole = user.role === "admin" ? "user" : "admin";
    if (window.confirm(`Chuyển quyền ${user.username} thành ${newRole.toUpperCase()}?`)) {
      try {
        await adminService.updateUserRole(user.id, newRole);
        fetchUsers();
      } catch (err) { alert("Lỗi cập nhật!"); }
    }
  };

  const filteredUsers = users.filter(u => 
    u.username.toLowerCase().includes(searchTerm.toLowerCase()) || 
    u.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <main className="admin-view-container">
      <div className="admin-container animate-in">
        <header className="admin-header-row">
          <div className="title-area">
            <h1><Users weight="fill" color="var(--accent)" /> User Management</h1>
            <p className="text-dim">Quản trị viên: Kiểm soát quyền hạn thành viên</p>
          </div>
          <div className="search-bar-mini">
            <MagnifyingGlass size={20} color="#64748b" />
            <input 
              type="text" 
              placeholder="Tìm tên hoặc email..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </header>

        <div className="admin-table-wrapper">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Thành viên</th>
                <th style={{ width: "120px" }}>Vai trò</th>
                <th style={{ width: "100px" }}>Level</th>
                <th style={{ width: "150px" }}>Tham gia</th>
                <th style={{ width: "140px" }} className="text-center">Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.map(u => (
                <tr key={u.id}>
                  <td>
                    <div className="user-cell">
                      <div className="user-avatar">{u.username[0].toUpperCase()}</div>
                      <div className="user-info-text">
                        <b>{u.username}</b>
                        <span>{u.email}</span>
                      </div>
                    </div>
                  </td>
                  <td><span className={`badge-role ${u.role}`}>{u.role}</span></td>
                  <td>{u.study_level}</td>
                  <td className="text-dim">{u.created_at?.split(" ")[0]}</td>
                  <td className="action-btns">
                    <button onClick={() => handleViewDetails(u.id)}><Eye size={18}/></button>
                    <button onClick={() => handleToggleRole(u)}><UserCircleGear size={18}/></button>
                    <button onClick={() => handleDelete(u.id)} className="del"><Trash size={18}/></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {selectedUser && (
          <div className="admin-modal-overlay" onClick={() => setSelectedUser(null)}>
            <div className="admin-modal animate-in" onClick={e => e.stopPropagation()}>
              <div className="modal-top">
                <h3><ShieldCheck size={24} color="var(--accent)"/> {selectedUser.username}</h3>
                <button className="close-btn" onClick={() => setSelectedUser(null)}><X size={24}/></button>
              </div>
              <div className="modal-content" style={{borderRadius:'0px'}}>
                <div className="info-grid">
                  <div className="info-item"><span>Email:</span> <b>{selectedUser.email}</b></div>
                  <div className="info-item"><span>Mục tiêu:</span> <b>{selectedUser.profile.study_level}</b></div>
                  <div className="info-item"><span>Lịch học:</span> <b>{selectedUser.profile.study_days || "Chưa đặt"}</b></div>
                </div>
                <div className="stats-row-modal">
                  <div className="s-card-mini"><span>Cards học</span><b>{selectedUser.stats.flashcards_done}</b></div>
                  <div className="s-card-mini"><span>Quizzes làm</span><b>{selectedUser.stats.quizzes_done}</b></div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}