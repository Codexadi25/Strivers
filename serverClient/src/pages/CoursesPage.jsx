import React, { useState, useEffect } from 'react';
import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import MenuItem from '@mui/material/MenuItem';
import Chip from '@mui/material/Chip';
import IconButton from '@mui/material/IconButton';
import Alert from '@mui/material/Alert';
import CircularProgress from '@mui/material/CircularProgress';
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import Card from '@mui/material/Card';
import Switch from '@mui/material/Switch';
import FormControlLabel from '@mui/material/FormControlLabel';
import Tooltip from '@mui/material/Tooltip';
import Divider from '@mui/material/Divider';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';

import SchoolIcon from '@mui/icons-material/School';
import SaveIcon from '@mui/icons-material/Save';
import AddIcon from '@mui/icons-material/Add';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutlined';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import VideocamOutlinedIcon from '@mui/icons-material/VideocamOutlined';
import MenuBookOutlinedIcon from '@mui/icons-material/MenuBookOutlined';
import RefreshIcon from '@mui/icons-material/Refresh';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutlined';
import ScheduleOutlinedIcon from '@mui/icons-material/ScheduleOutlined';
import PeopleOutlineIcon from '@mui/icons-material/PeopleOutlined';
import PictureAsPdfOutlinedIcon from '@mui/icons-material/PictureAsPdfOutlined';
import CodeOutlinedIcon from '@mui/icons-material/CodeOutlined';
import DescriptionOutlinedIcon from '@mui/icons-material/DescriptionOutlined';

import { apiCall } from '../services/api';
import './CoursesPage.css';

