import React from "react";
import styles from './home.module.css';

function ShowList({ listTitle, isVisible, toggleVisibility }) {
  return (
    <div className={styles.showList}>
      <input
        type="checkbox"
        checked={!!isVisible} // <-- use this from props!
        onChange={toggleVisibility} // <-- this toggles and saves to localStorage
      />
      <h4>{listTitle}</h4>
    </div>
  );
}

export default ShowList;
