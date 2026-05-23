import "./App.css";
import "./css/Home.css";
import { AnimatePresence, motion } from "framer-motion";
import { useLocation } from "react-router-dom";
import MembersForm from "./components/MembersForm";
import Header from "./components/Header";
import { Routes, Route } from "react-router-dom";
import Home from "./components/Home";
import { useDispatch, useSelector } from "react-redux";
import { useEffect } from "react";
import { fetchMembers } from "./rtk/slices/MemberSlice";
import AddMember from "./components/AddMember";
import AddLeader from "./components/AddLeaders"; 
import Leaders from "./components/Leaders";
import GroupMember from "./components/GroupMembers";
import Login from "./components/Login";
import { setUserFromLocalStorage } from "./rtk/slices/AuthSlices";
import CreateAdmin from "./components/CreateAdmin";
import Activities from "./components/Activities";
import AddActivity from "./components/AddActivityForm";
import Team from "./components/Team";
import Contact from "./components/Contact";
import Dashboard from "./components/Dashboard";
import ActivityDetail from "./components/ActivityDetail";
import MyPortal from "./components/MyPortal";
import MemberHub from "./components/member/MemberHub";
import MemberProfile from "./components/MemberProfile";
import ForgotPassword from "./components/ForgotPassword";
import ResetPassword from "./components/ResetPassword";
import ProtectedRoute from "./components/ProtectedRoute";

import TechnicalCardForm from "./components/ActiviteCardForm";

const SUPERADMIN = ["superadmin"];
const STAFF_ROLES = ["superadmin", "moderator"];
const STAFF_OR_LEADER = ["superadmin", "moderator", "leader"];
const PORTAL_ROLES = ["leader", "member"];
const PROFILE_ROLES = ["leader", "member"];

function AnimatedRoutes({ children, location }) {
  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={location.pathname}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -6 }}
        transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
}

function App() {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const location = useLocation();

  useEffect(() => {
    dispatch(fetchMembers());
  }, [dispatch]);

  useEffect(() => {
    const savedUser = localStorage.getItem("user");
    if (savedUser && !user) {
      dispatch(setUserFromLocalStorage(JSON.parse(savedUser)));
    }
  }, [dispatch, user]);

  return (
    <div className="app-shell">
      <Header />
      <main className="app-main">
      <AnimatedRoutes location={location}>
      <Routes location={location}>
        <Route path="/" element={<Home />} />
        <Route path="/groups" element={<MembersForm />} />
        <Route path="/groups/:id" element={<GroupMember />} />
        <Route
          path="/groups/newmember"
          element={
            <ProtectedRoute roles={STAFF_OR_LEADER}>
              <AddMember />
            </ProtectedRoute>
          }
        />
        <Route
          path="/members/addmember"
          element={
            <ProtectedRoute roles={STAFF_ROLES}>
              <AddMember />
            </ProtectedRoute>
          }
        />
        <Route path="/leaders" element={<Leaders />} />
        <Route
          path="/leaders/addleaders"
          element={
            <ProtectedRoute roles={SUPERADMIN}>
              <AddLeader />
            </ProtectedRoute>
          }
        />
        <Route
          path="/activity-card"
          element={
            <ProtectedRoute roles={STAFF_OR_LEADER}>
              <TechnicalCardForm />
            </ProtectedRoute>
          }
        />
        <Route
          path="/login"
          element={
            user ? (
              user.role === "member" ? (
                <MemberHub />
              ) : user.role === "leader" ? (
                <MyPortal />
              ) : user.role === "superadmin" || user.role === "moderator" ? (
                <Dashboard />
              ) : (
                <Home />
              )
            ) : (
              <Login />
            )
          }
        />
        <Route
          path="/my-space"
          element={
            <ProtectedRoute roles={PORTAL_ROLES}>
              <MyPortal />
            </ProtectedRoute>
          }
        />
        <Route
          path="/member-hub"
          element={
            <ProtectedRoute roles={["member"]}>
              <MemberHub />
            </ProtectedRoute>
          }
        />
        <Route
          path="/profile"
          element={
            <ProtectedRoute roles={PROFILE_ROLES}>
              <MemberProfile />
            </ProtectedRoute>
          }
        />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route
          path="/createadmin"
          element={
            <ProtectedRoute roles={["superadmin"]}>
              <CreateAdmin />
            </ProtectedRoute>
          }
        />
        <Route path="/activities" element={<Activities />} />
        <Route path="/activities/:id" element={<ActivityDetail />} />
        <Route
          path="/addactivites"
          element={
            <ProtectedRoute roles={STAFF_OR_LEADER}>
              <AddActivity />
            </ProtectedRoute>
          }
        />
        <Route path="/team" element={<Team />} />
        <Route path="/contact" element={<Contact />} />
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute roles={STAFF_ROLES}>
              <Dashboard />
            </ProtectedRoute>
          }
        />
      </Routes>
      </AnimatedRoutes>
      </main>
    </div>
  );
}

export default App;
