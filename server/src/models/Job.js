const mongoose = require('mongoose');

const jobSchema = new mongoose.Schema(
  {
    jobId: {
      type: String,
      required: true,
      unique: true,
      index: true,
      trim: true,
      lowercase: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    company: {
      type: String,
      required: true,
      trim: true,
    },
    companyLogo: {
      type: String,
      default: '',
      trim: true,
    },
    location: {
      type: String,
      required: true,
      trim: true,
    },
    jobType: {
      type: String,
      enum: ['Full-Time', 'Internship', 'Part-Time', 'Contract', 'Placement'],
      default: 'Full-Time',
    },
    workMode: {
      type: String,
      enum: ['On-site', 'Remote', 'Hybrid'],
      default: 'On-site',
    },
    experienceLevel: {
      type: String,
      default: 'Fresher / 0-2 Years',
      trim: true,
    },
    salaryRange: {
      type: String,
      default: 'Competitive',
      trim: true,
    },
    description: {
      type: String,
      required: true,
    },
    requirements: {
      type: [String],
      default: [],
    },
    skills: {
      type: [String],
      default: [],
    },
    applyUrl: {
      type: String,
      default: '',
      trim: true,
    },
    applyButtonText: {
      type: String,
      default: 'Apply Now',
      trim: true,
    },
    hrContact: {
      name: { type: String, default: '', trim: true },
      email: { type: String, default: '', trim: true },
      phone: { type: String, default: '', trim: true },
    },
    additionalNote: {
      type: String,
      default: '',
      trim: true,
    },
    customDetails: [
      {
        label: { type: String, trim: true },
        value: { type: String, trim: true },
      },
    ],
    additionalLinks: [
      {
        label: { type: String, trim: true },
        url: { type: String, trim: true },
      },
    ],
    interviewPrep: {
      label: { type: String, default: 'Interview Preparation', trim: true },
      url: { type: String, default: '/practice', trim: true },
    },
    extraSections: [
      {
        title: { type: String, trim: true },
        content: { type: String, trim: true },
      },
    ],
    extraButtons: [
      {
        label: { type: String, trim: true },
        url: { type: String, trim: true },
        placement: { type: String, enum: ['left', 'right'], default: 'left' },
      },
    ],
    // Distinct dates:
    // 1. postDate: when the job was posted
    // 2. lastDateOfApplication: deadline for candidates to apply
    // 3. expiryDate: when the vacancy post is auto-deleted from the portal
    postDate: {
      type: Date,
      default: Date.now,
    },
    lastDateOfApplication: {
      type: Date,
      required: true,
    },
    expiryDate: {
      type: Date,
      required: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    postedBy: {
      type: String,
      default: 'admin',
    },
  },
  {
    timestamps: true,
  }
);

// MongoDB TTL index: automatically deletes the document when expiryDate is crossed
jobSchema.index({ expiryDate: 1 }, { expireAfterSeconds: 0 });

module.exports = mongoose.model('Job', jobSchema);
