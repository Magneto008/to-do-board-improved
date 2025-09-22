"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { MdDeleteForever } from "react-icons/md";
import { useToast } from "../context/ToastContext";

type Status = "todo" | "doing" | "done";

type Task = {
  _id: string;
  text: string;
  status: Status;
};

const Board = () => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [input, setInput] = useState("");
  const router = useRouter();
  const { showToast, removeToast } = useToast();
  const [loading, setLoading] = useState(false);

  const [draggedTask, setDraggedTask] = useState<{ id: string; fromStatus: Status } | null>(null);
  const [dragOverStatus, setDragOverStatus] = useState<Status | null>(null);
  const [touchPos, setTouchPos] = useState<{ x: number; y: number } | null>(null);
  const [ghostText, setGhostText] = useState<string | null>(null);

  useEffect(() => {
    const fetchTasks = async () => {
      if (loading) return;
      setLoading(true);
      const toastId = showToast("Loading tasks...", "info", { autoClose: false });
      try {
        const res = await fetch("/api/tasks");
        const data = await res.json();
        setTasks(data ?? []);
        showToast("Tasks loaded successfully!", "success");
      } catch {
        showToast("Failed to load tasks", "error");
      } finally {
        removeToast(toastId);
        setLoading(false);
      }
    };
    fetchTasks();
  }, []);

  const addTask = async () => {
    if (!input.trim()) return;
    const loadingId = showToast("Adding task...", "info", { autoClose: false });
    try {
      const res = await fetch("/api/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: input, status: "todo" }),
      });
      if (!res.ok) throw new Error("Failed to add task");
      const data = await res.json();
      setTasks(data.tasks ?? []);
      setInput("");
      showToast("Task added successfully", "success");
    } catch {
      showToast("Could not add task", "error");
    } finally {
      removeToast(loadingId);
    }
  };

  const deleteTask = async (taskId: string) => {
    const loadingId = showToast("Deleting task...", "info", { autoClose: false });
    try {
      const res = await fetch("/api/tasks", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ taskId }),
      });
      if (!res.ok) throw new Error("Failed to delete task");
      const data = await res.json();
      setTasks(data.tasks ?? []);
      showToast("Task deleted successfully", "success");
    } catch {
      showToast("Could not delete task", "error");
    } finally {
      removeToast(loadingId);
    }
  };

  const handleSignOut = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
  };

  const handleDragStart = (e: React.DragEvent<HTMLDivElement>, taskId: string, currentStatus: Status) => {
    e.dataTransfer.setData("taskId", taskId);
    e.dataTransfer.setData("fromStatus", currentStatus);
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>, status: Status) => {
    e.preventDefault();
    setDragOverStatus(status);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>, newStatus: Status) => {
    e.preventDefault();
    const taskId = e.dataTransfer.getData("taskId");
    const fromStatus = e.dataTransfer.getData("fromStatus") as Status;
    if (!taskId || fromStatus === newStatus) return;
    updateTaskStatus(taskId, newStatus);
    setDragOverStatus(null);
  };

  const handleTouchStart = (taskId: string, fromStatus: Status, text: string) => {
    setDraggedTask({ id: taskId, fromStatus });
    setGhostText(text);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!draggedTask) return;
    const touch = e.touches[0];
    setTouchPos({ x: touch.clientX, y: touch.clientY });
    const el = document.elementFromPoint(touch.clientX, touch.clientY);
    if (!el) return;
    const column = el.closest("[data-status]") as HTMLElement | null;
    if (column) {
      const status = column.dataset.status as Status;
      setDragOverStatus(status);
    }
  };

  const handleTouchEnd = () => {
    if (draggedTask && dragOverStatus && draggedTask.fromStatus !== dragOverStatus) {
      updateTaskStatus(draggedTask.id, dragOverStatus);
    }
    setDraggedTask(null);
    setDragOverStatus(null);
    setTouchPos(null);
    setGhostText(null);
  };

  const updateTaskStatus = async (taskId: string, newStatus: Status) => {
    setTasks((prev) => prev.map((task) => (task._id === taskId ? { ...task, status: newStatus } : task)));
    const loadingId = showToast("Updating task...", "info", { autoClose: false });
    try {
      const res = await fetch("/api/tasks", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ taskId, status: newStatus }),
      });
      if (!res.ok) throw new Error("Failed to update task");
      showToast("Task updated successfully", "success");
    } catch {
      showToast("Could not update task", "error");
    } finally {
      removeToast(loadingId);
    }
  };

  return (
    <div className="relative min-h-screen bg-gray-900 text-white" onTouchMove={handleTouchMove} onTouchEnd={handleTouchEnd}>
      <div className="absolute z-40 top-1.5 right-1.5 sm:top-4 sm:right-4 md:top-6 md:right-6">
        <button onClick={handleSignOut} className="px-2 py-1 sm:px-3 sm:py-2 md:px-4 md:py-2 bg-red-600 hover:bg-red-500 rounded-lg font-semibold text-xs sm:text-sm md:text-base">
          Sign Out
        </button>
      </div>

      <div className="min-h-screen p-6 flex flex-col gap-6">
        <h1 className="text-4xl sm:text-5xl font-bold text-center text-blue-400 drop-shadow-lg">Your Task Board</h1>

        <form onSubmit={(e) => { e.preventDefault(); addTask(); }} className="flex gap-2 max-w-md">
          <input type="text" value={input} onChange={(e) => setInput(e.target.value)} placeholder="New task..." className="flex-1 px-3 py-2 rounded-lg bg-gray-800 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500" />
          <button type="submit" className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 font-semibold cursor-pointer">Add</button>
        </form>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 flex-1">
          {(["todo", "doing", "done"] as Status[]).map((status) => (
            <div
              key={status}
              data-status={status}
              className="bg-gray-800 rounded-xl p-4 flex flex-col gap-3 shadow-lg border border-blue-500/20"
              onDragOver={(e) => handleDragOver(e, status)}
              onDrop={(e) => handleDrop(e, status)}
            >
              <h2 className="text-xl font-semibold uppercase flex justify-center text-blue-400">{status}</h2>
              <hr className="opacity-20" />
              <div className="flex flex-col gap-2 grow overflow-y-auto">
                {tasks.filter((task) => task.status === status).map((task) => (
                  <div key={task._id} className="bg-gray-700 px-3 py-2 rounded-lg flex justify-between items-center cursor-grab" draggable onDragStart={(e) => handleDragStart(e, task._id, status)} onTouchStart={() => handleTouchStart(task._id, status, task.text)}>
                    <span>{task.text}</span>
                    <button className="bg-red-600 p-1 rounded-md hover:bg-red-500 cursor-pointer" onClick={() => deleteTask(task._id)}>
                      <MdDeleteForever />
                    </button>
                  </div>
                ))}
                {dragOverStatus === status && <div className="bg-blue-500/40 border-2 border-dashed border-blue-300 px-3 py-2 rounded-lg text-center italic text-sm opacity-65">Drop here</div>}
              </div>
            </div>
          ))}
        </div>
      </div>

      {touchPos && ghostText && (
        <div className="fixed z-50 bg-gray-600 px-3 py-2 rounded-lg shadow-lg pointer-events-none" style={{ top: touchPos.y + 10, left: touchPos.x + 10, transform: "translate(-50%, -50%)" }}>
          {ghostText}
        </div>
      )}
    </div>
  );
};

export default Board;
