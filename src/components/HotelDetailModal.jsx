import React, { useState, useEffect } from 'react';
import { X, Star, MapPin, Calendar, Users, ShieldCheck, Heart, ChevronLeft, ChevronRight, Award, MessageSquare } from 'lucide-react';
import { api } from '../services/api';

const DEFAULT_AMENITIES = [
  { name: 'High-speed Wi-Fi', icon: '📶' },
  { name: 'Swimming Pool', icon: '🏊' },
  { name: 'Fitness Center', icon: '💪' },
  { name: 'Wellness Spa', icon: '💆' },
  { name: 'Multi-cuisine Restaurant', icon: '🍽️' },
  { name: '24/7 Room Service', icon: '🛎️' },
  { name: 'Air Conditioning', icon: '❄️' },
  { name: 'Free Secure Parking', icon: '🚗' }
];

export default function HotelDetailModal({ hotelId, onClose, isWishlisted, onWishlistToggle, onBook }) {
  const [hotel, setHotel] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Image slider index
  const [activePhotoIndex, setActivePhotoIndex] = useState(0);

  // Booking State
  const [checkIn, setCheckIn] = useState('');
  const [checkOut, setCheckOut] = useState('');
  const [guests, setGuests] = useState(1);
  const [bookingConfirmed, setBookingConfirmed] = useState(false);
  const [bookingDetails, setBookingDetails] = useState(null);

  // Reviews State
  const [reviews, setReviews] = useState([]);
  const [newReview, setNewReview] = useState({ name: '', rating: 5, comment: '' });
  const [reviewSubmitted, setReviewSubmitted] = useState(false);

  // Fetch hotel details and reviews on load
  useEffect(() => {
    async function loadHotelDetails() {
      try {
        setLoading(true);
        const result = await api.fetchHotelById(hotelId);
        setHotel(result.data);
        
        // Load reviews from localStorage
        const storedReviews = localStorage.getItem(`hotel_reviews_${hotelId}`);
        if (storedReviews) {
          setReviews(JSON.parse(storedReviews));
        } else {
          // Add some mock reviews initially
          const initialReviews = [
            { id: 1, name: 'Rohan Sharma', rating: 5, comment: 'Absolutely beautiful property! The staff was incredibly friendly and the room was spotless.', date: '2026-06-15' },
            { id: 2, name: 'Anjali Verma', rating: 4, comment: 'Great location and services. The food at the restaurant was superb. Will definitely visit again.', date: '2026-06-28' }
          ];
          localStorage.setItem(`hotel_reviews_${hotelId}`, JSON.stringify(initialReviews));
          setReviews(initialReviews);
        }
      } catch (err) {
        console.error(err);
        setError('Failed to load hotel details. Please try again.');
      } finally {
        setLoading(false);
      }
    }
    loadHotelDetails();
  }, [hotelId]);

  if (loading) {
    return (
      <div className="modal-backdrop">
        <div className="modal-content loading-modal">
          <div className="spinner"></div>
          <p>Fetching hotel details...</p>
        </div>
      </div>
    );
  }

  if (error || !hotel) {
    return (
      <div className="modal-backdrop">
        <div className="modal-content error-modal">
          <button className="close-modal-btn" onClick={onClose}><X /></button>
          <h3>Oops!</h3>
          <p>{error || 'Hotel not found.'}</p>
        </div>
      </div>
    );
  }

  // Calculate pricing metrics
  const priceNum = parseFloat(hotel.price) || 0;
  const formattedPrice = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  }).format(priceNum);

  let nights = 0;
  if (checkIn && checkOut) {
    const start = new Date(checkIn);
    const end = new Date(checkOut);
    const diff = end - start;
    if (diff > 0) {
      nights = Math.ceil(diff / (1000 * 60 * 60 * 24));
    }
  }

  const baseCost = priceNum * (nights || 1) * guests;
  const gst = baseCost * 0.18; // 18% GST
  const serviceCharge = baseCost * 0.05; // 5% Service Charge
  const totalCost = baseCost + gst + serviceCharge;

  const formattedTotalCost = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  }).format(totalCost);

  // Photos handling
  const photos = hotel.photos && hotel.photos.length > 0 
    ? hotel.photos 
    : [hotel.thumbnail || 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=1080'];

  const nextPhoto = () => {
    setActivePhotoIndex(prev => (prev + 1) % photos.length);
  };

  const prevPhoto = () => {
    setActivePhotoIndex(prev => (prev - 1 + photos.length) % photos.length);
  };

  // Booking execution
  const handleBookingSubmit = (e) => {
    e.preventDefault();
    if (!checkIn || !checkOut || nights <= 0) {
      alert('Please enter valid check-in and check-out dates.');
      return;
    }

    const booking = {
      id: `BK-${Math.floor(100000 + Math.random() * 900000)}`,
      hotelId: hotel.id,
      hotelName: hotel.name,
      hotelThumbnail: hotel.thumbnail,
      hotelLocation: hotel.location,
      checkIn,
      checkOut,
      guests,
      nights,
      totalCost,
      bookingDate: new Date().toLocaleDateString()
    };

    onBook(booking);
    setBookingDetails(booking);
    setBookingConfirmed(true);
  };

  // Review submission
  const handleReviewSubmit = (e) => {
    e.preventDefault();
    if (!newReview.name || !newReview.comment) {
      alert('Please enter your name and comment.');
      return;
    }

    const review = {
      id: Date.now(),
      name: newReview.name,
      rating: parseInt(newReview.rating),
      comment: newReview.comment,
      date: new Date().toISOString().split('T')[0]
    };

    const updatedReviews = [review, ...reviews];
    setReviews(updatedReviews);
    localStorage.setItem(`hotel_reviews_${hotelId}`, JSON.stringify(updatedReviews));
    setNewReview({ name: '', rating: 5, comment: '' });
    setReviewSubmitted(true);

    // Fade out review success note after 3 seconds
    setTimeout(() => {
      setReviewSubmitted(false);
    }, 3000);
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-content detail-modal-content" onClick={e => e.stopPropagation()}>
        <button className="close-modal-btn" onClick={onClose} aria-label="Close modal">
          <X size={20} />
        </button>

        {bookingConfirmed ? (
          <div className="booking-success-view">
            <div className="success-icon-wrapper">
              <ShieldCheck className="success-icon" size={60} />
            </div>
            <h2>Booking Confirmed!</h2>
            <p className="success-subtitle">Your stay at <strong>{hotel.name}</strong> is booked.</p>

            <div className="booking-summary-box">
              <div className="summary-row">
                <span>Booking ID:</span>
                <strong>{bookingDetails.id}</strong>
              </div>
              <div className="summary-row">
                <span>Location:</span>
                <span>{bookingDetails.hotelLocation}</span>
              </div>
              <div className="summary-row">
                <span>Dates:</span>
                <span>{bookingDetails.checkIn} to {bookingDetails.checkOut} ({bookingDetails.nights} nights)</span>
              </div>
              <div className="summary-row">
                <span>Guests:</span>
                <span>{bookingDetails.guests} {bookingDetails.guests > 1 ? 'Guests' : 'Guest'}</span>
              </div>
              <div className="summary-divider"></div>
              <div className="summary-row total-row">
                <span>Total Paid:</span>
                <span className="success-cost">{new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(bookingDetails.totalCost)}</span>
              </div>
            </div>

            <p className="success-footnote">A confirmation email has been simulated. Show this ID at check-in.</p>
            <button className="btn-primary success-done-btn" onClick={onClose}>Done</button>
          </div>
        ) : (
          <div className="detail-grid">
            {/* Left Content (Details, Photos, Description, Reviews) */}
            <div className="detail-left-column">
              {/* Photo Carousel */}
              <div className="photo-carousel-wrapper">
                <img 
                  src={photos[activePhotoIndex]} 
                  alt={`${hotel.name} Gallery ${activePhotoIndex + 1}`} 
                  className="carousel-img"
                />
                
                {photos.length > 1 && (
                  <>
                    <button className="carousel-nav-btn prev" onClick={prevPhoto}>
                      <ChevronLeft size={20} />
                    </button>
                    <button className="carousel-nav-btn next" onClick={nextPhoto}>
                      <ChevronRight size={20} />
                    </button>
                    
                    <div className="carousel-indicators">
                      {photos.map((_, i) => (
                        <span 
                          key={i} 
                          className={`indicator-dot ${i === activePhotoIndex ? 'active' : ''}`}
                          onClick={() => setActivePhotoIndex(i)}
                        />
                      ))}
                    </div>
                  </>
                )}
              </div>

              {/* Title & Metadata */}
              <div className="detail-header-block">
                <div className="detail-header-left">
                  <div className="badge-row">
                    <span className="detail-location-badge">
                      <MapPin size={12} />
                      {hotel.location}
                    </span>
                    {parseFloat(hotel.rating) >= 4.5 && (
                      <span className="premium-badge">
                        <Award size={12} />
                        Top Rated
                      </span>
                    )}
                  </div>
                  <h1>{hotel.name}</h1>
                </div>

                <div className="detail-header-right">
                  <div className="detail-rating-wrapper">
                    <div className="stars-wrapper">
                      <Star size={16} fill="currentColor" className="star-icon" />
                      <span className="rating-value">{parseFloat(hotel.rating).toFixed(1)}</span>
                    </div>
                    <span className="reviews-count">({reviews.length} Verified Reviews)</span>
                  </div>
                  
                  <button 
                    className={`wishlist-detail-btn ${isWishlisted ? 'active' : ''}`}
                    onClick={() => onWishlistToggle(hotel.id)}
                  >
                    <Heart size={18} fill={isWishlisted ? 'currentColor' : 'none'} />
                    <span>{isWishlisted ? 'Wishlisted' : 'Add to Wishlist'}</span>
                  </button>
                </div>
              </div>

              {/* Description */}
              <div className="detail-section">
                <h2>Description</h2>
                <p className="detail-description-text">{hotel.description}</p>
              </div>

              {/* Amenities */}
              <div className="detail-section">
                <h2>Hotel Amenities</h2>
                <div className="amenities-grid">
                  {DEFAULT_AMENITIES.map((amenity, index) => (
                    <div key={index} className="amenity-item">
                      <span className="amenity-icon">{amenity.icon}</span>
                      <span className="amenity-name">{amenity.name}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Reviews Section */}
              <div className="detail-section reviews-section">
                <div className="section-title-icon">
                  <MessageSquare size={18} />
                  <h2>Guest Reviews & Feedback</h2>
                </div>

                <div className="reviews-list">
                  {reviews.length === 0 ? (
                    <p className="no-reviews">No reviews yet. Be the first to share your experience!</p>
                  ) : (
                    reviews.map(review => (
                      <div key={review.id} className="review-card">
                        <div className="review-header">
                          <span className="reviewer-name">{review.name}</span>
                          <span className="review-date">{review.date}</span>
                        </div>
                        <div className="review-rating">
                          {[...Array(5)].map((_, i) => (
                            <Star 
                              key={i} 
                              size={12} 
                              fill={i < review.rating ? 'currentColor' : 'none'} 
                              className={i < review.rating ? 'star-filled' : 'star-empty'} 
                            />
                          ))}
                        </div>
                        <p className="review-comment">"{review.comment}"</p>
                      </div>
                    ))
                  )}
                </div>

                {/* Add Review Form */}
                <form className="add-review-form" onSubmit={handleReviewSubmit}>
                  <h3>Write a Review</h3>
                  {reviewSubmitted && (
                    <div className="review-success-note">Thank you! Your review was posted.</div>
                  )}
                  <div className="form-row-2">
                    <div className="form-group">
                      <label htmlFor="reviewerName">Your Name</label>
                      <input
                        id="reviewerName"
                        type="text"
                        placeholder="e.g. Priyanshu Das"
                        value={newReview.name}
                        onChange={e => setNewReview(prev => ({ ...prev, name: e.target.value }))}
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label htmlFor="reviewerRating">Rating</label>
                      <select
                        id="reviewerRating"
                        value={newReview.rating}
                        onChange={e => setNewReview(prev => ({ ...prev, rating: parseInt(e.target.value) }))}
                      >
                        <option value="5">5 Stars (Excellent)</option>
                        <option value="4">4 Stars (Very Good)</option>
                        <option value="3">3 Stars (Average)</option>
                        <option value="2">2 Stars (Poor)</option>
                        <option value="1">1 Star (Terrible)</option>
                      </select>
                    </div>
                  </div>
                  <div className="form-group mt-3">
                    <label htmlFor="reviewerComment">Comments</label>
                    <textarea
                      id="reviewerComment"
                      rows="3"
                      placeholder="Share your stay experience, service review, or room details..."
                      value={newReview.comment}
                      onChange={e => setNewReview(prev => ({ ...prev, comment: e.target.value }))}
                      required
                    ></textarea>
                  </div>
                  <button type="submit" className="btn-secondary submit-review-btn">Submit Review</button>
                </form>
              </div>
            </div>

            {/* Right Column (Booking Form Panel) */}
            <div className="detail-right-column">
              <div className="booking-sticky-card">
                <div className="price-header">
                  <span className="price-bold">{formattedPrice}</span>
                  <span className="price-unit">/ night</span>
                </div>

                <form className="booking-inner-form" onSubmit={handleBookingSubmit}>
                  <div className="form-group">
                    <label>
                      <Calendar size={14} className="input-field-icon" />
                      <span>Check-In Date</span>
                    </label>
                    <input
                      type="date"
                      value={checkIn}
                      onChange={e => setCheckIn(e.target.value)}
                      min={new Date().toISOString().split('T')[0]}
                      required
                    />
                  </div>

                  <div className="form-group mt-3">
                    <label>
                      <Calendar size={14} className="input-field-icon" />
                      <span>Check-Out Date</span>
                    </label>
                    <input
                      type="date"
                      value={checkOut}
                      onChange={e => setCheckOut(e.target.value)}
                      min={checkIn || new Date().toISOString().split('T')[0]}
                      required
                    />
                  </div>

                  <div className="form-group mt-3">
                    <label>
                      <Users size={14} className="input-field-icon" />
                      <span>Guests</span>
                    </label>
                    <select value={guests} onChange={e => setGuests(parseInt(e.target.value))}>
                      <option value="1">1 Guest</option>
                      <option value="2">2 Guests</option>
                      <option value="3">3 Guests</option>
                      <option value="4">4 Guests</option>
                    </select>
                  </div>

                  {nights > 0 && (
                    <div className="booking-breakdown-details">
                      <h3>Price Breakdown</h3>
                      <div className="price-breakdown-row">
                        <span>{formattedPrice} x {nights} nights x {guests} {guests > 1 ? 'guests' : 'guest'}</span>
                        <span>{new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(baseCost)}</span>
                      </div>
                      <div className="price-breakdown-row">
                        <span>GST (18%)</span>
                        <span>{new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(gst)}</span>
                      </div>
                      <div className="price-breakdown-row">
                        <span>Service & Amenity Fee (5%)</span>
                        <span>{new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(serviceCharge)}</span>
                      </div>
                      <div className="price-breakdown-divider"></div>
                      <div className="price-breakdown-row total-cost-row">
                        <span>Total (Incl. Taxes)</span>
                        <span>{formattedTotalCost}</span>
                      </div>
                    </div>
                  )}

                  <button 
                    type="submit" 
                    className="btn-primary booking-submit-btn mt-4"
                  >
                    Book Room
                  </button>
                </form>

                <p className="booking-card-footer">
                  ⚡ instant booking validation. No credit card required.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
