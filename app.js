const STORAGE_KEYS = { artists: 'pk_artists', users: 'pk_users', bookings: 'pk_bookings', currentUser: 'pk_current_user' };
const API_BASE = '/api';
const initialArtists = [
  { id: 1, name: 'Bhuwan Bisht', email: 'artist@pahadikala.com', phone: '+919876543210', category: 'Chholiya Dance', location: 'Almora', price: 6500, rating: 4.8, experience: 12, photo: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=600&q=80', bio: 'Popular for high-energy Chholiya performances at weddings and festivals.', approved: true },
  { id: 2, name: 'Kamla Rawat', category: 'Jagar Singers', location: 'Pithoragarh', price: 4200, rating: 4.6, experience: 18, photo: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?auto=format&fit=crop&w=600&q=80', bio: 'Known for soulful Jagar performances and traditional mountain storytelling.', approved: true },
  { id: 3, name: 'Deepak Negi', category: 'Dhol Damau', location: 'Chamoli', price: 3000, rating: 4.7, experience: 9, photo: 'https://images.unsplash.com/photo-1501386761578-eac5c94b800a?auto=format&fit=crop&w=600&q=80', bio: 'Energetic percussion artist for temple functions and community events.', approved: true },
  { id: 4, name: 'Meena Panwar', category: 'Bhajan Mandali', location: 'Nainital', price: 5200, rating: 4.9, experience: 15, photo: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=600&q=80', bio: 'Beloved for bhajans and devotional gatherings across the hills.', approved: true }
];
const initialUsers = [
  { id: 1001, name: 'Demo Artist', email: 'artist@pahadikala.com', password: '123456', role: 'artist' },
  { id: 1002, name: 'Demo User', email: 'user@pahadikala.com', password: '123456', role: 'user' }
];

const state = {
  artists: JSON.parse(localStorage.getItem(STORAGE_KEYS.artists) || 'null') || initialArtists,
  users: JSON.parse(localStorage.getItem(STORAGE_KEYS.users) || 'null') || initialUsers,
  bookings: JSON.parse(localStorage.getItem(STORAGE_KEYS.bookings) || 'null') || [],
  currentUser: JSON.parse(localStorage.getItem(STORAGE_KEYS.currentUser) || 'null')
};

function persist() {
  localStorage.setItem(STORAGE_KEYS.artists, JSON.stringify(state.artists));
  localStorage.setItem(STORAGE_KEYS.users, JSON.stringify(state.users));
  localStorage.setItem(STORAGE_KEYS.bookings, JSON.stringify(state.bookings));
  localStorage.setItem(STORAGE_KEYS.currentUser, JSON.stringify(state.currentUser));
}

function logoutUser() {
  state.currentUser = null;
  persist();
  updateUserLabel();
  renderDashboard();
  showToast('You have been logged out.', true);
}

async function loadRemoteState() {
  try {
    const response = await fetch(`${API_BASE}/artists`);
    const data = await response.json().catch(() => ({}));
    if (response.ok) {
      state.artists = data.artists || state.artists;
      state.users = data.users || state.users;
      state.bookings = data.bookings || state.bookings;
      state.currentUser = data.user || state.currentUser;
    }
    persist();
  } catch (error) {
    console.warn('Falling back to local storage.', error);
  }
}

function showToast(message, success = false) {
  const stack = document.getElementById('toastStack');
  if (!stack) return;
  const toast = document.createElement('div');
  toast.className = `toast${success ? ' success' : ''}`;
  toast.textContent = message;
  stack.appendChild(toast);
  setTimeout(() => toast.remove(), 2600);
}

/* upload handlers removed */

function readSelectedImage(fileInput) {
  return new Promise((resolve) => {
    if (!fileInput || !fileInput.files || !fileInput.files[0]) {
      resolve('');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result || '');
    reader.readAsDataURL(fileInput.files[0]);
  });
}

function previewSelectedPhoto() {
  const input = document.getElementById('photoInput');
  const previewBox = document.getElementById('photoPreviewBox');
  const preview = document.getElementById('photoPreview');
  if (!input || !previewBox || !preview) return;

  if (!input.files || !input.files[0]) {
    previewBox.style.display = 'none';
    preview.src = '';
    return;
  }

  const reader = new FileReader();
  reader.onload = () => {
    preview.src = reader.result;
    previewBox.style.display = 'block';
  };
  reader.readAsDataURL(input.files[0]);
}

function renderArtists() {
  const grid = document.getElementById('artistGrid');
  if (!grid) return;
  grid.innerHTML = state.artists.map(artist => `
    <div class="card artist-card">
      <img src="${artist.photo || 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=600&q=80'}" alt="${artist.name}" style="height:180px; object-fit:cover;" />
      <div class="body">
        <div class="pill">⭐ ${artist.rating}</div>
        <h3>${artist.name}</h3>
        <p>${artist.category} • ${artist.location}</p>
        <p>${artist.bio}</p>
        <div style="display:flex;justify-content:space-between;align-items:center;margin-top:10px;">
          <span style="font-weight:700; color:var(--primary);">₹${artist.price.toLocaleString('en-IN')}</span>
          <button class="btn btn-secondary" data-book="${artist.id}">Book</button>
        </div>
      </div>
    </div>
  `).join('');
}

function updateUserLabel() {
  const label = document.getElementById('userLabel');
  const btn = document.getElementById('loginMenuBtn');
  if (!label || !btn) return;
  if (state.currentUser) {
    label.textContent = `${state.currentUser.role === 'artist' ? 'Artist' : 'User'} · ${state.currentUser.name}`;
    btn.textContent = 'Dashboard';
  } else {
    label.textContent = 'Guest · Ready to explore';
    btn.textContent = 'Login';
  }
}

function renderDashboard() {
  const box = document.getElementById('dashboardBox');
  if (!box) return;
  if (!state.currentUser) {
    box.innerHTML = '<h4>Login to view your bookings</h4><p style="color:rgba(255,255,255,.88);">After registration or login, the dashboard will show your booking requests.</p>';
    return;
  }

  if (state.currentUser.role === 'artist') {
    const artist = state.artists.find(a => a.email === state.currentUser.email) || state.artists.find(a => a.name === state.currentUser.name);
    const bookings = state.bookings.filter(b => b.artistId === artist?.id || b.artistName === artist?.name);

    box.innerHTML = `
      <h4>${artist ? artist.name : state.currentUser.name}</h4>
      <p style="color:rgba(255,255,255,.88);">You have ${bookings.length} booking request${bookings.length === 1 ? '' : 's'}.</p>
      ${bookings.length ? bookings.map(b => `
        <div class="dashboard-item">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">
            <div>
              <strong>${b.customerName}</strong><br>
              <span>${b.eventType} • ${b.preferredDate}</span><br>
              <span style="font-size:.85rem;">${b.customerEmail}</span><br>
              <span style="font-size:.85rem;">Phone: ${b.customerPhone || 'Not provided'}</span>
            </div>
            <span class="status-pill ${b.status === 'Approved' ? 'approved' : 'pending'}">${b.status || 'Pending'}</span>
          </div>
          <div class="dashboard-actions">
            <button class="dashboard-action" data-action="approve" data-booking-id="${b.id}" ${b.status === 'Approved' ? 'disabled' : ''}>${b.status === 'Approved' ? 'Approved' : 'Approve'}</button>
            <button class="dashboard-action" data-action="call" data-phone="${b.customerPhone || ''}">Call</button>
            <button class="dashboard-action" data-action="message" data-phone="${b.customerPhone || ''}">Message</button>
          </div>
        </div>
      `).join('') : '<div class="dashboard-item">No bookings yet.</div>'}
    `;
    return;
  }

  const bookings = state.bookings.filter(b => b.customerEmail === state.currentUser.email || b.customerId === state.currentUser.id || b.customerName === state.currentUser.name);
  box.innerHTML = `
    <h4>${state.currentUser.name}</h4>
    <p style="color:rgba(255,255,255,.88);">You have ${bookings.length} booking request${bookings.length === 1 ? '' : 's'}.</p>
    ${bookings.length ? bookings.map(b => `
      <div class="dashboard-item">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">
          <div>
            <strong>${b.artistName}</strong><br>
            <span>${b.eventType} • ${b.preferredDate}</span><br>
            <span style="font-size:.85rem;">Status: ${b.status || 'Pending'}</span>
          </div>
          <span class="status-pill ${b.status === 'Approved' ? 'approved' : 'pending'}">${b.status || 'Pending'}</span>
        </div>
      </div>
    `).join('') : '<div class="dashboard-item">No bookings yet.</div>'}
  `;
}

function toggleMenu(show) {
  const menu = document.getElementById('loginMenu');
  if (menu) menu.classList.toggle('show', show);
}

async function registerArtist(e) {
  e.preventDefault();
  const photoInput = document.getElementById('photoInput');
  const photo = await readSelectedImage(photoInput);
  const payload = {
    name: document.getElementById('nameInput').value.trim(),
    email: document.getElementById('emailInput').value.trim(),
    phone: document.getElementById('phoneInput').value.trim(),
    category: document.getElementById('categoryInput').value,
    location: document.getElementById('locationInput').value.trim(),
    bio: document.getElementById('bioInput').value.trim(),
    password: document.getElementById('passwordInput').value,
    price: 4500,
    rating: 4.7,
    experience: 5,
    approved: true,
    photo: photo || 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=600&q=80'
  };
  if (!payload.name || !payload.email || !payload.phone || !payload.location || !payload.bio || !payload.password) {
    showToast('Please fill in all required fields.');
    return;
  }
  const exists = state.users.some(u => u.email.toLowerCase() === payload.email.toLowerCase());
  if (exists) {
    showToast('This email already exists. Try logging in.');
    return;
  }
  const newArtist = { id: Date.now(), ...payload };
  const newUser = { id: Date.now() + 1, name: payload.name, email: payload.email, password: payload.password, role: 'artist' };
  state.artists.unshift(newArtist);
  state.users.push(newUser);
  state.currentUser = newUser;
  persist();
  renderArtists();
  updateUserLabel();
  renderDashboard();
  showToast('Artist registered successfully. Your dashboard is ready.', true);
  window.open('artist-dashboard.html', '_blank', 'noopener,noreferrer');
  document.getElementById('registerForm').reset();
}

async function registerUser(e) {
  e.preventDefault();
  const payload = {
    name: document.getElementById('customerNameInput').value.trim(),
    email: document.getElementById('customerEmailInput').value.trim().toLowerCase(),
    password: document.getElementById('customerPasswordInput').value,
    role: 'user'
  };
  if (!payload.name || !payload.email || !payload.password) {
    showToast('Please fill in your name, email and password.');
    return;
  }
  const exists = state.users.some(u => u.email.toLowerCase() === payload.email.toLowerCase());
  if (exists) {
    showToast('This email already exists. Try logging in.');
    return;
  }
  const newUser = { id: Date.now() + 2, ...payload };
  state.users.push(newUser);
  state.currentUser = newUser;
  persist();
  updateUserLabel();
  renderDashboard();
  showToast('User account created successfully.', true);
  window.open('user-dashboard.html', '_blank', 'noopener,noreferrer');
  document.getElementById('customerRegisterForm').reset();
}

async function loginUser(e) {
  e.preventDefault();
  const form = e.target;
  const email = (form.querySelector('input[type="email"]')?.value || '').trim().toLowerCase();
  const password = form.querySelector('input[type="password"]')?.value || '';
  const user = state.users.find(u => u.email.toLowerCase() === email && u.password === password);
  if (!user) {
    showToast('No matching account found.');
    return;
  }
  state.currentUser = user;
  persist();
  updateUserLabel();
  renderDashboard();
  showToast('Login successful.', true);
  if (user.role === 'artist') {
    window.open('artist-dashboard.html', '_blank', 'noopener,noreferrer');
  } else {
    window.open('user-dashboard.html', '_blank', 'noopener,noreferrer');
  }
  form.reset();
}

function openBookingModal(artistId) {
  const artist = state.artists.find(a => String(a.id) === String(artistId));
  if (!artist) return;
  const bookingName = document.getElementById('bookingName');
  const bookingEmail = document.getElementById('bookingEmail');
  if (state.currentUser?.role === 'user') {
    bookingName.value = state.currentUser.name || '';
    bookingEmail.value = state.currentUser.email || '';
  } else {
    bookingName.value = '';
    bookingEmail.value = '';
  }
  document.getElementById('bookingModalText').textContent = `Booking request for ${artist.name}`;
  document.getElementById('bookingForm').dataset.artistId = artistId;
  document.getElementById('bookingModal').classList.add('open');
}

function closeBookingModal() {
  const modal = document.getElementById('bookingModal');
  if (modal) modal.classList.remove('open');
}

async function handleBooking(e) {
  e.preventDefault();
  const form = e.target;
  const artistId = Number(form.dataset.artistId);
  const artist = state.artists.find(a => a.id === artistId);
  if (!artist) return;
  const booking = {
    id: Date.now(),
    artistId,
    artistName: artist.name,
    customerId: state.currentUser?.id || null,
    customerName: document.getElementById('bookingName').value.trim(),
    customerEmail: document.getElementById('bookingEmail').value.trim(),
    customerPhone: document.getElementById('bookingPhone').value.trim(),
    eventType: document.getElementById('bookingEvent').value.trim(),
    preferredDate: document.getElementById('bookingDate').value,
    status: 'Pending'
  };
  state.bookings.unshift(booking);
  persist();
  renderDashboard();
  closeBookingModal();
  form.reset();
  showToast(`Booking request sent to ${artist.name}.`, true);
}

async function handleDashboardAction(e) {
  const button = e.target.closest('[data-action]');
  if (!button) return;
  const action = button.getAttribute('data-action');
  const bookingId = Number(button.getAttribute('data-booking-id'));
  const phone = button.getAttribute('data-phone') || '';

  if (action === 'approve' && bookingId) {
    const booking = state.bookings.find(b => b.id === bookingId);
    if (booking) {
      booking.status = 'Approved';
      persist();
      renderDashboard();
      showToast('Booking approved successfully.', true);
    }
    return;
  }

  if (action === 'call') {
    if (!phone) {
      showToast('No phone number was provided for this booking.');
      return;
    }
    window.open(`tel:${phone}`, '_self');
    return;
  }

  if (action === 'message') {
    if (!phone) {
      showToast('No phone number was provided for this booking.');
      return;
    }
    const cleanPhone = phone.replace(/\D/g, '');
    window.open(`https://wa.me/${cleanPhone}`, '_blank', 'noopener,noreferrer');
  }
}

document.addEventListener('DOMContentLoaded', async () => {
  await loadRemoteState();
  renderArtists();
  updateUserLabel();
  renderDashboard();

  const registerForm = document.getElementById('registerForm');
  const loginForm = document.getElementById('loginForm');
  const customerRegisterForm = document.getElementById('customerRegisterForm');
  const customerLoginForm = document.getElementById('customerLoginForm');
  const bookingForm = document.getElementById('bookingForm');
  const artistGrid = document.getElementById('artistGrid');
  const formSwitch = document.getElementById('formSwitch');
  const loginMenuBtn = document.getElementById('loginMenuBtn');
  const loginMenu = document.getElementById('loginMenu');
  const dashboardBox = document.getElementById('dashboardBox');
  const photoInput = document.getElementById('photoInput');
  const artistLogoutBtn = document.getElementById('artistLogoutBtn');
  const artistDashboardLogoutBtn = document.getElementById('artistDashboardLogoutBtn');
  const userDashboardLogoutBtn = document.getElementById('userDashboardLogoutBtn');

  if (registerForm) registerForm.addEventListener('submit', registerArtist);
  if (photoInput) photoInput.addEventListener('change', previewSelectedPhoto);
  if (loginForm) loginForm.addEventListener('submit', loginUser);
  if (customerRegisterForm) customerRegisterForm.addEventListener('submit', registerUser);
  if (customerLoginForm) customerLoginForm.addEventListener('submit', loginUser);
  if (bookingForm) bookingForm.addEventListener('submit', handleBooking);

  if (artistGrid) {
    artistGrid.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-book]');
      if (btn) openBookingModal(Number(btn.getAttribute('data-book')));
    });
  }

  if (formSwitch) {
    formSwitch.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-form]');
      if (!btn) return;
      document.querySelectorAll('#formSwitch .switch-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const isLogin = btn.dataset.form === 'login';
      const register = document.getElementById('registerForm');
      const login = document.getElementById('loginForm');
      if (register) register.style.display = isLogin ? 'none' : 'block';
      if (login) login.style.display = isLogin ? 'block' : 'none';
    });
  }

  if (loginMenuBtn) {
    loginMenuBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (state.currentUser?.role === 'artist') {
        window.open('artist-dashboard.html', '_blank', 'noopener,noreferrer');
        return;
      }
      if (state.currentUser?.role === 'user') {
        window.open('user-dashboard.html', '_blank', 'noopener,noreferrer');
        return;
      }
      toggleMenu(!document.getElementById('loginMenu').classList.contains('show'));
    });
  }

  if (loginMenu) {
    loginMenu.addEventListener('click', (e) => {
      const action = e.target.getAttribute('data-action');
      if (!action) return;
      if (action === 'become') {
        window.open('become-artist.html', '_blank', 'noopener,noreferrer');
      } else if (action === 'artists') {
        window.open('artists.html', '_blank', 'noopener,noreferrer');
      } else if (action === 'bookings') {
        window.open('user-dashboard.html', '_blank', 'noopener,noreferrer');
      } else if (action === 'login') {
        window.open('become-artist.html', '_blank', 'noopener,noreferrer');
      } else if (action === 'logout') {
        logoutUser();
      }
      toggleMenu(false);
    });
  }

  if (dashboardBox) {
    dashboardBox.addEventListener('click', handleDashboardAction);
  }

  const resetAuthForms = () => {
    const register = document.getElementById('registerForm');
    const login = document.getElementById('loginForm');
    if (register && login) {
      register.style.display = 'block';
      login.style.display = 'none';
    }
    const switchBtns = document.querySelectorAll('#formSwitch .switch-btn');
    switchBtns.forEach(btn => btn.classList.toggle('active', btn.dataset.form === 'register'));
  };

  if (artistLogoutBtn) {
    artistLogoutBtn.addEventListener('click', () => {
      logoutUser();
      resetAuthForms();
    });
  }

  if (artistDashboardLogoutBtn) {
    artistDashboardLogoutBtn.addEventListener('click', () => {
      logoutUser();
      window.open('become-artist.html', '_blank', 'noopener,noreferrer');
    });
  }

  if (userDashboardLogoutBtn) {
    userDashboardLogoutBtn.addEventListener('click', () => {
      logoutUser();
      window.open('user-dashboard.html', '_blank', 'noopener,noreferrer');
    });
  }

  document.addEventListener('click', (e) => {
    if (!e.target.closest('.dropdown')) toggleMenu(false);
    if (e.target.classList.contains('modal')) closeBookingModal();
  });

  // upload/apply UI removed
});
