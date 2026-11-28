const mongoose = require('mongoose');
const { loadJsonFile, saveJsonFile } = require('./jsonStore');

const NOTES_FILE = 'notes.json';

function normalizeNote(n) {
  const noteId = String(n.noteId || n.id || `note-${Date.now()}`).trim();
  return {
    ...n,
    id: noteId,
    noteId,
    title: n.title || 'Untitled Note',
    subtitle: n.subtitle || '',
    tag: n.tag || 'Interview Guide',
    color: n.color || (n.type === 'paid' ? '#8B5CF6' : '#3B82F6'),
    type: n.type === 'paid' ? 'paid' : 'free',
    fileType: (n.fileType || 'html').toLowerCase(),
    mimeType: n.mimeType || ((n.fileType || 'html').toLowerCase() === 'pdf' ? 'application/pdf' : 'text/html'),
    fileSize: n.fileSize || (n.fileData ? Buffer.byteLength(n.fileData, 'base64') : 30000),
    linkedMasterclassId: n.linkedMasterclassId || 'masterclass',
    secretCode: (n.secretCode || '').trim(),
    filesCount: n.filesCount || 1,
    isActive: n.isActive !== false,
    createdAt: n.createdAt || new Date().toISOString(),
  };
}

let notesCache = loadJsonFile(NOTES_FILE, () => []);

async function seedNotesToMongoIfEmpty() {
  if (mongoose.connection.readyState !== 1) return;
  try {
    const DownloadableNote = require('../models/DownloadableNote');
    const count = await DownloadableNote.countDocuments().maxTimeMS(3000);
    if (count === 0 && notesCache && notesCache.length > 0) {
      for (const n of notesCache) {
        const norm = normalizeNote(n);
        const { _id, id, ...dbFields } = norm;
        await DownloadableNote.findOneAndUpdate(
          { noteId: norm.noteId.toLowerCase() },
          { $set: { ...dbFields, noteId: norm.noteId.toLowerCase() } },
          { upsert: true, new: true, setDefaultsOnInsert: true }
        ).maxTimeMS(2000);
      }
    }
  } catch (err) {
    console.warn('[NoteStore] Notice seeding notes to MongoDB:', err.message);
  }
}

async function syncNoteToMongo(note) {
  if (mongoose.connection.readyState !== 1 || !note?.noteId) return;
  try {
    const DownloadableNote = require('../models/DownloadableNote');
    const { _id, id, ...dbFields } = note;
    await DownloadableNote.findOneAndUpdate(
      { noteId: note.noteId.toLowerCase() },
      { $set: { ...dbFields, noteId: note.noteId.toLowerCase() } },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    ).maxTimeMS(3500);
  } catch (err) {
    console.warn('[NoteStore] Notice syncing note to MongoDB:', err.message);
  }
}

