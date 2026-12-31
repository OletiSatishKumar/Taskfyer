import axios from "axios";
import React, { createContext, useEffect } from "react";
import { useUserContext } from "./userContext";
import toast from "react-hot-toast";
import { errorMessage } from "@/utils/api";

const TasksContext = createContext();

// Use env variable here
const serverUrl = process.env.NEXT_PUBLIC_API_URL;

export const TasksProvider = ({ children }) => {
  const userId = useUserContext().user._id;

  const [tasks, setTasks] = React.useState([]);
  const [loading, setLoading] = React.useState(false);
  // false until the first fetch for this user has finished
  const [loaded, setLoaded] = React.useState(false);
  // null when the task panel is closed, otherwise the task (or defaults) it shows
  const [editor, setEditor] = React.useState(null);

  const openModalForAdd = React.useCallback((defaults = {}) => setEditor({ ...defaults }), []);
  const openModalForEdit = React.useCallback((task) => setEditor(task), []);
  const closeModal = React.useCallback(() => setEditor(null), []);

  // get tasks
  const getTasks = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`${serverUrl}/tasks`);
      setTasks(response.data.tasks);
    } catch (error) {
      console.log("Error getting tasks", error);
      toast.error("Could not load your tasks");
    }
    setLoading(false);
    setLoaded(true);
  };

  const createTask = async (task) => {
    try {
      const res = await axios.post(`${serverUrl}/task/create`, task);
      setTasks((list) => [...list, res.data]);
      toast.success("Task created");
      return true;
    } catch (error) {
      console.log("Error creating task", error);
      toast.error(errorMessage(error));
      return false;
    }
  };

  // the change shows at once and is undone if the server refuses it
  const updateTask = async (task) => {
    let before;
    setTasks((list) =>
      list.map((t) => {
        if (t._id !== task._id) return t;
        before = t;
        return { ...t, ...task };
      })
    );
    try {
      const res = await axios.patch(`${serverUrl}/task/${task._id}`, task);
      setTasks((list) => list.map((t) => (t._id === res.data._id ? res.data : t)));
      return true;
    } catch (error) {
      console.log("Error updating task", error);
      if (before) setTasks((list) => list.map((t) => (t._id === before._id ? before : t)));
      toast.error(errorMessage(error));
      return false;
    }
  };

  const deleteTask = async (taskId) => {
    try {
      await axios.delete(`${serverUrl}/task/${taskId}`);
      setTasks((list) => list.filter((t) => t._id !== taskId));
      toast.success("Task deleted");
      return true;
    } catch (error) {
      console.log("Error deleting task", error);
      toast.error(errorMessage(error));
      return false;
    }
  };

  const deleteAllTasks = async () => {
    try {
      await axios.delete(`${serverUrl}/tasks`);
      setTasks([]);
      toast.success("All tasks deleted");
    } catch (error) {
      console.log("Error deleting all tasks", error);
      toast.error("Could not delete tasks");
    }
  };

  const completedTasks = tasks.filter((task) => task.completed);
  const activeTasks = tasks.filter((task) => !task.completed);

  useEffect(() => {
    setTasks([]);
    setLoaded(false);
    if (userId) getTasks();
    else setEditor(null);
  }, [userId]);

  return (
    <TasksContext.Provider
      value={{
        tasks,
        loading,
        loaded,
        createTask,
        updateTask,
        deleteTask,
        deleteAllTasks,
        editor,
        openModalForAdd,
        openModalForEdit,
        closeModal,
        activeTasks,
        completedTasks,
      }}
    >
      {children}
    </TasksContext.Provider>
  );
};

export const useTasks = () => {
  return React.useContext(TasksContext);
};
