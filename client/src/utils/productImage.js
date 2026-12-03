const CATEGORY_LABELS = {
  "Gaming PCs": "GAMING PC",
  "Graphics Cards": "GRAPHICS",
  "Processors": "PROCESSOR",
  "Motherboards": "MOTHERBOARD",
  RAM: "MEMORY",
  Storage: "STORAGE",
  Laptops: "LAPTOP",
  Mobiles: "SMARTPHONE",
  Accessories: "ACCESSORY",
};

const CATEGORY_MARKS = {
  "Gaming PCs": "PC",
  "Graphics Cards": "GPU",
  "Processors": "CPU",
  "Motherboards": "MB",
  RAM: "RAM",
  Storage: "SSD",
  Laptops: "LAP",
  Mobiles: "5G",
  Accessories: "TECH",
};

export function getProductPlaceholder(category = "Accessories") {
  const label = CATEGORY_LABELS[category] || "TECH PRODUCT";
  const mark = CATEGORY_MARKS[category] || "TECH";
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#171a2a"/>
        <stop offset="1" stop-color="#29204a"/>
      </linearGradient>
      <linearGradient id="glow" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#8b5cf6"/>
        <stop offset="1" stop-color="#22d3ee"/>
      </linearGradient>
    </defs>
    <rect width="800" height="600" rx="28" fill="url(#bg)"/>
    <circle cx="400" cy="250" r="154" fill="none" stroke="url(#glow)" stroke-width="3" opacity=".45"/>
    <circle cx="400" cy="250" r="126" fill="#111827" stroke="url(#glow)" stroke-width="2"/>
    <path d="M310 170h180v160H310z" fill="#1f2937" stroke="#8b5cf6" stroke-width="5" rx="16"/>
    <path d="M340 205h120v90H340z" fill="#0b1220" stroke="#22d3ee" stroke-width="3"/>
    <text x="400" y="263" text-anchor="middle" font-family="Arial,sans-serif" font-size="38" font-weight="700" fill="#e9d5ff">${mark}</text>
    <text x="400" y="470" text-anchor="middle" font-family="Arial,sans-serif" font-size="25" letter-spacing="5" fill="#f8fafc">${label}</text>
    <text x="400" y="515" text-anchor="middle" font-family="Arial,sans-serif" font-size="17" letter-spacing="3" fill="#94a3b8">VISIONFORGE</text>
  </svg>`;
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}
