/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BrowserRouter as Router, Routes, Route, Navigate, Link, useLocation } from "react-router-dom";
import { Toaster } from "sonner";
import { MainLayout } from "./components/layout/MainLayout";
import { Login } from "./pages/Login";
import { Landing } from "./pages/Landing";
import { ForgotPassword, ResetPassword } from "./pages/PasswordReset";
import { Pages } from "./pages/lazyPages";

const { Dashboard, Projects, ProjectDetails, Tasks, TaskDetails, Reports, Leaderboard, Team, Settings, Notifications, Calendar, Trash, AuditLog, Assets, AssetDetails, Help } = Pages;
import { ThemeProvider } from "./context/ThemeContext";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { NavigationProvider } from "./context/NavigationContext";
import { SocketProvider, useSocket } from "./context/SocketContext";
import { NotificationProvider } from "./context/NotificationContext";
import { toast } from "sonner";
import { useEffect, useRef } from "react";
import { PageLoader } from "@/components/ui/PageLoader";

/**
 * The page a signed-out person was trying to open (a scanned asset label, a link in an email) is kept while
 * they sign in, so they land there and not on the Dashboard. Only an address inside this app counts.
 */
export function safeDestination(from: unknown): string {
  return typeof from === "string" && from.startsWith("/") && !from.startsWith("//") && !from.startsWith("/login") ? from : "/";
}

function AppRoutes() {
  const { currentUser, logout, isLoading } = useAuth();
  const { socket } = useSocket();
  const isAuthenticated = !!currentUser;
  const location = useLocation();
  // Pressing Sign out is not "going somewhere": the next person to sign in starts at the Dashboard
  const signedOutOnPurpose = useRef(false);
  useEffect(() => { if (isAuthenticated) signedOutOnPurpose.current = false; }, [isAuthenticated]);
  const signOut = () => { signedOutOnPurpose.current = true; logout(); };



  if (isLoading) {
    return (
      <PageLoader fullScreen />
    );
  }

  return (
    <Routes>
      <Route 
        path="/login" 
        element={
          isAuthenticated ? <Navigate to={safeDestination((location.state as { from?: string } | null)?.from)} replace /> : <Login />
        } 
      />
      {/* Password reset works signed in or out: the link comes from an email */}
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />
      <Route 
        path="/" 
        element={
          isAuthenticated ? <MainLayout onLogout={signOut} /> : location.pathname === "/" ? <Landing /> : (
            <Navigate
              to="/login"
              replace
              state={signedOutOnPurpose.current || location.pathname === "/" ? undefined : { from: `${location.pathname}${location.search}${location.hash}` }}
            />
          )
        }
      >
        <Route index element={<Dashboard />} />
        <Route path="projects" element={<Projects />} />
        <Route path="projects/:id" element={<ProjectDetails />} />
        <Route path="tasks" element={<Tasks />} />
        <Route path="tasks/:id" element={<TaskDetails />} />
        <Route path="reports" element={<Reports />} />
        <Route path="leaderboard" element={<Leaderboard />} />
        <Route path="team" element={<Team />} />
        <Route path="settings" element={<Settings />} />
        <Route path="notifications" element={<Notifications />} />
        <Route path="calendar" element={<Calendar />} />
        <Route path="trash" element={<Trash />} />
        <Route path="audit" element={<AuditLog />} />
        <Route path="assets" element={<Assets />} />
        <Route path="assets/:id" element={<AssetDetails />} />
        <Route path="help" element={<Help />} />
        <Route path="help/:section/:page" element={<Help />} />
        {/* Unknown addresses used to render an empty page */}
        <Route
          path="*"
          element={
            <div className="text-center py-20">
              <h2 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">Page not found</h2>
              <p className="text-slate-500 dark:text-slate-400 mt-2">This address doesn't match any page.</p>
              <Link to="/" className="inline-block mt-4 text-indigo-600 font-medium">Go to Dashboard</Link>
            </div>
          }
        />
      </Route>
    </Routes>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <SocketProvider>
          <NotificationProvider>
            <NavigationProvider>
              <Router>
                <Toaster position="top-right" richColors />
                <AppRoutes />
              </Router>
            </NavigationProvider>
          </NotificationProvider>
        </SocketProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