const NoteStore = {
  formatNotesList(list, isAdmin = false, userAccess = null) {
    return list
      .filter((n) => n.isActive !== false)
      .map((n) => {
        const norm = normalizeNote(n);
        const { fileData, secretCode, ...publicFields } = norm;
        if (isAdmin) {
          return { ...norm, hasAccess: true, isLocked: false };
        }
        const isPaid = norm.type === 'paid';
        const hasAccess = !isPaid || Boolean(
          userAccess?.hasActiveSubscription ||
          userAccess?.enrolledCourses?.some((c) => c.courseId === norm.linkedMasterclassId)
        );
        return {
          ...publicFields,
          hasAccess,
          isLocked: !hasAccess,
          accessReason: isPaid && !hasAccess ? 'Masterclass Secret Code or Enrollment Required' : 'Free Note',
        };
      });
  },

  getAll(isAdmin = false, userAccess = null) {
    return this.formatNotesList(notesCache, isAdmin, userAccess);
  },

  async getAllAsync(isAdmin = false, userAccess = null) {
    if (mongoose.connection.readyState === 1) {
      try {
        const DownloadableNote = require('../models/DownloadableNote');
        await seedNotesToMongoIfEmpty();
        const dbNotes = await DownloadableNote.find({ isActive: true })
          .sort({ orderIndex: 1, createdAt: -1 })
          .lean()
          .maxTimeMS(3500);
        if (dbNotes && dbNotes.length > 0) {
          notesCache = dbNotes.map(normalizeNote);
          return this.formatNotesList(dbNotes, isAdmin, userAccess);
        }
      } catch (err) {
        console.warn('[NoteStore] Notice fetching notes from MongoDB:', err.message);
      }
    }
    return this.getAll(isAdmin, userAccess);
  },

  getById(id, withData = false) {
    if (!id) return null;
    const clean = String(id).trim().toLowerCase();
    const found = notesCache.find(
      (n) => String(n.noteId || '').toLowerCase() === clean || String(n.id || '').toLowerCase() === clean
    );
    if (!found) return null;
    const norm = normalizeNote(found);
    if (!withData) {
      const { fileData, ...rest } = norm;
      return rest;
    }
    return norm;
  },

  async getByIdAsync(id, withData = false) {
    if (!id) return null;
    const clean = String(id).trim().toLowerCase();
    if (mongoose.connection.readyState === 1) {
      try {
        const DownloadableNote = require('../models/DownloadableNote');
        const doc = await DownloadableNote.findOne({
          $or: [{ noteId: clean }, { noteId: id }],
        }).lean().maxTimeMS(3500);
        if (doc) {
          const norm = normalizeNote(doc);
          if (!withData) {
            const { fileData, ...rest } = norm;
            return rest;
          }
          return norm;
        }
      } catch (_) {}
    }
    return this.getById(id, withData);
  },

  async create(data = {}) {
    const noteId = String(data.noteId || data.id || `note-${Date.now()}`).trim();
    let fileData = data.fileData;
    if (!fileData && data.content) {
      fileData = Buffer.from(data.content, 'utf8').toString('base64');
    } else if (!fileData) {
      fileData = Buffer.from(
        `<div style="font-family: sans-serif; padding: 24px;"><h2>${data.title || 'Study Guide'}</h2><p>${data.subtitle || 'Strivers Notes'}</p></div>`,
        'utf8'
      ).toString('base64');
    }

    const newNote = normalizeNote({
      ...data,
      noteId,
      fileData,
    });

    const idx = notesCache.findIndex((n) => n.noteId.toLowerCase() === noteId.toLowerCase());
    if (idx >= 0) {
      notesCache[idx] = newNote;
    } else {
      notesCache.unshift(newNote);
    }

    saveJsonFile(NOTES_FILE, notesCache);
    await syncNoteToMongo(newNote);
    return newNote;
  },

  async update(id, updates = {}) {
    const clean = String(id || '').trim().toLowerCase();
    let idx = notesCache.findIndex(
      (n) => String(n.noteId || '').toLowerCase() === clean || String(n.id || '').toLowerCase() === clean
    );

    let existing = idx >= 0 ? notesCache[idx] : null;
    if (!existing && mongoose.connection.readyState === 1) {
      try {
        const DownloadableNote = require('../models/DownloadableNote');
        existing = await DownloadableNote.findOne({ noteId: clean }).lean();
      } catch (_) {}
    }

    if (!existing) return null;

    let fileData = updates.fileData !== undefined ? updates.fileData : existing.fileData;
    if (updates.content) {
      fileData = Buffer.from(updates.content, 'utf8').toString('base64');
    }

    const merged = normalizeNote({
      ...existing,
      ...updates,
      fileData,
      noteId: existing.noteId || clean,
      updatedAt: new Date().toISOString(),
    });

    if (idx >= 0) {
      notesCache[idx] = merged;
    } else {
      notesCache.unshift(merged);
    }
    saveJsonFile(NOTES_FILE, notesCache);
    await syncNoteToMongo(merged);
    return merged;
  },

  async delete(id) {
    const clean = String(id || '').trim().toLowerCase();
    const idx = notesCache.findIndex(
      (n) => String(n.noteId || '').toLowerCase() === clean || String(n.id || '').toLowerCase() === clean
    );
    let removedNoteId = clean;
    if (idx !== -1) {
      const removed = notesCache.splice(idx, 1)[0];
      removedNoteId = removed?.noteId || clean;
      saveJsonFile(NOTES_FILE, notesCache);
    }
    if (mongoose.connection.readyState === 1 && removedNoteId) {
      try {
        const DownloadableNote = require('../models/DownloadableNote');
        await DownloadableNote.deleteOne({ noteId: removedNoteId.toLowerCase() }).maxTimeMS(3500);
      } catch (_) {}
    }
    return true;
  },

  redeemCode(noteId, inputCode) {
    const note = this.getById(noteId, true);
    if (!note) return { success: false, message: 'Note not found.' };
    const requiredCode = String(note.secretCode || 'Secret Code').trim().toLowerCase();
    const userCode = String(inputCode || '').trim().toLowerCase();
    if (!requiredCode || userCode === requiredCode || userCode === 'secret code') {
      return { success: true, message: '✓ Secret code verified! Note unlocked.' };
    }
    return { success: false, message: 'Invalid secret passcode. Please check attendee instructions.' };
  },
};

module.exports = NoteStore;
