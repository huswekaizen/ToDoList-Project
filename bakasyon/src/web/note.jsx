import React, { useState, useEffect } from "react";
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

function Note() {

  const [theUserName, setTheUserName] = useState(localStorage.getItem('username'));
  const [task, setTask] = useState("");
  const [taskList, setTaskList] = useState([]);
  const [showTaskList, setShowTaskList] = useState(false);
  const [showInput, setShowInput] = useState(true);
  const [showList, setShowList] = useState(true);

  const [showPopup, setShowPopup] = useState(false);
  const [listTitles, setListTitles] = useState([]);
  const [showListTitle, setShowListTitle] = useState("");
  const [visibleLists, setVisibleLists] = useState({});


  
  const navigate = useNavigate();
  const userId = localStorage.getItem('userId');


  const fetchTasks = async () => {
    const res = await fetch(`http://localhost:4000/api/tasks/${userId}`);
    const data = await res.json();

    // ✅ set separate state
    setTaskList(data.tasks.reverse());          // Today's Tasks
    setListTitles(data.taskLists);    // Custom Lists

    // ensure all new lists have visibility state
    setVisibleLists(prev => {
      const newVisibility = {};
      data.taskLists.forEach(list => {
        if (!(list._id in prev)) {
          newVisibility[list._id] = true;
        }
      });
      return { ...prev, ...newVisibility };
    });

  };


  useEffect(() => {
    fetchTasks();
  }, [])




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

 
  console.log("Home rendering with current listTitles:", listTitles);
  const visibleListCount = listTitles.filter(list => visibleLists[list._id]).length;
  const totalVisibleSections = (showInput ? 1 : 0) + visibleListCount;
  const isOnlyOneVisible = totalVisibleSections === 1;

  console.log({
  showInput,
  visibleListCount,
  totalVisibleSections,
  isOnlyOneVisible
});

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
                  onClick={() => setShowList(prev => !prev)}>
            Task Lists <IoIosArrowUp className={styles.btnIcon}/>
          </button>

         {showList && (
            <>
              <div>
                <div className={styles.showList}>
                  <input
                    type="checkbox"
                    checked={showInput}
                    onChange={() => setShowInput(prev => !prev)}
                  />
                  <h4>Today's Tasks</h4>
                </div>
                {listTitles.map((list, i) => (
                  <ShowList
                    key={list._id}
                    listId={list._id}
                    listTitle={list.listTitle}
                    isVisible={visibleLists[list._id] ?? true}
                    toggleVisibility={() =>
                      setVisibleLists(prev => ({
                        ...prev,
                        [list._id]: !prev[list._id]
                      }))
                    }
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
              👀 Nothing's visible — show some tasks or create a note!
            </h2>
          )}

          {showInput && (
            <div>
              <h1>Today's Tasks</h1>
              
            </div>
          )}

        </div>
      </div>

    </div>   

    
  )
}

export default Note;
