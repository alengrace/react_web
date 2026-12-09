import { randomUUID } from 'crypto';
import bcrypt from 'bcryptjs';

/*
 * In-memory data store with a repository-style interface. Swapping it for a
 * real database only means re-implementing these functions.
 */

const users = [
  {
    id: 'usr_demo',
    name: 'Demo Customer',
    email: 'demo@ondemand.dev',
    passwordHash: bcrypt.hashSync('password123', 10),
  },
];

const services = [
  {
    id: 'svc_plumbing',
    name: 'Emergency Plumbing',
    category: 'Home Repair',
    provider: 'FlowRight Plumbing',
    description: 'Leaks, blocked drains and burst pipes fixed by licensed plumbers, day or night.',
    hourlyRate: 85,
    rating: 4.8,
    reviewCount: 214,
    responseTimeMins: 45,
  },
  {
    id: 'svc_electrical',
    name: 'Electrical Repairs',
    category: 'Home Repair',
    provider: 'BrightSpark Electric',
    description: 'Faulty sockets, lighting installs and fuse-box checks by certified electricians.',
    hourlyRate: 90,
    rating: 4.7,
    reviewCount: 158,
    responseTimeMins: 60,
  },
  {
    id: 'svc_deep_clean',
    name: 'Deep Home Cleaning',
    category: 'Cleaning',
    provider: 'Sparkle & Co.',
    description: 'Top-to-bottom clean of kitchens, bathrooms and living areas with eco-friendly products.',
    hourlyRate: 40,
    rating: 4.9,
    reviewCount: 432,
    responseTimeMins: 120,
  },
  {
    id: 'svc_moveout_clean',
    name: 'Move-out Cleaning',
    category: 'Cleaning',
    provider: 'Sparkle & Co.',
    description: 'Get your deposit back: a landlord-ready clean including appliances and windows.',
    hourlyRate: 45,
    rating: 4.6,
    reviewCount: 97,
    responseTimeMins: 240,
  },
  {
    id: 'svc_personal_training',
    name: 'Personal Training',
    category: 'Wellness',
    provider: 'CoreFit Coaches',
    description: 'One-to-one sessions at home or in the park, tailored to your goals.',
    hourlyRate: 60,
    rating: 4.8,
    reviewCount: 76,
    responseTimeMins: 180,
  },
  {
    id: 'svc_massage',
    name: 'At-home Massage',
    category: 'Wellness',
    provider: 'Restore Therapies',
    description: 'Deep-tissue, sports or relaxation massage from qualified therapists.',
    hourlyRate: 75,
    rating: 4.9,
    reviewCount: 301,
    responseTimeMins: 90,
  },
  {
    id: 'svc_pc_repair',
    name: 'Laptop & PC Repair',
    category: 'Tech Support',
    provider: 'ByteFix',
    description: 'Virus removal, hardware upgrades and data recovery at your door.',
    hourlyRate: 55,
    rating: 4.5,
    reviewCount: 129,
    responseTimeMins: 120,
  },
  {
    id: 'svc_smart_home',
    name: 'Smart Home Setup',
    category: 'Tech Support',
    provider: 'ByteFix',
    description: 'Wi-Fi mesh, smart speakers, cameras and lighting installed and configured.',
    hourlyRate: 65,
    rating: 4.6,
    reviewCount: 54,
    responseTimeMins: 180,
  },
  {
    id: 'svc_dog_walking',
    name: 'Dog Walking',
    category: 'Pets',
    provider: 'Happy Paws',
    description: 'Insured, vetted walkers for solo or group walks with photo updates.',
    hourlyRate: 20,
    rating: 4.9,
    reviewCount: 512,
    responseTimeMins: 60,
  },
];

const bookings = [];

export const toPublicUser = ({ passwordHash, ...publicFields }) => publicFields;

export const db = {
  findUserByEmail(email) {
    const needle = email.trim().toLowerCase();
    return users.find((user) => user.email.toLowerCase() === needle) || null;
  },

  findUserById(id) {
    return users.find((user) => user.id === id) || null;
  },

  listServices({ category, q } = {}) {
    const query = (q || '').trim().toLowerCase();
    return services.filter(
      (service) =>
        (!category || service.category === category) &&
        (!query ||
          service.name.toLowerCase().includes(query) ||
          service.description.toLowerCase().includes(query)),
    );
  },

  findServiceById(id) {
    return services.find((service) => service.id === id) || null;
  },

  listBookingsForUser(userId) {
    return bookings
      .filter((booking) => booking.userId === userId)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  },

  findBookingById(id) {
    return bookings.find((booking) => booking.id === id) || null;
  },

  hasActiveDuplicate({ userId, serviceId, scheduledAt }) {
    return bookings.some(
      (b) =>
        b.userId === userId &&
        b.serviceId === serviceId &&
        b.scheduledAt === scheduledAt &&
        b.status !== 'cancelled',
    );
  },

  createBooking(fields) {
    const booking = { id: randomUUID(), createdAt: new Date().toISOString(), ...fields };
    bookings.push(booking);
    return booking;
  },

  updateBooking(id, changes) {
    const booking = this.findBookingById(id);
    if (!booking) return null;
    Object.assign(booking, changes, { updatedAt: new Date().toISOString() });
    return booking;
  },
};
