const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  email: {
    type: String,
    required: true,
    unique: true
  },
  password: {
    type: String,
    required: true
  },
  currentStage: {
    type: Number,
    default: 1
  },
  stage1: {
    habits: {
      type: [String],
      default: ['Drink water', 'Skip junk food', 'Read 3 pages', 'Go to gym', 'Wake up early']
    },
    days: {
      type: [
        {
          dayNumber: Number,
          completed: { type: Boolean, default: false },
          habitsCompleted: [String],
          date: Date
        }
      ],
      default: function () {
        const arr = [];
        for (let i = 1; i <= 21; i++) {
          arr.push({ dayNumber: i, completed: false, habitsCompleted: [] });
        }
        return arr;
      }
    },
    currentDay: { type: Number, default: 1 },
    completed: { type: Boolean, default: false }
  },
  stage2: {
    unlocked: { type: Boolean, default: false },
    currentDay: { type: Number, default: 1 },
    completed: { type: Boolean, default: false },
    days: {
      type: [
        {
          dayNumber: Number,
          task: String,
          completed: { type: Boolean, default: false },
          date: Date
        }
      ],
      default: function () {
        const tasks = [
          '5000 steps', '10 push-ups', 'Cold shower', 'No sugar today',
          '15 min meditation', 'Run 1 km', '20 min reading'
        ];
        const arr = [];
        for (let i = 1; i <= 45; i++) {
          arr.push({ dayNumber: i, task: tasks[i % tasks.length], completed: false });
        }
        return arr;
      }
    },
    longTermGoal: {
      booksRead: { type: [String], default: [] },
      totalDistanceKm: { type: Number, default: 0 }
    }
  },
  stage3: {
    unlocked: { type: Boolean, default: false },
    currentDay: { type: Number, default: 1 },
    completed: { type: Boolean, default: false },
    days: {
      type: [
        {
          dayNumber: Number,
          tasks: [String],
          completed: { type: Boolean, default: false },
          date: Date
        }
      ],
      default: function () {
        const taskPairs = [
          ['Talk to a stranger', 'Read 2 pages'],
          ['10 min meditation', 'No phone 1 hour before bed'],
          ['Cold shower', 'Write 3 things you are grateful for'],
          ['20 push-ups', 'Read 5 pages'],
          ['Compliment someone', 'No sugar today'],
          ['30 min walk', 'Journal for 5 minutes']
        ];
        const arr = [];
        for (let i = 1; i <= 90; i++) {
          arr.push({ dayNumber: i, tasks: taskPairs[i % taskPairs.length], completed: false });
        }
        return arr;
      }
    },
    longTermGoals: {
      booksRead: { type: [String], default: [] },
      totalDistanceKm: { type: Number, default: 0 },
      totalPushups: { type: Number, default: 0 },
      skillsLearned: { type: [String], default: [] }
    }
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('User', userSchema);