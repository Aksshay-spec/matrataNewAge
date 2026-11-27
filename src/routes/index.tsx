// src/routes/index.tsx
import { Navigate, type RouteObject } from "react-router-dom";
import PrivateRoute from "@/components/PrivateRoute";
import DashboardLayout from "@/layouts/DashboardLayout";
import Login from "@/pages/Login";
import Dashboard from "@/pages/Dashboard";
import NotFound from "@/pages/NotFound";
import RootRedirect from "@/pages/RootRedirect";
import Unauthorized from "@/pages/Unauthorized";

export const routes: RouteObject[] = [
  { path: "/", element: <RootRedirect /> },
  { path: "/login", element: <Login /> },
  { path: "/unauthorized", element: <Unauthorized /> },

  // Every signed-in role shares one layout; the menu changes with the role.
  // Later modules add their pages here, e.g. an ADMIN-only group:
  //   { element: <PrivateRoute allowedRoles={["ADMIN"]} />,
  //     children: [{ element: <DashboardLayout />, children: [ ...pages ] }] }
  {
    element: <PrivateRoute />,
    children: [
      {
        element: <DashboardLayout />,
        children: [{ path: "/dashboard", element: <Dashboard /> }],
      },
    ],
  },

  { path: "/admin", element: <Navigate to="/dashboard" replace /> },
  { path: "*", element: <NotFound /> },
];
