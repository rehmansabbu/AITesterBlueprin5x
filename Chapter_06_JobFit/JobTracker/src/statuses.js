export const STATUSES = [
  { id: 'wishlist', label: 'Wishlist', color: '#94a3b8' },
  { id: 'applied', label: 'Applied', color: '#3b82f6' },
  { id: 'followup', label: 'Follow-up', color: '#f59e0b' },
  { id: 'interview', label: 'Interview', color: '#8b5cf6' },
  { id: 'offer', label: 'Offer', color: '#10b981' },
  { id: 'rejected', label: 'Rejected', color: '#f43f5e' },
]

export const today = () => new Date().toISOString().slice(0, 10)

export function daysSince(date) {
  const time = new Date(date).getTime()
  if (Number.isNaN(time)) return null
  return Math.max(0, Math.floor((Date.now() - time) / 86400000))
}
