import { useState, useEffect, useMemo } from "react";
import "./App.css";

const getToday = () => new Date().toISOString().split("T")[0];

const initialTasks = [
  {
    id: 1,
    title: "Complete React project",
    completed: false,
    priority: "High",
    dueDate: getToday(),
    createdAt: new Date().toISOString(),
  },
  {
    id: 2,
    title: "Study JavaScript",
    completed: true,
    priority: "Medium",
    dueDate: "",
    createdAt: new Date().toISOString(),
  },
];

function App() {
  const [tasks, setTasks] = useState(() => {
    const savedTasks = localStorage.getItem("todoTasks");
    return savedTasks ? JSON.parse(savedTasks) : initialTasks;
  });

  const [taskInput, setTaskInput] = useState("");
  const [priority, setPriority] = useState("Medium");
  const [dueDate, setDueDate] = useState("");
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [darkMode, setDarkMode] = useState(false);
  const [reportType, setReportType] = useState("Monthly");
  const [editingId, setEditingId] = useState(null);
  const [editingText, setEditingText] = useState("");

  // Save tasks in localStorage
  useEffect(() => {
    localStorage.setItem("todoTasks", JSON.stringify(tasks));
  }, [tasks]);

  // Add task
  const addTask = (e) => {
    e.preventDefault();

    if (!taskInput.trim()) {
      alert("Please enter a task!");
      return;
    }

    const newTask = {
      id: Date.now(),
      title: taskInput.trim(),
      completed: false,
      priority,
      dueDate,
      createdAt: new Date().toISOString(),
    };

    setTasks((prev) => [...prev, newTask]);
    setTaskInput("");
    setPriority("Medium");
    setDueDate("");
  };

  // Toggle task completion
  const toggleTask = (id) => {
    setTasks((prev) =>
      prev.map((task) =>
        task.id === id
          ? { ...task, completed: !task.completed }
          : task
      )
    );
  };

  // Delete task
  const deleteTask = (id) => {
    setTasks((prev) => prev.filter((task) => task.id !== id));
  };

  // Start editing task
  const startEditing = (task) => {
    setEditingId(task.id);
    setEditingText(task.title);
  };

  // Save edited task
  const saveEdit = (id) => {
    if (!editingText.trim()) {
      setEditingId(null);
      return;
    }

    setTasks((prev) =>
      prev.map((task) =>
        task.id === id
          ? { ...task, title: editingText.trim() }
          : task
      )
    );

    setEditingId(null);
    setEditingText("");
  };

  // Clear completed tasks
  const clearCompleted = () => {
    setTasks((prev) => prev.filter((task) => !task.completed));
  };

  // Filter and search
  const filteredTasks = useMemo(() => {
    return tasks.filter((task) => {
      const matchesFilter =
        filter === "All" ||
        (filter === "Active" && !task.completed) ||
        (filter === "Completed" && task.completed);

      const matchesSearch = task.title
        .toLowerCase()
        .includes(search.toLowerCase());

      return matchesFilter && matchesSearch;
    });
  }, [tasks, filter, search]);

  // Statistics
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter((task) => task.completed).length;
  const pendingTasks = totalTasks - completedTasks;
  const completionRate =
    totalTasks === 0
      ? 0
      : Math.round((completedTasks / totalTasks) * 100);

  // Priority statistics
  const priorityStats = {
    High: tasks.filter((task) => task.priority === "High").length,
    Medium: tasks.filter((task) => task.priority === "Medium").length,
    Low: tasks.filter((task) => task.priority === "Low").length,
  };

  // Monthly / yearly report data
  const reportData = useMemo(() => {
    const grouped = {};

    tasks.forEach((task) => {
      const date = new Date(task.createdAt);

      const key =
        reportType === "Monthly"
          ? date.toLocaleDateString("en-US", {
              month: "short",
              year: "numeric",
            })
          : date.getFullYear().toString();

      if (!grouped[key]) {
        grouped[key] = {
          total: 0,
          completed: 0,
          pending: 0,
        };
      }

      grouped[key].total += 1;

      if (task.completed) {
        grouped[key].completed += 1;
      } else {
        grouped[key].pending += 1;
      }
    });

    return Object.entries(grouped).slice(-12);
  }, [tasks, reportType]);

  // Export CSV report
  const exportCSV = () => {
    const headers = ["Task", "Status", "Priority", "Due Date", "Created At"];

    const rows = tasks.map((task) => [
      task.title,
      task.completed ? "Completed" : "Pending",
      task.priority,
      task.dueDate || "No due date",
      new Date(task.createdAt).toLocaleDateString(),
    ]);

    const csvContent = [headers, ...rows]
      .map((row) =>
        row
          .map((value) => `"${String(value).replace(/"/g, '""')}"`)
          .join(",")
      )
      .join("\n");

    const blob = new Blob([csvContent], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "todo-report.csv";
    link.click();

    URL.revokeObjectURL(url);
  };

  return (
    <div className={`app ${darkMode ? "dark" : ""}`}>
      <div className="container">
        {/* Header */}
        <header className="header">
          <div>
            <h1>Todo Dashboard</h1>
            <p>Manage your tasks and track your productivity</p>
          </div>

          <button
            className="theme-btn"
            onClick={() => setDarkMode((prev) => !prev)}
          >
            {darkMode ? "☀️ Light Mode" : "🌙 Dark Mode"}
          </button>
        </header>

        {/* Statistics */}
        <section className="stats-grid">
          <div className="stat-card">
            <span>Total Tasks</span>
            <h2>{totalTasks}</h2>
          </div>

          <div className="stat-card">
            <span>Completed</span>
            <h2>{completedTasks}</h2>
          </div>

          <div className="stat-card">
            <span>Pending</span>
            <h2>{pendingTasks}</h2>
          </div>

          <div className="stat-card">
            <span>Completion Rate</span>
            <h2>{completionRate}%</h2>
          </div>
        </section>

        {/* Add Task */}
        <section className="panel">
          <h2>Add New Task</h2>

          <form className="task-form" onSubmit={addTask}>
            <input
              type="text"
              placeholder="Enter your task..."
              value={taskInput}
              onChange={(e) => setTaskInput(e.target.value)}
            />

            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
            >
              <option value="Low">Low Priority</option>
              <option value="Medium">Medium Priority</option>
              <option value="High">High Priority</option>
            </select>

            <input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
            />

            <button type="submit" className="add-btn">
              + Add Task
            </button>
          </form>
        </section>

        {/* Task List */}
        <section className="panel">
          <div className="section-heading">
            <h2>My Tasks</h2>
            <button className="export-btn" onClick={exportCSV}>
              Export CSV
            </button>
          </div>

          <input
            className="search-input"
            type="text"
            placeholder="Search tasks..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <div className="filter-buttons">
            {["All", "Active", "Completed"].map((item) => (
              <button
                key={item}
                className={filter === item ? "filter-btn selected" : "filter-btn"}
                onClick={() => setFilter(item)}
              >
                {item}
              </button>
            ))}
          </div>

          <div className="task-list">
            {filteredTasks.length === 0 ? (
              <p className="empty-message">No tasks found.</p>
            ) : (
              filteredTasks.map((task) => (
                <div
                  key={task.id}
                  className={`task-item ${
                    task.completed ? "completed-task" : ""
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={task.completed}
                    onChange={() => toggleTask(task.id)}
                  />

                  <div className="task-content">
                    {editingId === task.id ? (
                      <input
                        className="edit-input"
                        value={editingText}
                        autoFocus
                        onChange={(e) => setEditingText(e.target.value)}
                        onBlur={() => saveEdit(task.id)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") saveEdit(task.id);
                          if (e.key === "Escape") setEditingId(null);
                        }}
                      />
                    ) : (
                      <h3 onDoubleClick={() => startEditing(task)}>
                        {task.title}
                      </h3>
                    )}

                    <div className="task-details">
                      <span className={`priority ${task.priority.toLowerCase()}`}>
                        {task.priority}
                      </span>

                      {task.dueDate && (
                        <span className="due-date">
                          Due: {task.dueDate}
                        </span>
                      )}
                    </div>
                  </div>

                  <button
                    className="delete-btn"
                    onClick={() => deleteTask(task.id)}
                    aria-label="Delete task"
                  >
                    ✕
                  </button>
                </div>
              ))
            )}
          </div>

          <div className="task-footer">
            <span>{pendingTasks} task(s) pending</span>

            <button className="clear-btn" onClick={clearCompleted}>
              Clear Completed
            </button>
          </div>
        </section>

        {/* Calendar */}
        <CalendarView tasks={tasks} />

        {/* Analytics */}
        <section className="panel">
          <div className="section-heading">
            <h2>Task Analytics</h2>

            <select
              value={reportType}
              onChange={(e) => setReportType(e.target.value)}
            >
              <option value="Monthly">Monthly Report</option>
              <option value="Yearly">Yearly Report</option>
            </select>
          </div>

          <h3 className="chart-title">
            Tasks Created — {reportType} Report
          </h3>

          {reportData.length === 0 ? (
            <p className="empty-message">No report data available.</p>
          ) : (
            <div className="bar-chart">
              {reportData.map(([label, data]) => {
                const maxValue = Math.max(
                  ...reportData.map((item) => item[1].total),
                  1
                );

                return (
                  <div className="bar-group" key={label}>
                    <div className="bar-value">{data.total}</div>

                    <div className="bar-track">
                      <div
                        className="bar"
                        style={{
                          height: `${(data.total / maxValue) * 100}%`,
                        }}
                      />
                    </div>

                    <span className="bar-label">{label}</span>
                  </div>
                );
              })}
            </div>
          )}

          <div className="report-table">
            <h3>Report Summary</h3>

            <table>
              <thead>
                <tr>
                  <th>Period</th>
                  <th>Total</th>
                  <th>Completed</th>
                  <th>Pending</th>
                </tr>
              </thead>

              <tbody>
                {reportData.map(([label, data]) => (
                  <tr key={label}>
                    <td>{label}</td>
                    <td>{data.total}</td>
                    <td>{data.completed}</td>
                    <td>{data.pending}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Priority Analytics */}
        <section className="panel">
          <h2>Priority Analysis</h2>

          <div className="priority-chart">
            {["High", "Medium", "Low"].map((level) => {
              const count = priorityStats[level];
              const percentage =
                totalTasks === 0 ? 0 : (count / totalTasks) * 100;

              return (
                <div className="priority-row" key={level}>
                  <span>{level}</span>

                  <div className="priority-track">
                    <div
                      className={`priority-fill ${level.toLowerCase()}`}
                      style={{ width: `${percentage}%` }}
                    />
                  </div>

                  <strong>{count}</strong>
                </div>
              );
            })}
          </div>
        </section>

        <footer className="footer">
          <p>React Todo App • Productivity Dashboard</p>
        </footer>
      </div>
    </div>
  );
}

// Calendar Component
function CalendarView({ tasks }) {
  const [currentMonth, setCurrentMonth] = useState(new Date());

  const year = currentMonth.getFullYear();
  const month = currentMonth.getMonth();

  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const monthName = currentMonth.toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });

  const calendarDays = [];

  for (let i = 0; i < firstDay; i++) {
    calendarDays.push(null);
  }

  for (let day = 1; day <= daysInMonth; day++) {
    calendarDays.push(day);
  }

  const changeMonth = (direction) => {
    setCurrentMonth(
      new Date(year, month + direction, 1)
    );
  };

  const getTasksForDay = (day) => {
    if (!day) return [];

    const dateString = [
      year,
      String(month + 1).padStart(2, "0"),
      String(day).padStart(2, "0"),
    ].join("-");

    return tasks.filter((task) => task.dueDate === dateString);
  };

  const today = getToday();

  return (
    <section className="panel">
      <div className="section-heading">
        <h2>Calendar View</h2>

        <div className="calendar-controls">
          <button onClick={() => changeMonth(-1)}>←</button>
          <strong>{monthName}</strong>
          <button onClick={() => changeMonth(1)}>→</button>
        </div>
      </div>

      <div className="calendar-grid">
        {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(
          (day) => (
            <div className="calendar-day-name" key={day}>
              {day}
            </div>
          )
        )}

        {calendarDays.map((day, index) => {
          const dayTasks = getTasksForDay(day);

          const dateString = day
            ? [
                year,
                String(month + 1).padStart(2, "0"),
                String(day).padStart(2, "0"),
              ].join("-")
            : "";

          return (
            <div
              key={index}
              className={`calendar-cell ${
                dateString === today ? "today" : ""
              }`}
            >
              {day && (
                <>
                  <span className="calendar-date">{day}</span>

                  {dayTasks.slice(0, 2).map((task) => (
                    <div
                      key={task.id}
                      className={`calendar-task ${
                        task.completed ? "calendar-completed" : ""
                      }`}
                      title={task.title}
                    >
                      {task.title}
                    </div>
                  ))}

                  {dayTasks.length > 2 && (
                    <span className="more-tasks">
                      +{dayTasks.length - 2} more
                    </span>
                  )}
                </>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}

export default App;