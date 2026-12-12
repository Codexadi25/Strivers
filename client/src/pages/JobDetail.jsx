import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Container,
  Divider,
  Stack,
  Typography,
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import LocationOnOutlinedIcon from '@mui/icons-material/LocationOnOutlined';
import WorkOutlineIcon from '@mui/icons-material/WorkOutlined';
import CalendarTodayOutlinedIcon from '@mui/icons-material/CalendarTodayOutlined';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutlined';
import Header from '../components/common/Header';
import Footer from '../components/common/Footer';
import api from '../utils/api';

function JobDetail() {
  const { id } = useParams();
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    const fetchJob = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await api.get(`/jobs/${id}`);
        if (active && res.data?.success) {
          setJob(res.data.job);
        } else if (active) {
          setError('Job vacancy not found or has expired.');
        }
      } catch (err) {
        if (active) {
          setError(err.response?.data?.message || 'Job vacancy not found or has expired.');
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchJob();
    return () => {
      active = false;
    };
  }, [id]);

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

      <Container maxWidth="md" sx={{ py: { xs: 5, md: 8 }, flex: 1 }}>
        <Button
          component={Link}
          to="/jobs"
          startIcon={<ArrowBackIcon />}
          sx={{ mb: 3, color: '#94a3b8' }}
        >
          Back to All Jobs
        </Button>

        {loading ? (
          <Box display="flex" justifyContent="center" py={10}>
            <CircularProgress />
          </Box>
        ) : error || !job ? (
          <Card sx={{ bgcolor: '#111827', border: '1px solid rgba(255,255,255,0.08)', p: 5, textAlign: 'center' }}>
            <Typography variant="h5" fontWeight={700} color="#f87171" mb={1}>
              Vacancy Unavailable
            </Typography>
            <Typography variant="body1" color="#94a3b8" mb={3}>
              {error || 'This job post has expired or been removed.'}
            </Typography>
            <Button component={Link} to="/jobs" variant="contained">
              Browse Active Opportunities
            </Button>
          </Card>
        ) : (
          <Card sx={{ bgcolor: '#111827', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 3 }}>
            <CardContent sx={{ p: { xs: 3, md: 5 } }}>
              <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" alignItems={{ sm: 'flex-start' }} spacing={2} mb={3}>
                <Box>
                  <Typography variant="h4" fontWeight={800} color="#f8fafc" mb={0.5}>
                    {job.title}
                  </Typography>
                  <Typography variant="h6" color="#60a5fa" fontWeight={600}>
                    {job.company}
                  </Typography>
                </Box>
                <Button
                  variant="contained"
                  size="large"
                  href={job.applyUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  endIcon={<OpenInNewIcon />}
                  sx={{ fontWeight: 700, px: 3 }}
                >
                  Apply Now
                </Button>
              </Stack>

              <Stack direction="row" spacing={1.5} flexWrap="wrap" useFlexGap mb={3}>
                <Chip icon={<WorkOutlineIcon />} label={`${job.jobType} • ${job.workMode}`} color="primary" variant="outlined" />
                <Chip icon={<LocationOnOutlinedIcon />} label={job.location} variant="outlined" sx={{ color: '#e2e8f0', borderColor: 'rgba(255,255,255,0.2)' }} />
                <Chip label={`Experience: ${job.experienceLevel}`} variant="outlined" sx={{ color: '#e2e8f0', borderColor: 'rgba(255,255,255,0.2)' }} />
                <Chip label={`Compensation: ${job.salaryRange || 'Competitive'}`} sx={{ bgcolor: 'rgba(16,185,129,0.15)', color: '#34d399', fontWeight: 700 }} />
              </Stack>

              <Stack direction="row" spacing={3} flexWrap="wrap" useFlexGap mb={3} sx={{ color: '#94a3b8', fontSize: '0.9rem' }}>
                <Stack direction="row" spacing={0.75} alignItems="center">
                  <CalendarTodayOutlinedIcon fontSize="small" />
                  <span>Posted on: <strong style={{ color: '#e2e8f0' }}>{formatDate(job.postDate)}</strong></span>
                </Stack>
                <Stack direction="row" spacing={0.75} alignItems="center">
                  <CalendarTodayOutlinedIcon fontSize="small" />
                  <span>Last Date to Apply: <strong style={{ color: '#fbbf24' }}>{formatDate(job.lastDateOfApplication)}</strong></span>
                </Stack>
              </Stack>

              <Divider sx={{ borderColor: 'rgba(255,255,255,0.08)', my: 3 }} />

              <Typography variant="h6" fontWeight={700} mb={1.5}>
                About the Role
              </Typography>
              <Typography variant="body1" sx={{ color: '#cbd5e1', whiteSpace: 'pre-line', lineHeight: 1.75, mb: 3 }}>
                {job.description}
              </Typography>

              {job.requirements && job.requirements.length > 0 && (
                <>
                  <Typography variant="h6" fontWeight={700} mb={1.5}>
                    Requirements
                  </Typography>
                  <Stack spacing={1} mb={3}>
                    {job.requirements.map((reqItem, idx) => (
                      <Stack key={idx} direction="row" spacing={1} alignItems="flex-start">
                        <CheckCircleOutlineIcon fontSize="small" sx={{ color: '#60a5fa', mt: 0.3 }} />
                        <Typography variant="body2" sx={{ color: '#cbd5e1' }}>
                          {reqItem}
                        </Typography>
                      </Stack>
                    ))}
                  </Stack>
                </>
              )}

              {job.skills && job.skills.length > 0 && (
                <>
                  <Typography variant="h6" fontWeight={700} mb={1.5}>
                    Skills
                  </Typography>
                  <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                    {job.skills.map((skill, idx) => (
                      <Chip key={idx} label={skill} sx={{ bgcolor: 'rgba(59,130,246,0.12)', color: '#93c5fd' }} />
                    ))}
                  </Stack>
                </>
              )}
            </CardContent>
          </Card>
        )}
      </Container>

      <Footer />
    </Box>
  );
}

export default JobDetail;
