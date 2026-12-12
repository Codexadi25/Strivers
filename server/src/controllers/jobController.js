const Job = require('../models/Job');

const slugify = (text) =>
  String(text || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

const normalizeStringArray = (val) => {
  if (Array.isArray(val)) {
    return val.map((item) => String(item).trim()).filter(Boolean);
  }
  if (typeof val === 'string') {
    return val
      .split(/\r?\n|,/)
      .map((item) => item.trim())
      .filter(Boolean);
  }
  return [];
};

/**
 * Purge expired jobs immediately so stale vacancies never appear
 * even before MongoDB's 60-second TTL background sweep runs.
 */
const purgeExpiredJobs = async () => {
  try {
    await Job.deleteMany({ expiryDate: { $lte: new Date() } });
  } catch (err) {
    console.error('Error purging expired jobs:', err.message);
  }
};

// Public: Get all active, non-expired jobs
exports.getJobs = async (req, res) => {
  try {
    await purgeExpiredJobs();
    const now = new Date();
    const { jobType, workMode, search } = req.query;

    const filter = {
      isActive: true,
      expiryDate: { $gt: now },
    };

    if (jobType && jobType !== 'All') {
      filter.jobType = jobType;
    }
    if (workMode && workMode !== 'All') {
      filter.workMode = workMode;
    }
    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      filter.$or = [
        { title: regex },
        { company: regex },
        { location: regex },
        { skills: regex },
      ];
    }

    const jobs = await Job.find(filter).sort({ postDate: -1, createdAt: -1 }).lean();
    return res.status(200).json({ success: true, jobs });
  } catch (err) {
    console.error('getJobs error:', err);
    return res.status(500).json({ success: false, message: 'Failed to fetch jobs.' });
  }
};

// Public: Get single job by jobId or Mongo _id
exports.getJobById = async (req, res) => {
  try {
    await purgeExpiredJobs();
    const { id } = req.params;
    const now = new Date();

    const query = {
      expiryDate: { $gt: now },
      $or: [{ jobId: id.toLowerCase() }],
    };

    if (/^[0-9a-fA-F]{24}$/.test(id)) {
      query.$or.push({ _id: id });
    }

    const job = await Job.findOne(query).lean();
    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job vacancy not found or has expired.',
      });
    }

    return res.status(200).json({ success: true, job });
  } catch (err) {
    console.error('getJobById error:', err);
    return res.status(500).json({ success: false, message: 'Failed to fetch job details.' });
  }
};

// Admin (serverClient): Get all non-expired jobs
exports.adminGetJobs = async (req, res) => {
  try {
    await purgeExpiredJobs();
    const jobs = await Job.find({ expiryDate: { $gt: new Date() } })
      .sort({ postDate: -1, createdAt: -1 })
      .lean();
    return res.status(200).json({ success: true, jobs });
  } catch (err) {
    console.error('adminGetJobs error:', err);
    return res.status(500).json({ success: false, message: 'Failed to fetch admin jobs.' });
  }
};

// Admin (serverClient): Post a new job vacancy
exports.adminCreateJob = async (req, res) => {
  try {
    const {
      jobId,
      title,
      company,
      companyLogo,
      location,
      jobType,
      workMode,
      experienceLevel,
      salaryRange,
      description,
      requirements,
      skills,
      applyUrl,
      postDate,
      lastDateOfApplication,
      expiryDate,
    } = req.body;

    if (!title || !company || !location || !description || !applyUrl || !lastDateOfApplication || !expiryDate) {
      return res.status(400).json({
        success: false,
        message:
          'Missing required fields: title, company, location, description, applyUrl, lastDateOfApplication, and expiryDate are required.',
      });
    }

    const parsedPostDate = postDate ? new Date(postDate) : new Date();
    const parsedLastDate = new Date(lastDateOfApplication);
    const parsedExpiryDate = new Date(expiryDate);

    if (Number.isNaN(parsedLastDate.getTime()) || Number.isNaN(parsedExpiryDate.getTime())) {
      return res.status(400).json({
        success: false,
        message: 'Invalid date format for lastDateOfApplication or expiryDate.',
      });
    }

    if (parsedExpiryDate <= new Date()) {
      return res.status(400).json({
        success: false,
        message: 'Post expiryDate must be in the future.',
      });
    }

    const generatedSlug = jobId && jobId.trim()
      ? slugify(jobId)
      : `${slugify(company)}-${slugify(title)}-${Date.now().toString(36)}`;

    const job = await Job.create({
      jobId: generatedSlug,
      title: title.trim(),
      company: company.trim(),
      companyLogo: (companyLogo || '').trim(),
      location: location.trim(),
      jobType: jobType || 'Full-Time',
      workMode: workMode || 'On-site',
      experienceLevel: (experienceLevel || 'Fresher / 0-2 Years').trim(),
      salaryRange: (salaryRange || 'Competitive').trim(),
      description,
      requirements: normalizeStringArray(requirements),
      skills: normalizeStringArray(skills),
      applyUrl: applyUrl.trim(),
      postDate: parsedPostDate,
      lastDateOfApplication: parsedLastDate,
      expiryDate: parsedExpiryDate,
      isActive: true,
      postedBy: req.user?.email || req.user?.uid || 'admin',
    });

    return res.status(201).json({
      success: true,
      message: 'Job vacancy posted successfully.',
      job,
    });
  } catch (err) {
    console.error('adminCreateJob error:', err);
    if (err.code === 11000) {
      return res.status(409).json({
        success: false,
        message: 'A job with this jobId already exists.',
      });
    }
    return res.status(500).json({ success: false, message: 'Failed to create job vacancy.' });
  }
};

// Admin (serverClient): Delete a job vacancy
exports.adminDeleteJob = async (req, res) => {
  try {
    const { id } = req.params;
    const query = { $or: [{ jobId: id.toLowerCase() }] };
    if (/^[0-9a-fA-F]{24}$/.test(id)) {
      query.$or.push({ _id: id });
    }

    const deleted = await Job.findOneAndDelete(query);
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Job vacancy not found.' });
    }

    return res.status(200).json({
      success: true,
      message: 'Job vacancy deleted successfully.',
    });
  } catch (err) {
    console.error('adminDeleteJob error:', err);
    return res.status(500).json({ success: false, message: 'Failed to delete job vacancy.' });
  }
};
