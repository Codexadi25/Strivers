const mongoose = require('mongoose');

const mentorshipSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      default: 'default_mentorship',
      unique: true,
      index: true,
    },
    nextSession: {
      id: { type: String, default: 'live-session-101' },
      title: { type: String, default: 'Crack Unicorn Tech Placements: Live Resume Roasting & Mock DSA' },
      status: { type: String, default: 'UPCOMING' },
      date: { type: String, default: 'Sunday, 11:00 AM IST' },
      scheduledDateIso: { type: String, default: '2026-11-29T11:00:00+05:30' },
      meetUrl: { type: String, default: 'https://meet.google.com/strivers-placement-live' },
      roomCode: { type: String, default: 'str-unicorns-2026' },
      mentors: [
        {
          name: { type: String, default: '' },
          role: { type: String, default: '' },
          avatar: { type: String, default: '' },
          company: { type: String, default: '' },
        },
      ],
      agenda: [
        {
          time: { type: String, default: '' },
          topic: { type: String, default: '' },
        },
      ],
      prerequisites: [{ type: String }],
    },
    weeklySchedule: [
      {
        day: { type: String, default: '' },
        time: { type: String, default: '' },
        title: { type: String, default: '' },
        mentor: { type: String, default: '' },
      },
    ],
    recordedSessions: [
      {
        id: { type: String, default: () => `rec-${Date.now()}` },
        title: { type: String, default: '' },
        duration: { type: String, default: '1h' },
        recordedDate: { type: String, default: '' },
        mentor: { type: String, default: '' },
        thumbnail: { type: String, default: '' },
        recordingUrl: { type: String, default: '' },
        notesPdf: { type: String, default: '#' },
      },
    ],
  },
  { timestamps: true }
);

module.exports = mongoose.model('Mentorship', mentorshipSchema);
