import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { Plus, Edit2, Trash2, Search, X, Check, AlertTriangle, Star } from 'lucide-react';

const CITIES = [
  "Ahmedabad", "Bengaluru", "Chennai", "Delhi", "Goa", 
  "Gurgaon", "Hyderabad", "Jaipur", "Kolkata", "Mumbai", 
  "Noida", "Pune"
];

export default function AdminCrud() {
  const [hotels, setHotels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  
  // Notification State
  const [notification, setNotification] = useState(null);

  // Form State
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    price: '',
    location: CITIES[0],
    rating: '3.5',
    thumbnail: '',
    description: '',
    photos: ''
  });

  // Load hotels
  const loadHotels = async () => {
    try {
      setLoading(true);
      const result = await api.fetchHotels({ limit: 500 });
      setHotels(result.data || []);
    } catch (err) {
      console.error(err);
      showNotification('Failed to load hotels list', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadHotels();
  }, []);

  const showNotification = (msg, type = 'success') => {
    setNotification({ msg, type });
    setTimeout(() => {
      setNotification(null);
    }, 4000);
  };

  // Open Form for Adding
  const openAddForm = () => {
    setEditingId(null);
    setFormData({
      name: '',
      price: '',
      location: CITIES[0],
      rating: '3.5',
      thumbnail: '',
      description: '',
      photos: ''
    });
    setShowForm(true);
  };

  // Open Form for Editing
  const openEditForm = (hotel) => {
    setEditingId(hotel.id);
    setFormData({
      name: hotel.name,
      price: hotel.price,
      location: hotel.location,
      rating: String(hotel.rating),
      thumbnail: hotel.thumbnail || '',
      description: hotel.description || '',
      photos: Array.isArray(hotel.photos) ? hotel.photos.join(', ') : ''
    });
    setShowForm(true);
  };

  // Handle Form Input Change
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  // Handle Form Submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.price || !formData.location) {
      alert('Please fill in Name, Price, and Location.');
      return;
    }

    try {
      if (editingId) {
        // Update Action
        const result = await api.updateHotel(editingId, formData);
        showNotification(result.message || 'Hotel updated successfully!');
      } else {
        // Create Action
        const result = await api.createHotel(formData);
        showNotification(result.message || 'Hotel added successfully!');
      }
      setShowForm(false);
      loadHotels();
    } catch (err) {
      console.error(err);
      showNotification('Operation failed. Check api details.', 'error');
    }
  };

  // Handle Deletion
  const handleDelete = async (id, name) => {
    if (!window.confirm(`Are you sure you want to delete "${name}"?`)) return;

    try {
      const result = await api.deleteHotel(id);
      showNotification(result.message || 'Hotel deleted successfully!');
      loadHotels();
    } catch (err) {
      console.error(err);
      showNotification('Delete operation failed.', 'error');
    }
  };

  // Filter list by query
  const filteredHotels = hotels.filter(h => 
    h.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    h.location.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="admin-container fade-in">
      <div className="admin-header-row">
        <div>
          <h1>Inventory Control Panel</h1>
          <p>Register new properties, adjust prices, or remove properties from the listings.</p>
        </div>
        <button className="btn-primary add-hotel-btn" onClick={openAddForm}>
          <Plus size={16} />
          <span>Add New Property</span>
        </button>
      </div>

      {notification && (
        <div className={`notification-banner ${notification.type}`}>
          {notification.type === 'success' ? <Check size={18} /> : <AlertTriangle size={18} />}
          <span>{notification.msg}</span>
          <button className="close-banner" onClick={() => setNotification(null)}><X size={14} /></button>
        </div>
      )}

      {/* Form Modal overlay */}
      {showForm && (
        <div className="modal-backdrop" onClick={() => setShowForm(false)}>
          <div className="modal-content admin-form-modal" onClick={e => e.stopPropagation()}>
            <button className="close-modal-btn" onClick={() => setShowForm(false)}><X size={20} /></button>
            
            <h2>{editingId ? 'Edit Hotel Listing' : 'Register New Hotel'}</h2>
            <form onSubmit={handleSubmit} className="crud-form">
              <div className="form-group">
                <label htmlFor="name">Property Name *</label>
                <input
                  id="name"
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="e.g. Royal Palace Resort"
                  required
                />
              </div>

              <div className="form-row-2 mt-3">
                <div className="form-group">
                  <label htmlFor="price">Price per Night (₹) *</label>
                  <input
                    id="price"
                    type="number"
                    name="price"
                    value={formData.price}
                    onChange={handleChange}
                    placeholder="e.g. 5500"
                    min="1"
                    required
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="location">City Location *</label>
                  <select
                    id="location"
                    name="location"
                    value={formData.location}
                    onChange={handleChange}
                    required
                  >
                    {CITIES.map(city => (
                      <option key={city} value={city}>{city}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="form-row-2 mt-3">
                <div className="form-group">
                  <label htmlFor="rating">User Rating (1.0 - 5.0)</label>
                  <select
                    id="rating"
                    name="rating"
                    value={formData.rating}
                    onChange={handleChange}
                  >
                    <option value="5.0">5.0 (Excellent)</option>
                    <option value="4.5">4.5 (Very Good)</option>
                    <option value="4.0">4.0 (Good)</option>
                    <option value="3.5">3.5 (Average)</option>
                    <option value="3.0">3.0 (Fair)</option>
                    <option value="2.5">2.5 (Poor)</option>
                  </select>
                </div>
                <div className="form-group">
                  <label htmlFor="thumbnail">Thumbnail Image URL</label>
                  <input
                    id="thumbnail"
                    type="url"
                    name="thumbnail"
                    value={formData.thumbnail}
                    onChange={handleChange}
                    placeholder="https://images.unsplash.com/photo-..."
                  />
                </div>
              </div>

              <div className="form-group mt-3">
                <label htmlFor="description">Listing Description</label>
                <textarea
                  id="description"
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  rows="3"
                  placeholder="Describe property features, guest access, nearby transit, etc..."
                ></textarea>
              </div>

              <div className="form-group mt-3">
                <label htmlFor="photos">Additional Photo Gallery URLs (comma separated)</label>
                <input
                  id="photos"
                  type="text"
                  name="photos"
                  value={formData.photos}
                  onChange={handleChange}
                  placeholder="https://img1.com, https://img2.com"
                />
              </div>

              <div className="form-submit-row mt-4">
                <button type="button" className="btn-secondary" onClick={() => setShowForm(false)}>Cancel</button>
                <button type="submit" className="btn-primary">{editingId ? 'Save Changes' : 'Publish Listing'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Datatable and search */}
      <div className="table-card">
        <div className="table-header-toolbar">
          <div className="table-search-box">
            <Search size={16} className="search-icon" />
            <input
              type="text"
              placeholder="Filter by hotel name or location..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
            />
          </div>
          <span className="table-total-indicator">Showing {filteredHotels.length} of {hotels.length} entries</span>
        </div>

        {loading ? (
          <div className="table-loading-spinner">
            <div className="spinner"></div>
            <p>Loading database inventory...</p>
          </div>
        ) : filteredHotels.length === 0 ? (
          <div className="empty-table-state">
            <p>No listings match your search query.</p>
          </div>
        ) : (
          <div className="table-scroll-wrapper">
            <table className="admin-datatable">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Property details</th>
                  <th>City</th>
                  <th>Price/Night</th>
                  <th>Rating</th>
                  <th className="actions-header">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredHotels.map(h => (
                  <tr key={h.id}>
                    <td><code className="id-code">{h.id}</code></td>
                    <td className="property-cell">
                      <img 
                        src={h.thumbnail || 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=100'} 
                        alt="" 
                        className="table-row-thumb"
                      />
                      <div className="property-cell-info">
                        <span className="prop-name">{h.name}</span>
                        <span className="prop-desc-snippet" title={h.description}>
                          {h.description ? `${h.description.substring(0, 50)}...` : 'No description'}
                        </span>
                      </div>
                    </td>
                    <td><span className="table-loc-badge">{h.location}</span></td>
                    <td className="price-td">
                      <strong>
                        {new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(parseFloat(h.price) || 0)}
                      </strong>
                    </td>
                    <td>
                      <div className="table-rating-pills">
                        <span>{parseFloat(h.rating).toFixed(1)}</span>
                        <Star size={10} fill="currentColor" />
                      </div>
                    </td>
                    <td className="actions-cell">
                      <button 
                        className="action-btn edit-btn" 
                        onClick={() => openEditForm(h)}
                        title="Edit properties"
                      >
                        <Edit2 size={14} />
                      </button>
                      <button 
                        className="action-btn delete-btn" 
                        onClick={() => handleDelete(h.id, h.name)}
                        title="Delete listing"
                      >
                        <Trash2 size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
