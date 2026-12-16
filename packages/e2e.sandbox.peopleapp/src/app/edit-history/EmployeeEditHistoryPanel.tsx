import { ObjectEditHistory } from "@osdk/react-components/experimental/object-edit-history";
import { useCallback, useState } from "react";

import { OfficeSelector } from "../../components/OfficeSelector.js";
import type { Employee } from "../../generatedNoCheck2/index.js";

interface EmployeeEditHistoryPanelProps {
  employee: Employee.OsdkInstance;
}

/**
 * The employee's edit history, with an office selector to make a new edit
 * through an action and see it appear.
 */
export function EmployeeEditHistoryPanel({
  employee,
}: EmployeeEditHistoryPanelProps) {
  // Remount the history after an edit so it reloads from the first page.
  const [historyKey, setHistoryKey] = useState(0);
  const handleAssigned = useCallback(() => setHistoryKey((key) => key + 1), []);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <div>
          <div className="font-medium text-lg">
            {employee.fullName ?? "No name available"}
          </div>
          <div className="text-sm text-gray-600">
            Employee #{employee.employeeNumber}
          </div>
        </div>
        <OfficeSelector employee={employee} onAssigned={handleAssigned} />
      </div>
      <ObjectEditHistory key={historyKey} object={employee} />
    </div>
  );
}
