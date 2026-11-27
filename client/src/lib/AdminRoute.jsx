import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "./AuthContext.jsx";

// Only the admin role may open the wrapped page; everyone else goes to Sign In.
export default function AdminRoute({ children }) {
  const { isAdmin } = useAuth();
  const location = useLocation();
  if (!isAdmin) return <Navigate to="/signin" replace state={{ from: location.pathname, needAdmin: true }} />;
  return children;
}
