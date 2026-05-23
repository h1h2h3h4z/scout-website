import { Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';

const STAFF = ['superadmin', 'moderator'];

export function ProtectedRoute({ children, roles }) {
  const { user } = useSelector((state) => state.auth);

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (roles && !roles.includes(user.role)) {
    return <Navigate to="/" replace />;
  }

  return children;
}

export function isStaff(user) {
  return user && STAFF.includes(user.role);
}

export function isSuperAdmin(user) {
  return user?.role === 'superadmin';
}

export function canAddLeader(user) {
  return isSuperAdmin(user);
}

export function canAddMember(user) {
  return user && (isStaff(user) || user.role === 'leader');
}

export function canAddMemberToGroup(user, groupId) {
  if (!user) return false;
  if (isStaff(user)) return true;
  if (user.role === 'leader') {
    return Number(user.groupId) === Number(groupId);
  }
  return false;
}

export function canManageActivities(user) {
  return user && ['superadmin', 'moderator', 'leader'].includes(user.role);
}

export function hasPrivatePortal(user) {
  return user && ['leader', 'member'].includes(user.role);
}

export default ProtectedRoute;
