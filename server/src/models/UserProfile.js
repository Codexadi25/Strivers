const mongoose = require('mongoose');

const userProfileSchema = new mongoose.Schema(
  {
    userId: { type: String, required: true, unique: true, index: true },
    email: { type: String, required: true, index: true },
    name: { type: String },
    handle: { type: String},
    roleTitle: { type: String},
    college: { type: String},
    graduationYear: { type: Number},
    targetCompanies: {
      type: [String],
    },
    solvedProblems: {
      type: [String],
      
    },
    starredProblems: {
      type: [String],
    },
    problemNotes: {
      type: Map,
      of: String,
      default: {},
    },
    streak: {
      currentStreak: { type: Number, default: 8 },
      bestStreak: { type: Number, default: 14 },
      totalActiveDays: { type: Number, default: 16 },
      lastActiveDate: { type: Date, default: Date.now },
      weeklyMinutes: { type: Number, default: 1355 }, // 22h 35m
      activeDates: {
        type: [String],
      },
      dailySubmissions: {
        type: Map, of: Number,
      },
      weeklyDistribution: {
        type: [
          {
            day: String, // 'S', 'M', 'T', 'W', 'T', 'F', 'S'
            dayIndex: Number, // 0..6
            minutes: Number,
            time: String,
          },
        ],
      },
      currentWeek: { type: Number, default: 5 },
      bestWeek: { type: Number, default: 7 },
      currentMonth: { type: Number, default: 14 },
      bestMonth: { type: Number, default: 28 },
    },
    studyPlan: {
      dailyGoal: { type: Number, default: 3 },
      targetDays: { type: Number, default: 45 },
      completedDays: { type: [Number], default: [1, 2] },
    },
    preferences: {
      theme: { type: String, default: 'light' },
      dailyReminder: { type: Boolean, default: true },
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('UserProfile', userProfileSchema);
