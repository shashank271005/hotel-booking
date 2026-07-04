import React from 'react';
import { Search, X, SlidersHorizontal, ArrowUpDown } from 'lucide-react';

const CITIES = [
  "Ahmedabad", "Bengaluru", "Chennai", "Delhi", "Goa", 
  "Gurgaon", "Hyderabad", "Jaipur", "Kolkata", "Mumbai", 
  "Noida", "Pune"
];

export default function Filters({ filters, setFilters, totalCount }) {
  const handleTextChange = (e) => {
    setFilters(prev => ({ ...prev, search: e.target.value, skip: 0 }));
  };

  const handleCityToggle = (city) => {
    setFilters(prev => {
      const isSelected = prev.location === city;
      return {
        ...prev,
        location: isSelected ? '' : city,
        skip: 0
      };
    });
  };

  const handlePriceChange = (field, value) => {
    setFilters(prev => ({
      ...prev,
      [field]: value,
      skip: 0
    }));
  };

  const handleRatingChange = (field, value) => {
    setFilters(prev => ({
      ...prev,
      [field]: value,
      skip: 0
    }));
  };

  const handleSortChange = (e) => {
    setFilters(prev => ({ ...prev, order_by: e.target.value, skip: 0 }));
  };

  const handleLimitChange = (e) => {
    setFilters(prev => ({ ...prev, limit: parseInt(e.target.value), skip: 0 }));
  };

  const clearAllFilters = () => {
    setFilters({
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
  };

  const hasActiveFilters = 
    filters.search || 
    filters.location || 
    filters.min_price || 
    filters.max_price || 
    filters.min_rating || 
    filters.max_rating || 
    filters.order_by;

  return (
    <section className="filters-section">
      {/* Search and Sort Row */}
      <div className="search-sort-row">
        <div className="search-input-wrapper">
          <Search className="search-icon" size={18} />
          <input
            type="text"
            className="search-input"
            placeholder="Search by hotel name or city..."
            value={filters.search}
            onChange={handleTextChange}
          />
          {filters.search && (
            <button 
              className="clear-search-btn"
              onClick={() => setFilters(prev => ({ ...prev, search: '' }))}
            >
              <X size={14} />
            </button>
          )}
        </div>

        <div className="sorting-controls">
          <div className="select-wrapper">
            <ArrowUpDown size={16} className="select-icon" />
            <select 
              value={filters.order_by} 
              onChange={handleSortChange}
              className="sort-select"
            >
              <option value="">Sort: Recommended</option>
              <option value="price">Price: Low to High</option>
              <option value="-price">Price: High to Low</option>
              <option value="-rating">Rating: High to Low</option>
              <option value="rating">Rating: Low to High</option>
            </select>
          </div>

          <div className="select-wrapper">
            <select 
              value={filters.limit} 
              onChange={handleLimitChange}
              className="limit-select"
            >
              <option value="6">6 per page</option>
              <option value="12">12 per page</option>
              <option value="24">24 per page</option>
              <option value="48">48 per page</option>
            </select>
          </div>

          {hasActiveFilters && (
            <button className="clear-filters-btn" onClick={clearAllFilters}>
              Clear Filters
            </button>
          )}
        </div>
      </div>

      {/* City Chips */}
      <div className="city-filter-container">
        <span className="filter-label">Popular Destinations:</span>
        <div className="city-scroll-wrapper">
          {CITIES.map(city => (
            <button
              key={city}
              className={`city-chip ${filters.location === city ? 'active' : ''}`}
              onClick={() => handleCityToggle(city)}
            >
              {city}
            </button>
          ))}
        </div>
      </div>

      {/* Advanced Filters */}
      <div className="advanced-filters-grid">
        <div className="filter-card">
          <div className="filter-card-header">
            <SlidersHorizontal size={14} />
            <span>Price Range (₹)</span>
          </div>
          <div className="price-inputs">
            <div className="input-group">
              <label>Min</label>
              <input
                type="number"
                placeholder="1000"
                value={filters.min_price}
                onChange={(e) => handlePriceChange('min_price', e.target.value)}
                min="0"
              />
            </div>
            <div className="input-group-separator">-</div>
            <div className="input-group">
              <label>Max</label>
              <input
                type="number"
                placeholder="10000"
                value={filters.max_price}
                onChange={(e) => handlePriceChange('max_price', e.target.value)}
                min="0"
              />
            </div>
          </div>
        </div>

        <div className="filter-card">
          <div className="filter-card-header">
            <SlidersHorizontal size={14} />
            <span>Rating Range</span>
          </div>
          <div className="rating-inputs">
            <div className="input-group">
              <label>Min ★</label>
              <select
                value={filters.min_rating}
                onChange={(e) => handleRatingChange('min_rating', e.target.value)}
              >
                <option value="">1.0</option>
                <option value="2.0">2.0</option>
                <option value="3.0">3.0</option>
                <option value="4.0">4.0</option>
                <option value="4.5">4.5</option>
              </select>
            </div>
            <div className="input-group-separator">-</div>
            <div className="input-group">
              <label>Max ★</label>
              <select
                value={filters.max_rating}
                onChange={(e) => handleRatingChange('max_rating', e.target.value)}
              >
                <option value="">5.0</option>
                <option value="2.0">2.0</option>
                <option value="3.0">3.0</option>
                <option value="4.0">4.0</option>
                <option value="5.0">5.0</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      <div className="results-summary">
        <span>Found <strong>{totalCount}</strong> hotels matching your criteria</span>
      </div>
    </section>
  );
}
