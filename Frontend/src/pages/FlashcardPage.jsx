import React, { useState, useEffect, useRef } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import {
  Spinner,
  Cards,
  ArrowLeft,
  ArrowRight,
  CaretLeft,
  SquaresFour,
  Browsers,
  FileArrowUp,
  CheckCircle,
  WarningCircle,
  Check,
  Trash,
} from "phosphor-react";
import { flashcardService } from "../services/flashcard.service";
import "./Flashcard.css";

export default function FlashcardPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const fileInputRef = useRef(null);
  const taskId = location.state?.taskId;
  const [deleteTarget, setDeleteTarget] = useState(null);

  const [list, setList] = useState([]);
  const [idx, setIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [loading, setLoading] = useState(true);
  const [isGenerating, setIsGenerating] = useState(false);
  const [viewMode, setViewMode] = useState("focus");
  const [toast, setToast] = useState({ show: false, msg: "", type: "success" });

  const showToast = (msg, type = "success") => {
    setToast({ show: true, msg, type });
    setTimeout(() => setToast({ show: false, msg: "", type: "success" }), 3000);
  };
  const getData = async () => {
    try {
      const res = await flashcardService.getProgressByDeck(id);
      setList(res.data || []);
    } catch (e) {
      console.error("Fetch error:", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getData();
  }, [id]);

 const handleFlip = async () => {
    const newFlippedState = !flipped;
    setFlipped(newFlippedState);

    if (newFlippedState && list[idx]?.status !== "done") {
      try {
        // 1. Lấy ngày hôm nay theo giờ Việt Nam thực tế
        const tzoffset = (new Date()).getTimezoneOffset() * 60000;
        const localToday = (new Date(Date.now() - tzoffset)).toISOString().split('T')[0];
        
        // Đón ngày học được truyền từ trang Planner sang
        const actualStudyDate = location.state?.studyDate || localToday;

        // 2. Gửi request đồng bộ tiến độ học sang cho cả Dashboard và Planner
        await flashcardService.updateProgress(list[idx].id, id, "done", {
          date: actualStudyDate,
          task_id: taskId || null
        });

        // 3. Cập nhật State Frontend ngay lập tức để chuyển màu xanh
        const newList = [...list];
        newList[idx].status = "done";
        setList(newList);
      } catch (err) {
        console.error("Progress update error:", err);
        
        // Fallback khẩn cấp nếu API Backend của bạn chỉ nhận 3 tham số vị trí cũ
        try {
          await flashcardService.updateProgress(list[idx].id, id, "done");
          const newList = [...list];
          newList[idx].status = "done";
          setList(newList);
        } catch (fallbackErr) {
          console.error("Fallback update error:", fallbackErr);
        }
      }
    }
  };
  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      // deleteTarget phải là giá trị item.id
      await flashcardService.deleteFlashcard(deleteTarget);
      setList(list.filter((item) => item.id !== deleteTarget));
      showToast("DELETED SUCCESSFULLY!");
    } catch (e) {
      showToast("DELETE FAILED!", "error");
    } finally {
      setDeleteTarget(null);
    }
  };
  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size === 0) {
      showToast("File is empty and cannot be read!", "error");
      e.target.value = null;
      return;
    }
    if (file.size < 10) {
      showToast(
        "File content is too short! Minimum 10 characters required.",
        "error",
      );
      e.target.value = null;
      return;
    }

    setIsGenerating(true);

    try {
      const res = await flashcardService.generateFlashcards(id, file);

      if (res) {
        showToast("GENERATED SUCCESSFULLY!");
        getData();
      }
    } catch (err) {
      const errorDetail = err.response?.data?.detail;

      if (errorDetail) {
        if (Array.isArray(errorDetail)) {
          showToast(errorDetail[0].msg, "error");
        } else {
          if (errorDetail.includes("Không đọc được nội dung")) {
            showToast("Unable to read file content!", "error");
          } else if (
            errorDetail.includes("tồn tại") ||
            errorDetail.toLowerCase().includes("exists")
          ) {
            showToast("This file already exists in the deck!", "error");
          } else if (errorDetail.includes("ít nhất 10 chữ")) {
            showToast("File must contain at least 10 words!", "error");
          } else {
            showToast(errorDetail.toUpperCase(), "error");
          }
        }
      } else {
        showToast("GENERATE FAILED! PLEASE TRY AGAIN.", "error");
      }
    } finally {
      setIsGenerating(false);
      e.target.value = null;
    }
  };

  const next = () => {
    if (idx < list.length - 1) {
      setIdx(idx + 1);
      setFlipped(false);
    }
  };

  const prev = () => {
    if (idx > 0) {
      setIdx(idx - 1);
      setFlipped(false);
    }
  };

  if (loading)
    return (
      <div className="flashcard-page-pro" style={{ justifyContent: "center" }}>
        <Spinner
          size={40}
          weight="bold"
          className="spinner-pro"
          color="#a855f7"
        />
      </div>
    );

  const current = list[idx];

  return (
    <div className="flashcard-page-pro">
      {toast.show && (
        <div className="toast-container">
          <div className={`toast-msg ${toast.type}`}>
            {toast.type === "success" ? (
              <CheckCircle size={20} weight="fill" />
            ) : (
              <WarningCircle size={20} weight="fill" />
            )}
            {toast.msg}
          </div>
        </div>
      )}

      <input
        type="file"
        ref={fileInputRef}
        style={{ display: "none" }}
        onChange={handleFileUpload}
        accept=".docx,.pdf,.txt"
      />

      <header className="page-header">
        <div className="header-left">
          <button
            className="btn-back-manual"
            onClick={() => navigate(taskId ? "/planner" : "/study")}
          >
            <CaretLeft weight="bold" />{" "}
            {taskId ? "BACK TO PLANNER" : "BACK TO TOPICS"}
          </button>
          <h2>
            <Cards weight="fill" />{" "}
            {viewMode === "focus" ? "STUDY MODE" : "GALLERY VIEW"}
          </h2>
        </div>

        <div className="header-right-actions">
          <div className="deck-stats">
            COMPLETED: {list.filter((t) => t.status === "done").length}/
            {list.length}
          </div>
          <button
            className="btn-generate-ai"
            onClick={() => fileInputRef.current.click()}
            disabled={isGenerating}
          >
            {isGenerating ? (
              <Spinner size={18} className="spinner-pro" />
            ) : (
              <>
                <FileArrowUp size={20} weight="bold" /> GENERATE
              </>
            )}
          </button>

          <div className="view-switcher">
            <button
              className={`switch-btn ${viewMode === "focus" ? "active" : ""}`}
              onClick={() => setViewMode("focus")}
            >
              <Browsers size={20} weight="bold" /> FOCUS
            </button>
            <button
              className={`switch-btn ${viewMode === "grid" ? "active" : ""}`}
              onClick={() => setViewMode("grid")}
            >
              <SquaresFour size={20} weight="bold" /> GRID
            </button>
          </div>
        </div>
      </header>

      {list.length > 0 ? (
        viewMode === "focus" ? (
          <div className="study-focus-area">
            <div
              className={`main-card ${current.status === "done" ? "card-mastered" : ""}`}
              onClick={handleFlip}
            >
              <div
                className={`card-face front ${flipped ? "is-flipped" : ""}`}
                style={{
                  transform: flipped ? "rotateY(180deg)" : "rotateY(0)",
                }}
              >
                <div className="card-status-badge">
                  {current.status === "done" && (
                    <CheckCircle size={24} weight="fill" color="#10b981" />
                  )}
                </div>
                <span className="side-label">QUESTION</span>
                <h3>{current.front}</h3>
                <p className="phonetic-text">{current.verb}</p>
              </div>

              <div
                className="card-face back"
                style={{
                  transform: flipped ? "rotateY(360deg)" : "rotateY(180deg)",
                }}
              >
                <span className="side-label">ANSWER</span>
                <h3>{current.back}</h3>
                <div className="example-section">
                  <strong>USAGE EXAMPLE:</strong>
                  <p>"{current.example}"</p>
                </div>
              </div>
            </div>

            <div className="study-controls-pro">
              <button onClick={prev} disabled={idx === 0} className="nav-btn">
                <ArrowLeft weight="bold" /> PREV
              </button>
              <span className="idx-indicator">
                {idx + 1} / {list.length}
              </span>
              <button
                onClick={next}
                disabled={idx === list.length - 1}
                className="nav-btn"
              >
                NEXT <ArrowRight weight="bold" />
              </button>
            </div>
          </div>
        ) : (
          <div className="card-grid-container">
            {list.map((item) => (
              <div
                key={item.id}
                className={`mini-card-pro ${item.status === "done" ? "mini-done" : ""}`}
              >
                <div className="mini-top">
                  <div className="mini-header">
                    <h4>{item.front}</h4>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setDeleteTarget(item.id);
                      }}
                      style={{
                        background: "none",
                        border: "none",
                        cursor: "pointer",
                        color: "#ef4444",
                        padding: "5px",
                      }}
                    >
                      <Trash size={18} weight="bold" />
                    </button>
                    {item.status === "done" && (
                      <Check weight="bold" color="#10b981" />
                    )}
                  </div>
                  {deleteTarget && (
                    <div
                      className="simple-modal-overlay"
                      onClick={() => setDeleteTarget(null)}
                      style={{

                        backdropFilter: "blur(6px)",
                        position: "fixed",
                        top: 0,
                        left: 0,
                        width: "100%",
                        height: "100%",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        zIndex: 9999,
                      }}
                    >
                      <div
                        className="simple-modal-box"
                        onClick={(e) => e.stopPropagation()}
                        style={{
                          background: "#1a1a2e",
                          padding: "24px",
                          borderRadius: "4px",
                          border: "1px solid #333",
                          width: "320px",
                          textAlign: "left",
                        }}
                      >
                        <h3 style={{ color: "white", margin: "0 0 12px" }}>
                          Confirm Delete
                        </h3>
                        <p
                          style={{
                            color: "#ccc",
                            fontSize: "0.9rem",
                            marginBottom: "24px",
                          }}
                        >
                          Are you sure? This card will be permanently removed.
                        </p>

                        <div
                          style={{
                            display: "flex",
                            gap: "12px",
                            justifyContent: "flex-end",
                          }}
                        >
                          <button
                            onClick={() => setDeleteTarget(null)}
                            style={{
                              background: "transparent",
                              color: "#888",
                              borderColor: "#94a3b8",
                              cursor: "pointer",
                              padding: "8px 12px",
                            }}
                          >
                            CANCEL
                          </button>
                          <button
                            onClick={confirmDelete}
                            style={{
                              background: "#ef4444",
                              color: "white",
                              border: "none",
                              borderRadius: "2px",
                              cursor: "pointer",
                              padding: "8px 16px",
                              fontWeight: "bold",
                            }}
                          >
                            DELETE
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                  <p className="mini-verb">{item.verb}</p>
                </div>
                <div className="mini-bottom">
                  <span>{item.back}</span>
                </div>
              </div>
            ))}
          </div>
        )
      ) : (
        <div className="empty-msg" style={{ color: "white" }}>
          NO CARDS AVAILABLE IN THIS DECK.
        </div>
      )}
    </div>
  );
}