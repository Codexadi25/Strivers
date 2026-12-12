import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Container,
  Grid,
  InputAdornment,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import WorkOutlineIcon from '@mui/icons-material/WorkOutlined';
import LocationOnOutlinedIcon from '@mui/icons-material/LocationOnOutlined';
import CalendarTodayOutlinedIcon from '@mui/icons-material/CalendarTodayOutlined';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import Header from '../components/common/Header';
import Footer from '../components/common/Footer';
import api from '../utils/api';

function Jobs() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [jobType, setJobType] = useState('All');
  const [workMode, setWorkMode] = useState('All');

  useEffect(() => {
    let active = true;
    const fetchJobs = async () => {
      setLoading(true);
      setError('');
      try {
        const params = {};
        if (jobType !== 'All') params.jobType = jobType;
        if (workMode !== 'All') params.workMode = workMode;
        if (search.trim()) params.search = search.trim();

        const res = await api.get('/jobs', { params });
        if (active && res.data?.success) {
          setJobs(res.data.jobs || []);
        }
      } catch (err) {
        if (active) {
          setError(err.response?.data?.message || 'Unable to load job opportunities right now.');
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchJobs();
    return () => {
      active = false;
    };
  }, [jobType, workMode, search]);

  const formatDate = (dateStr) => {
    if (!dateStr) return '—';
    return new Date(dateStr).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  };

  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', bgcolor: '#0a0e17', color: '#f8fafc' }}>
      <Header />

      <Container maxWidth="lg" sx={{ py: { xs: 5, md: 8 }, flex: 1 }}>
        <Stack spacing={1.5} mb={4}>
          <Chip
            icon={<WorkOutlineIcon />}
            label="CAREERS & PLACEMENTS"
            size="small"
            sx={{ alignSelf: 'flex-start', bgcolor: 'rgba(59,130,246,0.15)', color: '#60a5fa', fontWeight: 700 }}
          />
          <Typography variant="h3" fontWeight={800} sx={{ fontSize: { xs: '1.85rem', md: '2.5rem' } }}>
            Jobs & Placement Opportunities
          </Typography>
          <Typography variant="body1" sx={{ color: '#94a3b8', maxWidth: 680 }}>
            Explore curated off-campus roles, internships, and placement drives. Expired listings are automatically removed.
          </Typography>
        </Stack>

        <Grid container spacing={2} mb={4}>
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              size="small"
              placeholder="Search by role, company, location, or skill..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon sx={{ color: '#94a3b8' }} />
                  </InputAdornment>
                ),
                sx: { bgcolor: '#111827', color: '#f8fafc', borderRadius: 2 },
              }}
            />
          </Grid>
          <Grid item xs={6} md={3}>
            <TextField
              select
              fullWidth
              size="small"
              label="Job Type"
              value={jobType}
              onChange={(e) => setJobType(e.target.value)}
              sx={{ bgcolor: '#111827', borderRadius: 2, '& .MuiInputBase-input': { color: '#f8fafc' }, '& .MuiInputLabel-root': { color: '#94a3b8' } }}
            >
              {['All', 'Full-Time', 'Internship', 'Part-Time', 'Contract', 'Placement'].map((t) => (
                <MenuItem key={t} value={t}>
                  {t}
                </MenuItem>
              ))}
            </TextField>
          </Grid>
          <Grid item xs={6} md={3}>
            <TextField
              select
              fullWidth
              size="small"
              label="Work Mode"
              value={workMode}
              onChange={(e) => setWorkMode(e.target.value)}
              sx={{ bgcolor: '#111827', borderRadius: 2, '& .MuiInputBase-input': { color: '#f8fafc' }, '& .MuiInputLabel-root': { color: '#94a3b8' } }}
            >
              {['All', 'On-site', 'Remote', 'Hybrid'].map((m) => (
                <MenuItem key={m} value={m}>
                  {m}
                </MenuItem>
              ))}
            </TextField>
          </Grid>
        </Grid>

        {loading ? (
          <Box display="flex" justifyContent="center" py={8}>
            <CircularProgress />
          </Box>
        ) : error ? (
          <Typography color="error" textAlign="center" py={6}>
            {error}
          </Typography>
        ) : jobs.length === 0 ? (
          <Card sx={{ bgcolor: '#111827', border: '1px solid rgba(255,255,255,0.08)', p: 5, textAlign: 'center' }}>
            <Typography variant="h6" color="#e2e8f0" mb={1}>
              No active job vacancies right now
            </Typography>
            <Typography variant="body2" color="#94a3b8">
              Check back soon for new placement opportunities and off-campus drives.
            </Typography>
          </Card>
        ) : (
          <Grid container spacing={3}>
            {jobs.map((job) => (
              <Grid item xs={12} md={6} key={job._id || job.jobId}>
                <Card
                  sx={{
                    height: '100%',
                    bgcolor: '#111827',
                    border: '1px solid rgba(255,255,255,0.08)',
                    borderRadius: 3,
                    transition: 'transform 0.2s, border-color 0.2s',
                    '&:hover': { transform: 'translateY(-3px)', borderColor: '#3b82f6' },
                  }}
                >
                  <CardContent sx={{ p: 3, display: 'flex', flexDirection: 'column', height: '100%' }}>
                    <Stack direction="row" justifyContent="space-between" alignItems="flex-start" mb={1.5}>
                      <Box>
                        <Typography variant="h6" fontWeight={700} color="#f8fafc">
                          {job.title}
                        </Typography>
                        <Typography variant="subtitle2" color="#60a5fa" fontWeight={600}>
                          {job.company}
                        </Typography>
                      </Box>
                      <Chip label={job.jobType} size="small" color="primary" />
                    </Stack>

                    <Stack direction="row" spacing={2} flexWrap="wrap" useFlexGap mb={2} sx={{ color: '#94a3b8', fontSize: '0.875rem' }}>
                      <Stack direction="row" spacing={0.5} alignItems="center">
                        <LocationOnOutlinedIcon fontSize="small" />
                        <span>{job.location} ({job.workMode})</span>
                      </Stack>
                      <Stack direction="row" spacing={0.5} alignItems="center">
                        <CalendarTodayOutlinedIcon fontSize="small" />
                        <span>Apply by {formatDate(job.lastDateOfApplication)}</span>
                      </Stack>
                    </Stack>

                    <Typography
                      variant="body2"
                      sx={{
                        color: '#cbd5e1',
                        mb: 2,
                        display: '-webkit-box',
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden',
                      }}
                    >
                      {job.description}
                    </Typography>

                    {job.skills && job.skills.length > 0 && (
                      <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap mb={2.5}>
                        {job.skills.slice(0, 4).map((skill, idx) => (
                          <Chip
                            key={idx}
                            label={skill}
                            size="small"
                            sx={{ bgcolor: 'rgba(255,255,255,0.06)', color: '#e2e8f0' }}
                          />
                        ))}
                      </Stack>
                    )}

                    <Box sx={{ mt: 'auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Typography variant="body2" fontWeight={700} color="#34d399">
                        {job.salaryRange || 'Competitive'}
                      </Typography>
                      <Button
                        component={Link}
                        to={`/jobs/${job.jobId || job._id}`}
                        variant="outlined"
                        size="small"
                        endIcon={<ArrowForwardIcon />}
                      >
                        View Details
                      </Button>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        )}
      </Container>

      <Footer />
    </Box>
  );
}

export default Jobs;
