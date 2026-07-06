import { Attorney } from '@/types/attorney';
import {
  ATTORNEY_SEARCH_URL,
  ATTORNEY_REQUEST_TIMEOUT,
  USE_MOCK_ATTORNEY_API,
} from '@/config/attorneyApi';

// ─── Mock dataset (used while USE_MOCK_ATTORNEY_API is true) ──────────────────

const MOCK_ATTORNEYS: Attorney[] = [
  {
    regNumber: '45678',
    name: 'Jane A. Cooper',
    email: 'jane.cooper@example.com',
    phone: '+1 (415) 555-0132',
    address: '500 Howard St, San Francisco, CA 94105, USA',
  },
  {
    regNumber: '52310',
    name: 'Robert M. Fox',
    email: 'r.fox@example.com',
    phone: '+1 (212) 555-0178',
    address: '1 World Trade Center, New York, NY 10007, USA',
  },
  {
    regNumber: '61024',
    name: 'Priya Nair',
    email: 'priya.nair@example.com',
    phone: '+1 (206) 555-0111',
    address: '400 Broad St, Seattle, WA 98109, USA',
  },
  {
    regNumber: '48890',
    name: 'Carlos Mendez',
    email: 'carlos.mendez@example.com',
    phone: '+1 (312) 555-0143',
    address: '233 S Wacker Dr, Chicago, IL 60606, USA',
  },
  {
    regNumber: '57345',
    name: 'Emily Chen',
    email: 'emily.chen@example.com',
    phone: '+1 (650) 555-0190',
    address: '1600 Amphitheatre Pkwy, Mountain View, CA 94043, USA',
  },
  {
    regNumber: '49201',
    name: 'David O’Brien',
    email: 'david.obrien@example.com',
    phone: '+1 (617) 555-0166',
    address: '100 Federal St, Boston, MA 02110, USA',
  },
];

function searchMock(query: string): Promise<Attorney[]> {
  const q = query.trim().toLowerCase();
  const matches = MOCK_ATTORNEYS.filter(
    (a) =>
      a.regNumber.toLowerCase().includes(q) ||
      a.name.toLowerCase().includes(q),
  );
  // Simulate network latency so debounce/loading UX is exercised realistically.
  return new Promise((resolve) => setTimeout(() => resolve(matches), 200));
}

async function searchRemote(query: string): Promise<Attorney[]> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), ATTORNEY_REQUEST_TIMEOUT);
  try {
    const url = `${ATTORNEY_SEARCH_URL}?query=${encodeURIComponent(query.trim())}`;
    const res = await fetch(url, { method: 'GET', signal: controller.signal });
    if (!res.ok) throw new Error(`Attorney search failed: ${res.status}`);
    const data = await res.json();
    return Array.isArray(data) ? (data as Attorney[]) : [];
  } finally {
    clearTimeout(timeoutId);
  }
}

/**
 * Search attorneys by registration number OR name.
 * Returns [] for an empty query. Rejects on network/parse errors so callers
 * can surface a non-blocking message.
 */
export function searchAttorneys(query: string): Promise<Attorney[]> {
  if (!query.trim()) return Promise.resolve([]);
  return USE_MOCK_ATTORNEY_API ? searchMock(query) : searchRemote(query);
}
