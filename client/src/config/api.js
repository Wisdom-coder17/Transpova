/**
 * TRANSOVA — Central API Configuration
 * All API calls route through this base URL.
 * Change this single value to point at a production backend.
 *
 * NOTE: This project uses JSON Server as a development mock backend.
 * It is NOT a secure production system. All login and payment
 * functionality shown is for demonstration purposes only.
 */

export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3002'

export const ENDPOINTS = {
  users:         `${API_BASE_URL}/users`,
  vehicles:      `${API_BASE_URL}/vehicles`,
  drivers:       `${API_BASE_URL}/drivers`,
  driverApplications: `${API_BASE_URL}/driverApplications`,
  bookings:      `${API_BASE_URL}/bookings`,
  messages:      `${API_BASE_URL}/messages`,
  notifications: `${API_BASE_URL}/notifications`,
  reviews:       `${API_BASE_URL}/reviews`,
  services:      `${API_BASE_URL}/services`
}
