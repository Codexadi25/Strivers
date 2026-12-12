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
      required: true,
      trim: true,
    },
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
