
const Task = require("../models/Task");

// CREATE TASK

const createTask = async (req, res) => {
    try {
        const {
            title,
            description,
            priority,
            status,
            dueDate
        } = req.body;

        // Validate title
        if (!title || !title.trim()) {
            return res.status(400).json({
                message: "Task title is required"
            });
        }

        // Validate priority
        const allowedPriorities = ["Low", "Medium", "High"];

        if (priority && !allowedPriorities.includes(priority)) {
            return res.status(400).json({
                message: "Invalid priority"
            });
        }

        // Validate status
        const allowedStatuses = [
            "pending",
            "in progress",
            "completed"
        ];

        if (status && !allowedStatuses.includes(status)) {
            return res.status(400).json({
                message: "Invalid status"
            });
        }

        // Create task
        const task = await Task.create({
            title: title.trim(),
            description,
            priority,
            status,
            dueDate,
            user: req.user
        });

        res.status(201).json({
            message: "Task created successfully",
            task
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};


// GET ALL TASKS OF LOGGED-IN USER
const getTasks = async (req, res) => {
    try {
        const tasks = await Task.find({
            user: req.user
        });

        res.status(200).json({
            message: "Tasks fetched successfully",
            tasks
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};


// UPDATE TASK
const updateTask = async (req, res) => {
    try {
         const { title, description, priority, status, dueDate } = req.body;

        const updatedData = {
            title,
            description,
            priority,
            status,
            dueDate
        };

        // Remove fields that were not provided
        Object.keys(updatedData).forEach((key) => {
            if (updatedData[key] === undefined) {
                delete updatedData[key];
            }
        });
        const task = await Task.findOneAndUpdate(
            {
                _id: req.params.id,
                user: req.user
            },
            updatedData,
            {
                new: true,
                runValidators: true
            }
        );

        if (!task) {
            return res.status(404).json({
                message: "Task not found"
            });
        }

        res.status(200).json({
            message: "Task updated successfully",
            task
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};


// DELETE TASK
const deleteTask = async (req, res) => {
    try {
        const task = await Task.findOneAndDelete({
            _id: req.params.id,
            user: req.user
        });

        if (!task) {
            return res.status(404).json({
                message: "Task not found"
            });
        }

        res.status(200).json({
            message: "Task deleted successfully"
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};


module.exports = {
    createTask,
    getTasks,
    updateTask,
    deleteTask
};
