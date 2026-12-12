import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  Box,
  Button,
  Card,
  CircularProgress,
  Container,
  Typography,
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import EmailOutlinedIcon from '@mui/icons-material/EmailOutlined';
import PhoneOutlinedIcon from '@mui/icons-material/PhoneOutlined';
import Header from '../components/common/Header';
import Footer from '../components/common/Footer';
import JobOverviewCard from '../components/jobs/JobOverviewCard';
import JobSummarySidebar from '../components/jobs/JobSummarySidebar';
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

  const getApplyConfig = (j) => {
    if (!j) return null;
    if (j.applyUrl && j.applyUrl.trim()) {
      return {
        href: j.applyUrl.trim(),
        external: true,
        label: j.applyButtonText || 'Apply Now',
        icon: <OpenInNewIcon />,
      };
    }
    if (j.hrContact?.email) {
      return {
        href: `mailto:${j.hrContact.email}?subject=${encodeURIComponent(`Application for ${j.title}`)}`,
        external: false,
        label: j.applyButtonText || 'Email HR to Apply',
        icon: <EmailOutlinedIcon />,
      };
    }
    if (j.hrContact?.phone) {
      return {
        href: `tel:${j.hrContact.phone}`,
        external: false,
        label: j.applyButtonText || 'Call HR to Apply',
        icon: <PhoneOutlinedIcon />,
      };
    }
    return null;
  };

  const applyConfig = getApplyConfig(job);

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        background: 'radial-gradient(circle at top center, #eff6ff 0%, #f8fafc 42%)',
        color: '#0f172a',
        overflowX: 'hidden',
      }}
    >
      <Header />

      <Container maxWidth="lg" sx={{ py: { xs: 3, sm: 5 }, px: { xs: 2, sm: 3 }, flex: 1 }}>
        <Button
          component={Link}
          to="/jobs"
          startIcon={<ArrowBackIcon />}
          sx={{
            mb: 2.5,
            color: '#475569',
            textTransform: 'none',
            fontWeight: 600,
            '&:hover': { bgcolor: 'rgba(15, 23, 42, 0.04)' },
          }}
        >
          Back to All Opportunities
        </Button>

        {loading ? (
          <Box display="flex" justifyContent="center" py={10}>
            <CircularProgress size={32} />
          </Box>
        ) : error || !job ? (
          <Card
            variant="outlined"
            sx={{
              bgcolor: '#ffffff',
              borderColor: '#e2e8f0',
              borderRadius: 4,
              p: { xs: 3, sm: 5 },
              textAlign: 'center',
            }}
          >
            <Typography variant="h6" fontWeight={700} color="#dc2626" mb={1}>
              Vacancy Unavailable
            </Typography>
            <Typography variant="body2" color="#64748b" mb={3}>
              {error || 'This job post has expired or been removed.'}
            </Typography>
            <Button component={Link} to="/jobs" variant="contained" sx={{ textTransform: 'none', borderRadius: 2.5 }}>
              Browse Active Opportunities
            </Button>
          </Card>
        ) : (
          <>
            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'minmax(0, 1fr) 340px' },
                gap: 3,
                alignItems: 'start',
                width: '100%',
              }}
            >
              <Box sx={{ order: { xs: 2, md: 1 }, minWidth: 0 }}>
                <JobOverviewCard job={job} />
              </Box>
              <Box sx={{ position: { md: 'sticky' }, top: { md: 24 }, order: { xs: 1, md: 2 }, minWidth: 0 }}>
                <JobSummarySidebar job={job} applyConfig={applyConfig} formatDate={formatDate} />
              </Box>
            </Box>

            {applyConfig && (
              <Box mt={4} display="flex" justifyContent="center">
                <Button
                  variant="contained"
                  size="large"
                  href={applyConfig.href}
                  target={applyConfig.external ? '_blank' : undefined}
                  rel={applyConfig.external ? 'noopener noreferrer' : undefined}
                  endIcon={applyConfig.icon}
                  sx={{
                    width: { xs: '100%', sm: 'auto' },
                    minWidth: { sm: 240 },
                    px: 5,
                    py: 1.4,
                    fontWeight: 700,
                    borderRadius: 2.5,
                    textTransform: 'none',
                    background: 'linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%)',
                    boxShadow: '0 6px 18px rgba(37, 99, 235, 0.25)',
                  }}
                >
                  {applyConfig.label}
                </Button>
              </Box>
            )}
          </>
        )}
      </Container>

      <Footer />
    </Box>
  );
}

export default JobDetail;
