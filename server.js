const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const rootDir = __dirname;
const dataFile = path.join(rootDir, 'data.json');
const port = process.env.PORT || 3000;

const defaultData = {
  artists: [
    {
      id: 1,
      name: 'Bhuwan Bisht',
      email: 'artist@pahadikala.com',
      phone: '+919876543210',
      category: 'Chholiya Dance',
      location: 'Almora',
      price: 6500,
      rating: 4.8,
      experience: 12,
      photo: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=600&q=80',
      bio: 'Popular for high-energy Chholiya performances at weddings and festivals.',
      approved: true
    }
  ],
  users: [
    {
      id: 1001,
      name: 'Demo Artist',
      email: 'artist@pahadikala.com',
      password: '123456',
      role: 'artist'
    }
  ],
  bookings: [],
  currentUser: null
};

function readData() {
  if (!fs.existsSync(dataFile)) {
    fs.writeFileSync(dataFile, JSON.stringify(defaultData, null, 2));
    return JSON.parse(JSON.stringify(defaultData));
  }
  const raw = fs.readFileSync(dataFile, 'utf8');
  return JSON.parse(raw);
}

function writeData(data) {
  fs.writeFileSync(dataFile, JSON.stringify(data, null, 2));
}

function createToken(userId) {
  return crypto.createHash('sha256').update(`${userId}:${Date.now()}`).digest('hex');
}

function getContentType(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  switch (ext) {
    case '.html': return 'text/html; charset=utf-8';
    case '.css': return 'text/css; charset=utf-8';
    case '.js': return 'application/javascript; charset=utf-8';
    case '.json': return 'application/json; charset=utf-8';
    case '.png': return 'image/png';
    case '.jpg':
    case '.jpeg': return 'image/jpeg';
    case '.svg': return 'image/svg+xml';
    default: return 'application/octet-stream';
  }
}

function sendJson(res, statusCode, payload) {
  res.writeHead(statusCode, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(payload));
}

function parseBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', chunk => { body += chunk; });
    req.on('end', () => {
      if (!body) return resolve({});
      try {
        resolve(JSON.parse(body));
      } catch (error) {
        reject(new Error('Invalid JSON body'));
      }
    });
    req.on('error', reject);
  });
}

function getToken(req) {
  const header = req.headers.authorization || '';
  return header.startsWith('Bearer ') ? header.slice(7) : '';
}

function authenticate(req, data) {
  const token = getToken(req);
  if (!token) return null;
  return data.users.find(user => user.token === token) || null;
}

function normalizeUser(user) {
  if (!user) return null;
  const { password, ...rest } = user;
  return rest;
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);
  const pathname = url.pathname;

  if (pathname.startsWith('/api/')) {
    const data = readData();

    if (pathname === '/api/register' && req.method === 'POST') {
      try {
        const body = await parseBody(req);
        if (!body.name || !body.email || !body.phone || !body.location || !body.bio || !body.password) {
          return sendJson(res, 400, { message: 'Please fill in all required fields.' });
        }
        const exists = data.users.some(user => user.email.toLowerCase() === body.email.toLowerCase());
        if (exists) {
          return sendJson(res, 409, { message: 'This email already exists. Try logging in.' });
        }
        const artist = {
          id: Date.now(),
          name: body.name,
          email: body.email,
          phone: body.phone,
          category: body.category || 'Other',
          location: body.location,
          bio: body.bio,
          price: body.price || 4500,
          rating: body.rating || 4.7,
          experience: body.experience || 5,
          approved: true,
          photo: body.photo || 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=600&q=80'
        };
        const user = {
          id: Date.now() + 1,
          name: body.name,
          email: body.email,
          password: body.password,
          role: 'artist',
          token: createToken(Date.now() + 1)
        };
        data.artists.unshift(artist);
        data.users.push(user);
        data.currentUser = user;
        writeData(data);
        return sendJson(res, 201, { user: normalizeUser(user), artists: data.artists, users: data.users, bookings: data.bookings, token: user.token });
      } catch (error) {
        return sendJson(res, 400, { message: error.message || 'Registration failed.' });
      }
    }

    if (pathname === '/api/login' && req.method === 'POST') {
      try {
        const body = await parseBody(req);
        const user = data.users.find(candidate => candidate.email.toLowerCase() === body.email?.toLowerCase() && candidate.password === body.password);
        if (!user) {
          return sendJson(res, 401, { message: 'No matching account found.' });
        }
        user.token = createToken(user.id);
        data.currentUser = user;
        writeData(data);
        return sendJson(res, 200, { user: normalizeUser(user), artists: data.artists, users: data.users, bookings: data.bookings, token: user.token });
      } catch (error) {
        return sendJson(res, 400, { message: error.message || 'Login failed.' });
      }
    }

    if (pathname === '/api/artists' && req.method === 'GET') {
      const user = authenticate(req, data);
      return sendJson(res, 200, { artists: data.artists, users: data.users, bookings: data.bookings, user: user ? normalizeUser(user) : null });
    }

    if (pathname === '/api/bookings' && req.method === 'POST') {
      try {
        const body = await parseBody(req);
        const booking = {
          id: Date.now(),
          ...body,
          status: body.status || 'Pending'
        };
        data.bookings.unshift(booking);
        writeData(data);
        return sendJson(res, 201, { bookings: data.bookings });
      } catch (error) {
        return sendJson(res, 400, { message: error.message || 'Booking failed.' });
      }
    }

    if (pathname.startsWith('/api/bookings/') && pathname.endsWith('/approve') && req.method === 'PUT') {
      try {
        const bookingId = Number(pathname.split('/')[3]);
        const booking = data.bookings.find(item => item.id === bookingId);
        if (!booking) return sendJson(res, 404, { message: 'Booking not found.' });
        booking.status = 'Approved';
        writeData(data);
        return sendJson(res, 200, { bookings: data.bookings });
      } catch (error) {
        return sendJson(res, 400, { message: error.message || 'Approval failed.' });
      }
    }

    return sendJson(res, 404, { message: 'API route not found.' });
  }

  const filePath = pathname === '/' ? path.join(rootDir, 'index.html') : path.join(rootDir, pathname.replace(/^\//, ''));
  fs.readFile(filePath, (error, content) => {
    if (error) {
      if (error.code === 'ENOENT') {
        return sendJson(res, 404, { message: 'Page not found.' });
      }
      res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Server error');
      return;
    }
    res.writeHead(200, { 'Content-Type': getContentType(filePath) });
    res.end(content);
  });
});

server.listen(port, () => {
  console.log(`Pahadi Kala backend running at http://localhost:${port}`);
});
