const Icons = {
  Dots: () => (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
      <circle cx="4" cy="8" r="1.2" fill="#71717a"/>
      <circle cx="8" cy="8" r="1.2" fill="#71717a"/>
      <circle cx="12" cy="8" r="1.2" fill="#71717a"/>
    </svg>
  ),
  Search: () => (
    <svg width="15" height="15" viewBox="0 0 15 15" fill="none">
      <circle cx="6.5" cy="6.5" r="4.5" stroke="#52525b" strokeWidth="1.4"/>
      <path d="M10 10.5l3 3" stroke="#52525b" strokeWidth="1.4" strokeLinecap="round"/>
    </svg>
  ),
  X: () => (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
      <path d="M3 3l8 8M11 3l-8 8" stroke="#52525b" strokeWidth="1.4" strokeLinecap="round"/>
    </svg>
  ),
  Filter: () => (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
      <path d="M1 2h12l-5 6v4l-2-1V8L1 2z" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round"/>
    </svg>
  ),
  Export: () => (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
      <path d="M7 1v8M4 6l3 3 3-3" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M2 10v2a1 1 0 001 1h8a1 1 0 001-1v-2" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/>
    </svg>
  ),
  Sort: () => (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
      <path d="M6 2v8M3 5l3-3 3 3M3 7l3 3 3-3" stroke="#d1d5db" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  ),
  SortAsc: () => (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
      <path d="M6 9V3M3 6l3-3 3 3" stroke="#374151" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  ),
  SortDesc: () => (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
      <path d="M6 3v6M3 6l3 3 3-3" stroke="#374151" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  ),
  ChevronDown: () => (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
      <path d="M2.5 4.5l3.5 3.5 3.5-3.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  ),
  ChevronLeft: () => (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
      <path d="M9 3L5 7l4 4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  ),
  ChevronRight: () => (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
      <path d="M5 3l4 4-4 4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  ),
};

export default Icons;
