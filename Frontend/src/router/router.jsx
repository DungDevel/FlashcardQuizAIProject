import { createBrowserRouter, Navigate } from "react-router-dom";
import Login from "../pages/Login.jsx";
import Register from "../pages/Register.jsx";
import Home from "../pages/Home/home.jsx";
import { StudyPage } from "../pages/Study/StudyPage.jsx";
import FlashcardPage from "../pages/FlashcardPage.jsx";
import Profile from "../pages/Profile/Profile.jsx";
import QuizPage from "../pages/Quiz/QuizPage.jsx";
import PlannerPage from "../pages/Planner/PlannerPage.jsx";
import DashboardAD from "../pages/Admin/DashBoardAdmin.jsx";
import Dashboard from "../pages/Dashboard/Dashboard.jsx";
import Social from "../pages/Social/Social.jsx";
import UserManagement from "../pages/Admin/UserManagement.jsx";
import ContentManagement from "../pages/Admin/ContentManagement.jsx";
import ForgotPassword from "../pages/ForgotPassword.jsx"
import { BaseTemplates } from "../templates/baseTemplates.jsx";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <BaseTemplates />,
    children: [
      { index: true, element: <Navigate to="/home" replace /> },
      { path: "home", element: <Home /> },
      { path: "study", element: <StudyPage /> },
      { path: "flashcards/:id", element: <FlashcardPage /> },
      { path: "profile", element: <Profile /> },
      { path: "quiz", element: <QuizPage /> },
      { path: "planner", element: <PlannerPage /> },
      { path: "social", element: <Social /> },
      { path: "dashboard", element: <Dashboard /> },
      { path: "users", element: <UserManagement /> },
      {
        path: "/dashboardAD",
        element: <DashboardAD />,
      },
      {path:"contentKM", element: <ContentManagement />},
    ],
  },

  { path: "/login", element: <Login /> },
  { path: "/register", element: <Register /> },
  { path: "/forgot-password", element: <ForgotPassword /> },
  { path: "*", element: <Navigate to="/login" replace /> },
]);
