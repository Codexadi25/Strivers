import React, { useEffect, useState } from 'react';
import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Grid,
  IconButton,
  MenuItem,
  Stack,
  TextField,
  Typography,
  Alert,
} from '@mui/material';
import WorkOutlineIcon from '@mui/icons-material/WorkOutlined';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutlined';
import AddCircleOutlineIcon from '@mui/icons-material/AddCircleOutlined';
import RefreshIcon from '@mui/icons-material/Refresh';
import { apiCall } from '../services/api';

const todayInputValue = () => new Date().toISOString().split('T')[0];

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
  const [form, setForm] = useState(initialForm);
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

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFeedback({ type: '', message: '' });

    if (
      !form.title.trim() ||
      !form.company.trim() ||
      !form.location.trim() ||
      !form.applyUrl.trim() ||
      !form.lastDateOfApplication ||
      !form.expiryDate ||
      !form.description.trim()
    ) {
      setFeedback({
        type: 'error',
        message:
          'Please fill in all required fields including Last Date of Application and Post Expiry Date.',
      });
      return;
    }

    setSubmitting(true);
    try {
      const res = await apiCall('/jobs', {
        method: 'POST',
        body: JSON.stringify({
          ...form,
          // Set expiryDate to end of the selected day in UTC if date-only string
          expiryDate: `${form.expiryDate}T23:59:59.999Z`,
          lastDateOfApplication: `${form.lastDateOfApplication}T23:59:59.999Z`,
          postDate: form.postDate ? `${form.postDate}T00:00:00.000Z` : undefined,
        }),
      });

      if (res && res.success) {
        setFeedback({ type: 'success', message: 'Job vacancy posted successfully!' });
        setForm({ ...initialForm, postDate: todayInputValue() });
        fetchJobs();
      } else {
        setFeedback({ type: 'error', message: res?.message || 'Failed to post job.' });
      }
    } catch (err) {
      setFeedback({ type: 'error', message: err.message || 'Failed to post job.' });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (jobId) => {
    try {
      const res = await apiCall(`/jobs/${jobId}`, { method: 'DELETE' });
      if (res && res.success) {
        setJobs((prev) => prev.filter((j) => j.jobId !== jobId && j._id !== jobId));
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
    <Box sx={{ p: 3 }}>
      <Stack direction="row" justifyContent="space-between" alignItems="center" mb={3}>
        <Stack direction="row" spacing={1.5} alignItems="center">
          <WorkOutlineIcon color="primary" fontSize="large" />
          <Box>
            <Typography variant="h5" fontWeight={700}>
              Jobs & Placement Opportunities
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Post new job offers and vacancies. Posts are automatically deleted once their Post Expiry Date is crossed.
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

      <Grid container spacing={3}>
        <Grid item xs={12} lg={5}>
          <Card variant="outlined">
            <CardContent>
              <Typography variant="h6" fontWeight={700} mb={2}>
                Post New Job Vacancy
              </Typography>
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
                  <Stack direction="row" spacing={2}>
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
                  <Stack direction="row" spacing={2}>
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
                  <Stack direction="row" spacing={2}>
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
                  <TextField
                    label="Apply URL *"
                    value={form.applyUrl}
                    onChange={handleChange('applyUrl')}
                    placeholder="https://careers.company.com/..."
                    fullWidth
                    size="small"
                  />
                  <Stack direction="row" spacing={1.5}>
                    <TextField
                      label="Job Post Date"
                      type="date"
                      value={form.postDate}
                      onChange={handleChange('postDate')}
                      InputLabelProps={{ shrink: true }}
                      fullWidth
                      size="small"
                    />
                    <TextField
                      label="Last Date to Apply *"
                      type="date"
                      value={form.lastDateOfApplication}
                      onChange={handleChange('lastDateOfApplication')}
                      InputLabelProps={{ shrink: true }}
                      fullWidth
                      size="small"
                    />
                    <TextField
                      label="Post Expiry Date *"
                      type="date"
                      value={form.expiryDate}
                      onChange={handleChange('expiryDate')}
                      InputLabelProps={{ shrink: true }}
                      helperText="Auto-deletes after this date"
                      fullWidth
                      size="small"
                    />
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
                  <Button
                    type="submit"
                    variant="contained"
                    startIcon={submitting ? <CircularProgress size={18} color="inherit" /> : <AddCircleOutlineIcon />}
                    disabled={submitting}
                    fullWidth
                  >
                    {submitting ? 'Posting...' : 'Publish Job Vacancy'}
                  </Button>
                </Stack>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} lg={7}>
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
                      <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
                        <Box>
                          <Typography variant="subtitle1" fontWeight={700}>
                            {job.title}
                          </Typography>
                          <Typography variant="body2" color="text.secondary" mb={1}>
                            {job.company} • {job.location} • {job.salaryRange}
                          </Typography>
                          <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap mb={1}>
                            <Chip label={job.jobType} size="small" color="primary" variant="outlined" />
                            <Chip label={job.workMode} size="small" variant="outlined" />
                            <Chip label={`Posted: ${formatDate(job.postDate)}`} size="small" />
                            <Chip label={`Apply By: ${formatDate(job.lastDateOfApplication)}`} size="small" color="warning" variant="outlined" />
                            <Chip label={`Expires: ${formatDate(job.expiryDate)}`} size="small" color="error" variant="outlined" />
                          </Stack>
                          <Typography variant="caption" color="text.secondary">
                            Route: /jobs/{job.jobId}
                          </Typography>
                        </Box>
                        <IconButton
                          color="error"
                          onClick={() => handleDelete(job.jobId || job._id)}
                          aria-label="Delete job"
                        >
                          <DeleteOutlineIcon />
                        </IconButton>
                      </Stack>
                    </Card>
                  ))}
                </Stack>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
}
