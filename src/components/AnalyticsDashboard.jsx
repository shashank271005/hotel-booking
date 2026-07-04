import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { BarChart3, TrendingUp, IndianRupee, Star, AlertCircle } from 'lucide-react';

export default function AnalyticsDashboard() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true);
        // Fetch up to 500 hotels to compile complete statistics
        const result = await api.fetchHotels({ limit: 500 });
        setData(result.data || []);
      } catch (err) {
        console.error(err);
        setError('Failed to aggregate statistics data.');
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  if (loading) {
    return (
      <div className="analytics-loading">
        <div className="spinner"></div>
        <p>Compiling database analytics...</p>
      </div>
    );
  }

  if (error || data.length === 0) {
    return (
      <div className="analytics-error">
        <AlertCircle size={40} />
        <p>{error || 'No hotel data available for statistics.'}</p>
      </div>
    );
  }

  // Statistics Computations
  const totalHotels = data.length;
  
  const totalPrice = data.reduce((acc, h) => acc + (parseFloat(h.price) || 0), 0);
  const avgPrice = totalPrice / totalHotels;
  
  const totalRating = data.reduce((acc, h) => acc + (parseFloat(h.rating) || 0), 0);
  const avgRating = totalRating / totalHotels;

  // Find top rated hotel
  const topRatedHotel = [...data].sort((a, b) => (parseFloat(b.rating) || 0) - (parseFloat(a.rating) || 0))[0];

  // Group by City
  const cityStats = data.reduce((acc, hotel) => {
    const city = hotel.location || 'Unknown';
    if (!acc[city]) {
      acc[city] = { count: 0, totalPrice: 0, totalRating: 0 };
    }
    acc[city].count += 1;
    acc[city].totalPrice += (parseFloat(hotel.price) || 0);
    acc[city].totalRating += (parseFloat(hotel.rating) || 0);
    return acc;
  }, {});

  const cityList = Object.keys(cityStats).map(city => ({
    city,
    count: cityStats[city].count,
    avgPrice: cityStats[city].totalPrice / cityStats[city].count,
    avgRating: cityStats[city].totalRating / cityStats[city].count
  })).sort((a, b) => b.count - a.count); // sort by hotel density

  // Render Horizontal Bar Chart for Average Price by City
  // Find max average price for SVG scaling
  const maxAvgPrice = Math.max(...cityList.map(c => c.avgPrice), 1);
  const maxDensity = Math.max(...cityList.map(c => c.count), 1);

  return (
    <div className="analytics-container fade-in">
      <div className="analytics-intro">
        <h1>Database Analytics & Statistics</h1>
        <p>Real-time analysis compiled from {totalHotels} registered hotels across {cityList.length} major cities.</p>
      </div>

      {/* Stats Cards Row */}
      <div className="stats-cards-grid">
        <div className="stat-card">
          <div className="stat-icon-wrapper blue">
            <BarChart3 size={24} />
          </div>
          <div className="stat-info">
            <span className="stat-label">Total Properties</span>
            <span className="stat-number">{totalHotels}</span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon-wrapper green">
            <IndianRupee size={24} />
          </div>
          <div className="stat-info">
            <span className="stat-label">Average Price / Night</span>
            <span className="stat-number">
              {new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(avgPrice)}
            </span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon-wrapper purple">
            <Star size={24} fill="currentColor" />
          </div>
          <div className="stat-info">
            <span className="stat-label">Average User Rating</span>
            <span className="stat-number">{avgRating.toFixed(2)} ★</span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon-wrapper gold">
            <TrendingUp size={24} />
          </div>
          <div className="stat-info">
            <span className="stat-label">Top Rated Hotel</span>
            <span className="stat-title-label" title={topRatedHotel?.name}>{topRatedHotel?.name}</span>
            <span className="stat-desc-label">Rating: {parseFloat(topRatedHotel?.rating).toFixed(1)} ★</span>
          </div>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="charts-grid-layout">
        {/* Horizontal Bar Chart (Avg Price by City) */}
        <div className="chart-box">
          <div className="chart-header">
            <h3>Average Price by City</h3>
            <p>Average listing price per night in Indian Rupees (₹)</p>
          </div>
          <div className="horizontal-bar-chart">
            {cityList.map(c => {
              const percentage = (c.avgPrice / maxAvgPrice) * 100;
              return (
                <div key={c.city} className="bar-row">
                  <span className="bar-label">{c.city}</span>
                  <div className="bar-wrapper">
                    <div 
                      className="bar-fill price-fill" 
                      style={{ width: `${percentage}%` }}
                    >
                      <span className="bar-value-label">
                        {new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(c.avgPrice)}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Vertical Column Chart (Density by City) */}
        <div className="chart-box">
          <div className="chart-header">
            <h3>Hotel Density by Location</h3>
            <p>Number of hotels listed per city</p>
          </div>
          <div className="vertical-chart-container">
            <div className="vertical-columns-wrapper">
              {cityList.slice(0, 8).map(c => {
                const percentage = (c.count / maxDensity) * 100;
                return (
                  <div key={c.city} className="column-item">
                    <div className="column-bar-wrapper">
                      <div 
                        className="column-bar-fill density-fill" 
                        style={{ height: `${percentage}%` }}
                        title={`${c.count} hotels`}
                      >
                        <span className="column-value-label">{c.count}</span>
                      </div>
                    </div>
                    <span className="column-label">{c.city}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
