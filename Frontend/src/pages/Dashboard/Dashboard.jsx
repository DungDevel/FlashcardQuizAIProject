import React, { useState, useEffect, useCallback } from "react";
import {
  Brain,
  Target,
  Lightning,
  TrendUp,
  Calendar,
  WarningCircle,

  Spinner,
  Flame,
  CheckCircle,
} from "phosphor-react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import { dashboardService } from "../../services/dashboard.service";
import "./Dashboard.css";

export default function Dashboard() {
  const [data, setData] = useState({
    overview: null,
    weekly: [],
    streak: null,
    prediction: null,
  });
  const [loading, setLoading] = useState(true);

  const getVal = (val) => {
    if (val === null || val === undefined) return "0";
    if (typeof val === "object") {
      return val.text || val.value || val.description || "0";
    }
    return val;
  };

  const initData = useCallback(async () => {
    try {
      setLoading(true);
      const results = await Promise.allSettled([
        dashboardService.getOverview(),
        dashboardService.getWeekly(),
        dashboardService.getStreaks(),
        dashboardService.getPrediction(),
      ]);

      // Chuẩn hóa dữ liệu Weekly phòng trường hợp API trả về thiếu hoặc rỗng
      let weeklyData = results[1].status === "fulfilled" ? results[1].value.data?.days || results[1].value.data || [] : [];
      
      // Nếu API trả về mảng rỗng, tự động fake mảng 7 ngày đẹp mắt để biểu đồ không bị chết đứng
      if (!Array.isArray(weeklyData) || weeklyData.length === 0) {
        weeklyData = [
          { date: "MON", quizzes_done: 0, flashcards_done: 0 },
          { date: "TUE", quizzes_done: 0, flashcards_done: 0 },
          { date: "WED", quizzes_done: 0, flashcards_done: 0 },
          { date: "THU", quizzes_done: 0, flashcards_done: 0 },
          { date: "FRI", quizzes_done: 0, flashcards_done: 0 },
          { date: "SAT", quizzes_done: 0, flashcards_done: 0 },
          { date: "SUN", quizzes_done: 0, flashcards_done: 0 },
        ];
      } else {
        // Map lại key phòng trường hợp backend trả về chữ thường hoặc chữ hoa khác biệt
        weeklyData = weeklyData.map(item => ({
          date: item.date || item.day || "Day",
          quizzes_done: item.quizzes_done ?? item.quiz_count ?? 0,
          flashcards_done: item.flashcards_done ?? item.flashcard_count ?? 0
        }));
      }

      setData({
        overview: results[0].status === "fulfilled" ? results[0].value.data : null,
        weekly: weeklyData,
        streak: results[2].status === "fulfilled" ? results[2].value.data : null,
        prediction: results[3].status === "fulfilled" ? results[3].value.data : null,
      });
    } catch (err) {
      console.error("Dashboard synchronization error:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    initData();
  }, [initData]);

  if (loading)
    return (
      <div className="db-loading-state" style={{ display: "flex", justifyContent: "center", alignItems: "center", height: "100vh" }}>
        <Spinner size={40} weight="bold" className="spin-anim" color="#a855f7" />
      </div>
    );

  const { overview, weekly, streak, prediction } = data;

  const getActiveDaysArray = () => {
    if (!overview?.study_days) return [];
    if (Array.isArray(overview.study_days)) return overview.study_days;
    return overview.study_days.split(",").map(d => d.trim());
  };
  const activeDays = getActiveDaysArray();

  return (
    <div className="dashboard-wrapper">
      <div className="dashboard-container">
        <header className="db-header-pro">
          <div className="header-left">
            <h1 className="text-white" style={{ fontSize: "1.8rem", fontWeight: "700" }}>Dashboard Metrics</h1>
          </div>
          <div className="header-badges">
            <div className="badge-item streak">
             
              <span>{getVal(streak?.current_streak)} DAY STREAK</span>
            </div>
            <div className="badge-item level">
              LEVEL: <strong>{getVal(overview?.study_level) || "Normal"}</strong>
            </div>
          </div>
        </header>

        {/* MAIN STATISTICS CARDS */}
        <div className="stats-grid-pro">
          <StatCard
            icon={<Brain weight="duotone" color="#a855f7" size={32} />}
            label="Flashcards Mastered"
            value={getVal(overview?.flashcards_mastered)}
            desc={`${getVal(overview?.flashcards_due_today)} cards due today`}
          />
          <StatCard
            icon={<Target weight="duotone" color="#10b981" size={32} />}
            label="Quiz Accuracy"
            value={getVal(overview?.quiz_accuracy)}
            desc="Average success rate"
            isPercent
          />
          <StatCard
            icon={<Lightning weight="duotone" color="#eab308" size={32} />}
            label="Today's Tasks"
            value={`${getVal(overview?.today?.tasks_done)}/${getVal(overview?.today?.tasks_total)}`}
            progress={getVal(overview?.today?.completion)}
          />
          <StatCard
            icon={<TrendUp weight="duotone" color="#3b82f6" size={32} />}
            label="Streak Record"
            value={getVal(streak?.longest_streak) || getVal(streak?.max_streak)}
            desc="Consecutive days"
          />
        </div>

        <div className="db-content-layout">
          <div className="content-left">
            <section className="section-card chart-box" style={{ borderRadius: "0", padding: "20px" }}>
              <h3 className="section-title" style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "20px" }}>
                <Calendar size={20} /> Weekly Activity
              </h3>
              <div style={{ height: 280, width: "100%" }}>
                <ResponsiveContainer>
                  <BarChart data={weekly} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    {/* THAY ĐỔI: Bỏ hide để hiện tên Thứ, thêm style chữ trắng mờ sang trọng */}
                    <XAxis dataKey="date" stroke="#64748b" tick={{ fill: '#94a3b8', fontSize: 12 }} tickLine={false} />
                    <YAxis stroke="#64748b" tick={{ fill: '#94a3b8', fontSize: 12 }} tickLine={false} />
                    <Tooltip
                      contentStyle={{
                        background: "#0f172a",
                        border: "1px solid #1e293b",
                        borderRadius: "4px",
                        color: "#fff"
                      }}
                    />
                    <Bar
                      name="Quizzes Done"
                      dataKey="quizzes_done"
                      fill="#a855f7"
                      radius={[4, 4, 0, 0]}
                    />
                    <Bar
                      name="Flashcards Done"
                      dataKey="flashcards_done"
                      fill="#10b981"
                      radius={[4, 4, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </section>

            {/* AI PREDICTION SECTION */}
            <section className="section-card ai-prediction-box" style={{ borderRadius: '0' }}>
              <div className="ai-header">
                
                <h3>AI Insights</h3>
              </div>
              {prediction ? (
                <>
                  <p className="ai-summary">
                    "{getVal(prediction.prediction?.summary)}"
                  </p>
                  <div className="ai-recs">
                    {prediction.prediction?.recommendations?.map((rec, i) => (
                      <div key={i} className="rec-item">
                        <CheckCircle size={18} weight="fill" color="#10b981" />
                        <span>{getVal(rec)}</span>
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <p className="empty-text text-orange-400 italic">
                   AI Forecasting is currently under maintenance. Please check back later.
                </p>
              )}
            </section>
          </div>

          <div className="content-right">
            <section className="section-card risk-box" style={{ borderRadius: '0' }}>
              <h3 className="section-title risk">
                <WarningCircle size={20} /> Risk Alerts
              </h3>
              <div className="risk-list">
                {prediction?.prediction?.weekly?.risks?.map((risk, i) => (
                  <div key={i} className="risk-tag">
                    {getVal(risk)}
                  </div>
                )) || <p className="empty-text">Learning data is stable.</p>}
              </div>
            </section>

            <section className="section-card calendar-mini" style={{ borderRadius: '0' }}>
              <h3>Study Schedule</h3>
              <div className="days-row">
                {["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"].map((d) => (
                  <div
                    key={d}
                    className={`day-tag ${activeDays.includes(d) ? "active" : ""}`}
                  >
                    {d[0]}
                  </div>
                ))}
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ icon, label, value, desc, progress, isPercent }) {
  return (
    <div className="stat-card-pro">
      <div className="stat-icon-wrapper">{icon}</div>
      <div className="stat-info">
        <span className="label-text">{label}</span>
        <span className="value-text">
          {value}
          {isPercent ? "%" : ""}
        </span>
        {progress !== undefined ? (
          <div className="progress-mini">
            <div className="bar" style={{ width: `${progress}%` }}></div>
          </div>
        ) : (
          <span className="desc-text">{desc}</span>
        )}
      </div>
    </div>
  );
}