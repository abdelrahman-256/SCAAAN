## Packages
recharts | For visualizing data comparison statistics (bar charts, pie charts)
html5-qrcode | Robust library for barcode scanning from device camera
framer-motion | Smooth animations for the cyberpunk interface elements
lucide-react | Icon set (already in base stack, just confirming usage)
clsx | Utility for constructing className strings conditionally
tailwind-merge | Utility for merging Tailwind classes safely

## Notes
Tailwind Config - extend fontFamily:
fontFamily: {
  sans: ["var(--font-sans)"],
  display: ["var(--font-display)"],
  mono: ["var(--font-mono)"],
}
API expects multipart/form-data for Excel uploads at /api/upload
Scanning should play a sound effect on success
Comparison logic is handled on the backend, frontend visualizes the returned stats object
