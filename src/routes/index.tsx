import { createBrowserRouter, Navigate, Outlet } from "react-router-dom";
import { useState, useEffect } from "react";
import HomePage from "../pages/HomePage";
import GetStartedPage from "../pages/GetStartedSection";
import SignInPage from "../pages/SignInPage";
import NotFoundPage from "../pages/NotFoundPage";
import GoogleCallbackPage from "../pages/GoogleCallbackPage";
import PageLoader from "../components/PageLoader"
import DashboardPage from "../pages/Dashboard/DashboardPage";
import EditHabitPage from "../pages/Habits/EditHabitPage";
import HabitDetailPage from "../pages/Habits/HabitDetailPage";
import HabitPage from "../pages/Habits/HabitPage";
import SquadMatchPage from "../pages/SquadMatchPage";
import DashboardLayout from "../layout/DashboardLayout";
import SquadPage from "../pages/Squad/SquadPage";
import ProfilePage from "../pages/Profile/ProfilePage";
import NotificationsPage from "../pages/Notifications/NotificationsPage";
import WeeklyReviewPage from "../pages/Review/WeeklyReviewPage";
import SettingsPage from "../pages/Settings/SettingsPage";
import CreateHabitPage from "../pages/HabitPage";
import WelcomePage from "../pages/WelcomePage";
import EventPage from "../pages/EventPage";
import EventAboutPage from "../pages/EventAboutPage";
import ExplorePage from "../pages/ExplorePage";
import AdminEmailPage from "../pages/Admin";
import EmailPreferencesPage from "../pages/EmailPreferencesPage";
import ForgotPasswordPage from "../pages/ForgotPasswordPage";
import ResetPasswordPage from "../pages/ResetPasswordPage";
import ConfirmEmailPage from "../pages/ConfirmEmailPage";
import NewVersion from "../components/app/NewVersion";


const GlobalLayout = () => {
  const [showLoader, setShowLoader] = useState(false);
  const [isExiting, setIsExiting] = useState(false);

  useEffect(() => {
    const handleTransition = () => {
      // 1. Instantly drop the bars down
      setIsExiting(false);
      setShowLoader(true);

      // 2. Wait for the page to change behind the scenes, then trigger fade out
      const fadeTimeout = setTimeout(() => {
        setIsExiting(true);

        // 3. Completely clear the loader once it fades out
        const clearTimeoutId = setTimeout(() => {
          setShowLoader(false);
          setIsExiting(false);
        }, 300); // matches CSS fadeOut duration

        return () => clearTimeout(clearTimeoutId);
      }, 700); // holds the bars down briefly while the component switches

      return () => clearTimeout(fadeTimeout);
    };

    // Listen for our custom link clicks
    window.addEventListener("trigger-page-transition", handleTransition);
    return () => window.removeEventListener("trigger-page-transition", handleTransition);
  }, []);

  return (
    <>
      {showLoader && <PageLoader isExiting={isExiting} />}
      <Outlet />
      <NewVersion />
    </>
  );
};

export const router = createBrowserRouter([
  {
    element: <GlobalLayout />,
    children: [
      {
        index: true,
        element: <HomePage />,
      },

      {
        path: "get-started",
        element: <GetStartedPage />,
      },
      {
        path: "signin",
        element: <SignInPage />,
      },
      {
        path: "welcome",
        element: <WelcomePage />,
      },
      {
        path: "explore",
        element: <ExplorePage />,
      },
      {
        path: "events/:eventId/about",
        element: <EventAboutPage />,
      },
      {
        path: "events/:eventId/:place?",
        element: <EventPage />,
      },
      {
        path: "email-preferences",
        element: <EmailPreferencesPage />,
      },
      {
        path: "forgot-password",
        element: <ForgotPasswordPage />,
      },
      {
        path: "reset-password",
        element: <ResetPasswordPage />,
      },
      {
        path: "confirm-email",
        element: <ConfirmEmailPage />,
      },
      {
        path: "oauth/callback",
        element: <GoogleCallbackPage />,
      },
      {
        path: "create-habit",
        element: <CreateHabitPage/>

      },
      {
        path: "squad-match/:groupId",
        element: <SquadMatchPage/>

      },

      {
        element: <DashboardLayout />,
        children: [
          {
            path: "dashboard",
            element: <DashboardPage />,
          },
          

          {
            path: "habits",
            element: <HabitPage />,
          },
          {
            path: "habits/:habitId",
            element: <HabitDetailPage />,
          },
          {
            path: "habits/:habitId/edit",
            element: <EditHabitPage />,
          },
           {
            path: "squad",
            element: <SquadPage />,
          },

          {
            path: "group",
            element: <Navigate to="/squad" replace />,
          },

          {
            path: "profile",
            element: <ProfilePage />,
          },

          {
            path: "review",
            element: <WeeklyReviewPage />,
          },
          {
            path: "notifications",
            element: <NotificationsPage />,
          },

          {
            path: "settings",
            element: <SettingsPage />,
          },
          {
            path: "admin/email/:section?",
            element: <AdminEmailPage />,
          },
        ],
      },
      {
        path: "*",
        element: <NotFoundPage />,
      },
    ],
  },
]);