const mongoose = require("mongoose");

const taskSchema = new mongoose.Schema({
    // your title, description, priority fields
title: {
        type: String,
        required: true
    },

    // Task description
    description: {
        type: String
    },

    // Task priority
    priority: {
        type: String,
        enum: ["Low", "Medium", "High"],
        default: "Medium"
    },

status:{
    type: String,
    enum: ['pending', 'in progress', 'completed'],
    default: 'pending'      
},
dueDate: {
    type: Date,
   
  },
   user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    }
},{timestamps: true});
//creating task model
const Task = mongoose.model("Task",taskSchema);
//exporting the task model
module.exports = Task;