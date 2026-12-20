import { useOsdkObjects } from "@osdk/react";

import { List } from "../../components/List.js";
import { Employee } from "../../generatedNoCheck2/index.js";
import { EditHistoryEmployeeListItem } from "./EditHistoryEmployeeListItem.js";

interface EditHistoryEmployeeListProps {
  selected: Employee.OsdkInstance | undefined;
  onSelect: (employee: Employee.OsdkInstance) => void;
}

/**
 * Every employee, unfiltered, so the page works on any stack with the
 * Employee type. The Employees tab's list only shows one department.
 */
export function EditHistoryEmployeeList(props: EditHistoryEmployeeListProps) {
  const employees = useOsdkObjects(Employee, { pageSize: 25 });

  return (
    <List<Employee>
      header="Employees"
      items={employees}
      Component={EditHistoryEmployeeListItem}
      {...props}
    />
  );
}
