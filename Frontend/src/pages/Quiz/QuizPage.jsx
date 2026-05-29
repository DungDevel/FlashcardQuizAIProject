import React, { useState, useEffect, useCallback, useRef } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  Spinner,
  Target,
  CaretLeft,
  CheckCircle,
  WarningCircle,
  ArrowRight,
  FileArrowUp,
  ChartPieSlice,
  PlayCircle,
  Plus,
  Trash,
  ListBullets,
  CheckSquare,
  PencilLine,
} from "phosphor-react";
import { quizService } from "../../services/quiz.service";
import "./quiz.css";

export default function QuizPage() {
  const navigate = useNavigate();
  const location = useLocation();

  const [decks, setDecks] = useState([]);
  const [selectedDeck, setSelectedDeck] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [viewMode, setViewMode] = useState("list");
  const [type, setType] = useState("multiple");
  const { taskId } = location.state || {};

  const [showModal, setShowModal] = useState(false);
  const [targetDeckId, setTargetDeckId] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [inputValue, setInputValue] = useState("");
  const [toast, setToast] = useState({ show: false, msg: "", type: "success" });

  // State phục vụ dịch thuật ngữ cảnh
  const [translatedContext, setTranslatedContext] = useState("");
  const [translating, setTranslating] = useState(false);

  const [quiz, setQuiz] = useState({
    curr: 0,
    score: 0,
    state: "idle",
    pick: null,
    ans: null,
    explanation: "",
    isCorrect: false,
    initialTotal: 0,
  });

  const showToast = (msg, type = "success") => {
    setToast({ show: true, msg, type });
    setTimeout(() => setToast({ show: false, msg: "", type: "success" }), 3000);
  };

  const getData = useCallback(async () => {
    try {
      setLoading(true);
      const res = await quizService.getDecks();
      const rawDecks = res.data?.data || res.data || [];
      setDecks(rawDecks);
    } catch (e) {
      showToast("FAILED TO LOAD DECKS", "error");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    getData();
  }, [getData]);

  const handleSelectDeck = async (deck, quizType = "multiple") => {
    setLoading(true);
    try {
      const res = await quizService.startSession(deck.id, quizType);
      const allQs = res.data?.questions || res.data?.data || [];

      const processedQs = allQs.map((q) => ({
        ...q,
        is_srs_mastered: q.attempts > 0 && q.was_correct === true,
      }));

      setQuestions(processedQs);
      setSelectedDeck(deck);
      setType(quizType);
      setViewMode("list");
    } catch (e) {
      showToast(`NO ${quizType.toUpperCase()} QUESTIONS FOUND`, "error");
      setQuestions([]);
      setSelectedDeck(deck);
      setType(quizType);
    } finally {
      setLoading(false);
    }
  };

  const completedQuestions = questions.filter((q) => q.is_srs_mastered);
  const pendingQuestions = questions.filter((q) => !q.is_srs_mastered);

  const startQuizSession = () => {
    if (pendingQuestions.length === 0) {
      showToast("ALL TASKS MASTERED!", "success");
      return;
    }
    // Reset bản dịch cũ khi bắt đầu session mới
    setTranslatedContext("");
    setQuiz({
      curr: 0,
      score: 0,
      state: "idle",
      pick: null,
      ans: null,
      explanation: "",
      isCorrect: false,
      initialTotal: pendingQuestions.length,
    });
    setViewMode("play");
  };

  const handleAnswer = async (choice) => {
    if (quiz.state === "done") return;
    const currentQ = pendingQuestions[quiz.curr];

    try {
      const res = await quizService.submitAnswer(currentQ.id, choice, taskId);
      const { is_correct, correct_answer, explanation } = res.data;
      
      setQuestions((prev) =>
        prev.map((q) =>
          q.id === currentQ.id
            ? {
                ...q,
                is_srs_mastered: is_correct,
                was_correct: is_correct,
                attempts: q.attempts + 1,
              }
            : q,
        ),
      );

      setQuiz((p) => ({
        ...p,
        state: "done",
        pick: choice,
        ans: is_correct ? choice : correct_answer || "Corrected",
        explanation: explanation || currentQ.context,
        isCorrect: is_correct,
        score: is_correct ? p.score + 1 : p.score,
      }));

      // --- CHỈ GỌI DỊCH KHI ĐÃ TRẢ LỜI XONG (STATE CHUYỂN SANG DONE) ---
      if (currentQ && currentQ.context) {
        setTranslating(true);
        try {
          const response = await fetch(
            `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=vi&dt=t&q=${encodeURIComponent(currentQ.context)}`
          );
          const data = await response.json();
          const translated = data[0].map((item) => item[0]).join("");
          setTranslatedContext(translated);
        } catch (error) {
          console.error("Lỗi dịch context:", error);
          setTranslatedContext("Không thể dịch tự động ngữ cảnh này.");
        } finally {
          setTranslating(false);
        }
      }

    } catch (e) {
      showToast("SUBMISSION ERROR", "error");
    }
  };

  const nextQuestion = () => {
    if (quiz.curr + 1 < pendingQuestions.length) {
      // Xóa chuỗi dịch cũ trước khi nhảy sang câu kế tiếp
      setTranslatedContext("");
      setQuiz((p) => ({
        ...p,
        curr: p.curr + 1,
        state: "idle",
        pick: null,
        ans: null,
        isCorrect: false,
      }));
    } else {
      showToast("SESSION COMPLETED!");
      navigate("/planner");
    }
  };

  if (loading && !selectedDeck && decks.length === 0) {
    return (
      <div
        className="quiz-page-container"
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          height: "100vh",
        }}
      >
        <Spinner
          size={40}
          weight="bold"
          className="spin-anim"
          color="#a855f7"
        />
      </div>
    );
  }

  return (
    <div className="quiz-page-container">
      {toast.show && (
        <div className={`toast-msg ${toast.type}`}>{toast.msg}</div>
      )}

      <header className="quiz-header-pro">
        <div className="header-left">
          <button
            className="btn-back-manual"
            onClick={() =>
              selectedDeck ? setSelectedDeck(null) : navigate("/study")
            }
          >
            <CaretLeft weight="bold" />
            {selectedDeck ? "BACK TO DECKS" : "BACK TO STUDY"}
          </button>
          <h2 style={{ textTransform: "uppercase" }}>
            <Target weight="fill" />{" "}
            {selectedDeck ? `${selectedDeck.name} - ${type}` : "KNOWLEDGE QUIZ"}
          </h2>
        </div>
      </header>
      {!selectedDeck ? (
        <div className="quiz-grid-pro">
          {decks.map((d) => (
            <div key={d.id} className="quiz-card-pro">
              <div className="card-main-info">
                <h3 style={{ textTransform: "uppercase" }}>{d.name}</h3>
                <div className="quiz-type-selector-buttons">
                  <button onClick={() => handleSelectDeck(d, "multiple")}>
                    <ListBullets size={16} /> CHOICE
                  </button>
                  <button onClick={() => handleSelectDeck(d, "truefalse")}>
                    <CheckSquare size={16} /> T/F
                  </button>
                  <button onClick={() => handleSelectDeck(d, "fillblank")}>
                    <PencilLine size={16} /> FILL
                  </button>
                </div>
              </div>
              <div className="card-upload-zone">
                <button
                  className="btn-ai-generate"
                  onClick={() => {
                    setTargetDeckId(d.id);
                    setShowModal(true);
                  }}
                >
                  <FileArrowUp size={16} /> GENERATE QUIZ
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="deck-detail-container">
          {loading ? (
            <div
              style={{
                display: "flex",
                justifyContent: "center",
                padding: "100px",
              }}
            >
              <Spinner size={40} className="spin-anim" color="#a855f7" />
            </div>
          ) : (
            <div className="management-view animate-in">
              <div className="action-header">
                <div className="stats-info">
                  <span style={{ color: "#10b981" }}>
                    <CheckCircle weight="fill" /> MASTERED:{" "}
                    {completedQuestions.length}
                  </span>
                  <span style={{ color: "#a855f7" }}>
                    <WarningCircle weight="fill" /> NEED REVIEW:{" "}
                    {pendingQuestions.length}
                  </span>
                </div>
                <button
                  className="btn-start-session"
                  onClick={startQuizSession}
                  disabled={
                    pendingQuestions.length === 0 || viewMode === "play"
                  }
                >
                  <PlayCircle size={24} weight="fill" />
                  {viewMode === "play" ? "STUDYING..." : "START PRACTICE"}
                </button>
              </div>

              {viewMode === "list" ? (
                <div className="questions-section">
                  {questions.length === 0 ? (
                    <div
                      className="no-data-msg"
                      style={{ color: "white", fontSize: "1.2rem" }}
                    >
                      No {type} questions found. Please use Generate!
                    </div>
                  ) : (
                    <div className="q-scroller">
                      {pendingQuestions.map((q) => (
                        <div key={q.id} className="q-card-item pending">
                          <div className="q-text">Q: {q.question}</div>
                          <span className="status-label">
                            {q.attempts > 0 ? "STILL WRONG" : "NEW"}
                          </span>
                        </div>
                      ))}
                      {completedQuestions.map((q) => (
                        <div key={q.id} className="q-card-item completed">
                          <div className="q-text">Q: {q.question}</div>
                          <div className="a-text">
                            A: {q.correct_answer || "Corrected"}
                          </div>
                          
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <div className="quiz-play-view animate-in">
                  <div className="progress-track">
                    <div
                      className="progress-bar"
                      style={{
                        width: `${((quiz.curr + 1) / pendingQuestions.length) * 100}%`,
                      }}
                    ></div>
                  </div>
                  <div className="quiz-play-card">
                    <h2 className="q-title-pro">
                      {pendingQuestions[quiz.curr]?.question}
                    </h2>
                    
                    {/* Hộp Context Tiếng Anh gốc */}
                    <p
                      className="q-context-hint"
                      style={{
                        fontSize: "1.3rem",
                        color: "white",
                        fontStyle: "italic",
                      }}
                    >
                      Context: {pendingQuestions[quiz.curr]?.context}
                    </p>

                    {/* ĐOẠN ĐƯỢC ĐIỀU CHỈNH: Chỉ hiển thị ý nghĩa tiếng Việt khi trạng thái quiz.state === "done" */}
                    {quiz.state === "done" && (
                      <p
                        className="q-context-hint-translated animate-in"
                        style={{
                          fontSize: "1.25rem",
                          color: "#34d399",
                          fontWeight: "normal",
                          marginTop: "8px",
                        }}
                      >
                        {translating ? (
                          <span style={{ color: "#a855f7", fontSize: "1.1rem" }}>
                            Đang dịch nghĩa...
                          </span>
                        ) : (
                          ` Ý nghĩa: ${translatedContext}`
                        )}
                      </p>
                    )}

                    <div className="options-stack">
                      {(type === "multiple" || type === "truefalse") && (
                        <div className="options-grid">
                          {(
                            pendingQuestions[quiz.curr]?.options || [
                              "true",
                              "false",
                            ]
                          ).map((opt, i) => {
                            const char =
                              type === "multiple"
                                ? String.fromCharCode(65 + i)
                                : opt.toLowerCase();
                            let cls = "";
                            if (quiz.state === "done") {
                              if (char === quiz.ans) cls = "is-right";
                              else if (quiz.pick === char) cls = "is-wrong";
                            }
                            return (
                              <button
                                key={i}
                                className={`opt-node-pro ${cls}`}
                                onClick={() => handleAnswer(char)}
                                disabled={quiz.state === "done"}
                              >
                                {type === "multiple" && (
                                  <span className="opt-char">{char}</span>
                                )}
                                <span className="opt-text">{opt}</span>
                              </button>
                            );
                          })}
                        </div>
                      )}

                      {type === "fillblank" && (
                        <div className="fill-blank-zone">
                          <input
                            type="text"
                            value={inputValue}
                            className={`fill-input ${quiz.state === "done" ? (quiz.isCorrect ? "success" : "error") : ""}`}
                            placeholder={
                              quiz.state === "done"
                                ? "Answer submitted"
                                : "Type your answer..."
                            }
                            disabled={quiz.state === "done"}
                            onChange={(e) => setInputValue(e.target.value)}
                            onKeyDown={(e) => {
                              if (
                                e.key === "Enter" &&
                                inputValue.trim() !== "" &&
                                quiz.state !== "done"
                              ) {
                                handleAnswer(inputValue.trim());
                              }
                            }}
                            autoFocus
                          />
                        </div>
                      )}

                      {quiz.state === "done" && (
                        <div className="quiz-feedback-area animate-in">
                          <div
                            className={`feedback-card ${quiz.isCorrect ? "is-correct" : "is-wrong"}`}
                          >
                            <h4
                              className={
                                quiz.isCorrect ? "text-success" : "text-error"
                              }
                            >
                              {quiz.isCorrect
                                ? "Correct!"
                                : "That's not correct!"}
                            </h4>
                            {!quiz.isCorrect && (
                              <p style={{ color: "white" }}>
                                Correct answer:{" "}
                                <span className="ans-highlight">
                                  {quiz.ans}
                                </span>
                              </p>
                            )}
                            {/* <p
                              className="feedback-exp"
                              style={{ color: "white" }}
                            >
                              {quiz.explanation ||
                                "No specific explanation available."}
                            </p> */}
                          </div>
                          <button
                            className="btn-next"
                            onClick={() => {
                              setInputValue("");
                              nextQuestion();
                            }}
                          >
                            {quiz.curr + 1 < pendingQuestions.length
                              ? "NEXT QUESTION"
                              : "VIEW RESULTS"}
                            <ArrowRight weight="bold" />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}
      {showModal && (
        <div
          className="modal-overlay"
          onClick={() => {
            setShowModal(false);
            setSelectedFile(null);
          }}
        >
          <div
            className="modal-content animate-in"
            onClick={(e) => e.stopPropagation()}
            style={{ borderRadius: "0px" }}
          >
            <h2 className="modal-title">AI Quiz Generator</h2>

            <div className="modal-input-group">
              <label style={{ color: "white", fontSize: "1.2rem" }}>
                1. Question Type
              </label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value)}
                className="quiz-type-select"
              >
                <option value="multiple">Multiple Choice (A, B, C, D)</option>
                <option value="truefalse">True / False</option>
                <option value="fillblank">Fill in the Blank</option>
              </select>
            </div>

            <div className="modal-input-group" style={{ marginTop: "20px" }}>
              <label style={{ color: "white", fontSize: "1.2rem" }}>
                2. Document Source
              </label>
              {!selectedFile ? (
                <label className="file-upload-label">
                  <Plus size={24} />
                  <span>Choose PDF / Docx / Txt</span>
                  <input
                    type="file"
                    hidden
                    accept=".pdf,.docx,.txt"
                    onChange={(e) => setSelectedFile(e.target.files[0])}
                  />
                </label>
              ) : (
                <div className="file-selected-box">
                  <div className="file-info">
                    <FileArrowUp size={20} />
                    <span>{selectedFile.name}</span>
                  </div>
                  <Trash
                    size={20}
                    className="remove-file"
                    onClick={() => setSelectedFile(null)}
                  />
                </div>
              )}
            </div>

            <div className="modal-actions" style={{ marginTop: "30px" }}>
              <button
                className="btn-cancel"
                onClick={() => {
                  setShowModal(false);
                  setSelectedFile(null);
                }}
              >
                Cancel
              </button>
              <button
                className="btn-confirm"
                disabled={!selectedFile || uploading}
                onClick={async () => {
                  if (!selectedFile) return;
                  if (selectedFile.size === 0) {
                    setShowModal(false);
                    setSelectedFile(null);
                    showToast("FILE IS EMPTY AND CANNOT BE READ!", "error");
                    return;
                  }
                  if (selectedFile.size < 10) {
                    setShowModal(false);
                    setSelectedFile(null);
                    showToast(
                      "FILE CONTENT TOO SHORT! MIN 10 CHARACTERS.",
                      "error",
                    );
                    return;
                  }

                  setUploading(true);
                  try {
                    const res = await quizService.generateQuiz(
                      targetDeckId,
                      selectedFile,
                      type,
                    );

                    showToast("QUIZ GENERATED SUCCESSFULLY!");
                    setShowModal(false);
                    setSelectedFile(null);
                    await getData();
                    handleSelectDeck({ id: targetDeckId }, type);
                  } catch (err) {
                    const errorDetail = err.response?.data?.detail;
                    setShowModal(false);

                    if (errorDetail) {
                      if (Array.isArray(errorDetail)) {
                        showToast(errorDetail[0].msg.toUpperCase(), "error");
                      } else {
                        const msg = errorDetail.toLowerCase();
                        if (msg.includes("unable to read")) {
                          showToast("UNABLE TO READ FILE CONTENT!", "error");
                        } else if (msg.includes("already exists")) {
                          showToast("FILE CONTENT ALREADY EXISTS!", "error");
                        } else if (msg.includes("at least 10 words")) {
                          showToast(
                            "FILE MUST HAVE AT LEAST 10 WORDS!",
                            "error",
                          );
                        } else {
                          showToast(errorDetail.toUpperCase(), "error");
                        }
                      }
                    } else {
                      showToast(
                        "GENERATION FAILED! PLEASE TRY AGAIN.",
                        "error",
                      );
                    }
                  } finally {
                    setUploading(false);
                  }
                }}
              >
                {uploading ? (
                  <Spinner className="spin-anim" size={20} color="white" />
                ) : (
                  "Generate Quiz"
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

