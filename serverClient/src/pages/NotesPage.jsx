import React, { useState, useEffect, useMemo } from 'react';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import MenuItem from '@mui/material/MenuItem';
import Chip from '@mui/material/Chip';
import IconButton from '@mui/material/IconButton';
import Alert from '@mui/material/Alert';
import CircularProgress from '@mui/material/CircularProgress';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import Switch from '@mui/material/Switch';
import FormControlLabel from '@mui/material/FormControlLabel';
import InputAdornment from '@mui/material/InputAdornment';

import MenuBookOutlinedIcon from '@mui/icons-material/MenuBookOutlined';
import SaveIcon from '@mui/icons-material/Save';
import AddIcon from '@mui/icons-material/Add';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutlined';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import RefreshIcon from '@mui/icons-material/Refresh';
import SearchIcon from '@mui/icons-material/Search';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import LockOpenOutlinedIcon from '@mui/icons-material/LockOpenOutlined';
import PictureAsPdfOutlinedIcon from '@mui/icons-material/PictureAsPdfOutlined';
import CodeOutlinedIcon from '@mui/icons-material/CodeOutlined';
import DescriptionOutlinedIcon from '@mui/icons-material/DescriptionOutlined';

import { apiCall } from '../services/api';
import './NotesPage.css';

const CATEGORIES = [
  'All',
  'Career & Off-Campus',
  'Core Academic',
  'Languages',
  'Frontend',
  'DevOps & Tools',
  'Databases',
  'Roadmap',
  'VIP Masterclass',
  'System Design',
];

