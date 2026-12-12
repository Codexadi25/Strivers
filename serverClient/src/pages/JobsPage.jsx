import React, { useEffect, useState } from 'react';
import {
  Alert,
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Divider,
  Grid,
  IconButton,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import WorkOutlineIcon from '@mui/icons-material/WorkOutlined';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutlined';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import AddCircleOutlineIcon from '@mui/icons-material/AddCircleOutlined';
import AddIcon from '@mui/icons-material/Add';
import RefreshIcon from '@mui/icons-material/Refresh';
import CloseIcon from '@mui/icons-material/Close';
import { apiCall } from '../services/api';

const todayInputValue = () => new Date().toISOString().split('T')[0];

const toDateInput = (d) => {
  if (!d) return '';
  try {
    return new Date(d).toISOString().split('T')[0];
  } catch {
    return '';
  }
};

const initialForm = {
  title: '',
  company: '',
  companyLogo: '',
  location: '',
  jobType: 'Full-Time',
  workMode: 'On-site',
  experienceLevel: 'Fresher / 0-2 Years',
  salaryRange: '',
  applyUrl: '',
  applyButtonText: 'Apply Now',
  hrName: '',
  hrEmail: '',
  hrPhone: '',
  additionalNote: '',
  interviewPrepLabel: 'Interview Preparation',
  interviewPrepUrl: '/practice',
  postDate: todayInputValue(),
  lastDateOfApplication: '',
  expiryDate: '',
  skills: '',
  requirements: '',
  description: '',
};

export default function JobsPage() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [editingJobId, setEditingJobId] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [customDetails, setCustomDetails] = useState([]);
  const [additionalLinks, setAdditionalLinks] = useState([]);
  const [extraSections, setExtraSections] = useState([]);
  const [extraButtons, setExtraButtons] = useState([]);
  const [feedback, setFeedback] = useState({ type: '', message: '' });

  const fetchJobs = async () => {
    setLoading(true);
    try {
      const res = await apiCall('/jobs');
      if (res && res.success) {
        setJobs(res.jobs || []);
      }
    } catch (err) {
      setFeedback({ type: 'error', message: err.message || 'Failed to load jobs.' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, []);

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleLogoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      setFeedback({ type: 'error', message: 'Company logo image must be under 2MB.' });
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setForm((prev) => ({ ...prev, companyLogo: reader.result }));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleAddCustomField = () => {
    setCustomDetails((prev) => [...prev, { label: '', value: '' }]);
  };

  const handleCustomFieldChange = (idx, key) => (e) => {
    const val = e.target.value;
    setCustomDetails((prev) =>
      prev.map((item, i) => (i === idx ? { ...item, [key]: val } : item))
    );
  };

  const handleRemoveCustomField = (idx) => {
    setCustomDetails((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleAddLink = () => {
    setAdditionalLinks((prev) => [...prev, { label: '', url: '' }]);
  };

  const handleLinkChange = (idx, key) => (e) => {
    const val = e.target.value;
    setAdditionalLinks((prev) =>
      prev.map((item, i) => (i === idx ? { ...item, [key]: val } : item))
    );
  };

  const handleRemoveLink = (idx) => {
    setAdditionalLinks((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleAddSection = () => {
    setExtraSections((prev) => [...prev, { title: '', content: '' }]);
  };

  const handleSectionChange = (idx, key) => (e) => {
    const val = e.target.value;
    setExtraSections((prev) =>
      prev.map((item, i) => (i === idx ? { ...item, [key]: val } : item))
    );
  };

  const handleRemoveSection = (idx) => {
    setExtraSections((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleAddExtraButton = () => {
    setExtraButtons((prev) => [...prev, { label: '', url: '', placement: 'left' }]);
  };

  const handleExtraButtonChange = (idx, key) => (e) => {
    const val = e.target.value;
    setExtraButtons((prev) =>
      prev.map((item, i) => (i === idx ? { ...item, [key]: val } : item))
    );
  };

  const handleRemoveExtraButton = (idx) => {
    setExtraButtons((prev) => prev.filter((_, i) => i !== idx));
  };

  const resetForm = () => {
    setEditingJobId(null);
    setForm({ ...initialForm, postDate: todayInputValue() });
    setCustomDetails([]);
    setAdditionalLinks([]);
    setExtraSections([]);
    setExtraButtons([]);
  };

  const handleEditClick = (job) => {
    setEditingJobId(job.jobId || job._id);
    setForm({
      title: job.title || '',
      company: job.company || '',
      companyLogo: job.companyLogo || '',
      location: job.location || '',
      jobType: job.jobType || 'Full-Time',
      workMode: job.workMode || 'On-site',
      experienceLevel: job.experienceLevel || 'Fresher / 0-2 Years',
      salaryRange: job.salaryRange || '',
      applyUrl: job.applyUrl || '',
      applyButtonText: job.applyButtonText || 'Apply Now',
      hrName: job.hrContact?.name || '',
      hrEmail: job.hrContact?.email || '',
      hrPhone: job.hrContact?.phone || '',
      additionalNote: job.additionalNote || '',
      interviewPrepLabel: job.interviewPrep?.label || 'Interview Preparation',
      interviewPrepUrl: job.interviewPrep?.url || '/practice',
      postDate: toDateInput(job.postDate) || todayInputValue(),
      lastDateOfApplication: toDateInput(job.lastDateOfApplication),
      expiryDate: toDateInput(job.expiryDate),
      skills: Array.isArray(job.skills) ? job.skills.join(', ') : '',
      requirements: Array.isArray(job.requirements) ? job.requirements.join('\n') : '',
      description: job.description || '',
    });
    setCustomDetails(Array.isArray(job.customDetails) ? job.customDetails : []);
    setAdditionalLinks(Array.isArray(job.additionalLinks) ? job.additionalLinks : []);
    setExtraSections(Array.isArray(job.extraSections) ? job.extraSections : []);
    setExtraButtons(Array.isArray(job.extraButtons) ? job.extraButtons : []);
    setFeedback({ type: '', message: '' });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFeedback({ type: '', message: '' });

    const hasApplyMethod =
      form.applyUrl.trim() || form.hrEmail.trim() || form.hrPhone.trim();

    if (
      !form.title.trim() ||
      !form.company.trim() ||
      !form.location.trim() ||
      !hasApplyMethod ||
      !form.lastDateOfApplication ||
      !form.expiryDate ||
      !form.description.trim()
    ) {
      setFeedback({
        type: 'error',
        message:
          'Please fill required fields: Title, Company, Location, Description, Last Date to Apply, Post Expiry Date, and either Apply URL or HR Email/Phone.',
      });
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        title: form.title,
        company: form.company,
        companyLogo: form.companyLogo,
        location: form.location,
        jobType: form.jobType,
        workMode: form.workMode,
        experienceLevel: form.experienceLevel,
        salaryRange: form.salaryRange,
        applyUrl: form.applyUrl,
        applyButtonText: form.applyButtonText || 'Apply Now',
        hrContact: {
          name: form.hrName,
          email: form.hrEmail,
          phone: form.hrPhone,
        },
        additionalNote: form.additionalNote,
        customDetails: customDetails.filter((c) => c.label.trim() && c.value.trim()),
        additionalLinks: additionalLinks.filter((l) => l.label.trim() && l.url.trim()),
        extraSections: extraSections.filter((s) => s.title.trim() && s.content.trim()),
        extraButtons: extraButtons.filter((b) => b.label.trim() && b.url.trim()),
        interviewPrep: {
          label: form.interviewPrepLabel || 'Interview Preparation',
          url: form.interviewPrepUrl || '/practice',
        },
        skills: form.skills,
        requirements: form.requirements,
        description: form.description,
        expiryDate: `${form.expiryDate}T23:59:59.999Z`,
        lastDateOfApplication: `${form.lastDateOfApplication}T23:59:59.999Z`,
        postDate: form.postDate ? `${form.postDate}T00:00:00.000Z` : undefined,
      };

      const res = editingJobId
        ? await apiCall(`/jobs/${editingJobId}`, {
            method: 'PUT',
            body: JSON.stringify(payload),
          })
        : await apiCall('/jobs', {
            method: 'POST',
            body: JSON.stringify(payload),
          });

      if (res && res.success) {
        setFeedback({
          type: 'success',
          message: editingJobId
            ? 'Job vacancy updated successfully!'
            : 'Job vacancy posted successfully!',
        });
        resetForm();
        fetchJobs();
      } else {
        setFeedback({ type: 'error', message: res?.message || 'Failed to save job.' });
      }
    } catch (err) {
      setFeedback({ type: 'error', message: err.message || 'Failed to save job.' });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (jobId) => {
    try {
      const res = await apiCall(`/jobs/${jobId}`, { method: 'DELETE' });
      if (res && res.success) {
        setJobs((prev) => prev.filter((j) => j.jobId !== jobId && j._id !== jobId));
        if (editingJobId === jobId) resetForm();
        setFeedback({ type: 'success', message: 'Job vacancy deleted.' });
      }
    } catch (err) {
      setFeedback({ type: 'error', message: err.message || 'Failed to delete job.' });
    }
  };

  const formatDate = (d) => {
    if (!d) return '—';
    return new Date(d).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  };

  return (
    <Box sx={{ p: { xs: 1.5, sm: 3 } }}>
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        justifyContent="space-between"
        alignItems={{ xs: 'flex-start', sm: 'center' }}
        spacing={2}
        mb={3}
      >
        <Stack direction="row" spacing={1.5} alignItems="center">
          <WorkOutlineIcon color="primary" fontSize="large" />
          <Box>
            <Typography variant="h5" fontWeight={700}>
              Jobs & Placement Opportunities
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Post, edit, and manage vacancies. Posts auto-delete once their Post Expiry Date is crossed.
            </Typography>
          </Box>
        </Stack>
        <Button startIcon={<RefreshIcon />} variant="outlined" onClick={fetchJobs}>
          Refresh
        </Button>
      </Stack>

      {feedback.message && (
        <Alert
          severity={feedback.type || 'info'}
          sx={{ mb: 3 }}
          onClose={() => setFeedback({ type: '', message: '' })}
        >
          {feedback.message}
        </Alert>
      )}

      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', md: '1.35fr 1fr' },
          gap: 3,
          alignItems: 'start',
        }}
      >
        <Box>
          <Card variant="outlined">
            <CardContent>
              <Stack direction="row" justifyContent="space-between" alignItems="center" mb={2}>
                <Typography variant="h6" fontWeight={700}>
                  {editingJobId ? 'Edit Job Vacancy' : 'Post New Job Vacancy'}
                </Typography>
                {editingJobId && (
                  <Button size="small" color="inherit" startIcon={<CloseIcon />} onClick={resetForm}>
                    Cancel Edit
                  </Button>
                )}
              </Stack>

              <Box component="form" onSubmit={handleSubmit}>
                <Stack spacing={2}>
                  <TextField
                    label="Job Title *"
                    value={form.title}
                    onChange={handleChange('title')}
                    placeholder="e.g. Software Development Engineer I"
                    fullWidth
                    size="small"
                  />
                  <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                    <TextField
                      label="Company *"
                      value={form.company}
                      onChange={handleChange('company')}
                      placeholder="e.g. Google"
                      fullWidth
                      size="small"
                    />
                    <TextField
                      label="Location *"
                      value={form.location}
                      onChange={handleChange('location')}
                      placeholder="e.g. Bengaluru"
                      fullWidth
                      size="small"
                    />
                  </Stack>
                  <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} alignItems={{ sm: 'center' }}>
                    <Avatar
                      src={form.companyLogo || undefined}
                      variant="rounded"
                      sx={{
                        width: 40,
                        height: 40,
                        bgcolor: '#eff6ff',
                        color: '#2563eb',
                        fontWeight: 700,
                        fontSize: '0.85rem',
                        border: '1px solid #dbeafe',
                        flexShrink: 0,
                      }}
                    >
                      {(form.company || 'CO').slice(0, 2).toUpperCase()}
                    </Avatar>
                    <TextField
                      label="Company Logo URL (or upload)"
                      value={form.companyLogo}
                      onChange={handleChange('companyLogo')}
                      placeholder="https://.../logo.png"
                      fullWidth
                      size="small"
                    />
                    <Box>
                    <Stack direction="row" justifyContent="space-between" alignItems="center" mb={1}>
                      <Typography variant="subtitle2" fontWeight={700}>
                        Extra Sections (Left Overview)
                      </Typography>
                      <Button size="small" startIcon={<AddIcon />} onClick={handleAddSection}>
                        Add Section
                      </Button>
                    </Stack>
                    <Stack spacing={1.5}>
                      {extraSections.map((sec, idx) => (
                        <Stack key={idx} spacing={1} sx={{ p: 1.5, border: '1px solid #e2e8f0', borderRadius: 2 }}>
                          <Stack direction="row" spacing={1} alignItems="center">
                            <TextField
                              label="Section Title"
                              value={sec.title}
                              onChange={handleSectionChange(idx, 'title')}
                              placeholder="e.g. Perks & Benefits"
                              size="small"
                              fullWidth
                            />
                            <IconButton size="small" color="error" onClick={() => handleRemoveSection(idx)}>
                              <DeleteOutlineIcon fontSize="small" />
                            </IconButton>
                          </Stack>
                          <TextField
                            label="Section Content (supports markdown)"
                            value={sec.content}
                            onChange={handleSectionChange(idx, 'content')}
                            multiline
                            rows={2}
                            size="small"
                            fullWidth
                          />
                        </Stack>
                      ))}
                    </Stack>
                  </Box>

                  <Box>
                    <Stack direction="row" justifyContent="space-between" alignItems="center" mb={1}>
                      <Typography variant="subtitle2" fontWeight={700}>
                        Extra Buttons (Left or Right Section)
                      </Typography>
                      <Button size="small" startIcon={<AddIcon />} onClick={handleAddExtraButton}>
                        Add Button
                      </Button>
                    </Stack>
                    <Stack spacing={1}>
                      {extraButtons.map((btn, idx) => (
                        <Stack key={idx} direction={{ xs: 'column', sm: 'row' }} spacing={1} alignItems="center">
                          <TextField
                            label="Label"
                            value={btn.label}
                            onChange={handleExtraButtonChange(idx, 'label')}
                            placeholder="e.g. Join Telegram"
                            size="small"
                            fullWidth
                          />
                          <TextField
                            label="URL / Route"
                            value={btn.url}
                            onChange={handleExtraButtonChange(idx, 'url')}
                            placeholder="https://..."
                            size="small"
                            fullWidth
                          />
                          <TextField
                            select
                            label="Section"
                            value={btn.placement || 'left'}
                            onChange={handleExtraButtonChange(idx, 'placement')}
                            size="small"
                            sx={{ minWidth: 100 }}
                          >
                            <MenuItem value="left">Left</MenuItem>
                            <MenuItem value="right">Right</MenuItem>
                          </TextField>
                          <IconButton size="small" color="error" onClick={() => handleRemoveExtraButton(idx)}>
                            <DeleteOutlineIcon fontSize="small" />
                          </IconButton>
                        </Stack>
                      ))}
                    </Stack>
                  </Box>

                  <Button variant="outlined" component="label" size="small" sx={{ flexShrink: 0, whiteSpace: 'nowrap' }}>
                      Upload Logo
                      <input type="file" accept="image/*" hidden onChange={handleLogoUpload} />
                    </Button>
                    {form.companyLogo && (
                      <IconButton size="small" onClick={() => setForm((prev) => ({ ...prev, companyLogo: '' }))} aria-label="Clear logo">
                        <CloseIcon fontSize="small" />
                      </IconButton>
                    )}
                  </Stack>
                  <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                    <TextField
                      select
                      label="Job Type"
                      value={form.jobType}
                      onChange={handleChange('jobType')}
                      fullWidth
                      size="small"
                    >
                      {['Full-Time', 'Internship', 'Part-Time', 'Contract', 'Placement'].map((t) => (
                        <MenuItem key={t} value={t}>
                          {t}
                        </MenuItem>
                      ))}
                    </TextField>
                    <TextField
                      select
                      label="Work Mode"
                      value={form.workMode}
                      onChange={handleChange('workMode')}
                      fullWidth
                      size="small"
                    >
                      {['On-site', 'Remote', 'Hybrid'].map((m) => (
                        <MenuItem key={m} value={m}>
                          {m}
                        </MenuItem>
                      ))}
                    </TextField>
                  </Stack>
                  <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                    <TextField
                      label="Experience Level"
                      value={form.experienceLevel}
                      onChange={handleChange('experienceLevel')}
                      fullWidth
                      size="small"
                    />
                    <TextField
                      label="Salary / Stipend"
                      value={form.salaryRange}
                      onChange={handleChange('salaryRange')}
                      placeholder="e.g. ₹18 - 24 LPA"
                      fullWidth
                      size="small"
                    />
                  </Stack>

                  <Divider />
                  <Typography variant="subtitle2" fontWeight={700}>
                    Application Method (Link or HR Contact)
                  </Typography>
                  <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                    <TextField
                      label="Apply URL (optional if HR contact)"
                      value={form.applyUrl}
                      onChange={handleChange('applyUrl')}
                      placeholder="https://careers.company.com/..."
                      fullWidth
                      size="small"
                    />
                    <TextField
                      label="Custom Apply Button Text"
                      value={form.applyButtonText}
                      onChange={handleChange('applyButtonText')}
                      placeholder="e.g. Email Resume to HR"
                      fullWidth
                      size="small"
                    />
                  </Stack>
                  <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
                    <TextField
                      label="HR Name"
                      value={form.hrName}
                      onChange={handleChange('hrName')}
                      fullWidth
                      size="small"
                    />
                    <TextField
                      label="HR Email"
                      value={form.hrEmail}
                      onChange={handleChange('hrEmail')}
                      fullWidth
                      size="small"
                    />
                    <TextField
                      label="HR Phone"
                      value={form.hrPhone}
                      onChange={handleChange('hrPhone')}
                      fullWidth
                      size="small"
                    />
                  </Stack>

                  <Divider />
                  <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
                    <Box sx={{ flex: 1 }}>
                      <Typography variant="caption" fontWeight={600} color="text.secondary" display="block" mb={0.5}>
                        Job Post Date
                      </Typography>
                      <TextField
                        type="date"
                        value={form.postDate}
                        onChange={handleChange('postDate')}
                        fullWidth
                        size="small"
                      />
                    </Box>
                    <Box sx={{ flex: 1 }}>
                      <Typography variant="caption" fontWeight={600} color="text.secondary" display="block" mb={0.5}>
                        Last Date to Apply *
                      </Typography>
                      <TextField
                        type="date"
                        value={form.lastDateOfApplication}
                        onChange={handleChange('lastDateOfApplication')}
                        fullWidth
                        size="small"
                      />
                    </Box>
                    <Box sx={{ flex: 1 }}>
                      <Typography variant="caption" fontWeight={600} color="text.secondary" display="block" mb={0.5}>
                        Post Expiry Date *
                      </Typography>
                      <TextField
                        type="date"
                        value={form.expiryDate}
                        onChange={handleChange('expiryDate')}
                        helperText="Auto-deletes after this date"
                        fullWidth
                        size="small"
                      />
                    </Box>
                  </Stack>

                  <TextField
                    label="Skills (comma-separated)"
                    value={form.skills}
                    onChange={handleChange('skills')}
                    placeholder="React, Node.js, DSA, System Design"
                    fullWidth
                    size="small"
                  />
                  <TextField
                    label="Requirements (one per line or comma-separated)"
                    value={form.requirements}
                    onChange={handleChange('requirements')}
                    multiline
                    rows={2}
                    fullWidth
                    size="small"
                  />
                  <TextField
                    label="Job Description *"
                    value={form.description}
                    onChange={handleChange('description')}
                    multiline
                    rows={4}
                    fullWidth
                    size="small"
                  />
                  <TextField
                    label="Additional Note (optional)"
                    value={form.additionalNote}
                    onChange={handleChange('additionalNote')}
                    placeholder="e.g. Mention referral code STRIVERS26 in email subject."
                    multiline
                    rows={2}
                    fullWidth
                    size="small"
                  />

                  <Box>
                    <Stack direction="row" justifyContent="space-between" alignItems="center" mb={1}>
                      <Typography variant="subtitle2" fontWeight={700}>
                        Custom Details (Optional)
                      </Typography>
                      <Box>
                    <Stack direction="row" justifyContent="space-between" alignItems="center" mb={1}>
                      <Typography variant="subtitle2" fontWeight={700}>
                        Extra Sections (Left Overview)
                      </Typography>
                      <Button size="small" startIcon={<AddIcon />} onClick={handleAddSection}>
                        Add Section
                      </Button>
                    </Stack>
                    <Stack spacing={1.5}>
                      {extraSections.map((sec, idx) => (
                        <Stack key={idx} spacing={1} sx={{ p: 1.5, border: '1px solid #e2e8f0', borderRadius: 2 }}>
                          <Stack direction="row" spacing={1} alignItems="center">
                            <TextField
                              label="Section Title"
                              value={sec.title}
                              onChange={handleSectionChange(idx, 'title')}
                              placeholder="e.g. Perks & Benefits"
                              size="small"
                              fullWidth
                            />
                            <IconButton size="small" color="error" onClick={() => handleRemoveSection(idx)}>
                              <DeleteOutlineIcon fontSize="small" />
                            </IconButton>
                          </Stack>
                          <TextField
                            label="Section Content (supports markdown)"
                            value={sec.content}
                            onChange={handleSectionChange(idx, 'content')}
                            multiline
                            rows={2}
                            size="small"
                            fullWidth
                          />
                        </Stack>
                      ))}
                    </Stack>
                  </Box>

                  <Box>
                    <Stack direction="row" justifyContent="space-between" alignItems="center" mb={1}>
                      <Typography variant="subtitle2" fontWeight={700}>
                        Extra Buttons (Left or Right Section)
                      </Typography>
                      <Button size="small" startIcon={<AddIcon />} onClick={handleAddExtraButton}>
                        Add Button
                      </Button>
                    </Stack>
                    <Stack spacing={1}>
                      {extraButtons.map((btn, idx) => (
                        <Stack key={idx} direction={{ xs: 'column', sm: 'row' }} spacing={1} alignItems="center">
                          <TextField
                            label="Label"
                            value={btn.label}
                            onChange={handleExtraButtonChange(idx, 'label')}
                            placeholder="e.g. Join Telegram"
                            size="small"
                            fullWidth
                          />
                          <TextField
                            label="URL / Route"
                            value={btn.url}
                            onChange={handleExtraButtonChange(idx, 'url')}
                            placeholder="https://..."
                            size="small"
                            fullWidth
                          />
                          <TextField
                            select
                            label="Section"
                            value={btn.placement || 'left'}
                            onChange={handleExtraButtonChange(idx, 'placement')}
                            size="small"
                            sx={{ minWidth: 100 }}
                          >
                            <MenuItem value="left">Left</MenuItem>
                            <MenuItem value="right">Right</MenuItem>
                          </TextField>
                          <IconButton size="small" color="error" onClick={() => handleRemoveExtraButton(idx)}>
                            <DeleteOutlineIcon fontSize="small" />
                          </IconButton>
                        </Stack>
                      ))}
                    </Stack>
                  </Box>

                  <Button size="small" startIcon={<AddIcon />} onClick={handleAddCustomField}>
                        Add Field
                      </Button>
                    </Stack>
                    <Stack spacing={1}>
                      {customDetails.map((item, idx) => (
                        <Stack key={idx} direction="row" spacing={1} alignItems="center">
                          <TextField
                            label="Label"
                            value={item.label}
                            onChange={handleCustomFieldChange(idx, 'label')}
                            placeholder="e.g. Batch"
                            size="small"
                            fullWidth
                          />
                          <TextField
                            label="Value"
                            value={item.value}
                            onChange={handleCustomFieldChange(idx, 'value')}
                            placeholder="e.g. 2026"
                            size="small"
                            fullWidth
                          />
                          <IconButton size="small" color="error" onClick={() => handleRemoveCustomField(idx)}>
                            <DeleteOutlineIcon fontSize="small" />
                          </IconButton>
                        </Stack>
                      ))}
                    </Stack>
                  </Box>

                  <Divider />
                  <Typography variant="subtitle2" fontWeight={700}>
                    Interview Preparation Button
                  </Typography>
                  <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                    <TextField
                      label="Button Label"
                      value={form.interviewPrepLabel}
                      onChange={handleChange('interviewPrepLabel')}
                      placeholder="Interview Preparation"
                      fullWidth
                      size="small"
                    />
                    <TextField
                      label="Button Link / Route"
                      value={form.interviewPrepUrl}
                      onChange={handleChange('interviewPrepUrl')}
                      placeholder="/practice"
                      fullWidth
                      size="small"
                    />
                  </Stack>

                  <Box>
                    <Stack direction="row" justifyContent="space-between" alignItems="center" mb={1}>
                      <Typography variant="subtitle2" fontWeight={700}>
                        Additional Links (Optional — defaults to WhatsApp & Instagram)
                      </Typography>
                      <Box>
                    <Stack direction="row" justifyContent="space-between" alignItems="center" mb={1}>
                      <Typography variant="subtitle2" fontWeight={700}>
                        Extra Sections (Left Overview)
                      </Typography>
                      <Button size="small" startIcon={<AddIcon />} onClick={handleAddSection}>
                        Add Section
                      </Button>
                    </Stack>
                    <Stack spacing={1.5}>
                      {extraSections.map((sec, idx) => (
                        <Stack key={idx} spacing={1} sx={{ p: 1.5, border: '1px solid #e2e8f0', borderRadius: 2 }}>
                          <Stack direction="row" spacing={1} alignItems="center">
                            <TextField
                              label="Section Title"
                              value={sec.title}
                              onChange={handleSectionChange(idx, 'title')}
                              placeholder="e.g. Perks & Benefits"
                              size="small"
                              fullWidth
                            />
                            <IconButton size="small" color="error" onClick={() => handleRemoveSection(idx)}>
                              <DeleteOutlineIcon fontSize="small" />
                            </IconButton>
                          </Stack>
                          <TextField
                            label="Section Content (supports markdown)"
                            value={sec.content}
                            onChange={handleSectionChange(idx, 'content')}
                            multiline
                            rows={2}
                            size="small"
                            fullWidth
                          />
                        </Stack>
                      ))}
                    </Stack>
                  </Box>

                  <Box>
                    <Stack direction="row" justifyContent="space-between" alignItems="center" mb={1}>
                      <Typography variant="subtitle2" fontWeight={700}>
                        Extra Buttons (Left or Right Section)
                      </Typography>
                      <Button size="small" startIcon={<AddIcon />} onClick={handleAddExtraButton}>
                        Add Button
                      </Button>
                    </Stack>
                    <Stack spacing={1}>
                      {extraButtons.map((btn, idx) => (
                        <Stack key={idx} direction={{ xs: 'column', sm: 'row' }} spacing={1} alignItems="center">
                          <TextField
                            label="Label"
                            value={btn.label}
                            onChange={handleExtraButtonChange(idx, 'label')}
                            placeholder="e.g. Join Telegram"
                            size="small"
                            fullWidth
                          />
                          <TextField
                            label="URL / Route"
                            value={btn.url}
                            onChange={handleExtraButtonChange(idx, 'url')}
                            placeholder="https://..."
                            size="small"
                            fullWidth
                          />
                          <TextField
                            select
                            label="Section"
                            value={btn.placement || 'left'}
                            onChange={handleExtraButtonChange(idx, 'placement')}
                            size="small"
                            sx={{ minWidth: 100 }}
                          >
                            <MenuItem value="left">Left</MenuItem>
                            <MenuItem value="right">Right</MenuItem>
                          </TextField>
                          <IconButton size="small" color="error" onClick={() => handleRemoveExtraButton(idx)}>
                            <DeleteOutlineIcon fontSize="small" />
                          </IconButton>
                        </Stack>
                      ))}
                    </Stack>
                  </Box>

                  <Button size="small" startIcon={<AddIcon />} onClick={handleAddLink}>
                        Add Link
                      </Button>
                    </Stack>
                    <Stack spacing={1}>
                      {additionalLinks.map((item, idx) => (
                        <Stack key={idx} direction="row" spacing={1} alignItems="center">
                          <TextField
                            label="Label"
                            value={item.label}
                            onChange={handleLinkChange(idx, 'label')}
                            placeholder="e.g. WhatsApp Jobs Group"
                            size="small"
                            fullWidth
                          />
                          <TextField
                            label="URL"
                            value={item.url}
                            onChange={handleLinkChange(idx, 'url')}
                            placeholder="https://..."
                            size="small"
                            fullWidth
                          />
                          <IconButton size="small" color="error" onClick={() => handleRemoveLink(idx)}>
                            <DeleteOutlineIcon fontSize="small" />
                          </IconButton>
                        </Stack>
                      ))}
                    </Stack>
                  </Box>

                  <Box>
                    <Stack direction="row" justifyContent="space-between" alignItems="center" mb={1}>
                      <Typography variant="subtitle2" fontWeight={700}>
                        Extra Sections (Left Overview)
                      </Typography>
                      <Button size="small" startIcon={<AddIcon />} onClick={handleAddSection}>
                        Add Section
                      </Button>
                    </Stack>
                    <Stack spacing={1.5}>
                      {extraSections.map((sec, idx) => (
                        <Stack key={idx} spacing={1} sx={{ p: 1.5, border: '1px solid #e2e8f0', borderRadius: 2 }}>
                          <Stack direction="row" spacing={1} alignItems="center">
                            <TextField
                              label="Section Title"
                              value={sec.title}
                              onChange={handleSectionChange(idx, 'title')}
                              placeholder="e.g. Perks & Benefits"
                              size="small"
                              fullWidth
                            />
                            <IconButton size="small" color="error" onClick={() => handleRemoveSection(idx)}>
                              <DeleteOutlineIcon fontSize="small" />
                            </IconButton>
                          </Stack>
                          <TextField
                            label="Section Content (supports markdown)"
                            value={sec.content}
                            onChange={handleSectionChange(idx, 'content')}
                            multiline
                            rows={2}
                            size="small"
                            fullWidth
                          />
                        </Stack>
                      ))}
                    </Stack>
                  </Box>

                  <Box>
                    <Stack direction="row" justifyContent="space-between" alignItems="center" mb={1}>
                      <Typography variant="subtitle2" fontWeight={700}>
                        Extra Buttons (Left or Right Section)
                      </Typography>
                      <Button size="small" startIcon={<AddIcon />} onClick={handleAddExtraButton}>
                        Add Button
                      </Button>
                    </Stack>
                    <Stack spacing={1}>
                      {extraButtons.map((btn, idx) => (
                        <Stack key={idx} direction={{ xs: 'column', sm: 'row' }} spacing={1} alignItems="center">
                          <TextField
                            label="Label"
                            value={btn.label}
                            onChange={handleExtraButtonChange(idx, 'label')}
                            placeholder="e.g. Join Telegram"
                            size="small"
                            fullWidth
                          />
                          <TextField
                            label="URL / Route"
                            value={btn.url}
                            onChange={handleExtraButtonChange(idx, 'url')}
                            placeholder="https://..."
                            size="small"
                            fullWidth
                          />
                          <TextField
                            select
                            label="Section"
                            value={btn.placement || 'left'}
                            onChange={handleExtraButtonChange(idx, 'placement')}
                            size="small"
                            sx={{ minWidth: 100 }}
                          >
                            <MenuItem value="left">Left</MenuItem>
                            <MenuItem value="right">Right</MenuItem>
                          </TextField>
                          <IconButton size="small" color="error" onClick={() => handleRemoveExtraButton(idx)}>
                            <DeleteOutlineIcon fontSize="small" />
                          </IconButton>
                        </Stack>
                      ))}
                    </Stack>
                  </Box>

                  <Button
                    type="submit"
                    variant="contained"
                    startIcon={
                      submitting ? (
                        <CircularProgress size={18} color="inherit" />
                      ) : (
                        <AddCircleOutlineIcon />
                      )
                    }
                    disabled={submitting}
                    fullWidth
                  >
                    {submitting
                      ? 'Saving...'
                      : editingJobId
                      ? 'Update Job Vacancy'
                      : 'Publish Job Vacancy'}
                  </Button>
                </Stack>
              </Box>
            </CardContent>
          </Card>
        </Box>

        <Box sx={{ position: { md: 'sticky' }, top: { md: 16 } }}>
          <Card variant="outlined">
            <CardContent>
              <Typography variant="h6" fontWeight={700} mb={2}>
                Active Vacancies ({jobs.length})
              </Typography>
              {loading ? (
                <Box display="flex" justifyContent="center" py={4}>
                  <CircularProgress />
                </Box>
              ) : jobs.length === 0 ? (
                <Typography color="text.secondary" py={4} textAlign="center">
                  No active job vacancies found.
                </Typography>
              ) : (
                <Stack spacing={2}>
                  {jobs.map((job) => (
                    <Card key={job._id || job.jobId} variant="outlined" sx={{ p: 2 }}>
                      <Stack direction="row" justifyContent="space-between" alignItems="flex-start" spacing={1}>
                        <Box sx={{ minWidth: 0 }}>
                          <Typography variant="subtitle1" fontWeight={700}>
                            {job.title}
                          </Typography>
                          <Typography variant="body2" color="text.secondary" mb={1}>
                            {job.company} • {job.location} • {job.salaryRange || 'Competitive'}
                          </Typography>
                          <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap mb={1}>
                            <Chip label={job.jobType} size="small" color="primary" variant="outlined" />
                            <Chip label={job.workMode} size="small" variant="outlined" />
                            <Chip label={`Posted: ${formatDate(job.postDate)}`} size="small" />
                            <Chip
                              label={`Apply By: ${formatDate(job.lastDateOfApplication)}`}
                              size="small"
                              color="warning"
                              variant="outlined"
                            />
                            <Chip
                              label={`Expires: ${formatDate(job.expiryDate)}`}
                              size="small"
                              color="error"
                              variant="outlined"
                            />
                          </Stack>
                          <Typography variant="caption" color="text.secondary">
                            Route: /jobs/{job.jobId}
                          </Typography>
                        </Box>
                        <Stack direction="row" spacing={0.5} flexShrink={0}>
                          <IconButton
                            color="primary"
                            onClick={() => handleEditClick(job)}
                            aria-label="Edit job"
                          >
                            <EditOutlinedIcon />
                          </IconButton>
                          <IconButton
                            color="error"
                            onClick={() => handleDelete(job.jobId || job._id)}
                            aria-label="Delete job"
                          >
                            <DeleteOutlineIcon />
                          </IconButton>
                        </Stack>
                      </Stack>
                    </Card>
                  ))}
                </Stack>
              )}
            </CardContent>
          </Card>
        </Box>
      </Box>
    </Box>
  );
}
