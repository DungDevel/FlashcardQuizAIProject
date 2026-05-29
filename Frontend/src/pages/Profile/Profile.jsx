import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  IdentificationCard,
  Envelope,
  Calendar,
  ChartBar,
  Clock,
  Notebook,
  Trash,
  PencilSimple,
  Globe,
  CheckCircle,
  Spinner,
  X,
} from "phosphor-react";
import { flashcardService } from "../../services/flashcard.service";
import "./Profile.css";

export default function Profile() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [btnLoading, setBtnLoading] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [toast, setToast] = useState({ show: false, msg: "", type: "success" });

  const [formData, setFormData] = useState({
    full_name: "",
    bio: "",
    study_level: "Easy",
    study_days: "",
    study_time: "19:00",
    reminders_enabled: true,
  });

  const daysOfWeek = ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"];

  const toggleDay = (day) => {
    let currentDays = formData.study_days ? formData.study_days.split(",") : [];
    currentDays = currentDays.map((d) => d.trim()).filter((d) => d !== "");

    if (currentDays.includes(day)) {
      currentDays = currentDays.filter((d) => d !== day);
    } else {
      currentDays.push(day);
    }
    setFormData({ ...formData, study_days: currentDays.join(",") });
  };

  const showToast = (msg, type = "success") => {
    setToast({ show: true, msg, type });
    setTimeout(() => setToast({ show: false, msg: "", type: "success" }), 3000);
  };

  const fetchProfile = async () => {
    try {
      const res = await flashcardService.getMyProfile();
      setUser(res);
      setFormData({
        full_name: res.profile?.full_name || "",
        bio: res.profile?.bio || "",
        study_level: res.profile?.study_level || "Easy",
        study_days: res.profile?.study_days || "",
        study_time: res.profile?.study_time?.substring(0, 5) || "19:00",
        reminders_enabled: res.profile?.reminders_enabled ?? true,
      });
    } catch (err) {
      console.error("Fetch profile error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  const handleUpdate = async (e) => {
  e.preventDefault();
  setBtnLoading(true);
  try {
    const params = new URLSearchParams();
    params.append("full_name", formData.full_name);
    params.append("bio", formData.bio || "");
    params.append("study_level", formData.study_level);

    const dayOrder = { MON: 1, TUE: 2, WED: 3, THU: 4, FRI: 5, SAT: 6, SUN: 7 };
    const sortedDays = formData.study_days
      .split(",")
      .map((day) => day.trim())
      .filter((day) => day !== "")
      .sort((a, b) => dayOrder[a] - dayOrder[b])
      .join(",");

    params.append("study_days", sortedDays);

    params.append("study_time", formData.study_time.substring(0, 5));
    params.append("reminders_enabled", String(formData.reminders_enabled));

    await flashcardService.updateProfile(params);
    showToast("PROFILE UPDATED SUCCESSFULLY!");
    setIsEditing(false);
    fetchProfile();

    setShowSuccessModal(true);
  } catch (err) {
    console.error("Update error:", err);
    showToast("UPDATE FAILED!", "error");
  } finally {
    setBtnLoading(false);
  }
};
  if (loading)
    return (
      <div
        className="profile-page-wrapper"
        style={{
          justifyContent: "center",
          alignItems: "center",
          display: "flex",
        }}
      >
        <Spinner
          size={40}
          weight="bold"
          className="spinner-pro"
          color="#a855f7"
        />
      </div>
    );

  return (
    <div className="profile-page-wrapper">
      <div className="profile-page-pro">
        {toast.show && (
          <div className="toast-container">
            <div className={`toast-msg ${toast.type}`}>
              {toast.type === "success" ? (
                <CheckCircle size={20} weight="fill" />
              ) : (
                <X size={20} weight="bold" />
              )}
              {toast.msg}
            </div>
          </div>
        )}

        <header className="profile-top-bar">
          <div className="bar-left">
            <h1>
              <IdentificationCard weight="fill" /> User Account
            </h1>
            <p>
              Current Rank:{" "}
              <span style={{ color: "var(--p-accent)", fontWeight: "900" }}>
                Elite Scholar
              </span>
            </p>
          </div>
          <button
            className="btn-edit-header"
            onClick={() => setIsEditing(true)}
          >
            <PencilSimple size={18} weight="bold" /> EDIT PROFILE
          </button>
        </header>

        <div className="profile-main-grid">
          <aside className="profile-info-aside">
            <div className="user-identity-card">
              <div className="user-avatar-sq">
                {user?.username?.substring(0, 2).toUpperCase()}
              </div>
              <h2 className="user-display-name">
                {user?.profile?.full_name || user?.username}
              </h2>
              <div className="user-status-tag">STUDENT</div>
              <div className="user-meta-list">
                <div className="meta-item">
                  <Envelope size={18} weight="bold" />{" "}
                  <span>{user?.email}</span>
                </div>
                <div className="meta-item">
                  <Calendar size={18} weight="bold" />{" "}
                  <span>Since {user?.created_at?.split(" ")[0]}</span>
                </div>
              </div>
            </div>
          </aside>

          <main className="profile-details-main">
            <h3 className="sub-label-pro">
              <ChartBar size={20} weight="bold" /> LEARNING PREFERENCES
            </h3>
            <div className="learning-settings-grid">
              <div className="setting-item-box">
                <Notebook size={28} weight="duotone" className="icon-purple" />
                <div className="setting-txt">
                  <label>STUDY LEVEL</label>
                  <span>{user?.profile?.study_level}</span>
                </div>
              </div>
              <div className="setting-item-box">
                <Clock size={28} weight="duotone" className="icon-purple" />
                <div className="setting-txt">
                  <label>DAILY TIME</label>
                  <span>{user?.profile?.study_time}</span>
                </div>
              </div>
              <div className="setting-item-box full-col">
                <Globe size={28} weight="duotone" className="icon-purple" />
                <div className="setting-txt">
                  <label>ACTIVE DAYS</label>
                  <div className="day-tags-wrap">
                    {user?.profile?.study_days?.split(",").map(
                      (day) =>
                        day.trim() && (
                          <span key={day} className="day-item-tag">
                            {day.trim()}
                          </span>
                        ),
                    )}
                  </div>
                </div>
              </div>
            </div>
          </main>
        </div>

        {isEditing && (
          <div className="modal-overlay">
            <div className="edit-modal-card">
              <div className="modal-header">
                <h3>Edit Profile</h3>
                <button
                  className="close-btn"
                  onClick={() => setIsEditing(false)}
                >
                  <X size={24} weight="bold" />
                </button>
              </div>
              <form onSubmit={handleUpdate} className="edit-form">
                <div className="form-group">
                  <label>Full Name</label>
                  <input
                    type="text"
                    value={formData.full_name}
                    onChange={(e) =>
                      setFormData({ ...formData, full_name: e.target.value })
                    }
                  />
                </div>
                <div className="form-group">
                  <label>Study Level</label>
                  <select
                    value={formData.study_level}
                    onChange={(e) =>
                      setFormData({ ...formData, study_level: e.target.value })
                    }
                  >
                    <option value="Easy">Easy</option>
                    <option value="Medium">Medium</option>
                    <option value="Hard">Hard</option>{" "}
                  </select>
                </div>

                <div className="form-group">
                  <label>Study Days</label>
                  <div className="day-selector">
                    {daysOfWeek.map((day) => (
                      <button
                        key={day}
                        type="button"
                        className={`day-btn ${formData.study_days.split(",").includes(day) ? "active" : ""}`}
                        onClick={() => toggleDay(day)}
                      >
                        {day}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="form-group">
                  <label>Reminder Time</label>
                  <input
                    type="time"
                    value={formData.study_time}
                    onChange={(e) =>
                      setFormData({ ...formData, study_time: e.target.value })
                    }
                  />
                </div>
                <div className="modal-actions">
                  <button
                    type="button"
                    className="btn-cancel"
                    onClick={() => setIsEditing(false)}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="btn-save"
                    disabled={btnLoading}
                  >
                    {btnLoading ? (
                      <Spinner size={20} className="spinner-pro" />
                    ) : (
                      "Save Changes"
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {showSuccessModal && (
          <div className="modal-overlay">
            <div className="edit-modal-card success-confirmation-card">
              <div style={{ textAlign: "center", padding: "0 20px" }}>
                <h2 style={{ fontSize: "1.5rem", marginBottom: "10px" }}>
                  Profile Updated!
                </h2>
                <p style={{ color: "#666", lineHeight: "1.5" }}>
                  Your learning preferences have been saved. Would you like to
                  refresh your <strong>Study Planner</strong> to match your new
                  level?
                </p>
              </div>

              <div
                className="modal-actions"
                style={{
                  flexDirection: "column",
                  gap: "10px",
                  marginTop: "20px",
                }}
              >
                <button
                  className="btn-save"
                  style={{ width: "100%", padding: "12px" }}
                  onClick={() =>
                    navigate("/planner", { state: { triggerSync: true } })
                  } 
                >
                  YES, UPDATE PLANNER
                </button>
                <button
                  className="btn-cancel"
                  style={{ width: "100%", border: "none" }}
                  onClick={() => setShowSuccessModal(false)}
                >
                  NOT NOW
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
