import React, { useState, useEffect } from "react";
import styles from './home.module.css';
import { MdDelete } from "react-icons/md";

function Tasks({ taskTitle, listId, tasks = [], deleteList, onTaskAdded }) {
  const [showTaskList, setShowTaskList] = useState(false);
  const [task, setTask] = useState("");
  const [editingTaskId, setEditingTaskId] = useState(null);
  const [editedTaskTitle, setEditedTaskTitle] = useState("");

  const inputEdit = {
    color: "black",
  }



  useEffect(() => { 
    console.log("Mounted Tasks for:", taskTitle);
    return () => console.log("Unmounted Tasks for:", taskTitle);
  }, []);

  const handleKeyDown = async (e) => {
    if (e.key === "Enter" && task.trim() !== "") {
      try {
        const res = await fetch("http://localhost:4000/api/tasks/addTaskToList", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ userId: localStorage.getItem("userId"), listId, title: task })
        });

        if (res.ok) {
          setTask(""); // Clear input
          onTaskAdded(); // Refetch tasks from backend
          console.log("✅ Task added:", task);
        } else {
          console.error("❌ Failed to add custom task:", await res.text());
        }
      } catch (err) {
        console.error("❌ Error adding task:", err);
      }
    }
  };

  const handleDone = async (taskId) => {
    try {
      const res = await fetch(`http://localhost:4000/api/tasks/deleteTaskFromList/${taskId}`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: localStorage.getItem("userId"),
          listId
        })
      });

      if (res.ok) {
        onTaskAdded(); // Refresh task list
      } else {
        console.error("❌ Failed to delete task:", await res.text());
      }
    } catch (err) {
      console.error("❌ Error deleting task:", err);
    }
  };


  const handleSaveEditedTask = async (taskId) => {
    try {
      const res = await fetch(`http://localhost:4000/api/tasks/updateTaskFromList/${taskId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: localStorage.getItem("userId"),
          listId,
          title: editedTaskTitle,
        }),
      });

      if (res.ok) {
        console.log("✅ Task updated:", editedTaskTitle);
        setEditingTaskId(null);     // exit edit mode
        setEditedTaskTitle("");     // clear temp state
        onTaskAdded();              // refresh UI
      } else {
        console.error("❌ Update failed:", await res.text());
      }
    } catch (err) {
      console.error("❌ Error updating task:", err);
    }
  };

  

  return (
    <div className={styles.tasks}>
      <div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center",  }}>
          <h1>{taskTitle || "Unnamed List 🪪"}</h1>
          <button onClick={deleteList} className={styles.taskDelete}>
            <MdDelete className={styles.taskDeleteIcon} />
          </button>
        </div>
        <button
          className={styles.button}
          onClick={() => setShowTaskList((prev) => !prev)}
        >
          Add a task
        </button>
      </div>

      {showTaskList && (
        <div className={styles.taskList}>
          <input
            placeholder="Title"
            type="text"
            value={task}
            onChange={(e) => setTask(e.target.value)}
            onKeyDown={handleKeyDown}
          />
        </div>
      )}

      <ul className={styles.taskContainer}>
        {tasks.map((taskItem) => (
          <li
              key={taskItem._id}
              className={styles.taskItem}
              
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "5px", gap: "10px"  }}>
            
              <input
                type="checkbox"
                onChange={() => handleDone(taskItem._id)}
                className={styles.taskCheckBox}
              />

              {editingTaskId === taskItem._id ? (
                <input
                  style={inputEdit}
                  value={editedTaskTitle}
                  onChange={(e) => setEditedTaskTitle(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") handleSaveEditedTask(taskItem._id);
                  }}
                  onBlur={() => setEditingTaskId(null)} // optional: cancel edit on blur
                  autoFocus
                />
              ) : (
                <h4 onClick={() => {
                    setEditingTaskId(taskItem._id);
                    setEditedTaskTitle(taskItem.title); // prefill input with current title
                    }} style={{width: "100%"}}>{taskItem.title}
                </h4>
              )}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default Tasks;
