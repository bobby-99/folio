const paths = {
  book:'<path d="M3 4.8c3.7-.5 6.5.3 9 2.2 2.5-1.9 5.3-2.7 9-2.2v14c-3.5-.5-6.3.2-9 2-2.7-1.8-5.5-2.5-9-2z"/><path d="M12 7v13"/>',
  today:'<rect x="3.5" y="4.5" width="17" height="16" rx="3"/><path d="M7.5 3v3m9-3v3m-13 4h17m-12 4h3"/>',
  tree:'<rect x="9" y="2.5" width="6" height="5" rx="1"/><rect x="2" y="16" width="6" height="5" rx="1"/><rect x="16" y="16" width="6" height="5" rx="1"/><path d="M12 7.5V12m-7 4v-4h14v4"/>',
  layers:'<path d="m12 3 9 5-9 5-9-5zM3 12l9 5 9-5M3 16l9 5 9-5"/>',
  repeat:'<path d="M20.5 10a8.5 8.5 0 1 0-1.9 7.5M20.5 4v6h-6"/><path d="M12 7.5V12l3 2"/>',
  sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',
  moon:'<path d="M20 15.4A8.8 8.8 0 0 1 8.6 4 8.8 8.8 0 1 0 20 15.4Z"/>',
  down:'<path d="m7 10 5 5 5-5"/>', right:'<path d="m9 6 6 6-6 6"/>', close:'<path d="m6 6 12 12M18 6 6 18"/>',
  flame:'<path d="M13 2c1.3 5-4.5 6-3.1 11 1.4-.7 2.4-2.2 2.6-3.6 3.7 2.8 5 5.8 2.7 9 4.6-1.3 5.6-6.6 3.5-10.5 0 2-1 3.1-1.6 3.5C17 8 16.2 4.6 13 2Z"/><path d="M8.5 8.5C3 14.1 6 21 11.5 21"/>',
  target:'<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r=".7"/>',
  clock:'<circle cx="12" cy="12" r="8.7"/><path d="M12 6.8v5.7l3.8 2"/>',
  sql:'<ellipse cx="12" cy="5.5" rx="8" ry="3"/><path d="M4 5.5v12c0 1.7 3.6 3.1 8 3.1s8-1.4 8-3.1v-12M4 11.4c0 1.7 3.6 3 8 3s8-1.3 8-3"/>',
  code:'<path d="m7.5 7-5 5 5 5m9-10 5 5-5 5M14 4l-4 16"/>',
  cards:'<rect x="7" y="6" width="14" height="14" rx="2"/><path d="M16 3H5a2 2 0 0 0-2 2v11m8-5h6m-6 4h4"/>',
  spark:'<path d="m12 3 2.1 6.3L20 12l-5.9 2.7L12 21l-2.2-6.3L4 12l5.8-2.7z"/>',
  check:'<path d="m5 12 4 4 10-10"/>', bookmark:'<path d="M6 4h12v17l-6-4-6 4z"/>',
  search:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',
  external:'<path d="M14 3h7v7m-1-6-10 10m0-9H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-5"/>',
  leaf:'<path d="M4 19c6 2 15-1 16-15C8 4 3 9 5 16m-1 5L15 10"/>',
  pen:'<path d="m5 15 11-11 4 4L9 19l-6 2zM14 6l4 4"/>',
  bolt:'<path d="m13 2-9 12h7l-1 8 10-13h-7z"/>', folder:'<path d="M3 6a2 2 0 0 1 2-2h5l2 3h7a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
  settings:'<path d="M4 6h16M4 12h16M4 18h16"/><circle fill="var(--paper)" cx="8" cy="6" r="2"/><circle fill="var(--paper)" cx="16" cy="12" r="2"/><circle fill="var(--paper)" cx="10" cy="18" r="2"/>',
  chart:'<path d="M4 20h16M7 16v-4m5 4V5m5 11V9"/>', shuffle:'<path d="M3 5c7 0 9 14 16 14h2m-4-4 4 4-4 3M3 19c3 0 5-3 7-6m3-4c2-3 4-4 8-4m-4-3 4 3-4 4"/>',
  flag:'<path d="M5 21V4c5-5 9 5 15 0v10c-6 5-10-5-15 0"/>', list:'<path d="m3 6 1.5 1.5L7 4m3 2h11M3 12h4m3 0h11M3 18h4m3 0h11"/>',
};
export function icon(name, size = 18) {
  return '<svg class="icon" width="' + size + '" height="' + size + '" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">'
  + (paths[name] || paths.book) + '</svg>'
}
