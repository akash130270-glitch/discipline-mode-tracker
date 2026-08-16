const express = require('express');
const router = express.Router();
const User = require('../models/User');
const authMiddleware = require('../middleware/auth');

// Get logged-in user's profile and stage data
router.get('/me', authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.userId).select('-password');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Save a daily check-in for stage 1
router.post('/checkin/:dayNumber', authMiddleware, async (req, res) => {
  try {
    const { habitsCompleted } = req.body;
    const dayNumber = parseInt(req.params.dayNumber);
    const user = await User.findById(req.userId);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (dayNumber !== user.stage1.currentDay) {
      return res.status(400).json({ message: 'This day is locked' });
    }

    let requiredCount;
    if (dayNumber <= 5) {
      requiredCount = 3;
    } else if (dayNumber <= 15) {
      requiredCount = 4;
    } else {
      requiredCount = 5;
    }

    if (habitsCompleted.length < requiredCount) {
      return res.status(400).json({
        message: `You need to complete at least ${requiredCount} habits today.`
      });
    }

    const dayEntry = user.stage1.days.find(d => d.dayNumber === dayNumber);
    dayEntry.completed = true;
    dayEntry.habitsCompleted = habitsCompleted;
    dayEntry.date = new Date();

    if (dayNumber < 21) {
      user.stage1.currentDay = dayNumber + 1;
    } else {
      user.stage1.completed = true;
      user.stage2.unlocked = true;
    }

    await user.save();
    res.json({ message: 'Check-in saved', user });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Save a daily check-in for stage 2
router.post('/stage2/checkin/:dayNumber', authMiddleware, async (req, res) => {
  try {
    const dayNumber = parseInt(req.params.dayNumber);
    const user = await User.findById(req.userId);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (!user.stage2.unlocked) {
      return res.status(400).json({ message: 'Stage 2 is locked' });
    }

    if (dayNumber !== user.stage2.currentDay) {
      return res.status(400).json({ message: 'This day is locked' });
    }

    const dayEntry = user.stage2.days.find(d => d.dayNumber === dayNumber);
    dayEntry.completed = true;
    dayEntry.date = new Date();

    if (dayNumber < 45) {
      user.stage2.currentDay = dayNumber + 1;
    } else {
      user.stage2.completed = true;
      user.stage3.unlocked = true;
    }

    await user.save();
    res.json({ message: 'Stage 2 check-in saved', user });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Update long-term goal progress for stage 2
router.post('/stage2/goal', authMiddleware, async (req, res) => {
  try {
    const { bookFinished, distanceKm } = req.body;
    const user = await User.findById(req.userId);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (bookFinished) {
      user.stage2.longTermGoal.booksRead.push(bookFinished);
    }

    if (distanceKm) {
      user.stage2.longTermGoal.totalDistanceKm += distanceKm;
    }

    await user.save();
    res.json({ message: 'Goal updated', user });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});
// Save a daily check-in for stage 3
router.post('/stage3/checkin/:dayNumber', authMiddleware, async (req, res) => {
  try {
    const dayNumber = parseInt(req.params.dayNumber);
    const user = await User.findById(req.userId);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (!user.stage3.unlocked) {
      return res.status(400).json({ message: 'Stage 3 is locked' });
    }

    if (dayNumber !== user.stage3.currentDay) {
      return res.status(400).json({ message: 'This day is locked' });
    }

    const dayEntry = user.stage3.days.find(d => d.dayNumber === dayNumber);
    dayEntry.completed = true;
    dayEntry.date = new Date();

    if (dayNumber < 90) {
      user.stage3.currentDay = dayNumber + 1;
    } else {
      user.stage3.completed = true;
    }

    await user.save();
    res.json({ message: 'Stage 3 check-in saved', user });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});
// Update long-term goal progress for stage 3
router.post('/stage3/goal', authMiddleware, async (req, res) => {
  try {
    const { bookFinished, distanceKm, pushups, skillLearned } = req.body;
    const user = await User.findById(req.userId);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (bookFinished) {
      user.stage3.longTermGoals.booksRead.push(bookFinished);
    }
    if (distanceKm) {
      user.stage3.longTermGoals.totalDistanceKm += distanceKm;
    }
    if (pushups) {
      user.stage3.longTermGoals.totalPushups += pushups;
    }
    if (skillLearned) {
      user.stage3.longTermGoals.skillsLearned.push(skillLearned);
    }

    await user.save();
    res.json({ message: 'Goal updated', user });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});
module.exports = router;