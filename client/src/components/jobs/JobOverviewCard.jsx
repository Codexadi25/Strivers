import React from 'react';
import { Link } from 'react-router-dom';
import {
  Alert,
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Divider,
  Stack,
  Typography,
} from '@mui/material';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutlined';
import LocationOnOutlinedIcon from '@mui/icons-material/LocationOnOutlined';
import WorkOutlineIcon from '@mui/icons-material/WorkOutlined';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import FormattedDescription from './FormattedDescription';

export default function JobOverviewCard({ job }) {
  const leftButtons = (job.extraButtons || []).filter((b) => b.placement !== 'right');

  return (
    <Card
      variant="outlined"
      sx={{
        bgcolor: '#ffffff',
        borderColor: '#e2e8f0',
        borderRadius: 4,
        boxShadow: '0 10px 30px rgba(15, 23, 42, 0.04)',
        overflow: 'hidden',
      }}
    >
      <Box sx={{ height: 4, background: 'linear-gradient(90deg, #2563eb, #38bdf8)' }} />
      <CardContent sx={{ p: { xs: 2.5, sm: 4 } }}>
        <Stack direction="row" spacing={2} alignItems="center" mb={2}>
          <Avatar
            src={job.companyLogo || undefined}
            variant="rounded"
            sx={{
              width: 52,
              height: 52,
              bgcolor: '#eff6ff',
              color: '#2563eb',
              fontWeight: 800,
              fontSize: '1.15rem',
              border: '1px solid #dbeafe',
              flexShrink: 0,
            }}
          >
            {(job.company || 'J').slice(0, 2).toUpperCase()}
          </Avatar>
          <Box sx={{ minWidth: 0 }}>
            <Typography
              variant="h5"
              fontWeight={800}
              sx={{ fontSize: { xs: '1.25rem', sm: '1.55rem' }, color: '#0f172a', lineHeight: 1.25 }}
            >
              {job.title}
            </Typography>
            <Typography variant="subtitle2" color="#2563eb" fontWeight={700} mt={0.25}>
              {job.company}
            </Typography>
          </Box>
        </Stack>

        <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap mb={2.5}>
          <Chip icon={<WorkOutlineIcon />} label={`${job.jobType} • ${job.workMode}`} size="small" color="primary" variant="outlined" />
          <Chip icon={<LocationOnOutlinedIcon />} label={job.location} size="small" variant="outlined" />
          <Chip label={job.experienceLevel} size="small" variant="outlined" />
        </Stack>

        <Divider sx={{ my: 2.5 }} />

        <Typography variant="h6" fontWeight={800} color="#0f172a" mb={2}>
          Role Overview & Details
        </Typography>

        {job.additionalNote && (
          <Alert
            severity="info"
            sx={{
              mb: 3,
              borderRadius: 2.5,
              bgcolor: '#eff6ff',
              border: '1px solid #bfdbfe',
              color: '#1e3a8a',
            }}
          >
            <Typography variant="body2" fontWeight={600}>
              Note: {job.additionalNote}
            </Typography>
          </Alert>
        )}

        {job.customDetails && job.customDetails.length > 0 && (
          <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap mb={2.5}>
            {job.customDetails.map((item, idx) => (
              <Chip
                key={idx}
                label={`${item.label}: ${item.value}`}
                size="small"
                sx={{ bgcolor: '#f1f5f9', color: '#1e293b', fontWeight: 600 }}
              />
            ))}
          </Stack>
        )}

        <FormattedDescription text={job.description} />

        {job.requirements && job.requirements.length > 0 && (
          <Box mt={3.5}>
            <Typography variant="subtitle1" fontWeight={800} mb={1.5} color="#0f172a">
              Key Requirements
            </Typography>
            <Stack spacing={1}>
              {job.requirements.map((reqItem, idx) => (
                <Stack key={idx} direction="row" spacing={1} alignItems="flex-start">
                  <CheckCircleOutlineIcon sx={{ fontSize: 18, color: '#2563eb', mt: 0.25 }} />
                  <Typography variant="body2" sx={{ color: '#334155', lineHeight: 1.6 }}>
                    {reqItem}
                  </Typography>
                </Stack>
              ))}
            </Stack>
          </Box>
        )}

        {job.skills && job.skills.length > 0 && (
          <Box mt={3.5} pt={2.5} sx={{ borderTop: '1px solid #f1f5f9' }}>
            <Typography variant="subtitle1" fontWeight={800} mb={1.5} color="#0f172a">
              Skills & Competencies
            </Typography>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
              {job.skills.map((skill, idx) => (
                <Chip
                  key={idx}
                  label={skill}
                  size="small"
                  sx={{
                    height: 'auto',
                    py: 0.5,
                    px: 0.5,
                    bgcolor: '#f8fafc',
                    color: '#1e293b',
                    border: '1px solid #e2e8f0',
                    borderRadius: 2,
                    fontWeight: 600,
                    maxWidth: '100%',
                    '& .MuiChip-label': {
                      whiteSpace: 'normal',
                      lineHeight: 1.4,
                    },
                  }}
                />
              ))}
            </Box>
          </Box>
        )}

        {job.extraSections && job.extraSections.length > 0 && (
          <Stack spacing={3} mt={3.5}>
            {job.extraSections.map((sec, idx) => (
              <Box key={idx} pt={2.5} sx={{ borderTop: '1px solid #f1f5f9' }}>
                <Typography variant="subtitle1" fontWeight={800} mb={1.25} color="#0f172a">
                  {sec.title}
                </Typography>
                <FormattedDescription text={sec.content} />
              </Box>
            ))}
          </Stack>
        )}

        {leftButtons.length > 0 && (
          <Stack direction="row" spacing={1.5} flexWrap="wrap" useFlexGap mt={3.5} pt={2.5} sx={{ borderTop: '1px solid #f1f5f9' }}>
            {leftButtons.map((btn, idx) => {
              const isExternal = /^https?:\/\//i.test(btn.url);
              return (
                <Button
                  key={idx}
                  component={isExternal ? 'a' : Link}
                  href={isExternal ? btn.url : undefined}
                  to={!isExternal ? btn.url : undefined}
                  target={isExternal ? '_blank' : undefined}
                  rel={isExternal ? 'noopener noreferrer' : undefined}
                  variant="outlined"
                  endIcon={isExternal ? <OpenInNewIcon sx={{ fontSize: 16 }} /> : undefined}
                  sx={{ borderRadius: 2.5, textTransform: 'none', fontWeight: 700 }}
                >
                  {btn.label}
                </Button>
              );
            })}
          </Stack>
        )}
      </CardContent>
    </Card>
  );
}
