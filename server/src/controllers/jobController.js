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

const normalizeCustomDetails = (val) => {
  if (!Array.isArray(val)) return [];
  return val
    .map((item) => ({
      label: String(item?.label || '').trim(),
      value: String(item?.value || '').trim(),
    }))
    .filter((item) => item.label && item.value);
};

const normalizeAdditionalLinks = (val) => {
  if (!Array.isArray(val)) return [];
  return val
    .map((item) => ({
      label: String(item?.label || '').trim(),
      url: String(item?.url || '').trim(),
    }))
    .filter((item) => item.label && item.url);
};

const normalizeExtraSections = (val) => {
  if (!Array.isArray(val)) return [];
  return val
    .map((item) => ({
      title: String(item?.title || '').trim(),
      content: String(item?.content || '').trim(),
    }))
    .filter((item) => item.title && item.content);
};

const normalizeExtraButtons = (val) => {
  if (!Array.isArray(val)) return [];
  return val
    .map((item) => ({
      label: String(item?.label || '').trim(),
      url: String(item?.url || '').trim(),
      placement: item?.placement === 'right' ? 'right' : 'left',
    }))
    .filter((item) => item.label && item.url);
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
      applyButtonText,
      hrContact,
      additionalNote,
      customDetails,
      additionalLinks,
      interviewPrep,
      extraSections,
      extraButtons,
      postDate,
      lastDateOfApplication,
      expiryDate,
    } = req.body;

    const hasApplyMethod =
      (applyUrl && applyUrl.trim()) ||
      (hrContact && (hrContact.email?.trim() || hrContact.phone?.trim()));

    if (!title || !company || !location || !description || !hasApplyMethod || !lastDateOfApplication || !expiryDate) {
      return res.status(400).json({
        success: false,
        message:
          'Missing required fields: title, company, location, description, lastDateOfApplication, expiryDate, and either applyUrl or HR contact (email/phone) are required.',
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
      applyUrl: (applyUrl || '').trim(),
      applyButtonText: (applyButtonText || 'Apply Now').trim(),
      hrContact: {
        name: (hrContact?.name || '').trim(),
        email: (hrContact?.email || '').trim(),
        phone: (hrContact?.phone || '').trim(),
      },
      additionalNote: (additionalNote || '').trim(),
      customDetails: normalizeCustomDetails(customDetails),
      additionalLinks: normalizeAdditionalLinks(additionalLinks),
      interviewPrep: {
        label: (interviewPrep?.label || 'Interview Preparation').trim(),
        url: (interviewPrep?.url || '/practice').trim(),
      },
      extraSections: normalizeExtraSections(extraSections),
      extraButtons: normalizeExtraButtons(extraButtons),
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

// Admin (serverClient): Update an existing job vacancy
exports.adminUpdateJob = async (req, res) => {
  try {
    const { id } = req.params;
    const query = { $or: [{ jobId: id.toLowerCase() }] };
    if (/^[0-9a-fA-F]{24}$/.test(id)) {
      query.$or.push({ _id: id });
    }

    const existing = await Job.findOne(query);
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Job vacancy not found.' });
    }

    const {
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
      applyButtonText,
      hrContact,
      additionalNote,
      customDetails,
      additionalLinks,
      interviewPrep,
      extraSections,
      extraButtons,
      postDate,
      lastDateOfApplication,
      expiryDate,
      isActive,
    } = req.body;

    if (title !== undefined) existing.title = title.trim();
    if (company !== undefined) existing.company = company.trim();
    if (companyLogo !== undefined) existing.companyLogo = companyLogo.trim();
    if (location !== undefined) existing.location = location.trim();
    if (jobType !== undefined) existing.jobType = jobType;
    if (workMode !== undefined) existing.workMode = workMode;
    if (experienceLevel !== undefined) existing.experienceLevel = experienceLevel.trim();
    if (salaryRange !== undefined) existing.salaryRange = salaryRange.trim();
    if (description !== undefined) existing.description = description;
    if (requirements !== undefined) existing.requirements = normalizeStringArray(requirements);
    if (skills !== undefined) existing.skills = normalizeStringArray(skills);
    if (applyUrl !== undefined) existing.applyUrl = applyUrl.trim();
    if (applyButtonText !== undefined) existing.applyButtonText = (applyButtonText || 'Apply Now').trim();
    if (hrContact !== undefined) {
      existing.hrContact = {
        name: (hrContact?.name || '').trim(),
        email: (hrContact?.email || '').trim(),
        phone: (hrContact?.phone || '').trim(),
      };
    }
    if (additionalNote !== undefined) existing.additionalNote = additionalNote.trim();
    if (customDetails !== undefined) existing.customDetails = normalizeCustomDetails(customDetails);
    if (additionalLinks !== undefined) existing.additionalLinks = normalizeAdditionalLinks(additionalLinks);
    if (interviewPrep !== undefined) {
      existing.interviewPrep = {
        label: (interviewPrep?.label || 'Interview Preparation').trim(),
        url: (interviewPrep?.url || '/practice').trim(),
      };
    }
    if (extraSections !== undefined) existing.extraSections = normalizeExtraSections(extraSections);
    if (extraButtons !== undefined) existing.extraButtons = normalizeExtraButtons(extraButtons);
    if (postDate) existing.postDate = new Date(postDate);
    if (lastDateOfApplication) existing.lastDateOfApplication = new Date(lastDateOfApplication);
    if (expiryDate) existing.expiryDate = new Date(expiryDate);
    if (typeof isActive === 'boolean') existing.isActive = isActive;

    await existing.save();

    return res.status(200).json({
      success: true,
      message: 'Job vacancy updated successfully.',
      job: existing,
    });
  } catch (err) {
    console.error('adminUpdateJob error:', err);
    return res.status(500).json({ success: false, message: 'Failed to update job vacancy.' });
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
