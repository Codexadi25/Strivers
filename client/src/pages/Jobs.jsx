import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
    Avatar,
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
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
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
        <Box
            sx={{
                minHeight: '100vh',
                display: 'flex',
                flexDirection: 'column',
                background: 'radial-gradient(circle at 50% 0%, rgba(37, 99, 235, 0.07) 0%, #f8fafc 45%)',
                color: '#0f172a',
            }}
        >
            <Header />

            <Container maxWidth="lg" sx={{ flex: 1, py: { xs: 3, sm: 5 }, px: { xs: 2, sm: 3 } }}>
                <Box sx={{ textAlign: { xs: 'left', sm: 'center' }, maxWidth: 720, mx: 'auto', mb: { xs: 3, sm: 4 } }}>
                    <Chip
                        icon={<WorkOutlineIcon sx={{ fontSize: 16 }} />}
                        label="CAREERS & PLACEMENTS"
                        size="small"
                        sx={{
                            bgcolor: '#eff6ff',
                            color: '#2563eb',
                            fontWeight: 700,
                            fontSize: '0.72rem',
                            letterSpacing: '0.05em',
                            border: '1px solid #dbeafe',
                            mb: 1.75,
                        }}
                    />
                    <Typography
                        component="h1"
                        sx={{
                            fontSize: { xs: '1.65rem', sm: '2.25rem', md: '2.5rem' },
                            fontWeight: 800,
                            letterSpacing: '-0.025em',
                            lineHeight: 1.18,
                            color: '#0f172a',
                            mb: 1.25,
                        }}
                    >
                        Jobs & Placement Opportunities
                    </Typography>
                    <Typography sx={{ fontSize: '1rem', color: '#475569', lineHeight: 1.6 }}>
                        Curated off-campus roles, internships, and placement drives.
                    </Typography>
                </Box>

                <Grid
                    container
                    spacing={1.5}
                    sx={{
                        bgcolor: '#ffffff',
                        border: '1px solid #e2e8f0',
                        borderRadius: 4,
                        p: { xs: 1.5, sm: 2 },
                        mb: 4,
                        boxShadow: '0 8px 24px rgba(15, 23, 42, 0.04)',
                    }}
                >
                    <Grid item xs={12} md={6}>
                        <TextField
                            fullWidth
                            size="small"
                            placeholder="Search role, company, location, or skill..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            InputProps={{
                                startAdornment: (
                                    <InputAdornment position="start">
                                        <SearchIcon sx={{ color: '#64748b', fontSize: 20 }} />
                                    </InputAdornment>
                                ),
                                sx: { bgcolor: '#ffffff', color: '#0f172a', borderRadius: 2 },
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
                            sx={{
                                bgcolor: '#ffffff',
                                borderRadius: 2,
                                '& .MuiSelect-select': { color: '#0f172a', bgcolor: '#ffffff' },
                                '& .MuiInputLabel-root': { color: '#475569', bgcolor: '#ffffff', px: 0.5 },
                            }}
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
                            sx={{
                                bgcolor: '#ffffff',
                                borderRadius: 2,
                                '& .MuiSelect-select': { color: '#0f172a', bgcolor: '#ffffff' },
                                '& .MuiInputLabel-root': { color: '#475569', bgcolor: '#ffffff', px: 0.5 },
                            }}
                        >
                            {['All', 'On-site', 'Remote', 'Hybrid'].map((m) => (
                                <MenuItem key={m} value={m}>
                                    {m}
                                </MenuItem>
                            ))}
                        </TextField>
                    </Grid>
                </Grid>

                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2.25 }}>
                    <Typography component="h2" sx={{ fontSize: '1.15rem', fontWeight: 700, color: '#0f172a' }}>
                        Latest opportunities
                    </Typography>
                    {!loading && !error && (
                        <Typography component="span" sx={{ fontSize: '0.875rem', fontWeight: 600, color: '#64748b' }}>
                            {jobs.length} {jobs.length === 1 ? 'opening' : 'openings'}
                        </Typography>
                    )}
                </Box>

                {loading ? (
                    <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', py: 7, gap: 1.5, color: '#475569' }}>
                        <CircularProgress size={30} />
                        <Typography>Finding opportunities for you...</Typography>
                    </Box>
                ) : error ? (
                    <Box sx={{ py: 7, textAlign: 'center', color: '#dc2626' }} role="alert">
                        <Typography>{error}</Typography>
                    </Box>
                ) : jobs.length === 0 ? (
                    <Card variant="outlined" sx={{ bgcolor: '#ffffff', borderColor: '#e2e8f0', borderRadius: 4, p: { xs: 3, sm: 6 }, textAlign: 'center' }}>
                        <Typography component="h3" sx={{ fontSize: '1.1rem', fontWeight: 700, color: '#0f172a', mb: 0.75 }}>
                            No active vacancies right now
                        </Typography>
                        <Typography sx={{ fontSize: '0.92rem', color: '#64748b' }}>
                            Try changing your search or filters, or check back soon for new opportunities.
                        </Typography>
                    </Card>
                ) : (
                    <Grid container spacing={2.5}>
                        {jobs.map((job) => (
                            <Grid item xs={12} md={6} key={job._id || job.jobId}>
                                <Card
                                    variant="outlined"
                                    sx={{
                                        height: '100%',
                                        bgcolor: '#ffffff',
                                        color: '#0f172a',
                                        borderColor: '#e2e8f0',
                                        borderRadius: 4,
                                        transition: 'transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease',
                                        '&:hover': {
                                            transform: 'translateY(-2px)',
                                            borderColor: '#2563eb',
                                            boxShadow: '0 12px 28px rgba(15, 23, 42, 0.06)',
                                        },
                                    }}
                                >
                                    <CardContent sx={{ p: { xs: 2.25, sm: 3 }, display: 'flex', flexDirection: 'column', height: '100%' }}>
                                        <Stack direction="row" justifyContent="space-between" alignItems="flex-start" spacing={1.5} mb={1.75}>
                                            <Stack direction="row" spacing={1.5} alignItems="center" sx={{ minWidth: 0 }}>
                                                <Avatar
                                                    src={job.companyLogo || undefined}
                                                    variant="rounded"
                                                    sx={{
                                                        width: 42,
                                                        height: 42,
                                                        bgcolor: '#eff6ff',
                                                        color: '#2563eb',
                                                        fontWeight: 800,
                                                        fontSize: '0.9rem',
                                                        border: '1px solid #dbeafe',
                                                        flexShrink: 0,
                                                    }}
                                                >
                                                    {(job.company || 'J').slice(0, 2).toUpperCase()}
                                                </Avatar>
                                                <Box sx={{ minWidth: 0 }}>
                                                    <Typography component="h3" sx={{ fontSize: '1.08rem', fontWeight: 700, color: '#0f172a', lineHeight: 1.3 }}>
                                                        {job.title}
                                                    </Typography>
                                                    <Typography sx={{ fontSize: '0.88rem', fontWeight: 600, color: '#2563eb', mt: 0.25 }}>
                                                        {job.company}
                                                    </Typography>
                                                </Box>
                                            </Stack>
                                            <Chip
                                                label={job.jobType || 'Opportunity'}
                                                size="small"
                                                sx={{ bgcolor: '#eff6ff', color: '#2563eb', fontWeight: 600, flexShrink: 0 }}
                                            />
                                        </Stack>

                                        <Stack direction="row" spacing={2} flexWrap="wrap" useFlexGap mb={1.75} sx={{ color: '#475569', fontSize: '0.84rem' }}>
                                            <Stack direction="row" spacing={0.5} alignItems="center">
                                                <LocationOnOutlinedIcon sx={{ fontSize: 16, color: '#64748b' }} />
                                                <span>{job.location} · {job.workMode}</span>
                                            </Stack>
                                            <Stack direction="row" spacing={0.5} alignItems="center">
                                                <CalendarTodayOutlinedIcon sx={{ fontSize: 15, color: '#64748b' }} />
                                                <span>Apply by {formatDate(job.lastDateOfApplication)}</span>
                                            </Stack>
                                        </Stack>

                                        {job.skills?.length > 0 && (
                                            <Stack direction="row" spacing={0.75} flexWrap="wrap" useFlexGap mb={2}>
                                                {job.skills.slice(0, 3).map((skill, index) => (
                                                    <Chip
                                                        key={`${skill}-${index}`}
                                                        label={skill}
                                                        size="small"
                                                        sx={{ bgcolor: '#f1f5f9', color: '#334155', fontSize: '0.75rem', fontWeight: 500 }}
                                                    />
                                                ))}
                                            </Stack>
                                        )}

                                        <Box
                                            sx={{
                                                mt: 'auto',
                                                pt: 1.75,
                                                borderTop: '1px solid #f1f5f9',
                                                display: 'flex',
                                                flexDirection: { xs: 'column', sm: 'row' },
                                                justifyContent: 'space-between',
                                                alignItems: { xs: 'stretch', sm: 'center' },
                                                gap: 1.5,
                                            }}
                                        >
                                            <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                                                <Typography component="span" sx={{ fontSize: '0.72rem', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.04em', fontWeight: 600 }}>
                                                    Salary / stipend
                                                </Typography>
                                                <Typography component="strong" sx={{ fontSize: '0.92rem', color: '#059669', fontWeight: 700 }}>
                                                    {job.salaryRange || 'Competitive'}
                                                </Typography>
                                            </Box>

                                            <Button
                                                component={Link}
                                                to={`/jobs/${job.jobId || job._id}`}
                                                variant="contained"
                                                endIcon={<ArrowForwardRoundedIcon />}
                                                sx={{
                                                    borderRadius: 2.5,
                                                    textTransform: 'none',
                                                    fontWeight: 600,
                                                    background: 'linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%)',
                                                    boxShadow: '0 4px 12px rgba(37, 99, 235, 0.2)',
                                                }}
                                            >
                                                View details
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
