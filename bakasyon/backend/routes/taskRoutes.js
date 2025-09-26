const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const User = require('../models/User');

// ✅ PUT THIS FIRST
router.get('/test', (req, res) => {
  res.send("✅ Task route working!");
});


router.get('/:userId', async (req, res) => {
  const { userId } = req.params;

  try {
    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ error: 'User not found' });

    res.json({
      tasks: user.tasks,         // "Today's Tasks"
      taskLists: user.taskLists  // Custom task lists
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});


// ✅ Add a task
router.post('/add', async (req, res) => {
  console.log("✅ Reached /add route");

  const { userId, title } = req.body;

  const newTask = {
    _id: new mongoose.Types.ObjectId(), // generate a unique _id for each task
    title,
    completed: false,
  };

  try {
    await User.updateOne(
      { _id: userId },
      { $push: { tasks: newTask } }
    );

    res.status(200).json({ message: "Task added", task: newTask });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to add task" });
  }

});

router.delete("/delete/:taskId", async (req, res) => {
  const { taskId } = req.params;

  try {
    await User.updateOne(
      { "tasks._id": taskId },
      { $pull: { tasks: { _id: taskId } } }
    );

    res.status(200).send("Task deleted");
  } catch (error) {
    console.error("Delete failed:", error);
    res.status(500).send("Server error");
  }
});

/// Below are for other added lists not for the original task list ///

router.post('/addList', async (req, res) => {
  const { userId, listTitle } = req.body;

  const newList = {
    _id: new mongoose.Types.ObjectId(),     // ensure each list has _id
    listTitle,
    tasks: []
  };

  try {
    await User.updateOne(
      { _id: userId },
      { $push: { taskLists: newList } } // ✅ push to taskLists
    );

    res.status(200).json({ message: "Task list added", list: newList });
  } catch (error) {
    console.error("Failed to add task list:", error);
    res.status(500).json({ error: "Failed to add task list" });
  }
});

router.delete('/deleteList/:listId', async (req, res) => {
  const { listId } = req.params;

  try {
    const result = await User.updateOne(
      { "taskLists._id": listId },
      { $pull: { taskLists: { _id: listId } } }
    );

    if (result.modifiedCount === 0) {
      return res.status(404).send("List not found");
    }

    res.status(200).send("List deleted");
  } catch (err) {
    console.error("Delete listTitle failed:", err);
    res.status(500).send("Server error");
  }
});





// Add a task to a specific task list
router.post('/addTaskToList', async (req, res) => {
  const { userId, listId, title } = req.body;

  const newTask = {
    _id: new mongoose.Types.ObjectId(),
    title,
    completed: false
  };

  try {
    await User.updateOne(
      { _id: userId, "taskLists._id": listId },
      { $push: { "taskLists.$.tasks": newTask } }
    );

    res.status(200).json({ message: "Task added to list", task: newTask });
  } catch (error) {
    console.error("❌ Error adding task to list:", error);
    res.status(500).json({ error: "Failed to add task to list" });
  }
});


// Deletes a task to a specific listTitle 

router.delete('/deleteTaskFromList/:taskId', async (req, res) => {
  const { userId, listId } = req.body;
  const { taskId } = req.params;

  try {
    await User.updateOne(
      { _id: userId, "taskLists._id": listId },
      { $pull: { "taskLists.$.tasks": { _id: taskId } } }
    );

    res.status(200).send("Task deleted from list");
  } catch (error) {
    console.error("❌ Error deleting task from list:", error);
    res.status(500).send("Server error");
  }
});

router.put('/update/:taskId', async (req, res) => {
  const { userId, title } = req.body;
  const { taskId } = req.params;

  try{
    const result = await User.updateOne(
      { _id: userId, "tasks._id": taskId },
      { $set: { "tasks.$.title": title } }
    );
    console.log("Matched count:", result.matchedCount);
    console.log("Modified count:", result.modifiedCount);

    res.status(200).send("✅ Task updated");
  } catch (error) {
    console.error("❌ Error updating task:", error);
    res.status(500).send("Server error");
  }
});

router.put('/updateTaskFromList/:taskId', async (req, res) => {
  const { userId, listId, title } = req.body;
  const { taskId } = req.params;

  try {
    const result = await User.updateOne(
      { _id: userId },
      { $set: { "taskLists.$[list].tasks.$[task].title": title } },

      
      { arrayFilters: [
          { "list._id": listId },
          { "task._id": taskId }
        ]
      }
    );

    console.log("Matched count:", result.matchedCount);
    console.log("Modified count:", result.modifiedCount);

    res.status(200).send("✅ Task updated");
  } catch (error) {
    console.error("❌ Error updating task:", error);
    res.status(500).send("Server error");
  }
});
// PUT /api/tasks/updateStatus/:id
router.put('/updateStatus/:id', async (req, res) => {
  try {
    const updatedTask = await Task.findByIdAndUpdate(
      req.params.id,
      { completed: req.body.completed },
      { new: true }
    );
    res.json(updatedTask);
  } catch (err) {
    res.status(500).json({ error: "Failed to update task status" });
  }
});




module.exports = router;
