import React from "react";
import { useState } from "react";

function CreateListPop({ onClose, onDone, }) {

  const [listTitle, setListTitle] = useState("");

  const overlay = {
    position: "fixed",
    top: 0, left: 0, right: 0, bottom: 0,
    backgroundColor: "rgba(0, 0, 0, 0.6)",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 1000
  };

  const container = {
    position: "relative",
    width: "250px",
    height: "180px",
    borderRadius: "24px",
    backgroundColor: "#1b1b20",
    padding: "30px",
    color: "#fff"
  };

  const containerH1 = {
    fontWeight: "500",
    fontSize: "16px",
    margin: "0 0 16px 0",
  };

  const containerInput = {
    width: "100%",
    height: "30px",
    backgroundColor: "#29292c",
    border: "none",
    color: "white",
    paddingLeft: "8px"
  };

  const containerBtn = {
    marginTop: "20px",
    display: "flex",
    justifyContent: "flex-end",
    gap: "0",
  };

  const containerBtnButton = {
    width: "70px",
    height: "30px",
    backgroundColor: "transparent",
    border: "none",
    borderRadius: "20px",
    fontWeight: "700",
    color: "#b062ed",
    cursor: "pointer"
  };

  const handleModalClick = (e) => {
    e.stopPropagation();
  };

  const handleOverlayClick = () => {
    onClose();
  };
  

  return (
    <div style={overlay} onClick={handleOverlayClick}>
      <div style={container} onClick={handleModalClick}>
        <h2 style={containerH1}>Create new list</h2>
        <input style={containerInput} value={listTitle} onChange={(e) => setListTitle(e.target.value)} type="text" placeholder="List name" />
        <div style={containerBtn}>
          <button style={containerBtnButton} onClick={onClose}>Cancel</button>
          <button style={containerBtnButton} onClick={() => onDone(listTitle)}>Done</button>
        </div>
      </div>
    </div>
  );
}

export default CreateListPop;
