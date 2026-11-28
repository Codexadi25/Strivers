const mongoose = require('mongoose');
const { loadJsonFile, saveJsonFile } = require('./jsonStore');

const MENTORSHIP_FILE = 'mentorship.json';

const DEFAULT_MENTORSHIP = {
  nextSession: {
    id: 'live-session-101',
    title: 'Crack Unicorn Tech Placements: Live Resume Roasting & Mock DSA',
    status: 'UPCOMING',
    date: 'Sunday, 11:00 AM IST',
    scheduledDateIso: '2026-11-29T11:00:00+05:30',
    meetUrl: 'https://meet.google.com/strivers-placement-live',
    roomCode: 'str-unicorns-2026',
    mentors: [
      {
        name: 'Alex Morgan',
        role: 'Ex-Google · SDE-2 @ Blinkit',
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=120&auto=format&fit=crop&q=80',
        company: 'Blinkit',
      },
      {
        name: 'Priya Sharma',
        role: 'Staff Engineer @ Zomato',
        avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=120&auto=format&fit=crop&q=80',
        company: 'Zomato',
      },
      {
        name: 'Rahul Verma',
        role: 'Engineering Lead @ Porter',
        avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=120&auto=format&fit=crop&q=80',
        company: 'Porter',
      },
    ],
    agenda: [
      { time: '11:00 - 11:45 AM', topic: 'Live ATS Resume Review: Roasting real student resumes & fixing 6 common red flags.' },
      { time: '11:45 - 12:30 PM', topic: 'Live Technical Mock Interview: Solving hard graph & dynamic programming problems live on Google Meet.' },
      { time: '12:30 - 01:00 PM', topic: 'The Off-Campus Playbook: How to get direct HR interviews without Naukri job portal spam.' },
      { time: '01:00 - 01:30 PM', topic: 'Interactive Open Floor: 1-on-1 Doubt solving, career roadmap & referral giveaway.' },
    ],
    prerequisites: [
      'Have your 1-page PDF resume ready if you want a live review during session.',
      'Ensure a quiet environment and working microphone for open Q&A.',
      'A dual monitor or laptop setup is recommended for live coding alongside mentors.',
    ],
  },
  weeklySchedule: [
    { day: 'Tuesday', time: '8:00 PM - 9:30 PM IST', title: 'System Design & High-Concurrency Architecture', mentor: 'Alex Morgan' },
    { day: 'Thursday', time: '9:00 PM - 10:15 PM IST', title: 'DSA Problem Solving: Graph & Tree Patterns', mentor: 'Priya Sharma' },
    { day: 'Sunday', time: '11:00 AM - 1:30 PM IST', title: 'Placement Masterclass & Unicorn Hiring Secrets', mentor: 'Alex & Priya' },
  ],
  recordedSessions: [
    {
      id: 'rec-01',
      title: 'Mastering Sliding Window & Two Pointers in 90 Minutes',
      duration: '1h 34m',
      recordedDate: 'Oct 14, 2026',
      mentor: 'Priya Sharma (Zomato)',
      thumbnail: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=480&auto=format&fit=crop&q=80',
      recordingUrl: 'https://www.youtube.com/watch?v=9kdXnVMCfsc',
      notesPdf: '#',
    },
    {
      id: 'rec-02',
      title: 'Cold Email Masterclass: Direct Inboxes of Founders & VP of Engineering',
      duration: '1h 12m',
      recordedDate: 'Oct 07, 2026',
      mentor: 'Rahul Verma (Porter)',
      thumbnail: 'https://images.unsplash.com/photo-1551836022-d5d88e9218df?w=480&auto=format&fit=crop&q=80',
      recordingUrl: 'https://www.youtube.com/watch?v=F0OqCscV43E',
      notesPdf: '#',
    },
    {
      id: 'rec-03',
      title: 'Top 10 System Design Interview Questions for 2026',
      duration: '2h 05m',
      recordedDate: 'Sep 30, 2026',
      mentor: 'Alex Morgan (Blinkit)',
      thumbnail: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=480&auto=format&fit=crop&q=80',
      recordingUrl: 'https://www.youtube.com/watch?v=i53Gi_K3o7I',
      notesPdf: '#',
    },
  ],
};

let mentorshipCache = loadJsonFile(MENTORSHIP_FILE, () => DEFAULT_MENTORSHIP);

async function syncMentorshipToMongo(data) {
  if (mongoose.connection.readyState !== 1) return;
  try {
    const Mentorship = require('../models/Mentorship');
    const updateDoc = { ...data };
    delete updateDoc._id;
    await Mentorship.findOneAndUpdate(
      { key: 'default_mentorship' },
      { $set: updateDoc },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    ).maxTimeMS(3500);
  } catch (err) {
    console.warn('[MentorshipStore] Notice syncing to MongoDB:', err.message);
  }
}

const MentorshipStore = {
  getMentorship() {
    if (!mentorshipCache || !mentorshipCache.nextSession) {
      mentorshipCache = JSON.parse(JSON.stringify(DEFAULT_MENTORSHIP));
      saveJsonFile(MENTORSHIP_FILE, mentorshipCache);
    }
    return mentorshipCache;
  },

  async getMentorshipAsync() {
    if (mongoose.connection.readyState === 1) {
      try {
        const Mentorship = require('../models/Mentorship');
        let doc = await Mentorship.findOne({ key: 'default_mentorship' }).lean().maxTimeMS(3500);
        if (!doc) {
          await syncMentorshipToMongo(this.getMentorship());
          doc = await Mentorship.findOne({ key: 'default_mentorship' }).lean().maxTimeMS(3500);
        }
        if (doc) {
          mentorshipCache = { ...mentorshipCache, ...doc };
          return mentorshipCache;
        }
      } catch (err) {
        console.warn('[MentorshipStore] Notice fetching mentorship from MongoDB:', err.message);
      }
    }
    return this.getMentorship();
  },

  async updateMentorship(updates = {}) {
    mentorshipCache = {
      ...mentorshipCache,
      ...updates,
      updatedAt: new Date().toISOString(),
    };
    saveJsonFile(MENTORSHIP_FILE, mentorshipCache);
    await syncMentorshipToMongo(mentorshipCache);
    return mentorshipCache;
  },
};

module.exports = MentorshipStore;
