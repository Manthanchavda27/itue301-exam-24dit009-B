import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';

export async function register(request, response) {
  const { name, email, password } = request.body;
  if (!name || !email || !password || password.length < 8) {
    return response.status(400).json({ message: 'Name, valid email, and password (at least 8 characters) are required' });
  }
  const normalizedEmail = email.trim().toLowerCase();
  if (await User.exists({ email: normalizedEmail })) {
    return response.status(409).json({ message: 'An account with this email already exists' });
  }
  const user = await User.create({ name, email: normalizedEmail, password: await bcrypt.hash(password, 10), role: 'patient' });
  response.status(201).json({ user: { id: user.id, name: user.name, email: user.email, role: user.role } });
}

export async function login(request, response) {
  const { email, password } = request.body;
  if (!email || !password) return response.status(400).json({ message: 'Email and password are required' });
  const user = await User.findOne({ email: email.trim().toLowerCase() }).select('+password');
  if (!user || !(await bcrypt.compare(password, user.password))) {
    return response.status(401).json({ message: 'Invalid email or password' });
  }
  const token = jwt.sign({ userId: user.id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '1h' });
  response.json({ token, expiresIn: '1h', user: { id: user.id, name: user.name, email: user.email, role: user.role } });
}
