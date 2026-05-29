import React, { useState, useEffect, useCallback } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  CalendarCheck,
  CheckCircle,
  Play,
  Books,
  Exam,
  Spinner,
  ClockCounterClockwise,
} from "phosphor-react";
import { plannerService } from "../../services/planner.service";
import { flashcardService } from "../../services/flashcard.service";
import "./planner.css";

export default function PlannerPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [planner, setPlanner] = useState(null);
  const [todayData, setTodayData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isSyncing, setIsSyncing] = useState(false);
  const [userProfile, setUserProfile] = useState(null);

  const loadData = useCallback(async (showLoading = true) => {
    if (showLoading) setLoading(true);
    try {
      const profileRes = await flashcardService.getMyProfile();
      setUserProfile(profileRes);

      let currentPlannerData = null;
      try {
        const currentRes = await plannerService.getCurrentPlanner();
        currentPlannerData = currentRes.data || null;
        setPlanner(currentPlannerData);
      } catch (plannerErr) {
        console.warn("Chưa có planner hoặc lỗi tải planner:", plannerErr);
        setPlanner(null);
      }
      try {
        const tzoffset = (new Date()).getTimezoneOffset() * 60000;
        const localTodayStr = (new Date(Date.now() - tzoffset)).toISOString().split('T')[0];

        const matchedDay = currentPlannerData?.days?.find(d => d.date === localTodayStr);

        if (matchedDay) {
          setTodayData(matchedDay);
        } else {
          const todayRes = await plannerService.getTodayTasks();
          setTodayData(todayRes.data || null);
        }
      } catch (todayErr) {
        console.warn("Lỗi xử lý nhiệm vụ hôm nay:", todayErr);
        setTodayData(null);
      }

    } catch (err) {
      console.error("Lỗi hệ thống:", err);
    } finally {
      setLoading(false);
    }
  }, []);


  useEffect(() => {
    const initPlanner = async () => {
      await loadData(true);

      if (location.state?.triggerSync) {
        setIsSyncing(true);
        try {
          await plannerService.createPlanner();
          await loadData(false);
        } catch (err) {
          console.warn("Planner tuần này đã khởi tạo trước đó:", err);
          await loadData(false);
        } finally {
          setIsSyncing(false);
          navigate(location.pathname, { replace: true, state: {} });
        }
      }
    };

    initPlanner();
  }, [loadData, location.state, location.pathname, navigate]);

  const handleAction = async () => {
    setIsSyncing(true);
    try {
      await plannerService.createPlanner();
      await loadData(false);
    } catch (err) {
      if (err.response?.status === 400) {
        await loadData(false);
      } else {
        alert("Vui lòng thiết lập Profile trước!");
        navigate("/profile");
      }
    } finally {
      setIsSyncing(false);
    }
  };

  const startTask = (task) => {
    const limit = task.total_required || 10;
    const level = userProfile?.profile?.study_level || "Medium";

    let type = "multiple";
    if (task.title.toLowerCase().includes("true/false")) type = "truefalse";
    if (task.title.toLowerCase().includes("blank")) type = "fillblank";

    const tzoffset = (new Date()).getTimezoneOffset() * 60000;
    const localToday = (new Date(Date.now() - tzoffset)).toISOString().split('T')[0];

    navigate(task.task_type === "flashcard" ? "/study" : "/quiz", {
      state: { 
        type, 
        level, 
        limit, 
        taskId: task.id, 
        studyDate: todayData?.date || localToday 
      },
    });
  };

  if (loading)
    return (
      <div className="planner-page-wrapper flex-center">
        <Spinner size={40} className="spin-anim" color="#a855f7" />
      </div>
    );

  return (
    <div className="planner-page-wrapper">
      <div className="planner-container">
        <header className="planner-header-pro">
          <div className="header-left">
            <h1 className="text-white">
              <CalendarCheck weight="fill" /> Weekly Planner
            </h1>
            <div className="profile-context">
              <span className="badge-level">
                {userProfile?.profile?.study_level || "Medium"} Mode
              </span>
              <button
                className={`btn-refresh-mini ${isSyncing ? "spinning" : ""}`}
                onClick={handleAction}
              >
                <ClockCounterClockwise size={16} weight="bold" />
                {planner ? " Sync Progress" : " Generate Plan"}
              </button>
            </div>
          </div>
          <div className="week-range-box" style={{ color: "white", fontSize: "1rem" }}>
            {planner ? `${planner.week_start} → ${planner.week_end}` : "New Schedule"}
          </div>
        </header>

        {!planner ? (
          <div className="empty-tasks-box animate-in">
            <h3 className="text-white">Build your learning path</h3>
          </div>
        ) : (
          <div className="planner-main-grid">
            <aside className="planner-sidebar">
              <h3 className="section-title">Schedule</h3>
              <div className="days-list">
                {planner.days?.map((day) => (
                  <div
                    key={day.id}
                    className={`day-node ${day.date === todayData?.date ? "active-today" : ""}`}
                  >
                    <div className="day-info">
                      <span className="day-name">{day.day}</span>
                      <span className="day-date">
                        {day.date.split("-").reverse().slice(0, 2).join("/")}
                      </span>
                    </div>
                    {day.status === "completed" ? (
                      <CheckCircle size={22} weight="fill" color="#10b981" />
                    ) : (
                      <div className="dot-pending" />
                    )}
                  </div>
                ))}
              </div>
            </aside>

            <main className="tasks-area">
              <div className="task-focus-card">
                <div className="focus-header">
                  <h3 className="text-white">Today's Focus ({todayData?.day || ""})</h3>
                  <span className="date-label">
                    {todayData?.date || "No Tasks"}
                  </span>
                </div>

                <div className="tasks-grid">
                  {todayData?.tasks?.map((task) => {
                    const isFlash = task.task_type === "flashcard";
                    const targetValue = task.total_required || (isFlash ? 10 : 5);

                    let displayTitle = "Multiple Choice Quiz";
                    let displayDesc = `Làm ${targetValue} câu trắc nghiệm`;

                    if (isFlash) {
                      displayTitle = "Flashcards";
                      displayDesc = `Ôn ${targetValue} thẻ flashcard`;
                    } else if (task.title?.toLowerCase().includes("true/false")) {
                      displayTitle = "True/False Quiz";
                      displayDesc = `Làm ${targetValue} câu đúng/sai`;
                    } else if (task.title?.toLowerCase().includes("blank")) {
                      displayTitle = "Fill in the Blank";
                      displayDesc = `Làm ${targetValue} câu điền từ`;
                    }

                    const currentProgressCount = task.progress_count || 0;
                    
                    
                    const isDone = 
                      task.status === "completed" || 
                      task.status === "success" || 
                      Number(currentProgressCount) >= Number(targetValue);

                    const progressPercent = Math.min((currentProgressCount / targetValue) * 100, 100);

                    return (
                      <div key={task.id} className={`task-item-pro ${isDone ? "completed" : ""}`}>
                        <div className="task-icon-wrap">
                          {isDone ? (
                            <CheckCircle size={28} weight="fill" color="#10b981" />
                          ) : isFlash ? (
                            <Books size={26} />
                          ) : (
                            <Exam size={26} />
                          )}
                        </div>

                        <div className="task-main-info">
                          <h4 className="text-white" style={{ marginBottom: "4px", display: "block" }}>
                            {displayTitle}
                          </h4>
                          <p className="text-dim" style={{ fontSize: "0.9rem" }}>
                            {displayDesc}
                          </p>

                          <div className="progress-group">
                            <div className="progress-bar-bg">
                              <div
                                className={`progress-bar-fill ${isDone ? "success" : ""}`}
                                style={{ 
                                  width: `${progressPercent}%`,
                                  backgroundColor: isDone ? "#10b981" : undefined 
                                }}
                              ></div>
                            </div>
                            <span className="progress-text">
                              {currentProgressCount}/{targetValue}
                            </span>
                          </div>
                        </div>

                        {!isDone && (
                          <button className="btn-start-task" onClick={() => startTask(task)}>
                            <Play size={18} weight="fill" />
                          </button>
                        )}
                      </div>
                    );
                  })}
                  {(!todayData || !todayData.tasks || todayData.tasks.length === 0) && (
                    <p className="text-dim" style={{ padding: "20px", textAlign: "center" }}>
                      Không có nhiệm vụ nào cho ngày hôm nay.
                    </p>
                  )}
                </div>
              </div>
            </main>
          </div>
        )}
      </div>
    </div>
  );
}