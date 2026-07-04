import React from 'react';
import { Hotel, Compass, Heart, BarChart3, Settings, Moon, Sun } from 'lucide-react';

export default function Header({ activeView, setActiveView, theme, toggleTheme, wishlistCount, bookingsCount }) {
  return (
    <header className="app-header">
      <div className="header-container">
        <div className="logo-container" onClick={() => setActiveView('explore')}>
          <div className="logo-icon-wrapper">
            <Hotel className="logo-icon" size={24} />
          </div>
          <span className="logo-text">HotelExplorer</span>
        </div>

        <nav className="header-nav">
          <button 
            className={`nav-link ${activeView === 'explore' ? 'active' : ''}`}
            onClick={() => setActiveView('explore')}
          >
            <Compass size={18} />
            <span>Explore</span>
          </button>
          
          <button 
            className={`nav-link ${activeView === 'bookings' ? 'active' : ''}`}
            onClick={() => setActiveView('bookings')}
          >
            <Heart size={18} />
            <span>Wishlist & Bookings</span>
            {(wishlistCount > 0 || bookingsCount > 0) && (
              <span className="badge-count">{wishlistCount + bookingsCount}</span>
            )}
          </button>
          
          <button 
            className={`nav-link ${activeView === 'analytics' ? 'active' : ''}`}
            onClick={() => setActiveView('analytics')}
          >
            <BarChart3 size={18} />
            <span>Analytics</span>
          </button>
          
          <button 
            className={`nav-link ${activeView === 'admin' ? 'active' : ''}`}
            onClick={() => setActiveView('admin')}
          >
            <Settings size={18} />
            <span>Admin Panel</span>
          </button>
        </nav>

        <div className="header-actions">
          <button 
            className="theme-toggle-btn" 
            onClick={toggleTheme} 
            title={`Switch to ${theme === 'light' ? 'Dark' : 'Light'} Mode`}
            aria-label="Toggle Theme"
          >
            {theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
          </button>
        </div>
      </div>
    </header>
  );
}
