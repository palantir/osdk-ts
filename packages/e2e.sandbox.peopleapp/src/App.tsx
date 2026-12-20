import { Outlet, useLocation, useNavigate } from "react-router-dom";

import "./App.css";
import { FilterStatesProvider } from "./app/filterStatesContext.js";
import { Button } from "./components/Button.js";
import { H1 } from "./components/headers.js";

function PeopleApp() {
  const navigate = useNavigate();
  const location = useLocation();
  const path = location.pathname;
  const activeTab =
    path === "/" || path === "/employees"
      ? "employees"
      : path === "/employees/filter-list"
        ? "filter-list"
        : path === "/employees/edit-history"
          ? "edit-history"
          : path === "/employees/action-form-filter-list-repro"
            ? "action-form-filter-list-repro"
            : path === "/form"
              ? "form"
              : path === "/aip-agent-chat"
                ? "aip-agent-chat"
                : path === "/workshop-module"
                  ? "workshop-module"
                  : "offices";

  return (
    <main className="flex min-h-screen flex-col items-center p-24">
      <H1>People App</H1>

      <div className="flex space-x-4 mb-6">
        <Button
          variant="tab"
          active={activeTab === "employees"}
          onClick={() => navigate("/employees")}
        >
          Employees
        </Button>
        <Button
          variant="tab"
          active={activeTab === "filter-list"}
          onClick={() => navigate("/employees/filter-list")}
        >
          Filter List
        </Button>
        <Button
          variant="tab"
          active={activeTab === "edit-history"}
          onClick={() => navigate("/employees/edit-history")}
        >
          Edit History
        </Button>
        <Button
          variant="tab"
          active={activeTab === "action-form-filter-list-repro"}
          onClick={() => navigate("/employees/action-form-filter-list-repro")}
        >
          ActionForm Repro
        </Button>
        <Button
          variant="tab"
          active={activeTab === "offices"}
          onClick={() => navigate("/offices")}
        >
          Offices
        </Button>
        <Button
          variant="tab"
          active={activeTab === "form"}
          onClick={() => navigate("/form")}
        >
          Form
        </Button>
        <Button
          variant="tab"
          active={activeTab === "aip-agent-chat"}
          onClick={() => navigate("/aip-agent-chat")}
        >
          AipAgentChat
        </Button>
        <Button
          variant="tab"
          active={activeTab === "workshop-module"}
          onClick={() => navigate("/workshop-module")}
        >
          Workshop Module
        </Button>
      </div>

      <FilterStatesProvider>
        <Outlet />
      </FilterStatesProvider>
    </main>
  );
}

export default PeopleApp;
