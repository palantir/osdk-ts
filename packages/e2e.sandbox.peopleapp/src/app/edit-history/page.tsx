import { useState } from "react";

import { Section } from "../../components/Section.js";
import type { Employee } from "../../generatedNoCheck2/index.js";
import { EditHistoryEmployeeList } from "./EditHistoryEmployeeList.js";
import { EmployeeEditHistoryPanel } from "./EmployeeEditHistoryPanel.js";

export function EditHistoryPage() {
  const [selectedEmployee, setSelectedEmployee] = useState<
    Employee.OsdkInstance | undefined
  >(undefined);

  return (
    <div className="flex flex-row items-start text-left">
      <div className="min-w-96 mr-8">
        <Section>
          <EditHistoryEmployeeList
            selected={selectedEmployee}
            onSelect={setSelectedEmployee}
          />
        </Section>
      </div>

      <div className="w-[28rem]">
        <Section>
          {selectedEmployee != null ? (
            <EmployeeEditHistoryPanel employee={selectedEmployee} />
          ) : (
            <div className="p-4 text-gray-500 italic">
              Select an employee to see their edit history
            </div>
          )}
        </Section>
      </div>
    </div>
  );
}
