const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Task = require('../models/Task');

// @route   GET api/tasks
// @desc    Get all tasks for a specific date (plus overdue tasks)
// @access  Private
router.get('/', auth, async (req, res) => {
  try {
    const { date, completed } = req.query;
    let query = { userId: req.user.id };

    if (date) {
      // Expecting YYYY-MM-DD
      const [year, month, day] = date.split('-').map(Number);
      const targetDate = new Date(year, month - 1, day);
      
      const nextDay = new Date(targetDate);
      nextDay.setDate(targetDate.getDate() + 1);

      if (completed === 'true') {
        // Strict search for tasks completed on this day 
        query = {
          userId: req.user.id,
          completed: true,
          completedAt: { $gte: targetDate, $lt: nextDay }
        };
      } else {
        // Pending View: Scheduled for today OR overdue (past incomplete)
        query = {
          userId: req.user.id,
          completed: false, 
          $or: [
            { date: { $gte: targetDate, $lt: nextDay } },
            { date: { $lt: targetDate } }
          ]
        };
      }
    } else if (completed !== undefined) {
      query.completed = (completed === 'true');
    }

    const tasks = await Task.find(query).sort({ priority: 1, completedAt: -1, date: -1, createdAt: -1 });
    res.json(tasks);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST api/tasks
// @desc    Add new task
// @access  Private
router.post('/', auth, async (req, res) => {
  const { title, priority, description, reminderTime, date } = req.body;

  if (!title) {
    return res.status(400).json({ msg: 'Please provide a title' });
  }

  try {
    // Ensure date is set to local midnight
    const taskDate = date ? new Date(date) : new Date();
    taskDate.setHours(0, 0, 0, 0);

    const newTask = new Task({
      title,
      priority: priority || 1,
      description,
      reminderTime,
      date: taskDate,
      userId: req.user.id
    });

    const task = await newTask.save();
    res.json(task);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT api/tasks/:id
// @desc    Update task
// @access  Private
router.put('/:id', auth, async (req, res) => {
  const { title, completed, priority, description, reminderTime, date } = req.body;

  // Build task object
  const taskFields = {};
  if (title !== undefined) taskFields.title = title;
  if (completed !== undefined) {
    taskFields.completed = completed;
    if (completed === true) {
      taskFields.completedAt = new Date();
    } else {
      taskFields.completedAt = null; // Reset if unmarked
    }
  }
  if (priority !== undefined) taskFields.priority = priority;
  if (description !== undefined) taskFields.description = description;
  if (reminderTime !== undefined) taskFields.reminderTime = reminderTime;
  if (date !== undefined) {
    const taskDate = new Date(date);
    taskDate.setHours(0, 0, 0, 0);
    taskFields.date = taskDate;
  }

  try {
    let task = await Task.findById(req.params.id);

    if (!task) return res.status(404).json({ msg: 'Task not found' });

    // Make sure user owns task
    if (task.userId.toString() !== req.user.id) {
      return res.status(401).json({ msg: 'Not authorized' });
    }

    task = await Task.findByIdAndUpdate(
      req.params.id,
      { $set: taskFields },
      { new: true }
    );

    res.json(task);
  } catch (err) {
    console.error(err.message);
    if (err.kind === 'ObjectId') {
      return res.status(404).json({ msg: 'Task not found' });
    }
    res.status(500).send('Server error');
  }
});

// @route   DELETE api/tasks/:id
// @desc    Delete task
// @access  Private
router.delete('/:id', auth, async (req, res) => {
  try {
    let task = await Task.findById(req.params.id);

    if (!task) return res.status(404).json({ msg: 'Task not found' });

    // Make sure user owns process
    if (task.userId.toString() !== req.user.id) {
      return res.status(401).json({ msg: 'Not authorized' });
    }

    await Task.findByIdAndDelete(req.params.id);

    res.json({ msg: 'Task removed' });
  } catch (err) {
    console.error(err.message);
    if (err.kind === 'ObjectId') {
      return res.status(404).json({ msg: 'Task not found' });
    }
    res.status(500).send('Server error');
  }
});

// @route   GET api/tasks/analytics
// @desc    Get dashboard analytics
// @access  Private
router.get('/analytics/stats', auth, async (req, res) => {
  try {
    const tasks = await Task.find({ userId: req.user.id });
    const total = tasks.length;
    const completed = tasks.filter(task => task.completed).length;
    const pending = total - completed;

    res.json({
      total,
      completed,
      pending
    });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

module.exports = router;
