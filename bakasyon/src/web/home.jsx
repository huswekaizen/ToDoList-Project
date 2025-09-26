import React, { useState, useEffect, useRef } from "react";
import { MdOutlineEmail } from "react-icons/md";
import { IoIosAdd } from "react-icons/io";
import { FaArrowUpLong } from "react-icons/fa6";
import { IoIosArrowDown } from "react-icons/io";
import { IoIosArrowUp } from "react-icons/io";

import { Link } from "react-router-dom";
import { useNavigate } from 'react-router-dom';
import CreateListPop from "./createListPop";
import styles from './home.module.css'
import Tasks from "./tasks";
import ShowList from "./showList";

function Home() {

  const [theUserName, setTheUserName] = useState(localStorage.getItem('username'));
  const [task, setTask] = useState("");
  const [taskList, setTaskList] = useState([]);
  const [showTaskList, setShowTaskList] = useState(false);
  const [showInput, setShowInput] = useState(() => {
    const stored = localStorage.getItem("showInput");
    return stored !== null ? JSON.parse(stored) : true;
  });

  const [showList, setShowList] = useState(() => {
    const stored = localStorage.getItem("showList");
    return stored !== null ? JSON.parse(stored) : true;
  });

  const [isVisibilityReady, setIsVisibilityReady] = useState(false);

  const [showPopup, setShowPopup] = useState(false);
  const [listTitles, setListTitles] = useState([]);
  const [showListTitle, setShowListTitle] = useState("");


  const getInitialVisibleLists = () => {
    const stored = localStorage.getItem("visibleLists");
    try {
      return stored ? JSON.parse(stored) : {};
    } catch {
      return {};
    }
  };
  const [visibleLists, setVisibleLists] = useState(getInitialVisibleLists);

  const [editingTaskId, setEditingTaskId] = useState(null);
  const [editedTaskTitle, setEditedTaskTitle] = useState("");

  const inputEdit = {
    color: "black",
  }

  useEffect(() => {
    localStorage.setItem("showList", JSON.stringify(showList));
  }, [showList]); 
  
  const navigate = useNavigate();
  const userId = localStorage.getItem('userId');
  // Save visibility to localStorage whenever it updates
  useEffect(() => {
    if (isVisibilityReady) {
      console.log("✅ Saving visibleLists to localStorage:", visibleLists);
      localStorage.setItem("visibleLists", JSON.stringify(visibleLists));
    }
  }, [visibleLists,isVisibilityReady]);

  const fetchedRef = useRef(false);
    useEffect(() => {
      if (!fetchedRef.current) {
        fetchedRef.current = true;
        fetchTasks();
      }
    }, []);


  const fetchTasks = async () => {
    try {
      const res = await fetch(`http://localhost:4000/api/tasks/${userId}`);
      const data = await res.json();

      setTaskList(data.tasks.reverse());
      setListTitles(data.taskLists);

      const stored = localStorage.getItem("visibleLists");
      let storedVisibleLists = {};
      if (stored) {
        try {
          storedVisibleLists = JSON.parse(stored);
        } catch (e) {
          console.warn("🧨 Couldn't parse visibleLists:", stored);
        }
      }

      let finalVisibility = {};

      if (Object.keys(storedVisibleLists).length > 0) {
        // Use stored values
        finalVisibility = { ...storedVisibleLists };
      } else {
        // If no localStorage, default all to true
        data.taskLists.forEach((list) => {
          finalVisibility[list._id] = true;
        });
      }

      setVisibleLists(finalVisibility); // Will trigger useEffect to save

      setIsVisibilityReady(true);
    } catch (err) {
      console.error("Failed to fetch tasks:", err);
    }
  };
  console.log("🧠 FINAL stored visibleLists:", JSON.parse(localStorage.getItem("visibleLists")));

  useEffect(() => {
    fetchTasks(); // no need to reset showInput here anymore
  }, []);

  const handleKeyDown = async (e) => {
    if (e.key === "Enter" && task.trim() !== "") {
      try {
        const res = await fetch('http://localhost:4000/api/tasks/add', {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            userId: localStorage.getItem("userId"),
            title: task
          })
        });

        if (res.ok) {
          setTask("");       // Clear input
          fetchTasks();      // Refresh data
        } else {
          console.error("Failed to add task to TODAY:", await res.text());
        }
      } catch (err) {
        console.error("❌ Task error:", err);
      }
    }
  };



  const handleDone = async (taskId) => {
    try{
      const res = await fetch(`http://localhost:4000/api/tasks/delete/${taskId}`, {
        method: "DELETE"
      });
      if(res.ok) {
      // Remove from UI
      setTaskList(prev => prev.filter(task => task._id !== taskId));
      } else {
      console.error("Delete failed:", await res.text());
      }

    } catch (err) {
    console.log(err);
    }
  };

  const handleEdit = async (taskId) => {

  }

  const deleteListTitle = async (listId) => {

    console.log("🔁 deleteListTitle called for:", listId);
    try {
      const res = await fetch(`http://localhost:4000/api/tasks/deleteList/${listId}`, {
        method: "DELETE"
      });
      console.log("Response OK:", res.ok);
      if (res.ok) {
        console.log("✅ Deleted list from backend:", listId);

        // Remove it from local state immediately (do not call fetchTasks here)
        setListTitles(prev => {
          console.log("📦 Before delete:", prev);
          const updated = prev.filter(list => list._id !== listId);
          console.log("🧹 After delete:", updated);
          return [...updated]; // force new array ref
        });
        console.log("🧨 Forcing fetch to check DB after delete...");
        fetchTasks();
      } else {
        console.error("Delete failed:", await res.text());
      }
    } catch (err) {
      console.error("❌ Error deleting list:", err);
    }
  };

  const Logout = () => {
    localStorage.removeItem('pasado');
    navigate('/');
  }

  const createList = async (newTitle) => {
    if (newTitle.trim() === "") return;

    // ✅ Update frontend UI
    setShowPopup(false);

    // ✅ Call backend
    try {
      const res = await fetch("http://localhost:4000/api/tasks/addList", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, listTitle: newTitle }) // send title
      });

      if (!res.ok) {
        console.error("Failed to create list:", await res.text());
      } else {
        console.log("✅ List created:", newTitle);
        setShowListTitle(newTitle);
        fetchTasks(); // optional: refresh task lists from backend
      }
    } catch (error) {
      console.error("❌ Backend error:", error);
    }
  };

  const handleSaveEditedTask = async (taskId) => {
    try {
      const res = await fetch(`http://localhost:4000/api/tasks/update/${taskId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: localStorage.getItem("userId"),
          title: editedTaskTitle,
        }),
      });

      if (res.ok) {
        console.log("✅ Task updated:", editedTaskTitle);
        setEditingTaskId(null);     // exit edit mode
        setEditedTaskTitle("");     // clear temp state
        fetchTasks();              // refresh UI
      } else {
        console.error("❌ Update failed:", await res.text());
      }
    } catch (err) {
      console.error("❌ Error updating task:", err);
    }
  };

 
  const visibleListCount = listTitles.filter(list => visibleLists[list._id]).length;
  const totalVisibleSections = (showInput ? 1 : 0) + visibleListCount;
  const isOnlyOneVisible = totalVisibleSections === 1;

  return (
    <div className={styles.home}>

      {showPopup && (
        <CreateListPop onDone={createList} onClose={() => setShowPopup(false)}  />
      )}

      <div className={styles.sideBar}>
        <div className={styles.sideBarTop}>
          <h1>Welcome <span>{theUserName}</span></h1>

          <button style={{display: "flex", alignItems: "center", gap: "4px"}}><IoIosAdd size={32} />Create</button>
        </div>

        <div className={styles.sideBarMid}>
          <Link className={styles.sideBarMidBtn} to="/home">All Tasks</Link>
          <Link className={styles.sideBarMidBtn} to="/note">Notes</Link>

          <button className={styles.btn} style={{display: "flex", justifyContent: "space-between", alignItems: "center", gap: "4px"}}
                onClick={() => setShowList(prev => !prev)}

          >
            Task Lists <IoIosArrowUp className={styles.btnIcon}/>
          </button>

         {showList && (
            <>
              <div>
                <div className={styles.showList}>
                  <input
                    type="checkbox"
                    checked={showInput}
                    onChange={() => {
                      const newValue = !showInput;
                      setShowInput(newValue);
                      localStorage.setItem("showInput", JSON.stringify(newValue)); // Save immediately
                    }}
                  />

                  <h4>Today's Tasks</h4>
                </div>
                {listTitles.map((list, i) => (
                  <ShowList
                    key={list._id}
                    listId={list._id}
                    listTitle={list.listTitle}
                    isVisible={visibleLists[list._id]}
                    toggleVisibility={() => {
                      const updated = {
                        ...visibleLists,
                        [list._id]: !visibleLists[list._id],
                      };

                      const atLeastOneVisible = Object.values(updated).some(val => val === true);
                      setShowList(atLeastOneVisible); // ✅ update showList
                      localStorage.setItem("showList", JSON.stringify(atLeastOneVisible));

                      setVisibleLists(updated);
                      console.log("📦 Updated visibleLists:", updated);
                    }}

                  />
                ))}


              </div>
            </>
          )}
   

          <button onClick={() => setShowPopup(true)} className={styles.sideBarMidCreateBtn} style={{display: "flex", alignItems: "center", gap: "4px"}}><IoIosAdd size={32} />Create new list</button>

        </div>

        <div className={styles.sideBarBottom}>
          <button onClick={Logout}>Logout</button>
        </div>
      </div>

      <div className={styles.web}>
        <div className={styles.main} style={{
            justifyContent: totalVisibleSections <= 1  ? "center" : "flex-start",
            minHeight: "100vh"}}>
          {totalVisibleSections === 0  && (
            <h2 style={{ opacity: 0.6, fontSize: "1.4rem", margin: "auto"}}>
              👀 Nothing's visible — show some tasks or create a list!
            </h2>
          )}

          {/* Make this a prop (another jsx file) */}
          {showInput && (    
            <div className={styles.tasks}>
              <div>
                <h1>Today's Tasks</h1>
                <button className={styles.button} onClick={() => setShowTaskList(prev => !prev)}>Add a task</button>
              </div>
              {showTaskList && (
                <div className={styles.taskList}>
                  <input onKeyDown={handleKeyDown} placeholder="Title" type="text" value={task} onChange={(e) => setTask(e.target.value)}/>
                </div>
              )}
              <ul className={styles.taskContainer}>
                {taskList.map((task, i) => (
                  <li key={task._id} className={styles.taskItem}>
                    <div  style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "5px", gap: "10px" }}>

                      <input type="checkbox"  
                            onChange={() => {console.log("Rendering for:", task._id); 
                                              handleDone(task._id)}} 
                            className={styles.taskCheckBox}
                      />
                      {editingTaskId === task._id ? (
                        <input
                          style={inputEdit}
                          value={editedTaskTitle}
                          onChange={(e) => setEditedTaskTitle(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") handleSaveEditedTask(task._id);
                          }}
                          onBlur={() => setEditingTaskId(null)} // optional: cancel edit on blur
                          autoFocus
                        />
                      ) : (
                        <h4 onClick={() => {
                            setEditingTaskId(task._id);
                            setEditedTaskTitle(task.title); // prefill input with current title
                            }} style={{width: "100%"}}>{task.title}
                        </h4>
                      )}
                    
                    </div>
                  </li>
                ))}
              </ul>
                
            </div>
            

          )}

          {isVisibilityReady && listTitles.map((list) => {
            if (!visibleLists[list._id]) return null;

            return (
              <Tasks
                key={list._id}
                listId={list._id}
                taskTitle={list.listTitle}
                tasks={list.tasks}
                onTaskAdded={fetchTasks}
                deleteList={() => deleteListTitle(list._id)}
              />
            );
          })}







          
        </div>
      </div>

    </div>   

    
  )
}

export default Home;
