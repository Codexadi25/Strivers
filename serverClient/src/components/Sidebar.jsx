import React, { useState } from 'react';
import Tooltip from '@mui/material/Tooltip';
import IconButton from '@mui/material/IconButton';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import MenuIcon from '@mui/icons-material/Menu';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Avatar from '@mui/material/Avatar';
import SchoolIcon from '@mui/icons-material/School';
import LiveTvIcon from '@mui/icons-material/LiveTv';
import CodeIcon from '@mui/icons-material/Code';
import ShoppingCartOutlinedIcon from '@mui/icons-material/ShoppingCartOutlined';
import FlashOnIcon from '@mui/icons-material/FlashOn';
import DescriptionOutlinedIcon from '@mui/icons-material/DescriptionOutlined';
import PeopleOutlineIcon from '@mui/icons-material/PeopleOutlined';
import MenuBookOutlinedIcon from '@mui/icons-material/MenuBookOutlined';
import RestoreOutlinedIcon from '@mui/icons-material/RestoreOutlined';
import TimelineIcon from '@mui/icons-material/Timeline';
import GridViewIcon from '@mui/icons-material/GridView';
import HubIcon from '@mui/icons-material/Hub';
import WorkOutlineIcon from '@mui/icons-material/WorkOutlined';
import LogoutIcon from '@mui/icons-material/Logout';
import appLogo from '../assets/favicon.ico';
import './Sidebar.css';

const NAV_ITEMS = [
  { id: 'telemetry', label: 'System Telemetry & Logs', icon: GridViewIcon },
  { id: 'courses', label: 'Courses & Masterclasses', icon: SchoolIcon, badge: 'CLIENT SYNC', badgeType: 'badge-live' },
  { id: 'mentorship', label: 'Live Mentorship & Archives', icon: LiveTvIcon, badge: 'LIVE', badgeType: 'badge-new' },
  { id: 'notes', label: 'Downloadable Notes Vault', icon: MenuBookOutlinedIcon, badge: 'DRM VAULT', badgeType: 'badge-react' },
  { id: 'jobs', label: 'Jobs & Placements', icon: WorkOutlineIcon, badge: 'NEW', badgeType: 'badge-new' },
  { id: 'practice', label: 'Practice Sheets & Problems', icon: CodeIcon },
  { id: 'orders', label: 'Orders & Payments', icon: ShoppingCartOutlinedIcon },
  { id: 'tickets', label: 'PG Failure & Tickets', icon: DescriptionOutlinedIcon, badge: 'DISPUTES', badgeType: 'badge-disputes' },
  { id: 'lifeline', label: 'Lifeline Customer Hub', icon: FlashOnIcon },
  { id: 'users', label: 'User Access Control', icon: PeopleOutlineIcon },
  { id: 'refunds', label: 'Refunds Console', icon: RestoreOutlinedIcon },
  { id: 'aditya-integration', label: 'Aditya OS Link', icon: HubIcon, badge: 'API LINK', badgeType: 'badge-live' },
];

export default function Sidebar({ activeTab, onTabChange, user, onLogout }) {
  const [collapsed, setCollapsed] = useState(false);
  const adminEmail = user?.email || 'creedracer111@gmail.com';
  const initials = adminEmail.slice(0, 2).toUpperCase();

  return (
    <aside
      className={`sc-sidebar ${collapsed ? 'collapsed' : ''}`}
      style={{
        width: collapsed ? 76 : undefined,
        minWidth: collapsed ? 76 : undefined,
        transition: 'width 0.2s ease',
      }}
    >
      <div className="sc-sidebar-top">
        <div className="sc-brand" style={{ justifyContent: collapsed ? 'center' : 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div className="sc-brand-icon">
              <img src={appLogo} alt="Strivers logo" className="sc-brand-logo-img" />
            </div>
            {!collapsed && (
              <div>
                <h1 className="sc-brand-title">Strivers</h1>
                <span className="sc-brand-badge">SERVER GUI</span>
              </div>
            )}
          </div>
          <IconButton
            size="small"
            onClick={() => setCollapsed((prev) => !prev)}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            sx={{ color: 'inherit' }}
          >
            {collapsed ? <MenuIcon fontSize="small" /> : <ChevronLeftIcon fontSize="small" />}
          </IconButton>
        </div>

        <nav className="sc-nav" aria-label="ServerClient Sidebar">
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            const Icon = item.icon;
            return (
              <Tooltip key={item.id} title={collapsed ? item.label : ''} placement="right">
                <Button
                  type="button"
                  onClick={() => onTabChange(item.id)}
                  className={`sc-nav-btn ${isActive ? 'active' : ''}`}
                  fullWidth
                  disableRipple={false}
                  sx={{ justifyContent: collapsed ? 'center' : 'space-between', px: collapsed ? 1 : undefined }}
                >
                  <div className="sc-nav-label-group">
                    <Icon className="sc-nav-icon" />
                    {!collapsed && <span>{item.label}</span>}
                  </div>
                  {!collapsed && item.badge && (
                    <Chip
                      label={item.badge}
                      size="small"
                      className={`sc-nav-badge ${item.badgeType}`}
                    />
                  )}
                </Button>
              </Tooltip>
            );
          })}
        </nav>
      </div>

      <div className="sc-sidebar-footer">
        <div className="sc-profile-card">
          <Avatar className="sc-profile-avatar" sx={{ width: 34, height: 34, fontSize: '0.82rem', fontWeight: 800, bgcolor: '#2563EB' }}>
            {initials}
          </Avatar>
          <div className="sc-profile-info">
            <span className="sc-profile-email" title={adminEmail}>
              {adminEmail}
            </span>
            <div className="sc-profile-status">
              <span className="sc-status-dot dot-green" />
              <span>Live Root Admin</span>
            </div>
          </div>
        </div>

        <Button
          variant="outlined"
          color="error"
          fullWidth
          onClick={onLogout}
          startIcon={<LogoutIcon />}
          className="sc-btn-logout"
          title="Sign out of Admin Console"
        >
          Logout
        </Button>
      </div>
    </aside>
  );
}
