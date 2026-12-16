import { createBrowserRouter, RouterProvider } from "react-router-dom";

import PeopleApp from "./App.js";
import { EmployeeActionFormFilterListReproPage } from "./app/action-form-filter-list-repro/page.js";
import { AipAgentChatPage } from "./app/aip-agent-chat/page.js";
import { AuthCallbackPage } from "./app/auth/callback/page.js";
import { EditHistoryPage } from "./app/edit-history/page.js";
import { EmployeesFilterListPage } from "./app/employees/filterListPage.js";
import { EmployeesPage } from "./app/employees/page.js";
import { FormPage } from "./app/form/page.js";
import { OfficesPage } from "./app/offices/page.js";
import { WorkshopModulePage } from "./app/workshop-module/page.js";

const router = createBrowserRouter([
  // Auth callback route - outside of the main app layout
  {
    path: "/auth/callback",
    element: <AuthCallbackPage />,
  },
  // Main app routes
  {
    path: "/",
    element: <PeopleApp />,
    children: [
      {
        path: "/",
        element: <EmployeesPage />,
      },
      {
        path: "/employees",
        element: <EmployeesPage />,
      },
      {
        path: "/employees/filter-list",
        element: <EmployeesFilterListPage />,
      },
      {
        path: "/employees/action-form-filter-list-repro",
        element: <EmployeeActionFormFilterListReproPage />,
      },
      {
        path: "/employees/edit-history",
        element: <EditHistoryPage />,
      },
      {
        path: "/offices",
        element: <OfficesPage />,
      },
      {
        path: "/form",
        element: <FormPage />,
      },
      {
        path: "/aip-agent-chat",
        element: <AipAgentChatPage />,
      },
      {
        path: "/workshop-module",
        element: <WorkshopModulePage />,
      },
    ],
  },
]);

export function Router() {
  return <RouterProvider router={router} />;
}