export default function CoursesPage() {
  const [courses, setCourses] = useState([]);
  const [selectedCourseId, setSelectedCourseId] = useState('');
  const [activeCourse, setActiveCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState({ text: '', type: 'success' });
  const [courseTab, setCourseTab] = useState(0); // 0: Overview & Pricing, 1: Live Room & Meeting, 2: What You Will Learn, 3: Curriculum & Modules, 4: Mentors, 5: Timing Slots & Agenda, 6: Study Materials

  // Dialog states for Slots & Materials & Modules
  const [slotModalOpen, setSlotModalOpen] = useState(false);
  const [editingSlot, setEditingSlot] = useState(null);
  const [slotForm, setSlotForm] = useState({
    slotId: '',
    title: '',
    date: '',
    startTime: '11:00 AM',
    endTime: '01:30 PM',
    timezone: 'IST',
    mentorName: '',
    mentorRole: '',
    capacity: 150,
    isActive: true,
    agendaText: '',
  });

  const [materialModalOpen, setMaterialModalOpen] = useState(false);
  const [editingMaterial, setEditingMaterial] = useState(null);
  const [materialForm, setMaterialForm] = useState({
    materialId: '',
    title: '',
    description: '',
    fileType: 'html',
    content: '',
  });

  const [newCourseModalOpen, setNewCourseModalOpen] = useState(false);
  const [newCourseForm, setNewCourseForm] = useState({
    productId: '',
    title: '',
    price: 74,
    category: 'masterclass',
    description: '',
  });

  const showStatus = (text, type = 'success') => {
    setStatusMsg({ text, type });
    setTimeout(() => setStatusMsg({ text: '', type: 'success' }), 5000);
  };

  const loadCourses = async (preferredId) => {
    setLoading(true);
    try {
      const res = await apiCall('/courses');
      if (res && res.courses && Array.isArray(res.courses)) {
        setCourses(res.courses);
        const targetId = preferredId || selectedCourseId || res.courses[0]?.productId || 'masterclass';
        const found = res.courses.find((c) => (c.productId || c._id) === targetId) || res.courses[0];
        if (found) {
          setSelectedCourseId(found.productId || found._id);
          setActiveCourse(JSON.parse(JSON.stringify(found)));
        }
      }
    } catch (err) {
      showStatus(`Error loading courses: ${err.message}`, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCourses();
  }, []);

  const handleSelectCourse = (productId) => {
    setSelectedCourseId(productId);
    const found = courses.find((c) => (c.productId || c._id) === productId);
    if (found) {
      setActiveCourse(JSON.parse(JSON.stringify(found)));
    }
  };

  const handleSaveCourse = async () => {
    if (!activeCourse) return;
    setSaving(true);
    try {
      const pid = activeCourse.productId || selectedCourseId;
      const res = await apiCall(`/courses/${encodeURIComponent(pid)}`, {
        method: 'PUT',
        body: JSON.stringify(activeCourse),
      });
      if (res && res.course) {
        showStatus(`✓ Changes saved successfully for "${activeCourse.title}"!`);
        await loadCourses(pid);
      } else {
        showStatus('✓ Course updated successfully!');
      }
    } catch (err) {
      showStatus(`Save failed: ${err.message}`, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleCreateCourse = async (e) => {
    e.preventDefault();
    if (!newCourseForm.productId || !newCourseForm.title) return;
    try {
      const cleanId = newCourseForm.productId.trim().toLowerCase().replace(/[^a-z0-9_]/g, '_');
      await apiCall('/courses', {
        method: 'POST',
        body: JSON.stringify({
          ...newCourseForm,
          productId: cleanId,
          priceInPaise: Math.round(Number(newCourseForm.price) * 100),
          isActive: true,
        }),
      });
      showStatus(`✓ Course "${newCourseForm.title}" created successfully!`);
      setNewCourseModalOpen(false);
      setNewCourseForm({ productId: '', title: '', price: 74, category: 'masterclass', description: '' });
      await loadCourses(cleanId);
    } catch (err) {
      showStatus(`Creation failed: ${err.message}`, 'error');
    }
  };

  // 1. What You Will Learn helpers
  const handleAddLearnItem = () => {
    const list = Array.isArray(activeCourse.whatYouWillLearn) ? [...activeCourse.whatYouWillLearn] : [];
    setActiveCourse({ ...activeCourse, whatYouWillLearn: [...list, 'New learning objective'] });
  };

  const handleUpdateLearnItem = (idx, text) => {
    const list = Array.isArray(activeCourse.whatYouWillLearn) ? [...activeCourse.whatYouWillLearn] : [];
    list[idx] = text;
    setActiveCourse({ ...activeCourse, whatYouWillLearn: list });
  };

  const handleRemoveLearnItem = (idx) => {
    const list = Array.isArray(activeCourse.whatYouWillLearn) ? [...activeCourse.whatYouWillLearn] : [];
    list.splice(idx, 1);
    setActiveCourse({ ...activeCourse, whatYouWillLearn: list });
  };

  // 2. Curriculum & Modules helpers
  const handleAddModule = () => {
    const curr = Array.isArray(activeCourse.curriculum) ? [...activeCourse.curriculum] : [];
    curr.push({
      moduleTitle: `Module ${curr.length + 1}: New Topic`,
      duration: 'Week 1 • 45 Mins',
      lessons: ['Core concept breakdown', 'Interactive practical exercise'],
    });
    setActiveCourse({ ...activeCourse, curriculum: curr });
  };

  const handleUpdateModule = (modIdx, field, val) => {
    const curr = Array.isArray(activeCourse.curriculum) ? [...activeCourse.curriculum] : [];
    curr[modIdx] = { ...curr[modIdx], [field]: val };
    setActiveCourse({ ...activeCourse, curriculum: curr });
  };

  const handleAddLesson = (modIdx) => {
    const curr = Array.isArray(activeCourse.curriculum) ? [...activeCourse.curriculum] : [];
    const lessons = Array.isArray(curr[modIdx].lessons) ? [...curr[modIdx].lessons] : [];
    lessons.push('New lesson topic');
    curr[modIdx].lessons = lessons;
    setActiveCourse({ ...activeCourse, curriculum: curr });
  };

  const handleUpdateLesson = (modIdx, lessonIdx, val) => {
    const curr = Array.isArray(activeCourse.curriculum) ? [...activeCourse.curriculum] : [];
    const lessons = Array.isArray(curr[modIdx].lessons) ? [...curr[modIdx].lessons] : [];
    lessons[lessonIdx] = val;
    curr[modIdx].lessons = lessons;
    setActiveCourse({ ...activeCourse, curriculum: curr });
  };

  const handleRemoveLesson = (modIdx, lessonIdx) => {
    const curr = Array.isArray(activeCourse.curriculum) ? [...activeCourse.curriculum] : [];
    const lessons = Array.isArray(curr[modIdx].lessons) ? [...curr[modIdx].lessons] : [];
    lessons.splice(lessonIdx, 1);
    curr[modIdx].lessons = lessons;
    setActiveCourse({ ...activeCourse, curriculum: curr });
  };

  const handleRemoveModule = (modIdx) => {
    const curr = Array.isArray(activeCourse.curriculum) ? [...activeCourse.curriculum] : [];
    curr.splice(modIdx, 1);
    setActiveCourse({ ...activeCourse, curriculum: curr });
  };

  // 3. Mentors helpers
  const handleAddMentor = () => {
    const mentors = Array.isArray(activeCourse.mentors) ? [...activeCourse.mentors] : [];
    mentors.push({
      name: '',
      role: '',
      company: '',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=120&auto=format&fit=crop&q=80',
    });
    setActiveCourse({ ...activeCourse, mentors });
  };

  const handleUpdateMentor = (idx, field, val) => {
    const mentors = Array.isArray(activeCourse.mentors) ? [...activeCourse.mentors] : [];
    mentors[idx] = { ...mentors[idx], [field]: val };
    setActiveCourse({ ...activeCourse, mentors });
  };

  const handleRemoveMentor = (idx) => {
    const mentors = Array.isArray(activeCourse.mentors) ? [...activeCourse.mentors] : [];
    mentors.splice(idx, 1);
    setActiveCourse({ ...activeCourse, mentors });
  };

  // 4. Timing Slots & Agenda helpers
  const handleOpenSlotModal = (slot) => {
    if (slot) {
      setEditingSlot(slot);
      const agendaLines = (slot.agenda || [])
        .map((a) => (typeof a === 'object' ? `${a.time}: ${a.topic}` : a))
        .join('\n');
      setSlotForm({
        slotId: slot.slotId,
        title: slot.title || '',
        date: slot.date || '',
        startTime: slot.startTime || '11:00 AM',
        endTime: slot.endTime || '01:30 PM',
        timezone: slot.timezone || 'IST',
        mentorName: slot.mentorName || '',
        mentorRole: slot.mentorRole || '',
        capacity: slot.capacity || 150,
        isActive: slot.isActive !== false && slot.active !== false,
        agendaText: agendaLines,
      });
    } else {
      setEditingSlot(null);
      setSlotForm({
        slotId: `slot_${Date.now()}`,
        title: 'Live ATS Resume Roasting & Technical Interview Strategy',
        date: 'Sunday, 29 Nov 2026',
        startTime: '11:00 AM',
        endTime: '01:30 PM',
        timezone: 'IST',
        mentorName: 'Aditya Sahu & Lead Mentors',
        mentorRole: 'Ex Startek & Tech Mahindra',
        capacity: 200,
        isActive: true,
        agendaText:
          '11:00 AM - 11:45 AM: Live ATS Resume Roast & Keyword Architecture\n11:45 AM - 12:30 PM: Naukri & LinkedIn Search Hacks\n12:30 PM - 01:15 PM: Cold Outreach Templates\n01:15 PM - 01:30 PM: Live Student Q&A',
      });
    }
    setSlotModalOpen(true);
  };

  const handleSaveSlot = async (e) => {
    e.preventDefault();
    const pid = activeCourse.productId || selectedCourseId;
    const parsedAgenda = slotForm.agendaText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => {
        const parts = line.split(/:\s*(.+)/);
        if (parts.length >= 2) {
          return { time: parts[0].trim(), topic: parts[1].trim() };
        }
        return { time: 'Session', topic: line };
      });

    const payload = {
      slotId: slotForm.slotId || `slot_${Date.now()}`,
      title: slotForm.title.trim(),
      date: slotForm.date.trim(),
      dateTime: `${slotForm.date.trim()} · ${slotForm.startTime} - ${slotForm.endTime} ${slotForm.timezone}`,
      startTime: slotForm.startTime,
      endTime: slotForm.endTime,
      timezone: slotForm.timezone,
      mentorName: slotForm.mentorName.trim(),
      mentorRole: slotForm.mentorRole.trim(),
      capacity: Number(slotForm.capacity) || 150,
      isActive: slotForm.isActive,
      active: slotForm.isActive,
      agenda: parsedAgenda,
    };

    try {
      if (editingSlot) {
        await apiCall(`/courses/${encodeURIComponent(pid)}/slots/${encodeURIComponent(payload.slotId)}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
        showStatus('✓ Timing slot updated successfully!');
      } else {
        await apiCall(`/courses/${encodeURIComponent(pid)}/slots`, {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        showStatus('✓ New live timing slot added!');
      }
      setSlotModalOpen(false);
      await loadCourses(pid);
    } catch (err) {
      showStatus(`Error saving timing slot: ${err.message}`, 'error');
    }
  };

  const handleDeleteSlot = async (slotId) => {
    if (!window.confirm('Delete this live timing slot?')) return;
    const pid = activeCourse.productId || selectedCourseId;
    try {
      await apiCall(`/courses/${encodeURIComponent(pid)}/slots/${encodeURIComponent(slotId)}`, {
        method: 'DELETE',
      });
      showStatus('✓ Timing slot deleted.');
      await loadCourses(pid);
    } catch (err) {
      showStatus(`Delete failed: ${err.message}`, 'error');
    }
  };

  // 5. Materials & DRM Vault helpers
  const handleOpenMaterialModal = (mat) => {
    if (mat) {
      setEditingMaterial(mat);
      let contentDecoded = '';
      if (mat.htmlContent) contentDecoded = mat.htmlContent;
      else if (mat.content) contentDecoded = mat.content;
      else if (mat.fileData && mat.fileType !== 'pdf') {
        try {
          contentDecoded = decodeURIComponent(escape(atob(mat.fileData)));
        } catch (_) {
          try {
            contentDecoded = atob(mat.fileData);
          } catch (e) {
            contentDecoded = '';
          }
        }
      }
      setMaterialForm({
        materialId: mat.materialId,
        title: mat.title || '',
        description: mat.description || '',
        fileType: mat.fileType || 'html',
        content: contentDecoded,
      });
    } else {
      setEditingMaterial(null);
      setMaterialForm({
        materialId: `mat_${Date.now()}`,
        title: 'Masterclass Technical Interview Cheatsheet',
        description: 'Single-column ATS keyword structure and high-impact action verbs.',
        fileType: 'html',
        content:
          '<div style="font-family: sans-serif; padding: 24px;">\n  <h2>Strivers Placement Masterclass Study Resource</h2>\n  <p>Protected DRM candidate preparation guide.</p>\n</div>',
      });
    }
    setMaterialModalOpen(true);
  };

  const handleSaveMaterial = async (e) => {
    e.preventDefault();
    const pid = activeCourse.productId || selectedCourseId;
    const base64Data = Buffer.from(materialForm.content, 'utf8').toString('base64');
    const payload = {
      materialId: materialForm.materialId || `mat_${Date.now()}`,
      title: materialForm.title.trim(),
      description: materialForm.description.trim(),
      fileType: materialForm.fileType,
      mimeType: materialForm.fileType === 'pdf' ? 'application/pdf' : 'text/html',
      htmlContent: materialForm.fileType === 'html' ? materialForm.content : undefined,
      content: materialForm.content,
      fileData: base64Data,
      fileSize: base64Data.length,
      drmLevel: 'DRM_ENFORCED',
      viewOnly: true,
    };

    try {
      if (editingMaterial) {
        await apiCall(`/courses/${encodeURIComponent(pid)}/materials/${encodeURIComponent(payload.materialId)}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
        showStatus('✓ Study material updated successfully!');
      } else {
        await apiCall(`/courses/${encodeURIComponent(pid)}/materials`, {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        showStatus('✓ New DRM study document attached!');
      }
      setMaterialModalOpen(false);
      await loadCourses(pid);
    } catch (err) {
      showStatus(`Error saving material: ${err.message}`, 'error');
    }
  };

  const handleDeleteMaterial = async (matId) => {
    if (!window.confirm('Delete this study material document?')) return;
    const pid = activeCourse.productId || selectedCourseId;
    try {
      await apiCall(`/courses/${encodeURIComponent(pid)}/materials/${encodeURIComponent(matId)}`, {
        method: 'DELETE',
      });
      showStatus('✓ Study material removed.');
      await loadCourses(pid);
    } catch (err) {
      showStatus(`Delete failed: ${err.message}`, 'error');
    }
  };

  return (
    <div className="courses-page-root">
      {/* Top Header & Course Selector Bar */}
      <div className="courses-page-header">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
            <SchoolIcon sx={{ color: '#2563EB', fontSize: 26 }} />
            <h2 className="courses-page-title">Courses &amp; Masterclasses Studio</h2>
            <Chip size="small" label="DIRECT CLIENT-SYNC" color="primary" sx={{ fontWeight: 700 }} />
          </div>
          <p className="courses-page-subtitle">
            Configure every detail displayed on the client Course Detail, Landing, and Enrolled Classroom views.
          </p>
        </div>

        <div className="courses-page-top-actions">
          <Button
            variant="outlined"
            size="small"
            startIcon={<RefreshIcon />}
            onClick={() => loadCourses()}
            disabled={loading}
          >
            Refresh
          </Button>
          <Button
            variant="contained"
            color="primary"
            size="small"
            startIcon={<AddIcon />}
            onClick={() => setNewCourseModalOpen(true)}
          >
            + New Course
          </Button>
        </div>
      </div>

      {statusMsg.text && (
        <Alert severity={statusMsg.type || 'success'} sx={{ mb: 2, borderRadius: 2 }}>
          {statusMsg.text}
        </Alert>
      )}

      {/* Course Selection Tabs */}
      <div className="courses-selector-bar">
        <span className="courses-selector-label">Select Program:</span>
        <div className="courses-selector-chips">
          {courses.map((c) => {
            const pid = c.productId || c._id;
            const isSelected = pid === selectedCourseId;
            return (
              <button
                key={pid}
                type="button"
                className={`course-select-chip ${isSelected ? 'active' : ''}`}
                onClick={() => handleSelectCourse(pid)}
              >
                <strong>{c.title || pid}</strong>
                <span className="course-chip-price">₹{c.price || 0}</span>
                {c.category === 'masterclass' && <span className="course-chip-badge">LIVE</span>}
              </button>
            );
          })}
        </div>
      </div>

      {loading || !activeCourse ? (
        <div style={{ padding: 60, textAlign: 'center', color: '#64748B' }}>
          <CircularProgress size={32} />
          <p style={{ marginTop: 12 }}>Loading course studio...</p>
        </div>
      ) : (
        <Paper elevation={0} className="course-editor-paper">
          {/* Sub-Navigation Tabs */}
          <div className="course-tabs-header">
            <Tabs
              value={courseTab}
              onChange={(_, v) => setCourseTab(v)}
              variant="scrollable"
              scrollButtons="auto"
              sx={{ minHeight: 48 }}
            >
              <Tab label="1. Overview & Pricing" />
              <Tab label="2. Live Room & Schedule" />
              <Tab label="3. What You Will Learn" />
              <Tab label="4. Curriculum & Modules" />
              <Tab label="5. Program Mentors" />
              <Tab label="6. Timing Slots & Agenda" />
              <Tab label="7. Study Materials Vault" />
            </Tabs>

            <Button
              variant="contained"
              color="primary"
              startIcon={saving ? <CircularProgress size={16} color="inherit" /> : <SaveIcon />}
              onClick={handleSaveCourse}
              disabled={saving}
              className="course-save-btn"
            >
              {saving ? 'Saving...' : 'Save All Changes'}
            </Button>
          </div>

          <div className="course-tab-content">
            {/* TAB 0: OVERVIEW & PRICING */}
            {courseTab === 0 && (
              <div className="course-form-stack">
                <Typography variant="subtitle1" sx={{ fontWeight: 800, color: '#0F172A' }}>
                  General Program Information &amp; Pricing
                </Typography>

                <div className="form-grid-2">
                  <TextField
                    label="Course Title"
                    size="small"
                    required
                    value={activeCourse.title || ''}
                    onChange={(e) => setActiveCourse({ ...activeCourse, title: e.target.value })}
                  />
                  <TextField
                    label="Product ID (Slug / Identifier)"
                    size="small"
                    disabled
                    value={activeCourse.productId || ''}
                    helperText="Unique database key used in client URLs: /courses/:id"
                  />
                </div>

                <TextField
                  label="Course Description (Client Header & Metadata)"
                  size="small"
                  multiline
                  rows={2}
                  value={activeCourse.description || ''}
                  onChange={(e) => setActiveCourse({ ...activeCourse, description: e.target.value })}
                />

                <div className="form-grid-3">
                  <TextField
                    label="Selling Price (₹ INR)"
                    type="number"
                    size="small"
                    required
                    value={activeCourse.price || 0}
                    onChange={(e) => setActiveCourse({ ...activeCourse, price: Number(e.target.value) })}
                  />
                  <TextField
                    label="Original Price / Strikethrough (₹ INR)"
                    type="number"
                    size="small"
                    value={activeCourse.originalPrice || ''}
                    onChange={(e) =>
                      setActiveCourse({
                        ...activeCourse,
                        originalPrice: e.target.value ? Number(e.target.value) : null,
                      })
                    }
                    helperText="Shows discount pill e.g. 81% OFF on client"
                  />
                  <TextField
                    select
                    label="Category"
                    size="small"
                    value={activeCourse.category || 'masterclass'}
                    onChange={(e) => setActiveCourse({ ...activeCourse, category: e.target.value })}
                  >
                    <MenuItem value="masterclass">Masterclass (Live Online Cohort)</MenuItem>
                    <MenuItem value="channel">Job Channel (Direct Vacancies)</MenuItem>
                    <MenuItem value="course">Self-Paced Course</MenuItem>
                    <MenuItem value="workshop">Interactive Workshop</MenuItem>
                  </TextField>
                </div>

                <div className="form-grid-3">
                  <TextField
                    label="Badge 1 (e.g. Live Session Every Sunday)"
                    size="small"
                    value={activeCourse.badge || ''}
                    onChange={(e) => setActiveCourse({ ...activeCourse, badge: e.target.value })}
                  />
                  <TextField
                    label="Duration Label (e.g. Weekend Live Cohort)"
                    size="small"
                    value={activeCourse.duration || ''}
                    onChange={(e) => setActiveCourse({ ...activeCourse, duration: e.target.value })}
                  />
                  <TextField
                    label="Target Level (e.g. Freshers & Professionals)"
                    size="small"
                    value={activeCourse.level || ''}
                    onChange={(e) => setActiveCourse({ ...activeCourse, level: e.target.value })}
                  />
                </div>

                <TextField
                  label="Course Header Cover Image URL"
                  size="small"
                  value={activeCourse.imageUrl || ''}
                  onChange={(e) => setActiveCourse({ ...activeCourse, imageUrl: e.target.value })}
                  placeholder="https://images.unsplash.com/photo-..."
                  helperText="Displayed in the top-right card of the Course Details page"
                />

                <FormControlLabel
                  control={
                    <Switch
                      checked={activeCourse.isActive !== false}
                      onChange={(e) => setActiveCourse({ ...activeCourse, isActive: e.target.checked })}
                      color="primary"
                    />
                  }
                  label={
                    <span style={{ fontSize: '0.88rem', fontWeight: 600 }}>
                      Active (Published and visible in catalog to all users)
                    </span>
                  }
                />
              </div>
            )}

            {/* TAB 1: LIVE ROOM & SCHEDULE */}
            {courseTab === 1 && (
              <div className="course-form-stack">
                <Typography variant="subtitle1" sx={{ fontWeight: 800, color: '#0F172A' }}>
                  Live Session Schedule, Google Meet &amp; Community Channels
                </Typography>

                <div className="form-grid-2">
                  <TextField
                    label="Schedule Display Text"
                    size="small"
                    placeholder="e.g. Schedule: Sunday, 29 Nov 2026, 11:00 AM IST"
                    value={activeCourse.sessionDate || ''}
                    onChange={(e) => setActiveCourse({ ...activeCourse, sessionDate: e.target.value })}
                    helperText="Displayed directly in the course header and countdown banner"
                  />
                  <TextField
                    select
                    label="Live Broadcast Session Status"
                    size="small"
                    value={activeCourse.sessionStatus || 'upcoming'}
                    onChange={(e) => setActiveCourse({ ...activeCourse, sessionStatus: e.target.value })}
                  >
                    <MenuItem value="upcoming">Upcoming (Active Countdown Timer)</MenuItem>
                    <MenuItem value="live">Live Now (Active Room & Join Live Stream)</MenuItem>
                    <MenuItem value="ended">Ended / Concluded (Rearrange Class Prompt)</MenuItem>
                    <MenuItem value="completed">Completed</MenuItem>
                  </TextField>
                </div>

                <div className="form-grid-3">
                  <TextField
                    label="Live Room URL (Google Meet / Zoom)"
                    size="small"
                    value={activeCourse.activeMeetingLink || ''}
                    onChange={(e) =>
                      setActiveCourse({
                        ...activeCourse,
                        activeMeetingLink: e.target.value,
                        meetingLink: e.target.value,
                      })
                    }
                    placeholder="https://meet.google.com/..."
                  />
                  <TextField
                    label="Room Passcode / Code"
                    size="small"
                    value={activeCourse.meetingCode || ''}
                    onChange={(e) => setActiveCourse({ ...activeCourse, meetingCode: e.target.value })}
                    placeholder="e.g. strivers-live"
                  />
                  <TextField
                    select
                    label="Platform Venue"
                    size="small"
                    value={activeCourse.meetingPlatform || 'Google Meet'}
                    onChange={(e) => setActiveCourse({ ...activeCourse, meetingPlatform: e.target.value })}
                  >
                    <MenuItem value="Google Meet">Google Meet</MenuItem>
                    <MenuItem value="Zoom">Zoom</MenuItem>
                    <MenuItem value="Microsoft Teams">Microsoft Teams</MenuItem>
                    <MenuItem value="YouTube Live">YouTube Live</MenuItem>
                  </TextField>
                </div>

                <div className="form-grid-2">
                  <TextField
                    label="Official WhatsApp Community Group Link"
                    size="small"
                    value={activeCourse.whatsappGroupLink || ''}
                    onChange={(e) => setActiveCourse({ ...activeCourse, whatsappGroupLink: e.target.value })}
                    placeholder="https://chat.whatsapp.com/..."
                    helperText="Enrolled learners are prompted to join this group for real-time mentor updates"
                  />
                  <TextField
                    label="Secret Attendee Passcode (Unlock DRM Notes)"
                    size="small"
                    value={activeCourse.secretPasscode || 'STRIVERS2026'}
                    onChange={(e) => setActiveCourse({ ...activeCourse, secretPasscode: e.target.value })}
                    helperText="Attendees can redeem this code to unlock notes"
                  />
                </div>

                <TextField
                  label="Target Countdown Date & Time (ISO format)"
                  size="small"
                  value={activeCourse.targetCountdown || ''}
                  onChange={(e) => setActiveCourse({ ...activeCourse, targetCountdown: e.target.value })}
                  placeholder="2026-11-29T11:00:00+05:30"
                  helperText="The exact timestamp towards which the Days : Hours : Mins : Secs clock counts down"
                />
              </div>
            )}

            {/* TAB 2: WHAT YOU WILL LEARN */}
            {courseTab === 2 && (
              <div className="course-form-stack">
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div>
                    <Typography variant="subtitle1" sx={{ fontWeight: 800, color: '#0F172A' }}>
                      &ldquo;What You Will Learn&rdquo; Cards ({(activeCourse.whatYouWillLearn || []).length})
                    </Typography>
                    <span style={{ fontSize: '0.84rem', color: '#64748B' }}>
                      Practical outcomes and core competencies rendered on the Course Details page.
                    </span>
                  </div>
                  <Button
                    size="small"
                    variant="contained"
                    startIcon={<AddIcon />}
                    onClick={handleAddLearnItem}
                  >
                    Add Learning Objective
                  </Button>
                </div>

                <div className="learn-items-list">
                  {(activeCourse.whatYouWillLearn || []).map((item, idx) => (
                    <div key={idx} className="learn-item-row">
                      <CheckCircleOutlineIcon sx={{ color: '#16A34A', fontSize: 20 }} />
                      <TextField
                        size="small"
                        fullWidth
                        value={item}
                        onChange={(e) => handleUpdateLearnItem(idx, e.target.value)}
                        placeholder="e.g. Craft ATS-compliant single-column resumes using recruiter-tested impact formulas"
                      />
                      <IconButton
                        size="small"
                        color="error"
                        onClick={() => handleRemoveLearnItem(idx)}
                        title="Remove objective"
                      >
                        <DeleteOutlineIcon fontSize="small" />
                      </IconButton>
                    </div>
                  ))}
                  {(activeCourse.whatYouWillLearn || []).length === 0 && (
                    <div className="empty-sub-block">
                      No learning objectives added yet. Click &ldquo;Add Learning Objective&rdquo; above.
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* TAB 3: CURRICULUM & MODULES */}
            {courseTab === 3 && (
              <div className="course-form-stack">
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div>
                    <Typography variant="subtitle1" sx={{ fontWeight: 800, color: '#0F172A' }}>
                      Course Curriculum &amp; Module Structure ({(activeCourse.curriculum || []).length})
                    </Typography>
                    <span style={{ fontSize: '0.84rem', color: '#64748B' }}>
                      Module-by-module breakdown of sessions, frameworks, and hands-on lessons.
                    </span>
                  </div>
                  <Button
                    size="small"
                    variant="contained"
                    startIcon={<AddIcon />}
                    onClick={handleAddModule}
                  >
                    Add Module
                  </Button>
                </div>

                <div className="curriculum-list">
                  {(activeCourse.curriculum || []).map((mod, modIdx) => (
                    <div key={modIdx} className="module-card">
                      <div className="module-header-row">
                        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 12, flex: 1 }}>
                          <TextField
                            label="Module Title"
                            size="small"
                            value={mod.moduleTitle || ''}
                            onChange={(e) => handleUpdateModule(modIdx, 'moduleTitle', e.target.value)}
                            placeholder="Module 1: ATS Resume Architecture"
                          />
                          <TextField
                            label="Duration"
                            size="small"
                            value={mod.duration || ''}
                            onChange={(e) => handleUpdateModule(modIdx, 'duration', e.target.value)}
                            placeholder="Week 1 • 45 Mins"
                          />
                        </div>
                        <IconButton
                          color="error"
                          size="small"
                          onClick={() => handleRemoveModule(modIdx)}
                          title="Delete Module"
                        >
                          <DeleteOutlineIcon fontSize="small" />
                        </IconButton>
                      </div>

                      {/* Lessons list for this module */}
                      <div style={{ marginTop: 12 }}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
                          <span style={{ fontSize: '0.82rem', fontWeight: 700, color: '#475569' }}>
                            Lessons &amp; Topics ({(mod.lessons || []).length}):
                          </span>
                          <Button
                            size="small"
                            variant="text"
                            startIcon={<AddIcon />}
                            onClick={() => handleAddLesson(modIdx)}
                            sx={{ fontSize: '0.78rem' }}
                          >
                            Add Lesson
                          </Button>
                        </div>

                        {(mod.lessons || []).map((lesson, lIdx) => (
                          <div key={lIdx} style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                            <span style={{ fontSize: '0.75rem', color: '#94A3B8' }}>•</span>
                            <TextField
                              size="small"
                              fullWidth
                              value={lesson}
                              onChange={(e) => handleUpdateLesson(modIdx, lIdx, e.target.value)}
                              placeholder="e.g. Converting academic tasks into quantitative bullets"
                            />
                            <IconButton
                              size="small"
                              color="error"
                              onClick={() => handleRemoveLesson(modIdx, lIdx)}
                            >
                              <DeleteOutlineIcon fontSize="small" />
                            </IconButton>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                  {(activeCourse.curriculum || []).length === 0 && (
                    <div className="empty-sub-block">
                      No curriculum modules configured. Click &ldquo;Add Module&rdquo; above.
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* TAB 4: PROGRAM MENTORS */}
            {courseTab === 4 && (
              <div className="course-form-stack">
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div>
                    <Typography variant="subtitle1" sx={{ fontWeight: 800, color: '#0F172A' }}>
                      Program Mentors &amp; Instructors ({(activeCourse.mentors || []).length})
                    </Typography>
                    <span style={{ fontSize: '0.84rem', color: '#64748B' }}>
                      Displayed in the &ldquo;Program Mentors&rdquo; section of Course Details and Countdown banner.
                    </span>
                  </div>
                  <Button
                    size="small"
                    variant="contained"
                    startIcon={<AddIcon />}
                    onClick={handleAddMentor}
                  >
                    Add Mentor
                  </Button>
                </div>

                <div className="mentors-grid">
                  {(activeCourse.mentors || []).map((mentor, mIdx) => (
                    <div key={mIdx} className="mentor-edit-card">
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
                        <span style={{ fontWeight: 800, fontSize: '0.85rem', color: '#1E293B' }}>
                          Mentor #{mIdx + 1}
                        </span>
                        <IconButton
                          size="small"
                          color="error"
                          onClick={() => handleRemoveMentor(mIdx)}
                        >
                          <DeleteOutlineIcon fontSize="small" />
                        </IconButton>
                      </div>

                      <TextField
                        label="Full Name"
                        size="small"
                        required
                        value={mentor.name || ''}
                        onChange={(e) => handleUpdateMentor(mIdx, 'name', e.target.value)}
                        sx={{ mb: 1.5 }}
                      />
                      <TextField
                        label="Role / Title"
                        size="small"
                        value={mentor.role || ''}
                        onChange={(e) => handleUpdateMentor(mIdx, 'role', e.target.value)}
                        placeholder="Ex Startek: Zomato Executive"
                        sx={{ mb: 1.5 }}
                      />
                      <TextField
                        label="Company / Background"
                        size="small"
                        value={mentor.company || ''}
                        onChange={(e) => handleUpdateMentor(mIdx, 'company', e.target.value)}
                        placeholder="Blinkit / Zomato"
                        sx={{ mb: 1.5 }}
                      />
                      <TextField
                        label="Avatar Image URL"
                        size="small"
                        value={mentor.avatar || ''}
                        onChange={(e) => handleUpdateMentor(mIdx, 'avatar', e.target.value)}
                        placeholder="https://images.unsplash.com/..."
                      />
                    </div>
                  ))}
                  {(activeCourse.mentors || []).length === 0 && (
                    <div className="empty-sub-block" style={{ gridColumn: '1 / -1' }}>
                      No instructors assigned. Click &ldquo;Add Mentor&rdquo; above.
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* TAB 5: TIMING SLOTS & AGENDA */}
            {courseTab === 5 && (
              <div className="course-form-stack">
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div>
                    <Typography variant="subtitle1" sx={{ fontWeight: 800, color: '#0F172A' }}>
                      Live Timing Slots &amp; Agendas ({(activeCourse.timingSlots || []).length})
                    </Typography>
                    <span style={{ fontSize: '0.84rem', color: '#64748B' }}>
                      Powers the &ldquo;Session Schedule &amp; Agenda&rdquo; in the classroom and weekly timetable.
                    </span>
                  </div>
                  <Button
                    size="small"
                    variant="contained"
                    startIcon={<AddIcon />}
                    onClick={() => handleOpenSlotModal(null)}
                  >
                    + Add Timing Slot
                  </Button>
                </div>

                <div className="slots-cards-container">
                  {(activeCourse.timingSlots || []).map((slot, sIdx) => {
                    const isSlotActive = slot.isActive !== false && slot.active !== false;
                    return (
                      <div
                        key={slot.slotId || sIdx}
                        className="slot-item-card"
                        style={{ borderLeft: isSlotActive ? '4px solid #16A34A' : '4px solid #94A3B8' }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                          <div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                              <h4 style={{ margin: 0, fontSize: '0.98rem', fontWeight: 800, color: '#0F172A' }}>
                                {slot.title || 'Live Cohort Session'}
                              </h4>
                              <Chip
                                size="small"
                                label={isSlotActive ? 'Active' : 'Inactive'}
                                color={isSlotActive ? 'success' : 'default'}
                                sx={{ height: 20, fontSize: '0.68rem', fontWeight: 700 }}
                              />
                            </div>
                            <div style={{ fontSize: '0.84rem', color: '#475569', marginTop: 4 }}>
                              <ScheduleOutlinedIcon sx={{ fontSize: 14, mr: 0.5, verticalAlign: 'text-bottom' }} />
                              <strong>{slot.date}</strong> · {slot.startTime} - {slot.endTime} {slot.timezone || 'IST'}
                              {slot.mentorName && <span> · Host: <strong>{slot.mentorName}</strong></span>}
                            </div>
                          </div>

                          <div style={{ display: 'flex', gap: 6 }}>
                            <IconButton size="small" color="primary" onClick={() => handleOpenSlotModal(slot)}>
                              <EditOutlinedIcon fontSize="small" />
                            </IconButton>
                            <IconButton size="small" color="error" onClick={() => handleDeleteSlot(slot.slotId)}>
                              <DeleteOutlineIcon fontSize="small" />
                            </IconButton>
                          </div>
                        </div>

                        {slot.agenda && slot.agenda.length > 0 && (
                          <div className="slot-agenda-box">
                            <span style={{ fontSize: '0.78rem', fontWeight: 800, color: '#1E293B', textTransform: 'uppercase' }}>
                              Session Agenda ({slot.agenda.length} items):
                            </span>
                            <ul style={{ margin: '4px 0 0', paddingLeft: 18, fontSize: '0.82rem', color: '#334155' }}>
                              {slot.agenda.map((a, i) => (
                                <li key={i}>
                                  <strong>{typeof a === 'object' ? a.time : 'Time'}:</strong>{' '}
                                  {typeof a === 'object' ? a.topic : a}
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    );
                  })}
                  {(activeCourse.timingSlots || []).length === 0 && (
                    <div className="empty-sub-block">
                      No timing slots scheduled. Click &ldquo;+ Add Timing Slot&rdquo; above.
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* TAB 6: STUDY MATERIALS VAULT */}
            {courseTab === 6 && (
              <div className="course-form-stack">
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div>
                    <Typography variant="subtitle1" sx={{ fontWeight: 800, color: '#0F172A' }}>
                      Study Materials, Notes &amp; Cheatsheets ({(activeCourse.notesAndPdfs || []).length})
                    </Typography>
                    <span style={{ fontSize: '0.84rem', color: '#64748B' }}>
                      Powers the &ldquo;Study Materials, Notes &amp; Cheatsheets&rdquo; split grid inside the classroom.
                    </span>
                  </div>
                  <Button
                    size="small"
                    variant="contained"
                    startIcon={<AddIcon />}
                    onClick={() => handleOpenMaterialModal(null)}
                  >
                    + Attach Study Document
                  </Button>
                </div>

                <div className="materials-admin-grid">
                  {(activeCourse.notesAndPdfs || []).map((mat, mIdx) => {
                    const sizeKB = mat.fileSize ? Math.round(mat.fileSize / 1024) : 0;
                    return (
                      <div key={mat.materialId || mIdx} className="material-admin-card">
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
                          <span className="material-type-tag">
                            {mat.fileType === 'pdf' ? (
                              <PictureAsPdfOutlinedIcon sx={{ fontSize: 16, color: '#DC2626' }} />
                            ) : mat.fileType === 'html' ? (
                              <CodeOutlinedIcon sx={{ fontSize: 16, color: '#16A34A' }} />
                            ) : (
                              <DescriptionOutlinedIcon sx={{ fontSize: 16, color: '#2563EB' }} />
                            )}
                            {(mat.fileType || 'notes').toUpperCase()} • {sizeKB} KB
                          </span>
                          <div style={{ display: 'flex', gap: 4 }}>
                            <IconButton size="small" color="primary" onClick={() => handleOpenMaterialModal(mat)}>
                              <EditOutlinedIcon fontSize="small" />
                            </IconButton>
                            <IconButton size="small" color="error" onClick={() => handleDeleteMaterial(mat.materialId)}>
                              <DeleteOutlineIcon fontSize="small" />
                            </IconButton>
                          </div>
                        </div>

                        <h4 className="material-admin-title">{mat.title}</h4>
                        <p className="material-admin-desc">{mat.description || 'DRM Protected Study Resource'}</p>
                      </div>
                    );
                  })}
                  {(activeCourse.notesAndPdfs || []).length === 0 && (
                    <div className="empty-sub-block" style={{ gridColumn: '1 / -1' }}>
                      No study materials attached to this course. Click &ldquo;+ Attach Study Document&rdquo; above.
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </Paper>
      )}

      {/* MODAL: Timing Slot & Agenda */}
      <Dialog open={slotModalOpen} onClose={() => setSlotModalOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 800 }}>
          {editingSlot ? 'Edit Live Timing Slot & Agenda' : 'Add New Live Session Timing Slot'}
        </DialogTitle>
        <form onSubmit={handleSaveSlot}>
          <DialogContent dividers className="dialog-stack">
            <TextField
              label="Slot Title"
              size="small"
              required
              value={slotForm.title}
              onChange={(e) => setSlotForm({ ...slotForm, title: e.target.value })}
              placeholder="e.g. Sunday Placement Masterclass & ATS Roast"
            />
            <div className="form-grid-2">
              <TextField
                label="Date String"
                size="small"
                required
                value={slotForm.date}
                onChange={(e) => setSlotForm({ ...slotForm, date: e.target.value })}
                placeholder="Sunday, 29 Nov 2026"
              />
              <TextField
                label="Timezone"
                size="small"
                value={slotForm.timezone}
                onChange={(e) => setSlotForm({ ...slotForm, timezone: e.target.value })}
              />
            </div>
            <div className="form-grid-2">
              <TextField
                label="Start Time"
                size="small"
                value={slotForm.startTime}
                onChange={(e) => setSlotForm({ ...slotForm, startTime: e.target.value })}
              />
              <TextField
                label="End Time"
                size="small"
                value={slotForm.endTime}
                onChange={(e) => setSlotForm({ ...slotForm, endTime: e.target.value })}
              />
            </div>
            <div className="form-grid-2">
              <TextField
                label="Host Mentor Name"
                size="small"
                value={slotForm.mentorName}
                onChange={(e) => setSlotForm({ ...slotForm, mentorName: e.target.value })}
              />
              <TextField
                label="Host Mentor Role"
                size="small"
                value={slotForm.mentorRole}
                onChange={(e) => setSlotForm({ ...slotForm, mentorRole: e.target.value })}
              />
            </div>
            <TextField
              label="Slot Agenda (One item per line in format 'TIME: TOPIC')"
              size="small"
              multiline
              rows={4}
              value={slotForm.agendaText}
              onChange={(e) => setSlotForm({ ...slotForm, agendaText: e.target.value })}
              placeholder="11:00 AM - 11:45 AM: Live ATS Resume Roasting&#10;11:45 AM - 12:30 PM: Technical Mock Interview"
              helperText="Formatted as timeline items in classroom and live timetable"
            />
            <FormControlLabel
              control={
                <Switch
                  checked={slotForm.isActive}
                  onChange={(e) => setSlotForm({ ...slotForm, isActive: e.target.checked })}
                  color="primary"
                />
              }
              label={<span style={{ fontSize: '0.84rem', fontWeight: 600 }}>Active Slot (Visible to Students)</span>}
            />
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setSlotModalOpen(false)}>Cancel</Button>
            <Button type="submit" variant="contained">
              Save Timing Slot
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      {/* MODAL: Study Material */}
      <Dialog open={materialModalOpen} onClose={() => setMaterialModalOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle sx={{ fontWeight: 800 }}>
          {editingMaterial ? 'Edit Study Material' : 'Attach DRM Study Material'}
        </DialogTitle>
        <form onSubmit={handleSaveMaterial}>
          <DialogContent dividers className="dialog-stack">
            <TextField
              label="Document Title"
              size="small"
              required
              value={materialForm.title}
              onChange={(e) => setMaterialForm({ ...materialForm, title: e.target.value })}
            />
            <div className="form-grid-2">
              <TextField
                label="Short Description"
                size="small"
                value={materialForm.description}
                onChange={(e) => setMaterialForm({ ...materialForm, description: e.target.value })}
              />
              <TextField
                select
                label="Document Format"
                size="small"
                value={materialForm.fileType}
                onChange={(e) => setMaterialForm({ ...materialForm, fileType: e.target.value })}
              >
                <MenuItem value="html">Rich HTML Document (DRM Protected)</MenuItem>
                <MenuItem value="notes">Markdown / Plain Notes</MenuItem>
                <MenuItem value="cheatsheet">Cheatsheet</MenuItem>
              </TextField>
            </div>
            <TextField
              label="Document Content (HTML or Markdown)"
              size="small"
              multiline
              rows={8}
              required
              value={materialForm.content}
              onChange={(e) => setMaterialForm({ ...materialForm, content: e.target.value })}
              helperText="Rendered in secure in-app viewer with candidate watermark"
            />
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setMaterialModalOpen(false)}>Cancel</Button>
            <Button type="submit" variant="contained">
              Save Study Document
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      {/* MODAL: Create New Course */}
      <Dialog open={newCourseModalOpen} onClose={() => setNewCourseModalOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ fontWeight: 800 }}>Create New Program</DialogTitle>
        <form onSubmit={handleCreateCourse}>
          <DialogContent dividers className="dialog-stack">
            <TextField
              label="Course Title"
              size="small"
              required
              value={newCourseForm.title}
              onChange={(e) => setNewCourseForm({ ...newCourseForm, title: e.target.value })}
              placeholder="e.g. Full-Stack Unicorn Track"
            />
            <TextField
              label="Product Identifier (Slug)"
              size="small"
              required
              value={newCourseForm.productId}
              onChange={(e) => setNewCourseForm({ ...newCourseForm, productId: e.target.value })}
              placeholder="e.g. fullstack_track"
              helperText="Unique slug: /courses/fullstack_track"
            />
            <div className="form-grid-2">
              <TextField
                label="Price (₹ INR)"
                type="number"
                size="small"
                required
                value={newCourseForm.price}
                onChange={(e) => setNewCourseForm({ ...newCourseForm, price: e.target.value })}
              />
              <TextField
                select
                label="Category"
                size="small"
                value={newCourseForm.category}
                onChange={(e) => setNewCourseForm({ ...newCourseForm, category: e.target.value })}
              >
                <MenuItem value="masterclass">Masterclass</MenuItem>
                <MenuItem value="channel">Job Channel</MenuItem>
                <MenuItem value="course">Course</MenuItem>
                <MenuItem value="workshop">Workshop</MenuItem>
              </TextField>
            </div>
            <TextField
              label="Brief Description"
              size="small"
              multiline
              rows={2}
              value={newCourseForm.description}
              onChange={(e) => setNewCourseForm({ ...newCourseForm, description: e.target.value })}
            />
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setNewCourseModalOpen(false)}>Cancel</Button>
            <Button type="submit" variant="contained">
              Create Program
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </div>
  );
}
