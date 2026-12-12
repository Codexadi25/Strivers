const router = require('express').Router();
const {
  getJobs,
  getJobById,
  adminGetJobs,
  adminCreateJob,
  adminUpdateJob,
  adminDeleteJob,
} = require('../controllers/jobController');
const { verifyFirebaseToken, verifyAdmin } = require('../middlewares/authMiddleware');

// Public Job & Placement Opportunities Endpoints
router.get('/', getJobs);
router.get('/admin/all', verifyFirebaseToken, verifyAdmin, adminGetJobs);
router.get('/:id', getJobById);

// Admin (serverClient) Management Endpoints
router.post('/admin', verifyFirebaseToken, verifyAdmin, adminCreateJob);
router.put('/admin/:id', verifyFirebaseToken, verifyAdmin, adminUpdateJob);
router.delete('/admin/:id', verifyFirebaseToken, verifyAdmin, adminDeleteJob);

module.exports = router;
