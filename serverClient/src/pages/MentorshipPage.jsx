import React, { useState, useEffect } from 'react';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import Chip from '@mui/material/Chip';
import IconButton from '@mui/material/IconButton';
import Alert from '@mui/material/Alert';
import CircularProgress from '@mui/material/CircularProgress';
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';

import LiveTvIcon from '@mui/icons-material/LiveTv';
import SaveIcon from '@mui/icons-material/Save';
import AddIcon from '@mui/icons-material/Add';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutlined';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import RefreshIcon from '@mui/icons-material/Refresh';
import ScheduleOutlinedIcon from '@mui/icons-material/ScheduleOutlined';
import VideoLibraryOutlinedIcon from '@mui/icons-material/VideoLibraryOutlined';
import PlayCircleOutlineIcon from '@mui/icons-material/PlayCircleOutlined';

import { apiCall } from '../services/api';
import './MentorshipPage.css';

export default function MentorshipPage() {
  const [mentorship, setMentorship] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState(0); // 0: Live Agenda, 1: Weekly Timetable, 2: Recorded Archives, 3: Live Session Room
  const [statusMsg, setStatusMsg] = useState({ text: '', type: 'success' });

  // Dialog state for Recorded Archives
  const [recordModalOpen, setRecordModalOpen] = useState(false);
  const [editingRecordIdx, setEditingRecordIdx] = useState(null);
  const [recordForm, setRecordForm] = useState({
    title: '',
    duration: '1h 30m',
    recordedDate: '',
    mentor: '',
    thumbnail: '',
    recordingUrl: '',
    notesPdf: '#',
  });

  const showStatus = (text, type = 'success') => {
    setStatusMsg({ text, type });
    setTimeout(() => setStatusMsg({ text: '', type: 'success' }), 5000);
  };

  const loadMentorship = async () => {
    setLoading(true);
    try {
      const res = await apiCall('/mentorship');
      if (res && res.mentorship) {
        setMentorship(res.mentorship);
      }
    } catch (err) {
      showStatus(`Failed to load mentorship schedule: ${err.message}`, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMentorship();
  }, []);

  const handleSaveMentorship = async () => {
    if (!mentorship) return;
    setSaving(true);
    try {
      await apiCall('/mentorship', {
        method: 'PUT',
        body: JSON.stringify(mentorship),
      });
      showStatus('✓ Live Mentorship Schedule, Agendas & Archives synced to MongoDB!');
      await loadMentorship();
    } catch (err) {
      showStatus(`Save failed: ${err.message}`, 'error');
    } finally {
      setSaving(false);
    }
  };

  // Agenda items helpers (Image 2 - Left Half)
  const handleAddAgendaItem = () => {
    const nextSession = mentorship.nextSession || {};
    const agenda = Array.isArray(nextSession.agenda) ? [...nextSession.agenda] : [];
    agenda.push({
      time: '11:00 - 11:45 AM',
      topic: 'Live ATS Resume Review: Roasting real student resumes & fixing 6 common red flags.',
    });
    setMentorship({
      ...mentorship,
      nextSession: { ...nextSession, agenda },
    });
  };

  const handleUpdateAgendaItem = (idx, field, val) => {
    const nextSession = mentorship.nextSession || {};
    const agenda = Array.isArray(nextSession.agenda) ? [...nextSession.agenda] : [];
    agenda[idx] = { ...agenda[idx], [field]: val };
    setMentorship({
      ...mentorship,
      nextSession: { ...nextSession, agenda },
    });
  };

  const handleRemoveAgendaItem = (idx) => {
    const nextSession = mentorship.nextSession || {};
    const agenda = Array.isArray(nextSession.agenda) ? [...nextSession.agenda] : [];
    agenda.splice(idx, 1);
    setMentorship({
      ...mentorship,
      nextSession: { ...nextSession, agenda },
    });
  };

  // Weekly timetable helpers (Image 2 - Right Half)
  const handleAddWeeklyItem = () => {
    const weeklySchedule = Array.isArray(mentorship.weeklySchedule) ? [...mentorship.weeklySchedule] : [];
    weeklySchedule.push({
      day: 'Tuesday',
      time: '8:00 PM - 9:30 PM IST',
      title: 'System Design & High-Concurrency Architecture',
      mentor: 'Alex Morgan',
    });
    setMentorship({
      ...mentorship,
      weeklySchedule,
    });
  };

  const handleUpdateWeeklyItem = (idx, field, val) => {
    const weeklySchedule = Array.isArray(mentorship.weeklySchedule) ? [...mentorship.weeklySchedule] : [];
    weeklySchedule[idx] = { ...weeklySchedule[idx], [field]: val };
    setMentorship({
      ...mentorship,
      weeklySchedule,
    });
  };

  const handleRemoveWeeklyItem = (idx) => {
    const weeklySchedule = Array.isArray(mentorship.weeklySchedule) ? [...mentorship.weeklySchedule] : [];
    weeklySchedule.splice(idx, 1);
    setMentorship({
      ...mentorship,
      weeklySchedule,
    });
  };

  // Recorded Sessions helpers (Image 2 - Bottom Block)
  const handleOpenRecordModal = (rec, idx) => {
    if (rec !== null && idx !== undefined) {
      setEditingRecordIdx(idx);
      setRecordForm({
        title: rec.title || '',
        duration: rec.duration || '1h 30m',
        recordedDate: rec.recordedDate || '',
        mentor: rec.mentor || '',
        thumbnail: rec.thumbnail || '',
        recordingUrl: rec.recordingUrl || '',
        notesPdf: rec.notesPdf || '#',
      });
    } else {
      setEditingRecordIdx(null);
      setRecordForm({
        title: 'Mastering Sliding Window & Two Pointers in 90 Minutes',
        duration: '1h 34m',
        recordedDate: 'Oct 14, 2026',
        mentor: 'Priya Sharma (Zomato)',
        thumbnail: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=480&auto=format&fit=crop&q=80',
        recordingUrl: 'https://www.youtube.com/watch?v=9kdXnVMCfsc',
        notesPdf: '#',
      });
    }
    setRecordModalOpen(true);
  };

  const handleSaveRecord = (e) => {
    e.preventDefault();
    const records = Array.isArray(mentorship.recordedSessions) ? [...mentorship.recordedSessions] : [];
    const item = {
      ...recordForm,
      id: editingRecordIdx !== null && records[editingRecordIdx]?.id ? records[editingRecordIdx].id : `rec-${Date.now()}`,
    };
    if (editingRecordIdx !== null) {
      records[editingRecordIdx] = item;
    } else {
      records.unshift(item);
    }
    setMentorship({
      ...mentorship,
      recordedSessions: records,
    });
    setRecordModalOpen(false);
  };

  const handleRemoveRecord = (idx) => {
    if (!window.confirm('Remove this recorded archive session?')) return;
    const records = Array.isArray(mentorship.recordedSessions) ? [...mentorship.recordedSessions] : [];
    records.splice(idx, 1);
    setMentorship({
      ...mentorship,
      recordedSessions: records,
    });
  };

  return (
    <div className="mentorship-page-root">
      {/* Top Header */}
      <div className="mentorship-page-header">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
            <LiveTvIcon sx={{ color: '#2563EB', fontSize: 26 }} />
            <h2 className="mentorship-page-title">Live Mentorship &amp; Archives Hub</h2>
            <Chip size="small" label="CLIENT /PRACTICE SYNC" color="info" sx={{ fontWeight: 700 }} />
          </div>
          <p className="mentorship-page-subtitle">
            Manage the Masterclass Live Agenda, Weekly Timetable, and Recorded Cohort Archives shown on the Practice page.
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <Button
            variant="outlined"
            size="small"
            startIcon={<RefreshIcon />}
            onClick={() => loadMentorship()}
            disabled={loading}
          >
            Refresh
          </Button>
          <Button
            variant="contained"
            color="primary"
            startIcon={saving ? <CircularProgress size={16} color="inherit" /> : <SaveIcon />}
            onClick={handleSaveMentorship}
            disabled={saving || !mentorship}
          >
            {saving ? 'Syncing...' : 'Save & Sync Mentorship'}
          </Button>
        </div>
      </div>

      {statusMsg.text && (
        <Alert severity={statusMsg.type || 'success'} sx={{ mb: 2, borderRadius: 2 }}>
          {statusMsg.text}
        </Alert>
      )}

      {loading || !mentorship ? (
        <div style={{ padding: 60, textAlign: 'center', color: '#64748B' }}>
          <CircularProgress size={32} />
          <p style={{ marginTop: 12 }}>Loading mentorship schedule...</p>
        </div>
      ) : (
        <Paper elevation={0} className="mentorship-paper">
          <Tabs
            value={activeTab}
            onChange={(_, v) => setActiveTab(v)}
            sx={{ borderBottom: '1px solid #E2E8F0', background: '#F8FAFC', px: 2 }}
          >
            <Tab label="1. Masterclass Live Agenda" />
            <Tab label="2. Weekly Live Timetable" />
            <Tab label="3. Recorded Archives" />
            <Tab label="4. Live Room & Venue" />
          </Tabs>

          <div style={{ padding: '24px' }}>
            {/* TAB 0: MASTERCLASS LIVE AGENDA */}
            {activeTab === 0 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div>
                    <Typography variant="subtitle1" sx={{ fontWeight: 800, color: '#0F172A' }}>
                      Masterclass Live Agenda ({(mentorship.nextSession?.agenda || []).length} Items)
                    </Typography>
                    <span style={{ fontSize: '0.84rem', color: '#64748B' }}>
                      Rendered in the &ldquo;Masterclass Live Agenda&rdquo; card on the student practice mentorship tab.
                    </span>
                  </div>
                  <Button
                    size="small"
                    variant="contained"
                    startIcon={<AddIcon />}
                    onClick={handleAddAgendaItem}
                  >
                    + Add Agenda Item
                  </Button>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {(mentorship.nextSession?.agenda || []).map((item, idx) => (
                    <div key={idx} className="agenda-edit-row">
                      <div style={{ display: 'grid', gridTemplateColumns: '180px 1fr', gap: 12, flex: 1 }}>
                        <TextField
                          label="Time Window"
                          size="small"
                          value={item.time || ''}
                          onChange={(e) => handleUpdateAgendaItem(idx, 'time', e.target.value)}
                          placeholder="11:00 - 11:45 AM"
                        />
                        <TextField
                          label="Topic & Deliverable"
                          size="small"
                          value={item.topic || ''}
                          onChange={(e) => handleUpdateAgendaItem(idx, 'topic', e.target.value)}
                          placeholder="Live ATS Resume Review: Roasting real student resumes"
                        />
                      </div>
                      <IconButton
                        color="error"
                        size="small"
                        onClick={() => handleRemoveAgendaItem(idx)}
                        title="Remove agenda item"
                      >
                        <DeleteOutlineIcon fontSize="small" />
                      </IconButton>
                    </div>
                  ))}
                  {(mentorship.nextSession?.agenda || []).length === 0 && (
                    <div className="empty-sub-block">
                      No agenda items configured. Click &ldquo;+ Add Agenda Item&rdquo; above.
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* TAB 1: WEEKLY LIVE TIMETABLE */}
            {activeTab === 1 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div>
                    <Typography variant="subtitle1" sx={{ fontWeight: 800, color: '#0F172A' }}>
                      Weekly Live Timetable ({(mentorship.weeklySchedule || []).length} Scheduled Sessions)
                    </Typography>
                    <span style={{ fontSize: '0.84rem', color: '#64748B' }}>
                      Rendered in the &ldquo;Weekly Live Timetable&rdquo; card on the student mentorship tab.
                    </span>
                  </div>
                  <Button
                    size="small"
                    variant="contained"
                    startIcon={<AddIcon />}
                    onClick={handleAddWeeklyItem}
                  >
                    + Add Weekly Session
                  </Button>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {(mentorship.weeklySchedule || []).map((slot, idx) => (
                    <div key={idx} className="agenda-edit-row">
                      <div style={{ display: 'grid', gridTemplateColumns: '130px 180px 1fr 180px', gap: 10, flex: 1 }}>
                        <TextField
                          label="Day"
                          size="small"
                          value={slot.day || ''}
                          onChange={(e) => handleUpdateWeeklyItem(idx, 'day', e.target.value)}
                          placeholder="Tuesday"
                        />
                        <TextField
                          label="Time"
                          size="small"
                          value={slot.time || ''}
                          onChange={(e) => handleUpdateWeeklyItem(idx, 'time', e.target.value)}
                          placeholder="8:00 PM - 9:30 PM IST"
                        />
                        <TextField
                          label="Session Subject"
                          size="small"
                          value={slot.title || ''}
                          onChange={(e) => handleUpdateWeeklyItem(idx, 'title', e.target.value)}
                          placeholder="System Design & High-Concurrency Architecture"
                        />
                        <TextField
                          label="Assigned Mentor"
                          size="small"
                          value={slot.mentor || ''}
                          onChange={(e) => handleUpdateWeeklyItem(idx, 'mentor', e.target.value)}
                          placeholder="Alex Morgan"
                        />
                      </div>
                      <IconButton
                        color="error"
                        size="small"
                        onClick={() => handleRemoveWeeklyItem(idx)}
                        title="Remove session"
                      >
                        <DeleteOutlineIcon fontSize="small" />
                      </IconButton>
                    </div>
                  ))}
                  {(mentorship.weeklySchedule || []).length === 0 && (
                    <div className="empty-sub-block">
                      No weekly sessions configured. Click &ldquo;+ Add Weekly Session&rdquo; above.
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* TAB 2: RECORDED ARCHIVES */}
            {activeTab === 2 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div>
                    <Typography variant="subtitle1" sx={{ fontWeight: 800, color: '#0F172A' }}>
                      Recorded Mentorship Cohorts &amp; Masterclass Archives ({(mentorship.recordedSessions || []).length})
                    </Typography>
                    <span style={{ fontSize: '0.84rem', color: '#64748B' }}>
                      Powers the bottom card grid on the mentorship page where students can watch past high-yield replays.
                    </span>
                  </div>
                  <Button
                    size="small"
                    variant="contained"
                    startIcon={<AddIcon />}
                    onClick={() => handleOpenRecordModal(null)}
                  >
                    + Add Replay Archive
                  </Button>
                </div>

                <div className="archives-grid">
                  {(mentorship.recordedSessions || []).map((rec, rIdx) => (
                    <div key={rec.id || rIdx} className="archive-card">
                      <div className="archive-thumb-wrap">
                        <img
                          src={rec.thumbnail || 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=480&auto=format&fit=crop&q=80'}
                          alt={rec.title}
                          className="archive-thumb-img"
                        />
                        <span className="archive-duration-pill">{rec.duration || '1h'}</span>
                      </div>

                      <div style={{ padding: '12px 14px', flex: 1, display: 'flex', flexDirection: 'column' }}>
                        <span style={{ fontSize: '0.74rem', color: '#64748B', fontWeight: 600 }}>
                          {rec.recordedDate} • {rec.mentor}
                        </span>
                        <h4 style={{ margin: '4px 0 10px', fontSize: '0.94rem', fontWeight: 800, color: '#0F172A', flex: 1 }}>
                          {rec.title}
                        </h4>

                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', pt: 1 }}>
                          <span style={{ fontSize: '0.75rem', color: '#2563EB', fontWeight: 700, textDecoration: 'underline' }}>
                            {rec.recordingUrl ? 'Replay Link Configured' : 'No URL'}
                          </span>
                          <div style={{ display: 'flex', gap: 4 }}>
                            <IconButton size="small" color="primary" onClick={() => handleOpenRecordModal(rec, rIdx)}>
                              <EditOutlinedIcon fontSize="small" />
                            </IconButton>
                            <IconButton size="small" color="error" onClick={() => handleRemoveRecord(rIdx)}>
                              <DeleteOutlineIcon fontSize="small" />
                            </IconButton>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                  {(mentorship.recordedSessions || []).length === 0 && (
                    <div className="empty-sub-block" style={{ gridColumn: '1 / -1' }}>
                      No recorded archives listed. Click &ldquo;+ Add Replay Archive&rdquo; above.
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* TAB 3: LIVE ROOM & VENUE */}
            {activeTab === 3 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16, maxWidth: 680 }}>
                <Typography variant="subtitle1" sx={{ fontWeight: 800, color: '#0F172A' }}>
                  Next Live Mentorship Session Headline &amp; Links
                </Typography>

                <TextField
                  label="Hero Session Headline"
                  size="small"
                  value={mentorship.nextSession?.title || ''}
                  onChange={(e) =>
                    setMentorship({
                      ...mentorship,
                      nextSession: { ...(mentorship.nextSession || {}), title: e.target.value },
                    })
                  }
                />

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                  <TextField
                    label="Schedule String"
                    size="small"
                    value={mentorship.nextSession?.date || ''}
                    onChange={(e) =>
                      setMentorship({
                        ...mentorship,
                        nextSession: { ...(mentorship.nextSession || {}), date: e.target.value },
                      })
                    }
                    placeholder="Sunday, 11:00 AM IST"
                  />
                  <TextField
                    label="Scheduled Date ISO"
                    size="small"
                    value={mentorship.nextSession?.scheduledDateIso || ''}
                    onChange={(e) =>
                      setMentorship({
                        ...mentorship,
                        nextSession: { ...(mentorship.nextSession || {}), scheduledDateIso: e.target.value },
                      })
                    }
                    placeholder="2026-11-29T11:00:00+05:30"
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 14 }}>
                  <TextField
                    label="Google Meet URL"
                    size="small"
                    value={mentorship.nextSession?.meetUrl || ''}
                    onChange={(e) =>
                      setMentorship({
                        ...mentorship,
                        nextSession: { ...(mentorship.nextSession || {}), meetUrl: e.target.value },
                      })
                    }
                  />
                  <TextField
                    label="Room Passcode"
                    size="small"
                    value={mentorship.nextSession?.roomCode || ''}
                    onChange={(e) =>
                      setMentorship({
                        ...mentorship,
                        nextSession: { ...(mentorship.nextSession || {}), roomCode: e.target.value },
                      })
                    }
                  />
                </div>
              </div>
            )}
          </div>
        </Paper>
      )}

      {/* DIALOG: Add/Edit Recorded Archive Session */}
      <Dialog open={recordModalOpen} onClose={() => setRecordModalOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 800 }}>
          {editingRecordIdx !== null ? 'Edit Replay Archive' : 'Add New Replay Archive'}
        </DialogTitle>
        <form onSubmit={handleSaveRecord}>
          <DialogContent dividers className="dialog-stack">
            <TextField
              label="Session Title"
              size="small"
              required
              value={recordForm.title}
              onChange={(e) => setRecordForm({ ...recordForm, title: e.target.value })}
              placeholder="e.g. Mastering Sliding Window in 90 Minutes"
            />
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <TextField
                label="Duration Label"
                size="small"
                value={recordForm.duration}
                onChange={(e) => setRecordForm({ ...recordForm, duration: e.target.value })}
                placeholder="1h 34m"
              />
              <TextField
                label="Date String"
                size="small"
                value={recordForm.recordedDate}
                onChange={(e) => setRecordForm({ ...recordForm, recordedDate: e.target.value })}
                placeholder="Oct 14, 2026"
              />
            </div>
            <TextField
              label="Mentor & Company"
              size="small"
              value={recordForm.mentor}
              onChange={(e) => setRecordForm({ ...recordForm, mentor: e.target.value })}
              placeholder="Priya Sharma (Zomato)"
            />
            <TextField
              label="Thumbnail Image URL"
              size="small"
              value={recordForm.thumbnail}
              onChange={(e) => setRecordForm({ ...recordForm, thumbnail: e.target.value })}
              placeholder="https://images.unsplash.com/..."
            />
            <TextField
              label="Video / Replay URL"
              size="small"
              value={recordForm.recordingUrl}
              onChange={(e) => setRecordForm({ ...recordForm, recordingUrl: e.target.value })}
              placeholder="https://www.youtube.com/watch?v=..."
            />
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setRecordModalOpen(false)}>Cancel</Button>
            <Button type="submit" variant="contained">
              Save Archive Session
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </div>
  );
}
