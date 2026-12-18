import { ListItem } from "../../components/ListItem.js";
import type { Employee } from "../../generatedNoCheck2/index.js";

interface EditHistoryEmployeeListItemProps {
  item: Employee.OsdkInstance;
  isSelected: boolean;
  onSelect: (employee: Employee.OsdkInstance) => void;
}

export function EditHistoryEmployeeListItem({
  item,
  isSelected,
  onSelect,
}: EditHistoryEmployeeListItemProps) {
  return (
    <ListItem
      isSelected={isSelected}
      onClick={() => onSelect(item)}
      primaryContent={item.fullName ?? "<full-name-missing>"}
      secondaryContent={
        <>
          {item.jobTitle ?? "<job-title-missing>"} - #{item.employeeNumber}
        </>
      }
    />
  );
}
