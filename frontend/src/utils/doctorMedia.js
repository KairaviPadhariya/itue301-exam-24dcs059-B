const DOCTOR_PORTRAITS = [
  { match: 'asha', src: '/doctors/dr-asha-mehta.jpg' },
  { match: 'rohan', src: '/doctors/dr-rohan-shah.jpg' },
  { match: 'neha', src: '/doctors/dr-neha-patel.jpg' },
  { match: 'kiran', src: '/doctors/dr-kiran-joshi.jpg' },
];

const FALLBACK_PORTRAITS = [
  '/doctors/dr-asha-mehta.jpg',
  '/doctors/dr-rohan-shah.jpg',
  '/doctors/dr-neha-patel.jpg',
  '/doctors/dr-kiran-joshi.jpg',
];

export function getDoctorImage(name = '') {
  const lower = name.toLowerCase();
  const matched = DOCTOR_PORTRAITS.find((entry) => lower.includes(entry.match));
  if (matched) return matched.src;

  let hash = 0;
  for (let i = 0; i < lower.length; i += 1) {
    hash = (hash * 31 + lower.charCodeAt(i)) % FALLBACK_PORTRAITS.length;
  }
  return FALLBACK_PORTRAITS[Math.abs(hash)];
}

export function getInitials(name = '') {
  const parts = name
    .replace(/^dr\.?\s+/i, '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return 'MD';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}
