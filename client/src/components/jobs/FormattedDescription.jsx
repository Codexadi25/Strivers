import React from 'react';
import { Box, Chip, Stack, Typography } from '@mui/material';
import AutoAwesomeOutlinedIcon from '@mui/icons-material/AutoAwesomeOutlined';

export function renderInline(text) {
  const parts = String(text).split(/(\*\*[^*]+\*\*|https?:\/\/[^\s]+)/g);
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <Box component="strong" key={i} sx={{ color: '#0f172a', fontWeight: 700 }}>
          {part.slice(2, -2)}
        </Box>
      );
    }
    if (/^https?:\/\//.test(part)) {
      return (
        <a
          key={i}
          href={part}
          target="_blank"
          rel="noopener noreferrer"
          style={{ color: '#2563eb', textDecoration: 'underline', wordBreak: 'break-all' }}
        >
          {part}
        </a>
      );
    }
    return part;
  });
}

export default function FormattedDescription({ text }) {
  if (!text) return null;
  const lines = String(text).split(/\r?\n/);

  return (
    <Stack spacing={1.1}>
      {lines.map((rawLine, idx) => {
        const line = rawLine.trim();
        if (!line) return <Box key={idx} sx={{ height: 4 }} />;

        const badgeMatch = line.match(/^<badge>(.*?)<\/badge>$/i);
        if (badgeMatch) {
          return (
            <Box key={idx} sx={{ py: 0.5 }}>
              <Chip
                icon={<AutoAwesomeOutlinedIcon sx={{ fontSize: 15 }} />}
                label={badgeMatch[1].trim()}
                size="small"
                sx={{
                  bgcolor: '#eff6ff',
                  color: '#1d4ed8',
                  fontWeight: 700,
                  border: '1px solid #bfdbfe',
                }}
              />
            </Box>
          );
        }

        if (/^#{1,3}\s+/.test(line)) {
          const headingText = line.replace(/^#{1,3}\s+/, '');
          const isH1 = line.startsWith('# ');
          return (
            <Typography
              key={idx}
              variant={isH1 ? 'h6' : 'subtitle1'}
              fontWeight={800}
              sx={{
                color: '#0f172a',
                pt: idx === 0 ? 0 : 1.75,
                pb: 0.5,
                borderBottom: '1px solid #f1f5f9',
                letterSpacing: '-0.01em',
              }}
            >
              {renderInline(headingText)}
            </Typography>
          );
        }

        if (/^[-*•]\s+/.test(line)) {
          const content = line.replace(/^[-*•]\s+/, '');
          return (
            <Stack key={idx} direction="row" alignItems="flex-start" sx={{ pl: 0.5, mb: 2 }}>
              <Box
                sx={{
                  width: 6,
                  height: 6,
                  borderRadius: '50%',
                  bgcolor: '#3b82f6',
                  mt: 1,
                  flexShrink: 0,
                  mx:1
                }}
              />
              <Typography variant="body2" sx={{ color: '#334155', lineHeight: 1.7 }}>
                {renderInline(content)}
              </Typography>
            </Stack>
          );
        }

        const numMatch = line.match(/^(\d+\.)\s+(.*)$/);
        if (numMatch) {
          return (
            <Stack key={idx} direction="row" spacing={1.25} alignItems="flex-start" sx={{ pl: 0.5 }}>
              <Typography variant="body2" fontWeight={700} sx={{ color: '#2563eb', minWidth: 20 }}>
                {numMatch[1]}
              </Typography>
              <Typography variant="body2" sx={{ color: '#334155', lineHeight: 1.7, mb: 1}}>
                {renderInline(numMatch[2])}
              </Typography>
            </Stack>
          );
        }

        return (
          <Typography key={idx} variant="body2" sx={{ color: '#334155', lineHeight: 1.75 }}>
            {renderInline(line)}
          </Typography>
        );
      })}
    </Stack>
  );
}
