import React, { useState, useEffect } from "react";
import { Users, Books, Cards, ChartLineUp, TrendUp, Spinner } from "phosphor-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import adminService from "../../services/admin.service";
import "./admin.css";

export default function DashBoardAdmin() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await adminService.getStats();
        // Kiểm tra xem API trả về res.data hay res.data.data
        setStats(res.data); 
      } catch (err) {
        console.error("Lỗi lấy thống kê:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) return (
    <div className="db-loading-state">
      <Spinner size={40} weight="bold" className="spin-anim" />
    </div>
  );

  // Chuẩn bị dữ liệu cho biểu đồ (Chỉ chạy khi stats đã có dữ liệu)
  const contentData = [
    { name: "Flashcards", count: stats?.content?.flashcards || 0 },
    { name: "Quizzes", count: stats?.content?.quizzes || 0 },
  ];

  return (
    <div className="dashboard-wrapper">
      <div className="dashboard-container animate-in">
        <header className="db-header-pro">
          <div className="header-left">
            <h1 className="title-gradient">System Analytics</h1>
            <p className="text-dim">Thống kê dữ liệu hệ thống SEFCA AI thời gian thực</p>
          </div>
        </header>

        {/* STATS GRID - Fix lỗi undefined/NaN */}
        <div className="stats-grid-pro">
          <StatCard 
            icon={<Users size={32} color="#a855f7" weight="duotone" />} 
            label="TỔNG THÀNH VIÊN" 
            value={stats?.users?.total || 0} 
            desc={`${stats?.users?.new_this_week || 0} mới tuần này`} 
          />
          <StatCard 
            icon={<Books size={32} color="#10b981" weight="duotone" />} 
            label="TỔNG BỘ THẺ" 
            value={(stats?.decks?.public || 0) + (stats?.decks?.private || 0)} 
            desc={`${stats?.decks?.public || 0} Decks công khai`} 
          />
          <StatCard 
            icon={<Cards size={32} color="#eab308" weight="duotone" />} 
            label="TỔNG FLASHCARDS" 
            value={stats?.content?.flashcards || 0} 
            desc="Dữ liệu học thuật" 
          />
          <StatCard 
            icon={<TrendUp size={32} color="#3b82f6" weight="duotone" />} 
            label="TỔNG QUIZZES" 
            value={stats?.content?.quizzes || 0} 
            desc="Lượt đánh giá năng lực" 
          />
        </div>

        {/* CHART SECTION */}
        <div className="db-content-layout" style={{marginTop: '30px'}}>
          <section className="section-card chart-box" style={{borderRadius: '0', width: '100%'}}>
            <h3 className="section-title">PHÂN BỔ NỘI DUNG HỌC TẬP</h3>
            <div style={{ width: "100%", height: 350 }}>
              <ResponsiveContainer>
                <BarChart data={contentData} margin={{ top: 20, right: 30, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                  <XAxis dataKey="name" stroke="#64748b" fontSize={16} tickLine={false} axisLine={false} />
                  <YAxis stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} />
                  <Tooltip 
                    cursor={{fill: 'rgba(168, 85, 247, 0.1)'}}
                    contentStyle={{ backgroundColor: "#0f172a", border: "1px solid #1e293b", borderRadius: '4px' }}
                  />
                  <Bar dataKey="count" fill="#a855f7" radius={[4, 4, 0, 0]} barSize={50} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

function StatCard({ icon, label, value, desc }) {
  return (
    <div className="stat-card-pro" style={{borderRadius: '0'}}>
      <div className="stat-icon-wrapper">{icon}</div>
      <div className="stat-info">
        <span className="label-text">{label}</span>
        <span className="value-text">{value}</span>
        <span className="desc-text">{desc}</span>
      </div>
    </div>
  );
}