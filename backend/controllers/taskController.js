import Task from '../models/Task.js';

// @desc    Create a new task
// @route   POST /api/tasks
// @access  Private
export const createTask = async (req, res, next) => {
  try {
    const { title, description, category, priority, status, dueDate } = req.body;
    const resolvedStatus = status || 'Pending';

    const task = await Task.create({
      userId: req.user._id,
      title: title.trim(),
      description: description ? description.trim() : '',
      category,
      priority,
      status: resolvedStatus,
      dueDate,
      completedAt: resolvedStatus === 'Completed' ? new Date() : null,
    });

    res.status(201).json({
      message: 'Task created successfully',
      task,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all tasks for logged-in user (with search, filter, sort)
// @route   GET /api/tasks
// @access  Private
export const getTasks = async (req, res, next) => {
  try {
    const { search, category, priority, status, sort } = req.query;

    const filter = { userId: req.user._id };

    if (search && search.trim()) {
      const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [{ title: regex }, { description: regex }];
    }

    if (category && category !== 'All') {
      filter.category = category;
    }

    if (priority && priority !== 'All') {
      filter.priority = priority;
    }

    if (status && status !== 'All') {
      filter.status = status;
    }

    let tasks = await Task.find(filter).sort({ dueDate: 1, createdAt: -1 });

    if (!sort || sort === 'priority_asc') {
      const priorityRank = { High: 1, Medium: 2, Low: 3 };
      tasks = [...tasks].sort((a, b) => {
        const diff = (priorityRank[a.priority] || 4) - (priorityRank[b.priority] || 4);
        if (diff !== 0) return diff;
        return new Date(a.dueDate) - new Date(b.dueDate);
      });
    } else if (sort === 'dueDate_desc') {
      tasks = [...tasks].sort((a, b) => new Date(b.dueDate) - new Date(a.dueDate));
    } else if (sort === 'createdAt_desc') {
      tasks = [...tasks].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    } else if (sort === 'createdAt_asc') {
      tasks = [...tasks].sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
    }

    // Compute overall user statistics across all tasks for dynamic dashboard updates
    const allUserTasks = await Task.find({ userId: req.user._id }).select('status dueDate');
    const now = new Date();
    const total = allUserTasks.length;
    const completed = allUserTasks.filter((t) => t.status === 'Completed').length;
    const pending = allUserTasks.filter((t) => t.status === 'Pending').length;
    const inProgress = allUserTasks.filter((t) => t.status === 'In Progress').length;
    const overdue = allUserTasks.filter(
      (t) => t.status !== 'Completed' && new Date(t.dueDate) < now
    ).length;

    res.status(200).json({
      tasks,
      stats: {
        total,
        completed,
        pending,
        inProgress,
        overdue,
        completionRate: total > 0 ? Math.round((completed / total) * 100) : 0,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single task by ID
// @route   GET /api/tasks/:id
// @access  Private
export const getTaskById = async (req, res, next) => {
  try {
    const task = await Task.findOne({ _id: req.params.id, userId: req.user._id });
    if (!task) {
      res.status(404);
      return next(new Error('Task not found'));
    }

    res.status(200).json({ task });
  } catch (error) {
    next(error);
  }
};

// @desc    Update an existing task
// @route   PUT /api/tasks/:id
// @access  Private
export const updateTask = async (req, res, next) => {
  try {
    const task = await Task.findOne({ _id: req.params.id, userId: req.user._id });
    if (!task) {
      res.status(404);
      return next(new Error('Task not found'));
    }

    const { title, description, category, priority, status, dueDate } = req.body;

    if (title !== undefined) task.title = title.trim();
    if (description !== undefined) task.description = description.trim();
    if (category !== undefined) task.category = category;
    if (priority !== undefined) task.priority = priority;
    if (dueDate !== undefined) task.dueDate = dueDate;

    if (status !== undefined) {
      task.status = status;
      task.completedAt = status === 'Completed' ? task.completedAt || new Date() : null;
    }

    const updatedTask = await task.save();
    res.status(200).json({
      message: 'Task updated successfully',
      task: updatedTask,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update task status only
// @route   PATCH /api/tasks/:id/status
// @access  Private
export const updateTaskStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const task = await Task.findOne({ _id: req.params.id, userId: req.user._id });

    if (!task) {
      res.status(404);
      return next(new Error('Task not found'));
    }

    task.status = status;
    task.completedAt = status === 'Completed' ? new Date() : null;

    const updatedTask = await task.save();
    res.status(200).json({
      message: `Task marked as ${status}`,
      task: updatedTask,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a task
// @route   DELETE /api/tasks/:id
// @access  Private
export const deleteTask = async (req, res, next) => {
  try {
    const task = await Task.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    if (!task) {
      res.status(404);
      return next(new Error('Task not found'));
    }

    res.status(200).json({
      message: 'Task deleted successfully',
      id: req.params.id,
    });
  } catch (error) {
    next(error);
  }
};
