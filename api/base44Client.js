// Mock database
const mockDatabase = {
  users: [
    { id: 1, email: 'admin@homeease.com', password: 'admin123', role: 'admin', name: 'Admin User' },
    { id: 2, email: 'john.tech@homeease.com', password: 'tech123', role: 'technician', name: 'John Smith' },
    { id: 3, email: 'sarah.tech@homeease.com', password: 'tech123', role: 'technician', name: 'Sarah Johnson' },
    { id: 4, email: 'mike.tech@homeease.com', password: 'tech123', role: 'technician', name: 'Mike Wilson' },
    { id: 5, email: 'customer@test.com', password: 'customer123', role: 'customer', name: 'Test Customer' },
  ],
  technicians: [
    { id: 1, user_email: 'john.tech@homeease.com', full_name: 'John Smith', service_type: 'electrician', experience_years: 5, location: 'New York', phone: '(555) 123-4567', rating: 4.8, approved: true, description: 'Certified electrician with 5 years of experience' },
    { id: 2, user_email: 'sarah.tech@homeease.com', full_name: 'Sarah Johnson', service_type: 'plumber', experience_years: 7, location: 'Los Angeles', phone: '(555) 234-5678', rating: 4.9, approved: true, description: 'Expert plumber specializing in residential services' },
    { id: 3, user_email: 'mike.tech@homeease.com', full_name: 'Mike Wilson', service_type: 'carpenter', experience_years: 10, location: 'Chicago', phone: '(555) 345-6789', rating: 4.7, approved: true, description: 'Master carpenter with custom furniture expertise' },
  ],
  bookings: [
    { id: 1, customer_email: 'customer@test.com', customer_name: 'Test Customer', customer_phone: '(555) 999-8888', technician_id: 1, technician_name: 'John Smith', service_type: 'electrician', booking_date: '2025-11-10', time_slot: '10:00 AM - 12:00 PM', status: 'pending', notes: 'Need to fix kitchen outlet', created_date: '2025-11-02' },
    { id: 2, customer_email: 'customer@test.com', customer_name: 'Test Customer', customer_phone: '(555) 999-8888', technician_id: 2, technician_name: 'Sarah Johnson', service_type: 'plumber', booking_date: '2025-11-08', time_slot: '2:00 PM - 4:00 PM', status: 'accepted', notes: 'Leaking faucet in bathroom', created_date: '2025-11-01' },
  ]
};

// Mock API client for demonstration
export const base44 = {
  auth: {
    isAuthenticated: async () => {
      return localStorage.getItem('isAuthenticated') === 'true';
    },
    me: async () => {
      const user = localStorage.getItem('user');
      if (!user) throw new Error('Not authenticated');
      return JSON.parse(user);
    },
    login: async (email, password) => {
      // Check mock database for user
      const user = mockDatabase.users.find(u => u.email === email && u.password === password);
      if (!user) {
        throw new Error('Invalid credentials');
      }
      localStorage.setItem('isAuthenticated', 'true');
      localStorage.setItem('user', JSON.stringify(user));
      return user;
    },
    logout: async () => {
      localStorage.removeItem('isAuthenticated');
      localStorage.removeItem('user');
    },
    register: async (userData) => {
      // Mock registration
      const newUser = { 
        id: mockDatabase.users.length + 1, 
        email: userData.email,
        name: userData.full_name,
        role: userData.role || 'customer',
        password: userData.password
      };
      mockDatabase.users.push(newUser);
      
      // If registering as technician, add to technicians table
      if (userData.role === 'technician') {
        const newTech = {
          id: mockDatabase.technicians.length + 1,
          user_email: userData.email,
          full_name: userData.full_name,
          service_type: userData.service_type,
          experience_years: userData.experience_years,
          location: userData.location,
          phone: userData.phone,
          rating: 0,
          approved: false,
          description: userData.description || ''
        };
        mockDatabase.technicians.push(newTech);
      }
      
      localStorage.setItem('isAuthenticated', 'true');
      localStorage.setItem('user', JSON.stringify(newUser));
      return newUser;
    },
    redirectToLogin: (returnUrl) => {
      window.location.href = `/login?returnUrl=${encodeURIComponent(returnUrl)}`;
    }
  },
  entities: {
    Technician: {
      filter: async (filters) => {
        return mockDatabase.technicians.filter(tech => {
          if (filters.user_email && tech.user_email !== filters.user_email) return false;
          if (filters.approved !== undefined && tech.approved !== filters.approved) return false;
          return true;
        });
      },
      list: async () => {
        return mockDatabase.technicians;
      },
      update: async (id, data) => {
        const tech = mockDatabase.technicians.find(t => t.id === id);
        if (tech) Object.assign(tech, data);
        return tech;
      },
      delete: async (id) => {
        const index = mockDatabase.technicians.findIndex(t => t.id === id);
        if (index > -1) mockDatabase.technicians.splice(index, 1);
      }
    },
    Booking: {
      filter: async (filters) => {
        return mockDatabase.bookings.filter(booking => {
          if (filters.customer_email && booking.customer_email !== filters.customer_email) return false;
          if (filters.technician_id && booking.technician_id !== filters.technician_id) return false;
          return true;
        });
      },
      list: async () => {
        return mockDatabase.bookings;
      },
      update: async (id, data) => {
        const booking = mockDatabase.bookings.find(b => b.id === id);
        if (booking) Object.assign(booking, data);
        return booking;
      },
      create: async (data) => {
        const newBooking = {
          id: mockDatabase.bookings.length + 1,
          ...data,
          created_date: new Date().toISOString().split('T')[0]
        };
        mockDatabase.bookings.push(newBooking);
        return newBooking;
      }
    },
    User: {
      list: async () => {
        return mockDatabase.users;
      }
    }
  }
};
