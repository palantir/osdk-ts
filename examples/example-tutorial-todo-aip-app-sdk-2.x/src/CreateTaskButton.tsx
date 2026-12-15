import { useCallback, useState } from "react";
import CreateTaskDialog from "./CreateTaskDialog";
import { type IProject } from "./useProjects";
import { useProjectTasks } from "./useProjectTasks";
import css from "./CreateTaskButton.module.css";

interface CreateTaskButtonProps {
  project: IProject;
}

function CreateTaskButton({ project }: CreateTaskButtonProps) {
  const { isLoading: isLoadingTasks, isError: isErrorTasks } = useProjectTasks(project);

  const [isOpen, setIsOpen] = useState(false);
  const handleOpen = useCallback(() => setIsOpen(true), []);
  const handleClose = useCallback(() => setIsOpen(false), []);

  if (isLoadingTasks || isErrorTasks) {
    return null;
  }

  return (
    <>
      <button onClick={handleOpen} className={css.button}>
        Create Task
      </button>
      {isOpen && <CreateTaskDialog project={project} isOpen={isOpen} onClose={handleClose} />}
    </>
  );
}

export default CreateTaskButton;
