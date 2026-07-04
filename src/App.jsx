import React, { useState, useEffect, useCallback } from 'react';
import Header from './components/Header';
import Filters from './components/Filters';
import HotelCard from './components/HotelCard';
import HotelDetailModal from './components/HotelDetailModal';
import AnalyticsDashboard from './components/AnalyticsDashboard';
import AdminCrud from './components/AdminCrud';
import { api } from './services/api';
import { Bookmark, ClipboardList, RefreshCw, Sparkles } from 'lucide-react';

const HERO_IMAGES = [
  {
    src: "https://images.unsplash.com/photo-1551918120-9739cb430c6d?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080",
    title: "Luxury Awaits You",
    tagline: "Experience world-class hospitality in India's top business & leisure hubs."
  },
  {
    src: "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080",
    title: "Unwind in Comfort",
    tagline: "From premium amenities to peaceful getaways, find your perfect stay."
  },
  {
    src: "https://images.unsplash.com/photo-1576354302919-96748cb8299e?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080",
    title: "Scenic Views & Wellness",
    tagline: "Indulge in properties featuring premium spas, rooftop pools, and stunning design."
  }
];

export default function App() {
  // Navigation & Theme
  const [activeView, setActiveView] = useState('explore');
  const [theme, setTheme] = useState(() => localStorage.getItem('explorer_theme') || 'light');
  
  // Hotel Detail Modal
  const [selectedHotelId, setSelectedHotelId] = useState(null);

  // Wishlist & Bookings state
  const [wishlist, setWishlist] = useState(() => {
    const saved = localStorage.getItem('explorer_wishlist');
    return saved ? JSON.parse(saved) : [];
  });
  
  const [bookings, setBookings] = useState(() => {
    const saved = localStorage.getItem('explorer_bookings');
    return saved ? JSON.parse(saved) : [];
  });

  // Filters State
  const [filters, setFilters] = useState({
    search: '',
    location: '',
    min_price: '',
    max_price: '',
    min_rating: '',
    max_rating: '',
    order_by: '',
    limit: 12,
    skip: 0
  });

  // Hotel List state
  const [hotels, setHotels] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Hero slide index
  const [heroSlide, setHeroSlide] = useState(0);

  // Sync theme with body class
  useEffect(() => {
    if (theme === 'dark') {
      document.body.classList.add('dark-mode');
    } else {
      document.body.classList.remove('dark-mode');
    }
    localStorage.setItem('explorer_theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => (prev === 'light' ? 'dark' : 'light'));
  };

  // Sync wishlist & bookings with localStorage
  useEffect(() => {
    localStorage.setItem('explorer_wishlist', JSON.stringify(wishlist));
  }, [wishlist]);

  useEffect(() => {
    localStorage.setItem('explorer_bookings', JSON.stringify(bookings));
  }, [bookings]);

  // Hero carousel auto slide
  useEffect(() => {
    const timer = setInterval(() => {
      setHeroSlide(prev => (prev + 1) % HERO_IMAGES.length);
    }, 4500);
    return () => clearInterval(timer);
  }, []);

  // Fetch hotels handler
  const loadHotels = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const result = await api.fetchHotels(filters);
      setHotels(result.data || []);
      setTotalCount(result.count || 0);
    } catch (err) {
      console.error(err);
      setError('Could not retrieve hotels. Make sure the API service is online.');
    } finally {
      setLoading(false);
    }
  }, [filters]);

  // Trigger load when filters or activeView changes
  useEffect(() => {
    if (activeView === 'explore') {
      loadHotels();
    }
  }, [loadHotels, activeView]);

  // Wishlist actions
  const handleWishlistToggle = (id) => {
    setWishlist(prev => {
      if (prev.includes(id)) {
        return prev.filter(item => item !== id);
      } else {
        return [...prev, id];
      }
    });
  };

  // Booking actions
  const handleNewBooking = (newBooking) => {
    setBookings(prev => [newBooking, ...prev]);
  };

  const handleCancelBooking = (bookingId) => {
    if (window.confirm('Are you sure you want to cancel this booking?')) {
      setBookings(prev => prev.filter(b => b.id !== bookingId));
    }
  };

  // Wishlisted hotels list
  const wishlistedHotels = hotels.filter(h => wishlist.includes(h.id));

  // Pagination page count
  const currentPage = Math.floor(filters.skip / filters.limit) + 1;
  const totalPages = Math.ceil(totalCount / filters.limit) || 1;

  const handlePrevPage = () => {
    if (filters.skip >= filters.limit) {
      setFilters(prev => ({ ...prev, skip: prev.skip - prev.limit }));
    }
  };

  const handleNextPage = () => {
    if (filters.skip + filters.limit < totalCount) {
      setFilters(prev => ({ ...prev, skip: prev.skip + prev.limit }));
    }
  };

  return (
    <>
      <Header 
        activeView={activeView} 
        setActiveView={setActiveView} 
        theme={theme} 
        toggleTheme={toggleTheme}
        wishlistCount={wishlist.length}
        bookingsCount={bookings.length}
      />

      <main className="app-main">
        {activeView === 'explore' && (
          <div className="fade-in">
            {/* Hero Carousel */}
            <section className="hero-carousel-container">
              {HERO_IMAGES.map((slide, index) => (
                <div 
                  key={index} 
                  className={`hero-slide ${index === heroSlide ? 'active' : ''}`}
                >
                  <img src={slide.src} alt="" className="hero-img" />
                  <div className="hero-content">
                    <span className="hero-badge">Special Deals Inside</span>
                    <h2>{slide.title}</h2>
                    <p>{slide.tagline}</p>
                    <button className="hero-btn" onClick={() => {
                      const element = document.querySelector('.filters-section');
                      element?.scrollIntoView({ behavior: 'smooth' });
                    }}>
                      <Sparkles size={16} />
                      <span>Explore Properties</span>
                    </button>
                  </div>
                </div>
              ))}
              <button className="carousel-arrow prev" onClick={() => setHeroSlide(prev => (prev - 1 + HERO_IMAGES.length) % HERO_IMAGES.length)}>‹</button>
              <button className="carousel-arrow next" onClick={() => setHeroSlide(prev => (prev + 1) % HERO_IMAGES.length)}>›</button>
            </section>

            {/* Filters panel */}
            <Filters filters={filters} setFilters={setFilters} totalCount={totalCount} />

            {/* Hotels Grid */}
            {loading ? (
              <div className="analytics-loading">
                <div className="spinner"></div>
                <p>Retrieving hotel properties...</p>
              </div>
            ) : error ? (
              <div className="analytics-error">
                <p>{error}</p>
                <button className="pagination-btn" onClick={loadHotels}>
                  <RefreshCw size={14} />
                  <span>Retry Connection</span>
                </button>
              </div>
            ) : hotels.length === 0 ? (
              <div className="empty-view-state">
                <p>No hotels match your filters or search terms.</p>
                <button className="btn-secondary" onClick={() => setFilters({
                  search: '', location: '', min_price: '', max_price: '', min_rating: '', max_rating: '', order_by: '', limit: 12, skip: 0
                })}>Reset Filters</button>
              </div>
            ) : (
              <>
                <div className="hotels-grid">
                  {hotels.map(hotel => (
                    <HotelCard 
                      key={hotel.id} 
                      hotel={hotel} 
                      isWishlisted={wishlist.includes(hotel.id)} 
                      onWishlistToggle={handleWishlistToggle}
                      onViewDetails={() => setSelectedHotelId(hotel.id)}
                    />
                  ))}
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="pagination-row">
                    <button 
                      className="pagination-btn" 
                      onClick={handlePrevPage}
                      disabled={filters.skip === 0}
                    >
                      ‹ Previous
                    </button>
                    <span className="page-indicator">Page {currentPage} of {totalPages}</span>
                    <button 
                      className="pagination-btn" 
                      onClick={handleNextPage}
                      disabled={filters.skip + filters.limit >= totalCount}
                    >
                      Next ›
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        )}

        {activeView === 'bookings' && (
          <div className="bookings-view-container fade-in">
            {/* Wishlist */}
            <section className="wishlist-section">
              <div className="view-sub-header">
                <Bookmark size={22} className="inline-icon" />
                <h2>My Wishlisted Hotels</h2>
              </div>
              {wishlistedHotels.length === 0 ? (
                <div className="empty-view-state">
                  <p>Your wishlist is empty. Tap the heart icons on hotel cards to add favorites.</p>
                  <button className="btn-primary" onClick={() => setActiveView('explore')}>Explore Hotels</button>
                </div>
              ) : (
                <div className="hotels-grid">
                  {wishlistedHotels.map(hotel => (
                    <HotelCard 
                      key={hotel.id} 
                      hotel={hotel} 
                      isWishlisted={true} 
                      onWishlistToggle={handleWishlistToggle}
                      onViewDetails={() => setSelectedHotelId(hotel.id)}
                    />
                  ))}
                </div>
              )}
            </section>

            {/* Bookings history */}
            <section className="bookings-history-section">
              <div className="view-sub-header">
                <ClipboardList size={22} className="inline-icon" />
                <h2>My Booking History</h2>
              </div>
              {bookings.length === 0 ? (
                <div className="empty-view-state">
                  <p>You have no active or past bookings simulated.</p>
                </div>
              ) : (
                <div className="bookings-history-list">
                  {bookings.map(booking => (
                    <article key={booking.id} className="booking-history-card">
                      <img src={booking.hotelThumbnail || 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=500'} alt="" className="booking-card-thumb" />
                      <div className="booking-card-body">
                        <h3>{booking.hotelName}</h3>
                        <div className="booking-meta-row">
                          <span>Booking ID:</span>
                          <strong>{booking.id}</strong>
                        </div>
                        <div className="booking-meta-row">
                          <span>Dates:</span>
                          <span>{booking.checkIn} to {booking.checkOut} ({booking.nights} nights)</span>
                        </div>
                        <div className="booking-meta-row">
                          <span>Guests:</span>
                          <span>{booking.guests} {booking.guests > 1 ? 'guests' : 'guest'}</span>
                        </div>
                        <div className="booking-meta-row">
                          <span>Booked on:</span>
                          <span>{booking.bookingDate}</span>
                        </div>

                        <div className="booking-card-footer-info">
                          <span className="booking-status">Confirmed</span>
                          <span className="booking-price">
                            {new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(booking.totalCost)}
                          </span>
                        </div>
                        
                        <button 
                          className="clear-filters-btn mt-3" 
                          style={{ width: '100%', padding: '0.5rem' }}
                          onClick={() => handleCancelBooking(booking.id)}
                        >
                          Cancel Booking
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>
          </div>
        )}

        {activeView === 'analytics' && <AnalyticsDashboard />}

        {activeView === 'admin' && <AdminCrud />}
      </main>

      {/* Hotel Detail Modal */}
      {selectedHotelId && (
        <HotelDetailModal 
          hotelId={selectedHotelId} 
          onClose={() => setSelectedHotelId(null)}
          isWishlisted={wishlist.includes(selectedHotelId)}
          onWishlistToggle={handleWishlistToggle}
          onBook={handleNewBooking}
        />
      )}

      <footer style={{ borderTop: '1px solid var(--border-color)', padding: '2rem 0', marginTop: '4rem', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
        <p>&copy; 2026 Hotel Explorer search engine portal. Built with React & Vite.</p>
      </footer>
    </>
  );
}
