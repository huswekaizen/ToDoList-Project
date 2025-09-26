const mongoose = require("mongoose");

const taskSchema = new mongoose.Schema({
  _id: mongoose.Schema.Types.ObjectId,
  title: String,
  completed: Boolean
});

const taskListSchema = new mongoose.Schema({
  _id: mongoose.Schema.Types.ObjectId,
  listTitle: String,
  tasks: [taskSchema]
});

const userSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  email:    { type: String, required: true, unique: true },
  password: { type: String, required: true },
  tasks: [taskSchema],        // ✅ For "Today's Tasks"
  taskLists: [taskListSchema] // ✅ For custom lists
});

module.exports = mongoose.model("User", userSchema);