export default function NotesPage() {
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusMsg, setStatusMsg] = useState({ text: '', type: 'success' });
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  // Modal State
  const [noteModalOpen, setNoteModalOpen] = useState(false);
  const [editingNote, setEditingNote] = useState(null);
  const [noteForm, setNoteForm] = useState({
    noteId: '',
    title: '',
    subtitle: '',
    tag: 'Career & Off-Campus',
    color: '#3B82F6',
    type: 'free',
    fileType: 'html',
    secretCode: '',
    content: '',
    isActive: true,
  });

  const showStatus = (text, type = 'success') => {
    setStatusMsg({ text, type });
    setTimeout(() => setStatusMsg({ text: '', type: 'success' }), 5000);
  };

  const loadNotes = async () => {
    setLoading(true);
    try {
      const res = await apiCall('/notes');
      if (res && res.notes && Array.isArray(res.notes)) {
        setNotes(res.notes);
      }
    } catch (err) {
      showStatus(`Error loading notes: ${err.message}`, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadNotes();
  }, []);

  const filteredNotes = useMemo(() => {
    return notes.filter((n) => {
      const matchesCat =
        selectedCategory === 'All' ||
        (n.tag && n.tag.toLowerCase() === selectedCategory.toLowerCase());
      const q = searchQuery.toLowerCase();
      const matchesSearch =
        !q ||
        (n.title && n.title.toLowerCase().includes(q)) ||
        (n.subtitle && n.subtitle.toLowerCase().includes(q)) ||
        (n.tag && n.tag.toLowerCase().includes(q));
      return matchesCat && matchesSearch;
    });
  }, [notes, selectedCategory, searchQuery]);

  const handleOpenNoteModal = (note) => {
    if (note) {
      setEditingNote(note);
      let contentDecoded = '';
      if (note.htmlContent) contentDecoded = note.htmlContent;
      else if (note.content) contentDecoded = note.content;
      else if (note.fileData && note.fileType !== 'pdf') {
        try {
          contentDecoded = decodeURIComponent(escape(atob(note.fileData)));
        } catch (_) {
          try {
            contentDecoded = atob(note.fileData);
          } catch (e) {
            contentDecoded = '';
          }
        }
      }
      setNoteForm({
        noteId: note.noteId || note.id,
        title: note.title || '',
        subtitle: note.subtitle || '',
        tag: note.tag || 'Career & Off-Campus',
        color: note.color || '#3B82F6',
        type: note.type || 'free',
        fileType: note.fileType || 'html',
        secretCode: note.secretCode || '',
        content: contentDecoded,
        isActive: note.isActive !== false,
      });
    } else {
      setEditingNote(null);
      setNoteForm({
        noteId: `note-${Date.now()}`,
        title: 'Internship Programs & Referral Vault 2026',
        subtitle: '25+ High-Growth Tech Internship & Hackathon Programs for Students with direct referral links',
        tag: 'Career & Off-Campus',
        color: '#3B82F6',
        type: 'free',
        fileType: 'html',
        secretCode: '',
        content:
          '<div style="font-family: sans-serif; padding: 24px;">\n  <h2>Engineering Internship & Referral Vault</h2>\n  <p>Curated deadlines and referral tactics for top tech firms.</p>\n</div>',
        isActive: true,
      });
    }
    setNoteModalOpen(true);
  };

  const handleSaveNote = async (e) => {
    e.preventDefault();
    if (!noteForm.title.trim()) return;

    const base64Data = Buffer.from(noteForm.content, 'utf8').toString('base64');
    const payload = {
      noteId: noteForm.noteId || `note-${Date.now()}`,
      title: noteForm.title.trim(),
      subtitle: noteForm.subtitle.trim(),
      tag: noteForm.tag.trim(),
      color: noteForm.color || '#3B82F6',
      type: noteForm.type,
      fileType: noteForm.fileType,
      mimeType: noteForm.fileType === 'pdf' ? 'application/pdf' : 'text/html',
      fileData: base64Data,
      fileSize: base64Data.length,
      secretCode: noteForm.secretCode.trim(),
      isActive: noteForm.isActive,
    };

    try {
      if (editingNote) {
        await apiCall(`/notes/${encodeURIComponent(payload.noteId)}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
        showStatus(`✓ Note "${payload.title}" updated successfully!`);
      } else {
        await apiCall('/notes', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        showStatus(`✓ New note "${payload.title}" created in vault!`);
      }
      setNoteModalOpen(false);
      await loadNotes();
    } catch (err) {
      showStatus(`Error saving note: ${err.message}`, 'error');
    }
  };

  const handleDeleteNote = async (noteId) => {
    if (!window.confirm('Delete this downloadable note from database?')) return;
    try {
      await apiCall(`/notes/${encodeURIComponent(noteId)}`, {
        method: 'DELETE',
      });
      showStatus('✓ Note removed from vault.');
      await loadNotes();
    } catch (err) {
      showStatus(`Delete failed: ${err.message}`, 'error');
    }
  };

  return (
    <div className="notes-page-root">
      {/* Top Header */}
      <div className="notes-page-header">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
            <MenuBookOutlinedIcon sx={{ color: '#2563EB', fontSize: 26 }} />
            <h2 className="notes-page-title">Downloadable Notes &amp; Engineering Vault</h2>
            <Chip size="small" label="CLIENT /PRACTICE NOTES" color="success" sx={{ fontWeight: 700 }} />
          </div>
          <p className="notes-page-subtitle">
            Curate, edit, and organize all engineering notes, dark store playbooks, and cheatsheets displayed on the client.
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <Button
            variant="outlined"
            size="small"
            startIcon={<RefreshIcon />}
            onClick={() => loadNotes()}
            disabled={loading}
          >
            Refresh
          </Button>
          <Button
            variant="contained"
            color="primary"
            startIcon={<AddIcon />}
            onClick={() => handleOpenNoteModal(null)}
          >
            + Create New Note
          </Button>
        </div>
      </div>

      {statusMsg.text && (
        <Alert severity={statusMsg.type || 'success'} sx={{ mb: 2, borderRadius: 2 }}>
          {statusMsg.text}
        </Alert>
      )}

      {/* Filter & Search Bar */}
      <Paper elevation={0} className="notes-filter-bar">
        <TextField
          size="small"
          placeholder="Search by title, topic, or keyword..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          sx={{ minWidth: 280 }}
          slotProps={{
            input: {
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon sx={{ color: '#94A3B8', fontSize: 20 }} />
                </InputAdornment>
              ),
            },
          }}
        />

        <div className="category-chips-list">
          {CATEGORIES.map((cat) => {
            const isSelected = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                className={`cat-pill-btn ${isSelected ? 'active' : ''}`}
                onClick={() => setSelectedCategory(cat)}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </Paper>

      {/* Notes Grid */}
      {loading ? (
        <div style={{ padding: 60, textAlign: 'center', color: '#64748B' }}>
          <CircularProgress size={32} />
          <p style={{ marginTop: 12 }}>Loading notes vault from MongoDB...</p>
        </div>
      ) : (
        <div className="client-matching-notes-grid">
          {filteredNotes.map((note) => {
            const isPaid = note.type === 'paid';
            const sizeKB = note.fileSize ? Math.round(note.fileSize / 1024) : 42;
            return (
              <div key={note.noteId} className="client-note-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                  <span className="client-note-cat-tag" style={{ color: note.color || '#2563EB' }}>
                    {(note.tag || 'GENERAL').toUpperCase()}
                  </span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <span className={`client-note-badge ${isPaid ? 'paid' : 'free'}`}>
                      {isPaid ? 'UNLOCKED / VIP' : 'FREE'}
                    </span>
                    <IconButton size="small" color="primary" onClick={() => handleOpenNoteModal(note)}>
                      <EditOutlinedIcon fontSize="small" />
                    </IconButton>
                    <IconButton size="small" color="error" onClick={() => handleDeleteNote(note.noteId)}>
                      <DeleteOutlineIcon fontSize="small" />
                    </IconButton>
                  </div>
                </div>

                <h3 className="client-note-title">{note.title}</h3>
                <p className="client-note-desc">{note.subtitle || 'Complete study notes and reference manual.'}</p>

                <div className="client-note-footer">
                  <span className="client-note-format">
                    Format: <strong>{(note.fileType || 'html').toUpperCase()}</strong> • {sizeKB} KB
                  </span>
                  <span style={{ fontSize: '0.78rem', fontWeight: 700, color: isPaid ? '#7C3AED' : '#16A34A' }}>
                    {isPaid ? 'Member Access' : 'Free Access'}
                  </span>
                </div>
              </div>
            );
          })}
          {filteredNotes.length === 0 && (
            <div className="empty-sub-block" style={{ gridColumn: '1 / -1' }}>
              No notes match the selected category &amp; search. Click &ldquo;+ Create New Note&rdquo; above.
            </div>
          )}
        </div>
      )}

      {/* DIALOG: Add / Edit Downloadable Note */}
      <Dialog open={noteModalOpen} onClose={() => setNoteModalOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle sx={{ fontWeight: 800 }}>
          {editingNote ? `Edit Note: ${editingNote.title}` : 'Create New Downloadable Note'}
        </DialogTitle>
        <form onSubmit={handleSaveNote}>
          <DialogContent dividers className="dialog-stack">
            <TextField
              label="Note Title"
              size="small"
              required
              value={noteForm.title}
              onChange={(e) => setNoteForm({ ...noteForm, title: e.target.value })}
              placeholder="e.g. CS Fundamentals Compendium"
            />
            <TextField
              label="Subtitle / Description"
              size="small"
              value={noteForm.subtitle}
              onChange={(e) => setNoteForm({ ...noteForm, subtitle: e.target.value })}
              placeholder="Complete Notes of Operating Systems, DBMS, Computer Networks & OOPs"
            />
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12 }}>
              <TextField
                label="Category / Tag"
                size="small"
                value={noteForm.tag}
                onChange={(e) => setNoteForm({ ...noteForm, tag: e.target.value })}
                placeholder="Core Academic"
              />
              <TextField
                select
                label="Access Classification"
                size="small"
                value={noteForm.type}
                onChange={(e) => setNoteForm({ ...noteForm, type: e.target.value })}
              >
                <MenuItem value="free">Free (Unlocked for all logged-in students)</MenuItem>
                <MenuItem value="paid">Paid / VIP (Secret Passcode / Enrolled Only)</MenuItem>
              </TextField>
              <TextField
                select
                label="Document Format"
                size="small"
                value={noteForm.fileType}
                onChange={(e) => setNoteForm({ ...noteForm, fileType: e.target.value })}
              >
                <MenuItem value="html">HTML (Rich Interactive Document)</MenuItem>
                <MenuItem value="pdf">PDF File</MenuItem>
                <MenuItem value="notes">Markdown / Notes</MenuItem>
              </TextField>
            </div>

            {noteForm.type === 'paid' && (
              <TextField
                label="Secret Attendee Passcode"
                size="small"
                value={noteForm.secretCode}
                onChange={(e) => setNoteForm({ ...noteForm, secretCode: e.target.value })}
                placeholder="e.g. STRIVERS2026"
                helperText="Enrolled cohort learners or live attendees can enter this passcode to unlock"
              />
            )}

            <TextField
              label="Document Content (HTML or Markdown)"
              size="small"
              multiline
              rows={8}
              required
              value={noteForm.content}
              onChange={(e) => setNoteForm({ ...noteForm, content: e.target.value })}
              helperText="Rendered in secure in-app viewer with candidate watermark"
            />

            <FormControlLabel
              control={
                <Switch
                  checked={noteForm.isActive}
                  onChange={(e) => setNoteForm({ ...noteForm, isActive: e.target.checked })}
                  color="primary"
                />
              }
              label={<span style={{ fontSize: '0.84rem', fontWeight: 600 }}>Active (Visible on Client Vault)</span>}
            />
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setNoteModalOpen(false)}>Cancel</Button>
            <Button type="submit" variant="contained">
              Save Note to Vault
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </div>
  );
}
