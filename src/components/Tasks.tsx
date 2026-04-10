"use client";

import axios from "axios";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";

interface ITask {
  _id: string;
  completed: boolean;
  title: string;
}

export default function Tasks() {
  const { data: session, status } = useSession();
  const [tasks, setTasks] = useState<ITask[]>([]);
  const [title, setTitle] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    if (!session) return;
    async function fetchTasks() {
      try {
        setIsLoading(true);
        const res = await axios.get("/api/tasks");
        setTasks(res.data.obj || []);
      } catch (_error) {
        toast.error("Error fetching tasks");
      } finally {
        setIsLoading(false);
      }
    }
    fetchTasks();
  }, [session]);

  const [updatingTaskId, setUpdatingTaskId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");

  async function handleCreateTask() {
    if (!title.trim()) {
      toast.error("Task title cannot be empty");
      return;
    }

    const tempId = Date.now().toString();
    const newTask: ITask = { _id: tempId, title, completed: false };

    setTasks((prev) => [newTask, ...prev]);
    const originalTitle = title;
    setTitle("");

    try {
      const res = await axios.post("/api/tasks", { title: originalTitle });
      setTasks((prev) =>
        prev.map((t) =>
          t._id === tempId ? { ...t, _id: res.data.obj?._id || t._id } : t,
        ),
      );
      toast.success("Task created successfully");
    } catch (_error) {
      setTasks((prev) => prev.filter((t) => t._id !== tempId));
      setTitle(originalTitle);
      toast.error("Error creating task");
    }
  }

  async function handleDelete(id: string) {
    const previousTasks = [...tasks];
    setTasks((prev) => prev.filter((t) => t._id !== id));

    try {
      await axios.delete(`/api/tasks/${id}`);
      toast.success("Task deleted successfully");
    } catch (_error) {
      setTasks(previousTasks);
      toast.error("Error deleting task");
    }
  }

  async function handleToggleComplete(id: string) {
    setTasks((prev) =>
      prev.map((t) => (t._id === id ? { ...t, completed: !t.completed } : t)),
    );

    try {
      await axios.patch(`/api/tasks/${id}`);
      toast.success("Status updated");
    } catch (_error) {
      setTasks((prev) =>
        prev.map((t) => (t._id === id ? { ...t, completed: !t.completed } : t)),
      );
      toast.error("Error updating task");
    }
  }

  async function handleUpdateTitle(id: string) {
    if (!editTitle.trim()) {
      toast.error("Title cannot be empty");
      return;
    }

    const previousTasks = [...tasks];
    const newTitle = editTitle;

    setTasks((prev) =>
      prev.map((t) => (t._id === id ? { ...t, title: newTitle } : t)),
    );
    setUpdatingTaskId(null);
    setEditTitle("");

    try {
      await axios.patch(`/api/tasks/updateTitle/${id}`, { title: newTitle });
      toast.success("Task updated");
    } catch (_error) {
      setTasks(previousTasks);
      toast.error("Error updating task");
    }
  }
  async function handleSelectTask(e: React.ChangeEvent<HTMLSelectElement>) {
    setFilter(e.target.value);
  }

  const filteredTasks = tasks.filter((task) => {
    if (filter === "completed") return task.completed;
    if (filter === "pending") return !task.completed;
    return true;
  });

  if (status === "loading") {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="w-8 h-8 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!session) {
    return (
      <div className="max-w-md mx-auto mt-20 p-10 text-center mb-10 border border-slate-100 rounded-3xl bg-white">
        <h2 className="text-xl font-bold text-slate-800 mb-2">
          Access Restricted
        </h2>
        <p className="text-slate-500 text-sm mb-8">
          Please sign in to manage your productivity.
        </p>
        <Link
          href="/login"
          className="block w-full bg-indigo-600 text-white px-6 py-3 rounded-xl font-semibold shadow-lg shadow-indigo-100 hover:shadow-indigo-200 transition-all"
        >
          Sign In
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-6 md:p-12 space-y-12">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-100 pb-8">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900">Your Tasks</h1>
          <p className="text-slate-500 text-sm mt-1">
            You have {tasks.filter((t) => !t.completed).length} pending items.
          </p>
        </div>
        <div className="flex gap-5">
          <div className="text-sm font-medium bg-slate-50 text-slate-500 px-4 py-2 rounded-full border border-slate-100">
            {tasks.length} total tasks
          </div>
          <select
            onChange={(e) => handleSelectTask(e)}
            className="text-black text-sm border border-slate-700 rounded-full px-3 py-2"
          >
            <option value="all">All</option>
            <option value="completed">Completed</option>
            <option value="pending">Pending</option>
          </select>
        </div>
      </header>
      <div className="bg-white border border-slate-200 rounded-2xl p-6 transition-all">
        <div className="flex flex-col md:flex-row gap-3">
          <input
            type="text"
            placeholder="What's your next goal?"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleCreateTask()}
            className="flex-1 bg-slate-50 border-slate-200 border rounded-xl px-6 py-3 text-slate-800 outline-none focus:border-indigo-400 focus:bg-white transition-all"
          />
          <button
            type="button"
            onClick={handleCreateTask}
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-8 py-3 rounded-xl font-bold transition-all active:scale-95 whitespace-nowrap"
          >
            Add Task
          </button>
        </div>
      </div>

      {/* Task List */}
      <div className="grid gap-3">
        {isLoading ? (
          <div className="text-center py-20 text-slate-400">
            <div className="w-6 h-6 border-2 border-indigo-200 border-t-indigo-600 rounded-full animate-spin mx-auto mb-4"></div>
            Syncing your world...
          </div>
        ) : filteredTasks.length > 0 ? (
          filteredTasks.map((task) => (
            <div
              key={task._id}
              className={`flex items-center justify-between p-5 bg-white border rounded-2xl group transition-all hover:shadow-md ${
                task.completed
                  ? "border-slate-100 bg-slate-50/30"
                  : "border-slate-100"
              }`}
            >
              <div className="flex items-center gap-4 flex-1">
                <button
                  type="button"
                  onClick={() => handleToggleComplete(task._id)}
                  className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all ${
                    task.completed
                      ? "bg-indigo-500 border-indigo-500 text-white"
                      : "border-slate-200 hover:border-indigo-400"
                  }`}
                >
                  {task.completed && (
                    <svg
                      className="w-4 h-4"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <title>Completed</title>
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="3"
                        d="M5 13l4 4L19 7"
                      />
                    </svg>
                  )}
                </button>

                {updatingTaskId === task._id ? (
                  <div className="flex-1 flex gap-2">
                    <input
                      type="text"
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                      onKeyDown={(e) =>
                        e.key === "Enter" && handleUpdateTitle(task._id)
                      }
                      className="flex-1 border-b-2 border-indigo-400 outline-none py-1 text-slate-800"
                    />
                    <button
                      type="button"
                      onClick={() => handleUpdateTitle(task._id)}
                      className="text-xs font-bold text-indigo-600 hover:text-indigo-700 px-2"
                    >
                      SAVE
                    </button>
                    <button
                      type="button"
                      onClick={() => setUpdatingTaskId(null)}
                      className="text-xs font-bold text-slate-400 hover:text-slate-600 px-2"
                    >
                      CANCEL
                    </button>
                  </div>
                ) : (
                  <span
                    className={`text-lg font-medium transition-all ${task.completed ? "text-slate-400 line-through" : "text-slate-700"}`}
                  >
                    {task.title}
                  </span>
                )}
              </div>

              {updatingTaskId !== task._id && (
                <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    type="button"
                    onClick={() => {
                      setUpdatingTaskId(task._id);
                      setEditTitle(task.title);
                    }}
                    className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all"
                    title="Edit Task"
                  >
                    <svg
                      className="w-4 h-4"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <title>Edit</title>
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                      />
                    </svg>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(task._id)}
                    className="p-2 text-slate-400 hover:text-rose-500 hover:bg-rose-50 rounded-lg transition-all"
                    title="Delete Task"
                  >
                    <svg
                      className="w-4 h-4"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <title>Delete</title>
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                      />
                    </svg>
                  </button>
                </div>
              )}
            </div>
          ))
        ) : (
          <div className="text-center py-20 bg-slate-50/50 rounded-3xl border-2 border-dashed border-slate-100">
            <p className="text-slate-400 italic">
              No tasks found. Time to launch something amazing!
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
