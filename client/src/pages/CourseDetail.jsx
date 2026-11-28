import React, { useEffect, useState, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';
import Chip from '@mui/material/Chip';
import Button from '@mui/material/Button';
import Paper from '@mui/material/Paper';
import Accordion from '@mui/material/Accordion';
import AccordionSummary from '@mui/material/AccordionSummary';
import AccordionDetails from '@mui/material/AccordionDetails';
import Avatar from '@mui/material/Avatar';
import Skeleton from '@mui/material/Skeleton';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import ScheduleOutlinedIcon from '@mui/icons-material/ScheduleOutlined';
import SignalCellularAltOutlinedIcon from '@mui/icons-material/SignalCellularAltOutlined';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutlined';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import MenuBookOutlinedIcon from '@mui/icons-material/MenuBookOutlined';
import PlayCircleOutlineIcon from '@mui/icons-material/PlayCircleOutlined';
import SchoolOutlinedIcon from '@mui/icons-material/SchoolOutlined';
import api from '../utils/api';
import { getAuthUser, getAuthToken, syncAuthUser } from '../utils/authStorage';
import Header from '../components/common/Header';
import Footer from '../components/common/Footer';
import CheckoutModal from '../components/checkout/CheckoutModal';
import { nextSessionLabel } from '../config/strivers';
import './CourseDetail.css';

function normalizeCourse(raw, id) {
  if (!raw) return null;
  return {
    productId: raw.productId || id,
    title: raw.title || '',
    description: raw.description || '',
    price: typeof raw.price === 'number' ? raw.price : 74,
    originalPrice: raw.originalPrice || null,
    badge: raw.badge || '',
    imageUrl: raw.imageUrl || '',
    duration: raw.duration || '',
    level: raw.level || '',
    sessionDate: raw.sessionDate || '',
    category: raw.category || 'masterclass',
    isMasterclass: Boolean(raw.isMasterclass || raw.category === 'masterclass'),
    whatYouWillLearn:
      Array.isArray(raw.whatYouWillLearn) && raw.whatYouWillLearn.length > 0
        ? raw.whatYouWillLearn
        : Array.isArray(raw.features)
        ? raw.features
        : [],
    curriculum: Array.isArray(raw.curriculum) ? raw.curriculum : [],
    mentors: Array.isArray(raw.mentors) ? raw.mentors : [],
    timingSlots: Array.isArray(raw.timingSlots) ? raw.timingSlots : [],
    notesAndPdfs: Array.isArray(raw.notesAndPdfs) ? raw.notesAndPdfs : [],
    activeMeetingLink: raw.activeMeetingLink || '',
    meetingCode: raw.meetingCode || '',
    meetingPlatform: raw.meetingPlatform || 'Google Meet',
    sessionStatus: raw.sessionStatus || 'upcoming',
    targetCountdown: raw.targetCountdown || null,
    whatsappGroupLink: raw.whatsappGroupLink || '',
  };
}

export default function CourseDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const courseId = id || 'masterclass';

  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(() => getAuthUser());
  const [checkout, setCheckout] = useState(null);
  const [imgError, setImgError] = useState(false);

  const fallbackSession = useMemo(() => nextSessionLabel(), []);

  useEffect(() => {
    window.scrollTo(0, 0);
    setLoading(true);
    setImgError(false);

    const cachedUser = getAuthUser();
    if (cachedUser) {
      setUser(cachedUser);
    }

    const token = getAuthToken();
    if (token) {
      api
        .get('/auth/me')
        .then((res) => {
          if (res.data?.user) {
            setUser(res.data.user);
            syncAuthUser(res.data.user);
          }
        })
        .catch(() => {
          if (!getAuthToken()) setUser(null);
        });
    }

    api
      .get(`/courses/${encodeURIComponent(courseId)}`)
      .then((res) => {
        if (res.data?.course) {
          setCourse(normalizeCourse(res.data.course, courseId));
        } else {
          setCourse(null);
        }
      })
      .catch(() => {
        setCourse(null);
      })
      .finally(() => setLoading(false));
  }, [courseId]);

  const owned = useMemo(() => {
    if (!user || !course) return false;
    if (user.role === 'admin' || user.isAdmin) return true;
    const cid = String(course.productId || courseId).toLowerCase();
    return Boolean(
      user.enrolledCourses?.some((c) => String(c.courseId).toLowerCase() === cid)
    );
  }, [user, course, courseId]);

  const handleEnrollClick = () => {
    if (!course) return;
    const targetId = course.productId || courseId;
    if (!user) {
      navigate(`/register?plan=${encodeURIComponent(targetId)}`);
      return;
    }
    if (owned) {
      navigate(`/courses/${targetId}/access`);
      return;
    }
    setCheckout({
      plan: {
        id: targetId,
        title: course.title,
        blurb: course.description,
        points: course.whatYouWillLearn || [],
      },
      price: course.price,
    });
  };

  const renderEnrollButton = (testId, fullWidthMobile = false) => {
    if (!course) return null;
    return owned ? (
      <Button
        variant="contained"
        data-testid={testId}
        onClick={handleEnrollClick}
        endIcon={<ArrowForwardIcon />}
        className="course-detail-owned-btn"
        sx={fullWidthMobile ? { width: { xs: '100%', sm: 'auto' } } : undefined}
      >
        Start Learning Now
      </Button>
    ) : (
      <Button
        variant="contained"
        color="primary"
        data-testid={testId}
        onClick={handleEnrollClick}
        endIcon={<ArrowForwardIcon />}
        className="course-detail-enroll-btn"
        sx={fullWidthMobile ? { width: { xs: '100%', sm: 'auto' } } : undefined}
      >
        Enroll Now for ₹{course.price}
      </Button>
    );
  };

  const sessionText =
    course?.sessionDate ||
    (course?.category === 'masterclass' || course?.isMasterclass ? fallbackSession : 'Flexible Schedule');

  const outcomes = course?.whatYouWillLearn || [];
  const curriculumModules = course?.curriculum || [];
  const discountPercent =
    course?.originalPrice && course.originalPrice > course.price
      ? Math.round(((course.originalPrice - course.price) / course.originalPrice) * 100)
      : null;

  return (
    <div className="course-detail-root">
      <Header user={user} />

      <main className="course-detail-main">
        {loading ? (
          <div className="course-detail-skeleton-wrap">
            <section className="course-detail-hero-band">
              <Container maxWidth="lg">
                <Skeleton variant="text" width={110} height={32} sx={{ mb: 2 }} />
                <div className="course-detail-hero-grid">
                  <div>
                    <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
                      <Skeleton variant="rounded" width={90} height={26} />
                      <Skeleton variant="rounded" width={130} height={26} />
                    </div>
                    <Skeleton variant="text" width="85%" height={56} sx={{ mb: 1 }} />
                    <Skeleton variant="text" width="95%" height={24} />
                    <Skeleton variant="text" width="70%" height={24} sx={{ mb: 2 }} />
                    <Skeleton variant="rounded" width={220} height={30} sx={{ mb: 3 }} />
                    <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
                      <Skeleton variant="text" width={80} height={48} />
                      <Skeleton variant="rounded" width={180} height={44} />
                    </div>
                  </div>
                  <div>
                    <Skeleton variant="rounded" width="100%" height={260} sx={{ borderRadius: 3 }} />
                  </div>
                </div>
              </Container>
            </section>
            <Container maxWidth="lg" className="course-detail-body" sx={{ mt: 4 }}>
              <Skeleton variant="text" width={240} height={36} sx={{ mb: 1 }} />
              <Skeleton variant="text" width={380} height={20} sx={{ mb: 3 }} />
              <div className="course-detail-outcomes-grid">
                {[1, 2, 3, 4, 5, 6].map((i) => (
                  <Skeleton key={i} variant="rounded" height={80} sx={{ borderRadius: 2 }} />
                ))}
              </div>
              <Skeleton variant="text" width={280} height={36} sx={{ mt: 5, mb: 1 }} />
              <Skeleton variant="text" width={420} height={20} sx={{ mb: 3 }} />
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} variant="rounded" height={60} sx={{ borderRadius: 2 }} />
                ))}
              </div>
            </Container>
          </div>
        ) : !course ? (
          <Container maxWidth="sm" sx={{ py: 10, textAlign: 'center' }}>
            <Paper elevation={0} sx={{ p: 4, borderRadius: 4, border: '1px solid #E2E8F0', bgcolor: '#F8FAFC' }}>
              <SchoolOutlinedIcon sx={{ fontSize: 56, color: '#94A3B8', mb: 2 }} />
              <Typography variant="h5" sx={{ fontWeight: 800, color: '#0F172A', mb: 1 }}>
                Course Details Unavailable
              </Typography>
              <Typography variant="body2" sx={{ color: '#64748B', mb: 3, lineHeight: 1.6 }}>
                The requested program could not be loaded from the live server. Please check your connection or browse our available catalog.
              </Typography>
              <Button
                variant="contained"
                onClick={() => navigate('/courses')}
                startIcon={<ArrowBackIcon />}
                sx={{ borderRadius: 2, fontWeight: 700 }}
              >
                Browse All Courses
              </Button>
            </Paper>
          </Container>
        ) : (
          <>
            {/* COURSE HEADING SECTION WITH ENROLLMENT BUTTON #1 */}
            <section className="course-detail-hero-band">
              <Container maxWidth="lg">
                <Button
                  startIcon={<ArrowBackIcon />}
                  onClick={() => navigate('/courses')}
                  className="course-detail-back-btn"
                >
                  All Courses
                </Button>

                <div className="course-detail-hero-grid">
                  <div>
                    <div className="course-detail-chips">
                      <Chip
                        size="small"
                        label={course.badge || (course.category || 'COURSE').toUpperCase()}
                        className="course-detail-cat-chip"
                      />
                      {course.duration && (
                        <Chip
                          size="small"
                          icon={<ScheduleOutlinedIcon sx={{ fontSize: 16 }} />}
                          label={course.duration}
                          className="course-detail-meta-chip"
                        />
                      )}
                      {course.level && (
                        <Chip
                          size="small"
                          icon={<SignalCellularAltOutlinedIcon sx={{ fontSize: 16 }} />}
                          label={course.level}
                          className="course-detail-meta-chip"
                        />
                      )}
                    </div>

                    <Typography variant="h1" className="course-detail-title">
                      {course.title}
                    </Typography>

                    <Typography variant="body1" className="course-detail-subtitle">
                      {course.description}
                    </Typography>

                    <div className="course-detail-schedule">
                      <ScheduleOutlinedIcon sx={{ fontSize: 18, color: '#2563EB' }} />
                      <span>Schedule: {sessionText}</span>
                    </div>

                    {/* ENROLLMENT BUTTON AT BOTTOM OF COURSE HEADING */}
                    <div className="course-detail-heading-cta">
                      <div className="course-detail-price-wrap">
                        <span className="course-detail-price-current">₹{course.price}</span>
                        {course.originalPrice && course.originalPrice > course.price && (
                          <span className="course-detail-price-original">₹{course.originalPrice}</span>
                        )}
                        {discountPercent && (
                          <Chip
                            size="small"
                            label={`${discountPercent}% OFF`}
                            color="success"
                            variant="outlined"
                            sx={{ fontWeight: 700 }}
                          />
                        )}
                      </div>

                      {renderEnrollButton('enroll-heading-btn', true)}
                    </div>
                  </div>

                  {/* COURSE PHOTO */}
                  <Paper elevation={0} className="course-detail-image-card">
                    {course.imageUrl && !imgError ? (
                      <img
                        src={course.imageUrl}
                        alt={course.title}
                        className="course-detail-cover-img"
                        onError={() => setImgError(true)}
                      />
                    ) : (
                      <div className="course-detail-image-fallback">
                        <SchoolOutlinedIcon sx={{ fontSize: 56 }} />
                        <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                          {course.title}
                        </Typography>
                      </div>
                    )}
                  </Paper>
                </div>
              </Container>
            </section>

            {/* MAIN CONTENT BODY */}
            <Container maxWidth="lg" className="course-detail-body">
              {/* WHAT YOU WILL LEARN */}
              {outcomes.length > 0 && (
                <section className="course-detail-section">
                  <Typography variant="h2" className="course-detail-section-title">
                    What You Will Learn
                  </Typography>
                  <Typography className="course-detail-section-sub">
                    Practical outcomes and core competencies covered in this program.
                  </Typography>

                  <div className="course-detail-outcomes-grid">
                    {outcomes.map((item, idx) => (
                      <Paper key={idx} elevation={0} className="course-detail-outcome-card">
                        <CheckCircleOutlineIcon fontSize="small" className="course-detail-outcome-icon" />
                        <Typography variant="body2" sx={{ color: '#1E293B', fontWeight: 500, lineHeight: 1.55 }}>
                          {item}
                        </Typography>
                      </Paper>
                    ))}
                  </div>
                </section>
              )}

              {/* COURSE CURRICULUM / COURSE STRUCTURE */}
              {curriculumModules.length > 0 && (
                <section className="course-detail-section">
                  <Typography variant="h2" className="course-detail-section-title">
                    Course Curriculum & Structure
                  </Typography>
                  <Typography className="course-detail-section-sub">
                    Module-by-module breakdown of sessions, frameworks, and hands-on topics.
                  </Typography>

                  <div className="course-detail-accordion-list">
                    {curriculumModules.map((mod, idx) => (
                      <Accordion
                        key={idx}
                        defaultExpanded={idx === 0}
                        elevation={0}
                        className="course-detail-module-accordion"
                      >
                        <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                          <div className="course-detail-module-header">
                            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                              <MenuBookOutlinedIcon sx={{ color: '#2563EB', fontSize: 20 }} />
                              <Typography className="course-detail-module-title">
                                {mod.moduleTitle}
                              </Typography>
                            </div>
                            {mod.duration && (
                              <Chip
                                size="small"
                                label={mod.duration}
                                variant="outlined"
                                sx={{ fontWeight: 600 }}
                              />
                            )}
                          </div>
                        </AccordionSummary>
                        <AccordionDetails sx={{ borderTop: '1px solid #F1F5F9', pt: 2 }}>
                          <ul className="course-detail-lesson-list">
                            {(mod.lessons || []).map((lesson, lIdx) => (
                              <li key={lIdx} className="course-detail-lesson-item">
                                <PlayCircleOutlineIcon sx={{ color: '#2563EB', fontSize: 18, mt: '2px', flexShrink: 0 }} />
                                <span>{lesson}</span>
                              </li>
                            ))}
                          </ul>
                        </AccordionDetails>
                      </Accordion>
                    ))}
                  </div>
                </section>
              )}

              {/* MENTORS */}
              {course.mentors && course.mentors.length > 0 && (
                <section className="course-detail-section course-detail-mentors-section-mobile-hide">
                  <Typography variant="h2" className="course-detail-section-title">
                    Program Mentors
                  </Typography>
                  <div className="course-detail-mentors-grid">
                    {course.mentors.map((mentor, idx) => (
                      <Paper key={idx} elevation={0} className="course-detail-mentor-card">
                        <Avatar
                          src={mentor.avatar || undefined}
                          sx={{ bgcolor: '#2563EB', fontWeight: 700 }}
                        >
                          {(mentor.name || 'M').slice(0, 1).toUpperCase()}
                        </Avatar>
                        <div>
                          <Typography variant="subtitle2" sx={{ fontWeight: 700, color: '#0F172A' }}>
                            {mentor.name}
                          </Typography>
                          <Typography variant="caption" sx={{ color: '#64748B', display: 'block' }}>
                            {mentor.role || mentor.company}
                          </Typography>
                        </div>
                      </Paper>
                    ))}
                  </div>
                </section>
              )}

              {/* ENROLLMENT BUTTON #2 AT END OF CURRICULUM */}
              <Paper elevation={0} className="course-detail-bottom-cta">
                <div>
                  <Typography variant="h5" sx={{ fontWeight: 800, color: '#0F172A', mb: 0.5 }}>
                    Ready to start {course.title}?
                  </Typography>
                  <Typography variant="body2" sx={{ color: '#475569' }}>
                    Instant enrollment access for ₹{course.price} · {sessionText}
                  </Typography>
                </div>

                {renderEnrollButton('enroll-bottom-btn', true)}
              </Paper>
            </Container>
          </>
        )}
      </main>

      <Footer />

      {checkout && (
        <CheckoutModal
          plan={checkout.plan}
          price={checkout.price}
          onClose={() => setCheckout(null)}
        />
      )}
    </div>
  );
}

