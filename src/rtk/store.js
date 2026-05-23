import { configureStore } from "@reduxjs/toolkit";
import MemberSlice from "./slices/MemberSlice";
import GroupSlice from "./slices/GroupSlices";
import AuthSlice from './slices/AuthSlices'
import ActivitySlice from "./slices/ActivitieSlices";
import ContactSlice from "./slices/ContactSlice";
import DashboardSlice from "./slices/DashboardSlice";
import PortalSlice from "./slices/PortalSlice";
import NotificationSlice from "./slices/NotificationSlice";
import AnnouncementSlice from "./slices/AnnouncementSlice";

export const store = configureStore({
  reducer: {
    members: MemberSlice,
    groups: GroupSlice,
    auth: AuthSlice,
    activity: ActivitySlice,
    contact: ContactSlice,
    dashboard: DashboardSlice,
    portal: PortalSlice,
    notifications: NotificationSlice,
    announcements: AnnouncementSlice,
  },
});
