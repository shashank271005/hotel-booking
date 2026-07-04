const API_BASE_URL = 'https://demohotelsapi.pythonanywhere.com/hotels';

// Helper to load locally-saved hotels for simulating CRUD operations
const getLocalHotels = () => {
  const local = localStorage.getItem('explorer_local_hotels');
  return local ? JSON.parse(local) : [];
};

const saveLocalHotels = (hotels) => {
  localStorage.setItem('explorer_local_hotels', JSON.stringify(hotels));
};

const getDeletedHotelIds = () => {
  const deleted = localStorage.getItem('explorer_deleted_hotel_ids');
  return deleted ? JSON.parse(deleted) : [];
};

const saveDeletedHotelId = (id) => {
  const deleted = getDeletedHotelIds();
  if (!deleted.includes(id)) {
    deleted.push(id);
    localStorage.setItem('explorer_deleted_hotel_ids', JSON.stringify(deleted));
  }
};

export const api = {
  // Fetch all hotels matching query parameters
  fetchHotels: async (params = {}) => {
    try {
      const url = new URL(API_BASE_URL + '/');
      
      // Map params to URL search params
      Object.keys(params).forEach(key => {
        if (params[key] !== undefined && params[key] !== null && params[key] !== '') {
          url.searchParams.append(key, params[key]);
        }
      });

      const response = await fetch(url.toString());
      if (!response.ok) throw new Error('Failed to fetch hotels from API');
      
      const result = await response.json();
      let apiData = result.data || [];

      // Combine with local CRUD simulation
      const localHotels = getLocalHotels();
      const deletedIds = getDeletedHotelIds();

      // Filter out deleted API hotels
      apiData = apiData.filter(hotel => !deletedIds.includes(hotel.id));

      // Append locally created hotels
      let combinedData = [...localHotels, ...apiData];

      // Perform local filtering if we have locally added hotels to maintain consistency
      if (localHotels.length > 0) {
        // Simple search filtering
        if (params.search) {
          const query = params.search.toLowerCase();
          combinedData = combinedData.filter(
            h => h.name.toLowerCase().includes(query) || h.location.toLowerCase().includes(query)
          );
        }

        // Location filtering
        if (params.location) {
          const loc = params.location.toLowerCase();
          combinedData = combinedData.filter(h => h.location.toLowerCase() === loc);
        }

        // Rating filters
        if (params.rating) {
          combinedData = combinedData.filter(h => parseFloat(h.rating) === parseFloat(params.rating));
        }
        if (params.min_rating) {
          combinedData = combinedData.filter(h => parseFloat(h.rating) >= parseFloat(params.min_rating));
        }
        if (params.max_rating) {
          combinedData = combinedData.filter(h => parseFloat(h.rating) <= parseFloat(params.max_rating));
        }

        // Price filters
        if (params.price) {
          combinedData = combinedData.filter(h => parseFloat(h.price) === parseFloat(params.price));
        }
        if (params.min_price) {
          combinedData = combinedData.filter(h => parseFloat(h.price) >= parseFloat(params.min_price));
        }
        if (params.max_price) {
          combinedData = combinedData.filter(h => parseFloat(h.price) <= parseFloat(params.max_price));
        }

        // Sorting
        if (params.order_by) {
          const field = params.order_by.replace('-', '');
          const desc = params.order_by.startsWith('-');
          combinedData.sort((a, b) => {
            let valA = a[field];
            let valB = b[field];
            
            // Numeric comparison
            if (field === 'price' || field === 'rating') {
              valA = parseFloat(valA) || 0;
              valB = parseFloat(valB) || 0;
            } else {
              valA = String(valA).toLowerCase();
              valB = String(valB).toLowerCase();
            }

            if (valA < valB) return desc ? 1 : -1;
            if (valA > valB) return desc ? -1 : 1;
            return 0;
          });
        }

        // Pagination (limit and skip)
        // Skip
        const skip = parseInt(params.skip) || 0;
        const limit = parseInt(params.limit) || 12;
        
        const count = combinedData.length;
        const slicedData = combinedData.slice(skip, skip + limit);
        
        return {
          status: 200,
          count,
          returned: slicedData.length,
          data: slicedData
        };
      }

      return result;
    } catch (error) {
      console.error('API Error, falling back to local state:', error);
      // If API fails completely, fallback to local storage
      const localHotels = getLocalHotels();
      return {
        status: 200,
        count: localHotels.length,
        returned: localHotels.length,
        data: localHotels,
        error: error.message
      };
    }
  },

  // Fetch single hotel detail
  fetchHotelById: async (id) => {
    // Check local storage first
    const localHotels = getLocalHotels();
    const localHotel = localHotels.find(h => h.id === parseInt(id));
    if (localHotel) {
      return { status: 200, data: localHotel };
    }

    try {
      const response = await fetch(`${API_BASE_URL}/${id}/`);
      if (!response.ok) throw new Error('Hotel not found in API');
      return await response.json();
    } catch (error) {
      console.error(error);
      throw error;
    }
  },

  // Create new hotel
  createHotel: async (hotelData) => {
    const formattedData = {
      ...hotelData,
      price: parseFloat(hotelData.price).toFixed(2),
      rating: parseFloat(hotelData.rating) || 3.0,
      photos: Array.isArray(hotelData.photos) 
        ? hotelData.photos 
        : typeof hotelData.photos === 'string'
          ? hotelData.photos.split(',').map(p => p.trim()).filter(Boolean)
          : []
    };

    try {
      const response = await fetch(`${API_BASE_URL}/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formattedData)
      });
      
      if (response.ok) {
        return await response.json();
      }
      
      throw new Error('API creation unsuccessful');
    } catch (error) {
      console.warn('API POST failed, writing to local storage instead:', error);
      
      // Simulate local creation
      const localHotels = getLocalHotels();
      const newHotel = {
        ...formattedData,
        id: Date.now(), // Generate a unique numeric ID
      };
      
      localHotels.unshift(newHotel);
      saveLocalHotels(localHotels);
      
      return {
        status: 201,
        message: 'Successfully created hotel (saved locally)',
        data: newHotel,
        isLocal: true
      };
    }
  },

  // Update hotel
  updateHotel: async (id, hotelData) => {
    const formattedData = {
      ...hotelData,
      price: parseFloat(hotelData.price).toFixed(2),
      rating: parseFloat(hotelData.rating) || 3.0,
      photos: Array.isArray(hotelData.photos) 
        ? hotelData.photos 
        : typeof hotelData.photos === 'string'
          ? hotelData.photos.split(',').map(p => p.trim()).filter(Boolean)
          : []
    };

    // Check if it is a local hotel
    const localHotels = getLocalHotels();
    const localIndex = localHotels.findIndex(h => h.id === parseInt(id));

    if (localIndex > -1) {
      localHotels[localIndex] = { ...localHotels[localIndex], ...formattedData };
      saveLocalHotels(localHotels);
      return {
        status: 200,
        message: 'Successfully updated hotel (locally)',
        data: localHotels[localIndex],
        isLocal: true
      };
    }

    try {
      const response = await fetch(`${API_BASE_URL}/${id}/`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formattedData)
      });
      
      if (response.ok) {
        return await response.json();
      }
      
      throw new Error('API update unsuccessful');
    } catch (error) {
      console.warn('API PUT failed, saving update to local storage:', error);
      
      // Update local storage representation
      const updatedLocalHotels = [...localHotels];
      // Save it as a local override
      const overrideHotel = { id: parseInt(id), ...formattedData };
      const existingLocalIndex = updatedLocalHotels.findIndex(h => h.id === parseInt(id));
      
      if (existingLocalIndex > -1) {
        updatedLocalHotels[existingLocalIndex] = overrideHotel;
      } else {
        updatedLocalHotels.push(overrideHotel);
      }
      
      saveLocalHotels(updatedLocalHotels);
      
      return {
        status: 200,
        message: 'Successfully updated hotel (saved locally)',
        data: overrideHotel,
        isLocal: true
      };
    }
  },

  // Delete hotel
  deleteHotel: async (id) => {
    const numId = parseInt(id);
    const localHotels = getLocalHotels();
    const localIndex = localHotels.findIndex(h => h.id === numId);

    if (localIndex > -1) {
      localHotels.splice(localIndex, 1);
      saveLocalHotels(localHotels);
      return {
        status: 200,
        message: 'Successfully deleted hotel (from local storage)',
        isLocal: true
      };
    }

    try {
      const response = await fetch(`${API_BASE_URL}/${id}/`, {
        method: 'DELETE'
      });
      
      if (response.ok) {
        return { status: 200, message: 'Successfully deleted hotel' };
      }
      
      throw new Error('API deletion unsuccessful');
    } catch (error) {
      console.warn('API DELETE failed, marking as deleted locally:', error);
      
      // Save deleted ID to ensure it stays filtered out of future fetches
      saveDeletedHotelId(numId);
      
      return {
        status: 200,
        message: 'Successfully deleted hotel (removed locally)',
        isLocal: true
      };
    }
  }
};
