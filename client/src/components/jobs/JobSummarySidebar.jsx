import React from 'react';
import { Link } from 'react-router-dom';
import {
  Box,
  Button,
  Card,
  CardContent,
  Divider,
  Stack,
  Typography,
} from '@mui/material';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import EmailOutlinedIcon from '@mui/icons-material/EmailOutlined';
import PhoneOutlinedIcon from '@mui/icons-material/PhoneOutlined';
import PersonOutlineIcon from '@mui/icons-material/PersonOutlined';
import CalendarTodayOutlinedIcon from '@mui/icons-material/CalendarTodayOutlined';
import SchoolOutlinedIcon from '@mui/icons-material/SchoolOutlined';

const DEFAULT_ADDITIONAL_LINKS = [
  { label: 'WhatsApp Jobs Group', url: 'https://whatsapp.com/channel/0029Vb5v123' },
  { label: 'Instagram', url: 'https://www.instagram.com/strivers.tech/' },
];

export default function JobSummarySidebar({ job, applyConfig, formatDate }) {
  const hasHrContact =
    job?.hrContact && (job.hrContact.name || job.hrContact.email || job.hrContact.phone);
  const additionalLinks =
    job?.additionalLinks && job.additionalLinks.length > 0
      ? job.additionalLinks
      : DEFAULT_ADDITIONAL_LINKS;
  const rightButtons = (job?.extraButtons || []).filter((b) => b.placement === 'right');
  const prepLabel = job?.interviewPrep?.label || 'Interview Preparation';
  const prepUrl = job?.interviewPrep?.url || '/practice';
  const isPrepExternal = /^https?:\/\//i.test(prepUrl);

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
      <CardContent sx={{ p: { xs: 2.5, sm: 3 } }}>
        <Typography variant="overline" color="#64748b" fontWeight={700} letterSpacing="0.06em">
          SALARY / COMPENSATION
        </Typography>
        <Typography variant="h5" fontWeight={800} color="#059669" mb={2}>
          {job.salaryRange || 'Competitive'}
        </Typography>

        {applyConfig && (
          <Button
            fullWidth
            variant="contained"
            size="large"
            href={applyConfig.href}
            target={applyConfig.external ? '_blank' : undefined}
            rel={applyConfig.external ? 'noopener noreferrer' : undefined}
            endIcon={applyConfig.icon}
            sx={{
              py: 1.3,
              mb: 2.25,
              fontWeight: 700,
              borderRadius: 2.5,
              textTransform: 'none',
              background: 'linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%)',
              boxShadow: '0 6px 18px rgba(37, 99, 235, 0.25)',
            }}
          >
            {applyConfig.label}
          </Button>
        )}

        <Stack spacing={1.25} sx={{ fontSize: '0.85rem', color: '#475569' }}>
          <Stack direction="row" justifyContent="space-between" alignItems="center">
            <Stack direction="row" spacing={0.75} alignItems="center">
              <CalendarTodayOutlinedIcon sx={{ fontSize: 16, color: '#64748b' }} />
              <span>Posted</span>
            </Stack>
            <strong style={{ color: '#0f172a' }}>{formatDate(job.postDate)}</strong>
          </Stack>
          <Stack direction="row" justifyContent="space-between" alignItems="center">
            <Stack direction="row" spacing={0.75} alignItems="center">
              <CalendarTodayOutlinedIcon sx={{ fontSize: 16, color: '#64748b' }} />
              <span>Apply By</span>
            </Stack>
            <strong style={{ color: '#d97706' }}>{formatDate(job.lastDateOfApplication)}</strong>
          </Stack>
        </Stack>

        {hasHrContact && (
          <>
            <Divider sx={{ my: 2 }} />
            <Typography variant="subtitle2" fontWeight={800} mb={1} color="#0f172a">
              HR Contact Details
            </Typography>
            <Stack spacing={1} sx={{ fontSize: '0.84rem', color: '#334155' }}>
              {job.hrContact.name && (
                <Stack direction="row" spacing={1} alignItems="center">
                  <PersonOutlineIcon sx={{ fontSize: 16, color: '#64748b' }} />
                  <span>{job.hrContact.name}</span>
                </Stack>
              )}
              {job.hrContact.email && (
                <Stack direction="row" spacing={1} alignItems="center">
                  <EmailOutlinedIcon sx={{ fontSize: 16, color: '#64748b' }} />
                  <a href={`mailto:${job.hrContact.email}`} style={{ color: '#2563eb', textDecoration: 'none', wordBreak: 'break-all' }}>
                    {job.hrContact.email}
                  </a>
                </Stack>
              )}
              {job.hrContact.phone && (
                <Stack direction="row" spacing={1} alignItems="center">
                  <PhoneOutlinedIcon sx={{ fontSize: 16, color: '#64748b' }} />
                  <a href={`tel:${job.hrContact.phone}`} style={{ color: '#2563eb', textDecoration: 'none' }}>
                    {job.hrContact.phone}
                  </a>
                </Stack>
              )}
            </Stack>
          </>
        )}

        <Divider sx={{ my: 2 }} />
        <Typography variant="subtitle2" fontWeight={800} mb={1.25} color="#0f172a">
          Additional Links
        </Typography>
        <Stack spacing={1}>
          {additionalLinks.map((lnk, idx) => (
            <Button
              key={idx}
              variant="outlined"
              size="small"
              href={lnk.url}
              target="_blank"
              rel="noopener noreferrer"
              endIcon={<OpenInNewIcon sx={{ fontSize: 15 }} />}
              sx={{
                justifyContent: 'space-between',
                borderRadius: 2,
                textTransform: 'none',
                fontWeight: 600,
                color: '#1e293b',
                borderColor: '#cbd5e1',
              }}
            >
              {lnk.label}
            </Button>
          ))}
        </Stack>

        {rightButtons.length > 0 && (
          <Stack spacing={1} mt={1.5}>
            {rightButtons.map((btn, idx) => {
              const isExternal = /^https?:\/\//i.test(btn.url);
              return (
                <Button
                  key={idx}
                  fullWidth
                  component={isExternal ? 'a' : Link}
                  href={isExternal ? btn.url : undefined}
                  to={!isExternal ? btn.url : undefined}
                  target={isExternal ? '_blank' : undefined}
                  rel={isExternal ? 'noopener noreferrer' : undefined}
                  variant="outlined"
                  size="small"
                  endIcon={isExternal ? <OpenInNewIcon sx={{ fontSize: 15 }} /> : undefined}
                  sx={{ borderRadius: 2, textTransform: 'none', fontWeight: 600 }}
                >
                  {btn.label}
                </Button>
              );
            })}
          </Stack>
        )}

        <Divider sx={{ my: 2 }} />
        <Button
          fullWidth
          component={isPrepExternal ? 'a' : Link}
          href={isPrepExternal ? prepUrl : undefined}
          to={!isPrepExternal ? prepUrl : undefined}
          target={isPrepExternal ? '_blank' : undefined}
          rel={isPrepExternal ? 'noopener noreferrer' : undefined}
          variant="outlined"
          startIcon={<SchoolOutlinedIcon />}
          sx={{
            borderRadius: 2.5,
            textTransform: 'none',
            fontWeight: 700,
            borderColor: '#2563eb',
            color: '#2563eb',
            py: 1,
          }}
        >
          {prepLabel}
        </Button>
      </CardContent>
    </Card>
  );
}
