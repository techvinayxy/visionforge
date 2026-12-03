// Single shared product catalogue used by the storefront and API assistant.
// Stock values in these records are legacy display defaults, not live inventory.
const products = [
  {
    id: 1,
    name: "VISIONFORGE Titan Gaming PC",
    category: "Gaming PCs",
    price: 89999,
    originalPrice: 104999,
    discount: 14,
    images: [
  "https://res.cloudinary.com/cm0zg2bc/image/upload/v1790958993/Titan_Gaming_PC.png",
  "https://res.cloudinary.com/cm0zg2bc/image/upload/v1791532342/Titan_Gaming_PC-2.jpg",
  "https://res.cloudinary.com/cm0zg2bc/image/upload/v1791532390/Titan_Gaming_PC-3.jpg",
  "https://res.cloudinary.com/cm0zg2bc/image/upload/v1791532540/Titan_Gaming_PC-4.jpg",
],
    description:
      "The VISIONFORGE Titan Gaming PC is built for high-performance gaming, streaming, content creation and demanding applications.",
    specifications: {
      processor: "AMD Ryzen 7",
      graphics: "NVIDIA GeForce RTX",
      ram: "16GB DDR5",
      storage: "1TB NVMe SSD",
      motherboard: "B650 Gaming Motherboard",
      powerSupply: "650W 80+ Bronze",
      cooling: "Air Cooling",
      operatingSystem: "Windows 11",
    },
    features: [
      "High-performance gaming",
      "Fast NVMe storage",
      "16GB DDR5 memory",
      "Upgradeable components",
      "Gaming-focused design",
    ],
    whatsInTheBox: [
      "VISIONFORGE Titan Gaming PC",
      "Power Cable",
      "User Manual",
      "Warranty Card",
    ],
    rating: 4.5,
    reviews: 24,
    stock: 100,
    sku: "VF-TITAN-001",
    warranty: "1 Year",
    returnPolicy: "7 Days Replacement",
    delivery: {
      freeDelivery: true,
      codAvailable: true,
      estimatedDays: "3-5 Business Days",
    },
    seller: {
      name: "VISIONFORGE Official",
      verified: true,
      rating: 4.8,
      location: "Mumbai, Maharashtra",
    },
  },

  {
    id: 2,
    name: "VISIONFORGE Phantom Gaming PC",
    category: "Gaming PCs",
    price: 74999,
    images: [
      "https://res.cloudinary.com/cm0zg2bc/image/upload/v1791010393/Phantom_Gaming_PC.jpg",
      "https://res.cloudinary.com/cm0zg2bc/image/upload/v1791533603/Phantom_Gaming_PC-2.jpg",
      "https://res.cloudinary.com/cm0zg2bc/image/upload/v1791533469/Phantom_Gaming_PC-3.webp",
      "https://res.cloudinary.com/cm0zg2bc/image/upload/v1791533417/Phantom_Gaming_PC-4.webp",
    ],
    description:
      "A gaming desktop designed for smooth gameplay, multitasking and everyday content creation.",
    specifications: {
      processor: "AMD Ryzen 5",
      graphics: "NVIDIA GeForce RTX",
      ram: "16GB DDR5",
      storage: "1TB NVMe SSD",
      motherboard: "Gaming Motherboard",
      cooling: "Air Cooling",
      operatingSystem: "Windows 11",
    },
    features: [
      "Smooth gaming performance",
      "Fast SSD storage",
      "Multitasking support",
      "Upgradeable hardware",
    ],
    whatsInTheBox: ["Gaming PC", "Power Cable", "User Manual"],
    rating: 4.4,
    reviews: 18,
    stock: 0,
    sku: "VF-PHANTOM-002",
    warranty: "1 Year",
    returnPolicy: "7 Days Replacement",
    delivery: {
      freeDelivery: true,
      codAvailable: true,
      estimatedDays: "3-5 Business Days",
    },
    seller: {
      name: "VISIONFORGE Official",
      verified: true,
      rating: 4.8,
      location: "Mumbai, Maharashtra",
    },
  },

  {
    id: 3,
    name: "VISIONFORGE Pro Gaming PC",
    category: "Gaming PCs",
    price: 109999,
    images: [
  "https://res.cloudinary.com/cm0zg2bc/image/upload/v1791010644/Pro_Gaming_PC.jpg",
  "https://res.cloudinary.com/cm0zg2bc/image/upload/v1791535027/Pro_Gaming_PC-2.jpg",
  "https://res.cloudinary.com/cm0zg2bc/image/upload/v1791535028/Pro_Gaming_PC-3.webp",
  "https://res.cloudinary.com/cm0zg2bc/image/upload/v1791540556/Pro_Gaming_PC-4.jpg",
],
    description:
      "A high-performance gaming desktop for demanding games, streaming, creative applications and intensive multitasking.",
    specifications: {
      processor: "AMD Ryzen 7",
      graphics: "NVIDIA GeForce RTX",
      ram: "32GB DDR5",
      storage: "1TB NVMe SSD",
      motherboard: "B650 Gaming Motherboard",
      cooling: "Advanced Air Cooling",
      operatingSystem: "Windows 11",
    },
    features: [
      "High-performance gaming",
      "32GB DDR5 memory",
      "Fast NVMe storage",
      "Streaming and content creation",
    ],
    whatsInTheBox: ["Gaming PC", "Power Cable", "User Manual"],
    rating: 4.6,
    reviews: 21,
    stock: 0,
    sku: "VF-PROPC-003",
    warranty: "1 Year",
    returnPolicy: "7 Days Replacement",
    delivery: {
      freeDelivery: true,
      codAvailable: true,
      estimatedDays: "3-5 Business Days",
    },
    seller: {
      name: "VISIONFORGE Official",
      verified: true,
      rating: 4.8,
      location: "Mumbai, Maharashtra",
    },
  },

  {
    id: 4,
    name: "VISIONFORGE Entry Gaming PC",
    category: "Gaming PCs",
    price: 54999,
    images: [
      "https://res.cloudinary.com/cm0zg2bc/image/upload/v1791010952/Entry_Gaming_PC.jpg",
    ],
    description:
      "An entry-level gaming desktop for casual gaming, everyday computing and getting started with PC gaming.",
    specifications: {
      processor: "AMD Ryzen 5",
      graphics: "Dedicated or Integrated Graphics",
      ram: "16GB DDR4",
      storage: "512GB SSD",
      motherboard: "Compatible Gaming Motherboard",
      cooling: "Air Cooling",
      operatingSystem: "Windows 11",
    },
    features: [
      "Entry-level gaming",
      "Responsive SSD storage",
      "Everyday multitasking",
      "Upgradeable components",
    ],
    whatsInTheBox: ["Gaming PC", "Power Cable", "User Manual"],
    rating: 4.2,
    reviews: 15,
    stock: 0,
    sku: "VF-ENTRY-004",
    warranty: "1 Year",
    returnPolicy: "7 Days Replacement",
    delivery: {
      freeDelivery: true,
      codAvailable: true,
      estimatedDays: "3-5 Business Days",
    },
    seller: {
      name: "VISIONFORGE Official",
      verified: true,
      rating: 4.8,
      location: "Mumbai, Maharashtra",
    },
  },

  {
    id: 5,
    name: "RTX Gaming Graphics Card",
    category: "Graphics Cards",
    price: 54999,
    images: [
      "https://res.cloudinary.com/cm0zg2bc/image/upload/v1791011087/RTX_Gaming_Graphics_Card.jpg",
    ],
    description:
      "A gaming graphics card designed for detailed visuals, accelerated graphics workloads and immersive PC gaming.",
    specifications: {
      graphicsArchitecture: "NVIDIA GeForce RTX",
      memory: "8GB GDDR6",
      interface: "PCI Express",
      cooling: "Dual-Fan Cooling",
      usage: "Gaming and Content Creation",
    },
    features: [
      "Realistic gaming visuals",
      "GPU-accelerated applications",
      "Dedicated graphics memory",
      "Active cooling",
    ],
    whatsInTheBox: ["Graphics Card", "Quick Start Guide"],
    rating: 4.5,
    reviews: 32,
    stock: 0,
    sku: "VF-GPU-005",
    warranty: "1 Year",
    returnPolicy: "7 Days Replacement",
    delivery: {
      freeDelivery: true,
      codAvailable: true,
      estimatedDays: "3-5 Business Days",
    },
    seller: {
      name: "VISIONFORGE Official",
      verified: true,
      rating: 4.8,
      location: "Mumbai, Maharashtra",
    },
  },

  {
    id: 6,
    name: "RTX Performance Graphics Card",
    category: "Graphics Cards",
    price: 69999,
    images: [
      "https://res.cloudinary.com/cm0zg2bc/image/upload/v1791011211/RTX_Performance_Graphics_Card.jpg",
    ],
    description:
      "A performance-focused graphics card for demanding games, high-quality rendering and GPU-intensive creative work.",
    specifications: {
      graphicsArchitecture: "NVIDIA GeForce RTX",
      memory: "12GB GDDR6",
      interface: "PCI Express",
      cooling: "Triple-Fan Cooling",
      usage: "Gaming and Rendering",
    },
    features: [
      "High-resolution gaming",
      "GPU rendering support",
      "Dedicated graphics memory",
      "Advanced cooling design",
    ],
    whatsInTheBox: ["Graphics Card", "Quick Start Guide"],
    rating: 4.6,
    reviews: 27,
    stock: 0,
    sku: "VF-GPU-006",
    warranty: "1 Year",
    returnPolicy: "7 Days Replacement",
    delivery: {
      freeDelivery: true,
      codAvailable: true,
      estimatedDays: "3-5 Business Days",
    },
    seller: {
      name: "VISIONFORGE Official",
      verified: true,
      rating: 4.8,
      location: "Mumbai, Maharashtra",
    },
  },

  {
    id: 7,
    name: "RTX High Performance GPU",
    category: "Graphics Cards",
    price: 84999,
    images: [
      "https://res.cloudinary.com/cm0zg2bc/image/upload/v1791011393/RTX_High_Performance_GPU.jpg",
    ],
    description:
      "A high-performance GPU intended for demanding gaming, visual effects, rendering and advanced graphics workloads.",
    specifications: {
      graphicsArchitecture: "NVIDIA GeForce RTX",
      memory: "16GB GDDR6",
      interface: "PCI Express",
      cooling: "Triple-Fan Cooling",
      usage: "Gaming and Professional Graphics",
    },
    features: [
      "High-performance graphics",
      "Rendering acceleration",
      "Advanced cooling",
      "High-resolution gaming",
    ],
    whatsInTheBox: ["Graphics Card", "Quick Start Guide"],
    rating: 4.7,
    reviews: 19,
    stock: 0,
    sku: "VF-GPU-007",
    warranty: "1 Year",
    returnPolicy: "7 Days Replacement",
    delivery: {
      freeDelivery: true,
      codAvailable: true,
      estimatedDays: "3-5 Business Days",
    },
    seller: {
      name: "VISIONFORGE Official",
      verified: true,
      rating: 4.8,
      location: "Mumbai, Maharashtra",
    },
  },

  {
    id: 8,
    name: "Gaming Graphics Card 8GB",
    category: "Graphics Cards",
    price: 32999,
    images: [
      "https://res.cloudinary.com/cm0zg2bc/image/upload/v1791011561/Gaming_Graphics_Card_8GB.jpg",
    ],
    description:
      "An 8GB graphics card for PC gaming, multimedia workloads and graphics-intensive everyday tasks.",
    specifications: {
      graphicsMemory: "8GB",
      memoryType: "GDDR6",
      interface: "PCI Express",
      cooling: "Dual-Fan Cooling",
      usage: "Gaming and Multimedia",
    },
    features: [
      "8GB dedicated graphics memory",
      "Gaming-ready performance",
      "Dual-fan cooling",
      "Multimedia acceleration",
    ],
    whatsInTheBox: ["Graphics Card", "Quick Start Guide"],
    rating: 4.3,
    reviews: 22,
    stock: 0,
    sku: "VF-GPU-008",
    warranty: "1 Year",
    returnPolicy: "7 Days Replacement",
    delivery: {
      freeDelivery: true,
      codAvailable: true,
      estimatedDays: "3-5 Business Days",
    },
    seller: {
      name: "VISIONFORGE Official",
      verified: true,
      rating: 4.8,
      location: "Mumbai, Maharashtra",
    },
  },

  {
    id: 9,
    name: "Performance Gaming Processor",
    category: "Processors",
    price: 32999,
    images: [
      "https://res.cloudinary.com/cm0zg2bc/image/upload/v1791011857/Performance_Gaming_Processor.jpg",
    ],
    description:
      "A performance-oriented processor for responsive gaming, multitasking and demanding desktop applications.",
    specifications: {
      processorFamily: "AMD Ryzen",
      cores: "6 Cores",
      threads: "12 Threads",
      socket: "AM5",
      usage: "Gaming and Productivity",
    },
    features: [
      "Multitasking performance",
      "Gaming-focused processing",
      "Modern platform support",
      "Desktop productivity",
    ],
    whatsInTheBox: ["Processor", "Installation Guide"],
    rating: 4.5,
    reviews: 28,
    stock: 0,
    sku: "VF-CPU-009",
    warranty: "1 Year",
    returnPolicy: "7 Days Replacement",
    delivery: {
      freeDelivery: true,
      codAvailable: true,
      estimatedDays: "3-5 Business Days",
    },
    seller: {
      name: "VISIONFORGE Official",
      verified: true,
      rating: 4.8,
      location: "Mumbai, Maharashtra",
    },
  },

  {
    id: 10,
    name: "VISIONFORGE Power Processor",
    category: "Processors",
    price: 42999,
    images: [
      "https://res.cloudinary.com/cm0zg2bc/image/upload/v1791012001/Power_Processor.jpg",
    ],
    description:
      "A powerful desktop processor designed for intensive multitasking, demanding applications and performance-focused PC builds.",
    specifications: {
      processorFamily: "AMD Ryzen",
      cores: "8 Cores",
      threads: "16 Threads",
      socket: "AM5",
      usage: "Gaming and Productivity",
    },
    features: [
      "High multitasking capability",
      "Fast application processing",
      "Modern desktop platform",
      "Suitable for performance builds",
    ],
    whatsInTheBox: ["Processor", "Installation Guide"],
    rating: 4.6,
    reviews: 20,
    stock: 0,
    sku: "VF-CPU-010",
    warranty: "1 Year",
    returnPolicy: "7 Days Replacement",
    delivery: {
      freeDelivery: true,
      codAvailable: true,
      estimatedDays: "3-5 Business Days",
    },
    seller: {
      name: "VISIONFORGE Official",
      verified: true,
      rating: 4.8,
      location: "Mumbai, Maharashtra",
    },
  },

  {
    id: 11,
    name: "High Performance CPU",
    category: "Processors",
    price: 51999,
    images: [
      "https://res.cloudinary.com/cm0zg2bc/image/upload/v1796294282/1d68df47df63186707294a1b92f0a2f6f10d6706-2752x1536.webp",
      "https://res.cloudinary.com/cm0zg2bc/image/upload/v1796299414/how-to-overclock-pc-cpu-hero1534383854365.avif",
      "https://res.cloudinary.com/cm0zg2bc/image/upload/v1796299693/thumb-1920-1056771.jpg",
      "https://res.cloudinary.com/cm0zg2bc/image/upload/v1796303136/amd-stock-surges-13-40-as-microsoft-and-samsung-earnings-fuel-ai-chip-rally.jpg",
    ],
    description:
      "A desktop processor for high-performance gaming, demanding workloads and advanced multitasking.",
    specifications: {
      processorFamily: "AMD Ryzen",
      cores: "8 Cores",
      threads: "16 Threads",
      socket: "AM5",
      usage: "Gaming and Productivity",
    },
    features: [
      "Performance-focused processing",
      "Advanced multitasking",
      "Desktop gaming support",
      "Compatible motherboard platform required",
    ],
    whatsInTheBox: ["Processor", "Installation Guide"],
    rating: 4.5,
    reviews: 17,
    stock: 0,
    sku: "VF-CPU-011",
    warranty: "1 Year",
    returnPolicy: "7 Days Replacement",
    delivery: {
      freeDelivery: true,
      codAvailable: true,
      estimatedDays: "3-5 Business Days",
    },
    seller: {
      name: "VISIONFORGE Official",
      verified: true,
      rating: 4.8,
      location: "Mumbai, Maharashtra",
    },
  },

  {
    id: 12,
    name: "Gaming Performance Motherboard",
    category: "Motherboards",
    price: 18999,
    images: ["/products/motherboard-1.jpg"],
    description:
      "A gaming motherboard designed to connect compatible processors, memory, graphics cards and storage devices.",
    specifications: {
      platform: "AMD Compatible",
      memorySupport: "DDR5",
      storage: "M.2 NVMe and SATA",
      expansion: "PCI Express",
      usage: "Gaming PC Builds",
    },
    features: [
      "Multiple component connections",
      "High-speed storage support",
      "Memory expansion",
      "Gaming PC compatibility",
    ],
    whatsInTheBox: ["Motherboard", "SATA Cable", "User Manual"],
    rating: 4.4,
    reviews: 16,
    stock: 0,
    sku: "VF-MB-012",
    warranty: "1 Year",
    returnPolicy: "7 Days Replacement",
    delivery: {
      freeDelivery: true,
      codAvailable: true,
      estimatedDays: "3-5 Business Days",
    },
    seller: {
      name: "VISIONFORGE Official",
      verified: true,
      rating: 4.8,
      location: "Mumbai, Maharashtra",
    },
  },

  {
    id: 13,
    name: "VISIONFORGE Pro Motherboard",
    category: "Motherboards",
    price: 24999,
    images: ["/products/motherboard-2.jpg"],
    description:
      "A feature-focused motherboard for compatible performance desktops with expansion and high-speed connectivity options.",
    specifications: {
      platform: "AMD Compatible",
      memorySupport: "DDR5",
      storage: "M.2 NVMe and SATA",
      expansion: "PCI Express",
      usage: "Performance PC Builds",
    },
    features: [
      "High-speed storage support",
      "Component expansion",
      "Modern memory compatibility",
      "Performance desktop platform",
    ],
    whatsInTheBox: ["Motherboard", "SATA Cable", "User Manual"],
    rating: 4.5,
    reviews: 14,
    stock: 0,
    sku: "VF-MB-013",
    warranty: "1 Year",
    returnPolicy: "7 Days Replacement",
    delivery: {
      freeDelivery: true,
      codAvailable: true,
      estimatedDays: "3-5 Business Days",
    },
    seller: {
      name: "VISIONFORGE Official",
      verified: true,
      rating: 4.8,
      location: "Mumbai, Maharashtra",
    },
  },

  {
    id: 14,
    name: "16GB DDR5 Gaming RAM",
    category: "RAM",
    price: 5999,
    images: ["/products/ram-1.jpg"],
    description:
      "A 16GB DDR5 memory kit for compatible desktops, helping support responsive gaming and everyday multitasking.",
    specifications: {
      capacity: "16GB",
      memoryType: "DDR5",
      configuration: "Memory Kit",
      compatibility: "DDR5-Compatible Motherboard",
      usage: "Gaming and Multitasking",
    },
    features: [
      "16GB memory capacity",
      "DDR5 technology",
      "Responsive multitasking",
      "Desktop memory upgrade",
    ],
    whatsInTheBox: ["16GB DDR5 RAM Kit", "Installation Guide"],
    rating: 4.4,
    reviews: 31,
    stock: 0,
    sku: "VF-RAM-014",
    warranty: "1 Year",
    returnPolicy: "7 Days Replacement",
    delivery: {
      freeDelivery: true,
      codAvailable: true,
      estimatedDays: "3-5 Business Days",
    },
    seller: {
      name: "VISIONFORGE Official",
      verified: true,
      rating: 4.8,
      location: "Mumbai, Maharashtra",
    },
  },

  {
    id: 15,
    name: "32GB DDR5 Performance RAM",
    category: "RAM",
    price: 10999,
    images: ["/products/ram-2.jpg"],
    description:
      "A 32GB DDR5 memory kit for demanding multitasking, gaming and compatible content-creation systems.",
    specifications: {
      capacity: "32GB",
      memoryType: "DDR5",
      configuration: "Memory Kit",
      compatibility: "DDR5-Compatible Motherboard",
      usage: "Gaming and Content Creation",
    },
    features: [
      "32GB memory capacity",
      "DDR5 technology",
      "Supports demanding workloads",
      "Desktop memory upgrade",
    ],
    whatsInTheBox: ["32GB DDR5 RAM Kit", "Installation Guide"],
    rating: 4.6,
    reviews: 25,
    stock: 0,
    sku: "VF-RAM-015",
    warranty: "1 Year",
    returnPolicy: "7 Days Replacement",
    delivery: {
      freeDelivery: true,
      codAvailable: true,
      estimatedDays: "3-5 Business Days",
    },
    seller: {
      name: "VISIONFORGE Official",
      verified: true,
      rating: 4.8,
      location: "Mumbai, Maharashtra",
    },
  },

  {
    id: 16,
    name: "1TB NVMe SSD",
    category: "Storage",
    price: 7999,
    images: ["/products/ssd-1.jpg"],
    description:
      "A 1TB NVMe solid-state drive for faster storage access, application loading and everyday file transfers on compatible systems.",
    specifications: {
      capacity: "1TB",
      interface: "NVMe",
      formFactor: "M.2",
      storageType: "Solid-State Drive",
      usage: "OS, Applications and Games",
    },
    features: [
      "1TB storage capacity",
      "NVMe interface",
      "Fast application loading",
      "No moving mechanical parts",
    ],
    whatsInTheBox: ["1TB NVMe SSD", "Installation Guide"],
    rating: 4.5,
    reviews: 29,
    stock: 0,
    sku: "VF-SSD-016",
    warranty: "1 Year",
    returnPolicy: "7 Days Replacement",
    delivery: {
      freeDelivery: true,
      codAvailable: true,
      estimatedDays: "3-5 Business Days",
    },
    seller: {
      name: "VISIONFORGE Official",
      verified: true,
      rating: 4.8,
      location: "Mumbai, Maharashtra",
    },
  },

  {
    id: 17,
    name: "2TB NVMe Performance SSD",
    category: "Storage",
    price: 13999,
    images: [
      "https://cdn11.bigcommerce.com/s-v57yvx1djr/images/stencil/1280x1280/products/7047/25634/WDS200T3B0E__94147.1705375580.jpg?c=2",
    ],
    description:
      "A 2TB NVMe solid-state drive offering expanded storage for large game libraries, media files and demanding workflows.",
    specifications: {
      capacity: "2TB",
      interface: "NVMe",
      formFactor: "M.2",
      storageType: "Solid-State Drive",
      usage: "Gaming and Large Files",
    },
    features: [
      "2TB storage capacity",
      "NVMe interface",
      "Large game library storage",
      "Fast file access",
    ],
    whatsInTheBox: ["2TB NVMe SSD", "Installation Guide"],
    rating: 4.6,
    reviews: 21,
    stock: 0,
    sku: "VF-SSD-017",
    warranty: "1 Year",
    returnPolicy: "7 Days Replacement",
    delivery: {
      freeDelivery: true,
      codAvailable: true,
      estimatedDays: "3-5 Business Days",
    },
    seller: {
      name: "VISIONFORGE Official",
      verified: true,
      rating: 4.8,
      location: "Mumbai, Maharashtra",
    },
  },

  {
    id: 18,
    name: "VISIONFORGE Gaming Laptop",
    category: "Laptops",
    price: 74999,
    images: ["/products/laptop-1.jpg"],
    description:
      "A gaming laptop designed for portable gaming, everyday productivity and entertainment.",
    specifications: {
      processor: "Performance Laptop Processor",
      graphics: "Dedicated or Integrated Graphics",
      ram: "16GB",
      storage: "512GB SSD",
      display: "High-Refresh-Rate Display",
      operatingSystem: "Windows",
    },
    features: [
      "Portable gaming setup",
      "SSD storage",
      "Multitasking support",
      "Built-in display and keyboard",
    ],
    whatsInTheBox: ["Gaming Laptop", "Power Adapter", "User Manual"],
    rating: 4.4,
    reviews: 23,
    stock: 0,
    sku: "VF-LAP-018",
    warranty: "1 Year",
    returnPolicy: "7 Days Replacement",
    delivery: {
      freeDelivery: true,
      codAvailable: true,
      estimatedDays: "3-5 Business Days",
    },
    seller: {
      name: "VISIONFORGE Official",
      verified: true,
      rating: 4.8,
      location: "Mumbai, Maharashtra",
    },
  },

  {
    id: 19,
    name: "VISIONFORGE Pro Gaming Laptop",
    category: "Laptops",
    price: 99999,
    images: ["/products/laptop-2.jpg"],
    description:
      "A performance-oriented laptop for demanding gaming, multitasking and creative workloads on the go.",
    specifications: {
      processor: "High-Performance Laptop Processor",
      graphics: "Dedicated Graphics",
      ram: "16GB",
      storage: "1TB SSD",
      display: "High-Refresh-Rate Display",
      operatingSystem: "Windows",
    },
    features: [
      "Performance-focused gaming",
      "Dedicated graphics",
      "Fast SSD storage",
      "Portable productivity",
    ],
    whatsInTheBox: ["Gaming Laptop", "Power Adapter", "User Manual"],
    rating: 4.6,
    reviews: 18,
    stock: 0,
    sku: "VF-LAP-019",
    warranty: "1 Year",
    returnPolicy: "7 Days Replacement",
    delivery: {
      freeDelivery: true,
      codAvailable: true,
      estimatedDays: "3-5 Business Days",
    },
    seller: {
      name: "VISIONFORGE Official",
      verified: true,
      rating: 4.8,
      location: "Mumbai, Maharashtra",
    },
  },

  {
    id: 20,
    name: "VISIONFORGE Performance Smartphone",
    category: "Mobiles",
    price: 39999,
    images: ["/products/mobile-1.jpg"],
    description:
      "A performance-focused smartphone concept for everyday communication, entertainment, photography and mobile multitasking.",
    specifications: {
      display: "High-Resolution Touchscreen",
      processor: "Performance Mobile Processor",
      ram: "8GB",
      storage: "256GB",
      connectivity: "4G/5G Depending on Model",
      operatingSystem: "Android",
    },
    features: [
      "Responsive everyday performance",
      "Large storage capacity",
      "Mobile photography",
      "Entertainment and multitasking",
    ],
    whatsInTheBox: ["Smartphone", "Charging Cable", "User Manual"],
    rating: 4.3,
    reviews: 26,
    stock: 0,
    sku: "VF-MOB-020",
    warranty: "1 Year",
    returnPolicy: "7 Days Replacement",
    delivery: {
      freeDelivery: true,
      codAvailable: true,
      estimatedDays: "3-5 Business Days",
    },
    seller: {
      name: "VISIONFORGE Official",
      verified: true,
      rating: 4.8,
      location: "Mumbai, Maharashtra",
    },
  },

  // 30 additional demo listings (IDs 21-50). Verify exact SKUs/specs/images before production.
  {
    "id": 21,
    "name": "Lenovo Legion Tower 5 Gen 10 AMD Gaming Desktop",
    "category": "Gaming PCs",
    "price": 129999,
    "images": [
      "https://res.cloudinary.com/cm0zg2bc/image/upload/v1796294922/9iyrXxYkFsBJLCuPrNSG4W.jpg",
      "https://res.cloudinary.com/cm0zg2bc/image/upload/v1796294565/cg5n7n1yhqcen6h6st5zfjocfzncdb817997.avif",
      "https://res.cloudinary.com/cm0zg2bc/image/upload/v1796294809/rrcmfj77fiedd4l1aoavrivwqbgemi342307.jpg",
      "https://res.cloudinary.com/cm0zg2bc/image/upload/v1796218400/u1s0t4877hpzmxagod9p21vpwnlb11865462.jpg"
    ],
    "description": "VISIONFORGE catalogue demo listing. Ryzen 7 class CPU, RTX-class graphics, 32GB DDR5, 1TB NVMe. Final manufacturer, exact model, and component compatibility must be confirmed before production sale.",
    "specifications": {
      "configuration": "Ryzen 7 class CPU, RTX-class graphics, 32GB DDR5, 1TB NVMe",
      "category": "Gaming PCs",
      "usage": "Gaming, productivity and everyday computing",
      "note": "Demo catalogue specification; confirm exact retail model before sale."
    },
    "features": [
      "Category-specific configuration",
      "Compatibility details to be confirmed",
      "VISIONFORGE catalogue listing"
    ],
    "whatsInTheBox": [
      "Product",
      "Quick Start Guide"
    ],
    "rating": 4.4,
    "reviews": 0,
    "stock": 0,
    "sku": "VF-PC-021",
    "warranty": "1 Year (demo placeholder)",
    "returnPolicy": "7 Days Replacement (demo placeholder)",
    "delivery": {
      "freeDelivery": true,
      "codAvailable": false,
      "estimatedDays": "3-5 Business Days"
    },
    "seller": {
      "name": "VISIONFORGE Official",
      "verified": true,
      "rating": 4.8,
      "location": "Mumbai, Maharashtra"
    }
  },
  {
    "id": 22,
    "name": "HP OMEN 35L Gaming Desktop GT16-0015in",
    "category": "Gaming PCs",
    "price": 94999,
    "images": [
      "https://www.hp.com/content/dam/sites/omen/worldwide/desktops/omen-35l-amd-nvidia/35l_geforce_rtx%402x.png",
      "https://res.cloudinary.com/cm0zg2bc/image/upload/v1796296571/maxresdefault.jpg",
      "https://res.cloudinary.com/cm0zg2bc/image/upload/v1796296678/OMEN_35L_Gaming_Desktop_Video.avif",
      "https://res.cloudinary.com/cm0zg2bc/image/upload/v1796297512/hp-omen-35l-3.avif"
    ],
    "description": "VISIONFORGE catalogue demo listing. Ryzen 5 class CPU, RTX-class graphics, 16GB DDR5, 1TB NVMe. Final manufacturer, exact model, and component compatibility must be confirmed before production sale.",
    "specifications": {
      "configuration": "Ryzen 5 class CPU, RTX-class graphics, 16GB DDR5, 1TB NVMe",
      "category": "Gaming PCs",
      "usage": "Gaming, productivity and everyday computing",
      "note": "Demo catalogue specification; confirm exact retail model before sale."
    },
    "features": [
      "Category-specific configuration",
      "Compatibility details to be confirmed",
      "VISIONFORGE catalogue listing"
    ],
    "whatsInTheBox": [
      "Product",
      "Quick Start Guide"
    ],
    "rating": 4.4,
    "reviews": 0,
    "stock": 0,
    "sku": "VF-PC-022",
    "warranty": "1 Year (demo placeholder)",
    "returnPolicy": "7 Days Replacement (demo placeholder)",
    "delivery": {
      "freeDelivery": true,
      "codAvailable": false,
      "estimatedDays": "3-5 Business Days"
    },
    "seller": {
      "name": "VISIONFORGE Official",
      "verified": true,
      "rating": 4.8,
      "location": "Mumbai, Maharashtra"
    }
  },
  {
    "id": 23,
    "name": "HP OMEN 45L Gaming Desktop (Intel)",
    "category": "Gaming PCs",
    "price": 159999,
    "images": [
      "https://res.cloudinary.com/cm0zg2bc/image/upload/v1796298108/backgroundherobanner_2x.avif",
      "https://res.cloudinary.com/cm0zg2bc/image/upload/v1796298212/020VQdxmS7oxtsp9unDFUZn-34.fit_lim.size_1050x.jpg",
      "https://res.cloudinary.com/cm0zg2bc/image/upload/v1796298419/KqVBDbLrJLZaiXXAkhh6ji.jpg",
      "https://res.cloudinary.com/cm0zg2bc/image/upload/v1796298422/16571-1.a9a9a2791b4397e9b427888dd7530df7.jpg"
    ],
    "description": "VISIONFORGE catalogue demo listing. Ryzen 9 class CPU, high-end RTX-class graphics, 32GB DDR5, 2TB NVMe. Final manufacturer, exact model, and component compatibility must be confirmed before production sale.",
    "specifications": {
      "configuration": "Ryzen 9 class CPU, high-end RTX-class graphics, 32GB DDR5, 2TB NVMe",
      "category": "Gaming PCs",
      "usage": "Gaming, productivity and everyday computing",
      "note": "Demo catalogue specification; confirm exact retail model before sale."
    },
    "features": [
      "Category-specific configuration",
      "Compatibility details to be confirmed",
      "VISIONFORGE catalogue listing"
    ],
    "whatsInTheBox": [
      "Product",
      "Quick Start Guide"
    ],
    "rating": 4.4,
    "reviews": 0,
    "stock": 0,
    "sku": "VF-PC-023",
    "warranty": "1 Year (demo placeholder)",
    "returnPolicy": "7 Days Replacement (demo placeholder)",
    "delivery": {
      "freeDelivery": true,
      "codAvailable": false,
      "estimatedDays": "3-5 Business Days"
    },
    "seller": {
      "name": "VISIONFORGE Official",
      "verified": true,
      "rating": 4.8,
      "location": "Mumbai, Maharashtra"
    }
  },
  {
    "id": 24,
    "name": "HP OMEN 25L Gaming Desktop (Intel)",
    "category": "Gaming PCs",
    "price": 64999,
    "images": [
      "https://res.cloudinary.com/cm0zg2bc/image/upload/v1796298918/0x0.webp",
      "https://res.cloudinary.com/cm0zg2bc/image/upload/v1796298938/HP-Omen-Gaming-Desktops.jpg",
      "https://res.cloudinary.com/cm0zg2bc/image/upload/v1796299032/05H1tAROhWRoiqdWh26XWrK-1.fit_lim.v1640873931.jpg",
      "https://jp.ext.hp.com/content/dam/jp-ext-hp-com/jp/ja/ec/gaming/personal/omen_25l_intel/images/move_top_full.jpg"
    ],
    "description": "VISIONFORGE catalogue demo listing. Ryzen 5 class CPU, entry RTX-class graphics, 16GB DDR4, 512GB SSD. Final manufacturer, exact model, and component compatibility must be confirmed before production sale.",
    "specifications": {
      "configuration": "Ryzen 5 class CPU, entry RTX-class graphics, 16GB DDR4, 512GB SSD",
      "category": "Gaming PCs",
      "usage": "Gaming, productivity and everyday computing",
      "note": "Demo catalogue specification; confirm exact retail model before sale."
    },
    "features": [
      "Category-specific configuration",
      "Compatibility details to be confirmed",
      "VISIONFORGE catalogue listing"
    ],
    "whatsInTheBox": [
      "Product",
      "Quick Start Guide"
    ],
    "rating": 4.4,
    "reviews": 0,
    "stock": 0,
    "sku": "VF-PC-024",
    "warranty": "1 Year (demo placeholder)",
    "returnPolicy": "7 Days Replacement (demo placeholder)",
    "delivery": {
      "freeDelivery": true,
      "codAvailable": false,
      "estimatedDays": "3-5 Business Days"
    },
    "seller": {
      "name": "VISIONFORGE Official",
      "verified": true,
      "rating": 4.8,
      "location": "Mumbai, Maharashtra"
    }
  },
  {
    "id": 25,
    "name": "ASUS Dual GeForce RTX 5060 OC Edition 8GB",
    "category": "Graphics Cards",
    "price": 29999,
    "images": [
      "https://down-my.img.susercontent.com/file/my-11134207-820la-mlspe7c4f950c7",
    ],
    "description": "VISIONFORGE catalogue demo listing. NVIDIA GeForce RTX 4060-class GPU, 8GB GDDR6, dual-fan cooling. Final manufacturer, exact model, and component compatibility must be confirmed before production sale.",
    "specifications": {
      "configuration": "NVIDIA GeForce RTX 4060-class GPU, 8GB GDDR6, dual-fan cooling",
      "category": "Graphics Cards",
      "usage": "Gaming, productivity and everyday computing",
      "note": "Demo catalogue specification; confirm exact retail model before sale."
    },
    "features": [
      "Category-specific configuration",
      "Compatibility details to be confirmed",
      "VISIONFORGE catalogue listing"
    ],
    "whatsInTheBox": [
      "Product",
      "Quick Start Guide"
    ],
    "rating": 4.4,
    "reviews": 0,
    "stock": 0,
    "sku": "VF-GPU-025",
    "warranty": "1 Year (demo placeholder)",
    "returnPolicy": "7 Days Replacement (demo placeholder)",
    "delivery": {
      "freeDelivery": true,
      "codAvailable": false,
      "estimatedDays": "3-5 Business Days"
    },
    "seller": {
      "name": "VISIONFORGE Official",
      "verified": true,
      "rating": 4.8,
      "location": "Mumbai, Maharashtra"
    }
  },
  {
    "id": 26,
    "name": "Gigabyte GeForce RTX 5060 Ti Gaming OC 8G",
    "category": "Graphics Cards",
    "price": 57999,
    "images": [
      "https://kccshop.vn/media/product/250-12463-vga-gigabyte-geforce-rtx-5060-ti-gaming-oc-8g--gv-n506tgaming-oc-8gd-_6_main.jpeg",
    ],
    "description": "VISIONFORGE catalogue demo listing. NVIDIA GeForce RTX 4070-class GPU, 12GB GDDR6X, triple-fan cooling. Final manufacturer, exact model, and component compatibility must be confirmed before production sale.",
    "specifications": {
      "configuration": "NVIDIA GeForce RTX 4070-class GPU, 12GB GDDR6X, triple-fan cooling",
      "category": "Graphics Cards",
      "usage": "Gaming, productivity and everyday computing",
      "note": "Demo catalogue specification; confirm exact retail model before sale."
    },
    "features": [
      "Category-specific configuration",
      "Compatibility details to be confirmed",
      "VISIONFORGE catalogue listing"
    ],
    "whatsInTheBox": [
      "Product",
      "Quick Start Guide"
    ],
    "rating": 4.4,
    "reviews": 0,
    "stock": 0,
    "sku": "VF-GPU-026",
    "warranty": "1 Year (demo placeholder)",
    "returnPolicy": "7 Days Replacement (demo placeholder)",
    "delivery": {
      "freeDelivery": true,
      "codAvailable": false,
      "estimatedDays": "3-5 Business Days"
    },
    "seller": {
      "name": "VISIONFORGE Official",
      "verified": true,
      "rating": 4.8,
      "location": "Mumbai, Maharashtra"
    }
  },
  {
    "id": 27,
    "name": "ASRock Radeon RX 9070 XT Challenger 16GB",
    "category": "Graphics Cards",
    "price": 26999,
    "images": [
      "https://www.asrock.com/Graphics-Card/photo/Radeon%20RX%209070%20XT%20Challenger%2016GB%28M1%29.png",
    ],
    "description": "VISIONFORGE catalogue demo listing. AMD Radeon RX 7600-class GPU, 8GB GDDR6, dual-fan cooling. Final manufacturer, exact model, and component compatibility must be confirmed before production sale.",
    "specifications": {
      "configuration": "AMD Radeon RX 7600-class GPU, 8GB GDDR6, dual-fan cooling",
      "category": "Graphics Cards",
      "usage": "Gaming, productivity and everyday computing",
      "note": "Demo catalogue specification; confirm exact retail model before sale."
    },
    "features": [
      "Category-specific configuration",
      "Compatibility details to be confirmed",
      "VISIONFORGE catalogue listing"
    ],
    "whatsInTheBox": [
      "Product",
      "Quick Start Guide"
    ],
    "rating": 4.4,
    "reviews": 0,
    "stock": 0,
    "sku": "VF-GPU-027",
    "warranty": "1 Year (demo placeholder)",
    "returnPolicy": "7 Days Replacement (demo placeholder)",
    "delivery": {
      "freeDelivery": true,
      "codAvailable": false,
      "estimatedDays": "3-5 Business Days"
    },
    "seller": {
      "name": "VISIONFORGE Official",
      "verified": true,
      "rating": 4.8,
      "location": "Mumbai, Maharashtra"
    }
  },
  {
    "id": 28,
    "name": "Gigabyte GeForce RTX 5080 WINDFORCE OC SFF 16G",
    "category": "Graphics Cards",
    "price": 109999,
    "images": [
      "https://media.ldlc.com/r1600/ld/products/00/06/20/53/LD0006205310.jpg",
    ],
    "description": "VISIONFORGE catalogue demo listing. NVIDIA GeForce RTX 4080-class GPU, 16GB GDDR6X, triple-fan cooling. Final manufacturer, exact model, and component compatibility must be confirmed before production sale.",
    "specifications": {
      "configuration": "NVIDIA GeForce RTX 4080-class GPU, 16GB GDDR6X, triple-fan cooling",
      "category": "Graphics Cards",
      "usage": "Gaming, productivity and everyday computing",
      "note": "Demo catalogue specification; confirm exact retail model before sale."
    },
    "features": [
      "Category-specific configuration",
      "Compatibility details to be confirmed",
      "VISIONFORGE catalogue listing"
    ],
    "whatsInTheBox": [
      "Product",
      "Quick Start Guide"
    ],
    "rating": 4.4,
    "reviews": 0,
    "stock": 0,
    "sku": "VF-GPU-028",
    "warranty": "1 Year (demo placeholder)",
    "returnPolicy": "7 Days Replacement (demo placeholder)",
    "delivery": {
      "freeDelivery": true,
      "codAvailable": false,
      "estimatedDays": "3-5 Business Days"
    },
    "seller": {
      "name": "VISIONFORGE Official",
      "verified": true,
      "rating": 4.8,
      "location": "Mumbai, Maharashtra"
    }
  },
  {
    "id": 29,
    "name": "AMD Ryzen 5 9600X Desktop Processor",
    "category": "Processors",
    "price": 18999,
    "images": [
      "https://www.incehesap.com/resim/icerik/6988ce574d7f6.webp",
    ],
    "description": "VISIONFORGE catalogue demo listing. AMD Ryzen 5 7600-class, 6 cores, 12 threads, AM5 socket. Final manufacturer, exact model, and component compatibility must be confirmed before production sale.",
    "specifications": {
      "configuration": "AMD Ryzen 5 7600-class, 6 cores, 12 threads, AM5 socket",
      "category": "Processors",
      "usage": "Gaming, productivity and everyday computing",
      "note": "Demo catalogue specification; confirm exact retail model before sale."
    },
    "features": [
      "Category-specific configuration",
      "Compatibility details to be confirmed",
      "VISIONFORGE catalogue listing"
    ],
    "whatsInTheBox": [
      "Product",
      "Quick Start Guide"
    ],
    "rating": 4.4,
    "reviews": 0,
    "stock": 0,
    "sku": "VF-CPU-029",
    "warranty": "1 Year (demo placeholder)",
    "returnPolicy": "7 Days Replacement (demo placeholder)",
    "delivery": {
      "freeDelivery": true,
      "codAvailable": false,
      "estimatedDays": "3-5 Business Days"
    },
    "seller": {
      "name": "VISIONFORGE Official",
      "verified": true,
      "rating": 4.8,
      "location": "Mumbai, Maharashtra"
    }
  },
  {
    "id": 30,
    "name": "AMD Ryzen 7 9800X3D Desktop Processor",
    "category": "Processors",
    "price": 27999,
    "images": [
      "https://bizweb.dktcdn.net/thumb/grande/100/492/473/products/thanhphatdesktopremake-cpuryzen-7-9800x3d-2.jpg?v=1744443710663",
    ],
    "description": "VISIONFORGE catalogue demo listing. AMD Ryzen 7 7700-class, 8 cores, 16 threads, AM5 socket. Final manufacturer, exact model, and component compatibility must be confirmed before production sale.",
    "specifications": {
      "configuration": "AMD Ryzen 7 7700-class, 8 cores, 16 threads, AM5 socket",
      "category": "Processors",
      "usage": "Gaming, productivity and everyday computing",
      "note": "Demo catalogue specification; confirm exact retail model before sale."
    },
    "features": [
      "Category-specific configuration",
      "Compatibility details to be confirmed",
      "VISIONFORGE catalogue listing"
    ],
    "whatsInTheBox": [
      "Product",
      "Quick Start Guide"
    ],
    "rating": 4.4,
    "reviews": 0,
    "stock": 0,
    "sku": "VF-CPU-030",
    "warranty": "1 Year (demo placeholder)",
    "returnPolicy": "7 Days Replacement (demo placeholder)",
    "delivery": {
      "freeDelivery": true,
      "codAvailable": false,
      "estimatedDays": "3-5 Business Days"
    },
    "seller": {
      "name": "VISIONFORGE Official",
      "verified": true,
      "rating": 4.8,
      "location": "Mumbai, Maharashtra"
    }
  },
  {
    "id": 31,
    "name": "AMD Ryzen 9 9950X Desktop Processor",
    "category": "Processors",
    "price": 38999,
    "images": [
      "https://xstore.md/images/product/2024/11/xstore.md-AMD-Ryzen-9-9950X--Box---100-100001277WOF---AM5--16-cores--4.3---5.7-GHz--AMD-Radeon-1-.jpg",
    ],
    "description": "VISIONFORGE catalogue demo listing. AMD Ryzen 9 7900-class, 12 cores, 24 threads, AM5 socket. Final manufacturer, exact model, and component compatibility must be confirmed before production sale.",
    "specifications": {
      "configuration": "AMD Ryzen 9 7900-class, 12 cores, 24 threads, AM5 socket",
      "category": "Processors",
      "usage": "Gaming, productivity and everyday computing",
      "note": "Demo catalogue specification; confirm exact retail model before sale."
    },
    "features": [
      "Category-specific configuration",
      "Compatibility details to be confirmed",
      "VISIONFORGE catalogue listing"
    ],
    "whatsInTheBox": [
      "Product",
      "Quick Start Guide"
    ],
    "rating": 4.4,
    "reviews": 0,
    "stock": 0,
    "sku": "VF-CPU-031",
    "warranty": "1 Year (demo placeholder)",
    "returnPolicy": "7 Days Replacement (demo placeholder)",
    "delivery": {
      "freeDelivery": true,
      "codAvailable": false,
      "estimatedDays": "3-5 Business Days"
    },
    "seller": {
      "name": "VISIONFORGE Official",
      "verified": true,
      "rating": 4.8,
      "location": "Mumbai, Maharashtra"
    }
  },
  {
    "id": 32,
    "name": "Intel Core Ultra 7 270K Plus Desktop Processor",
    "category": "Processors",
    "price": 21999,
    "images": [
      "https://level-up.gg/cdn/shop/files/04_7457f688-0f59-40f2-a0a2-a5bed36d6128.jpg?v=1781962091&width=1500",
    ],
    "description": "VISIONFORGE catalogue demo listing. Intel Core i5-class desktop CPU, 14-core class, LGA1700 socket. Final manufacturer, exact model, and component compatibility must be confirmed before production sale.",
    "specifications": {
      "configuration": "Intel Core i5-class desktop CPU, 14-core class, LGA1700 socket",
      "category": "Processors",
      "usage": "Gaming, productivity and everyday computing",
      "note": "Demo catalogue specification; confirm exact retail model before sale."
    },
    "features": [
      "Category-specific configuration",
      "Compatibility details to be confirmed",
      "VISIONFORGE catalogue listing"
    ],
    "whatsInTheBox": [
      "Product",
      "Quick Start Guide"
    ],
    "rating": 4.4,
    "reviews": 0,
    "stock": 0,
    "sku": "VF-CPU-032",
    "warranty": "1 Year (demo placeholder)",
    "returnPolicy": "7 Days Replacement (demo placeholder)",
    "delivery": {
      "freeDelivery": true,
      "codAvailable": false,
      "estimatedDays": "3-5 Business Days"
    },
    "seller": {
      "name": "VISIONFORGE Official",
      "verified": true,
      "rating": 4.8,
      "location": "Mumbai, Maharashtra"
    }
  },
  {
    "id": 33,
    "name": "MSI MAG B850 Tomahawk Max WiFi Motherboard",
    "category": "Motherboards",
    "price": 21999,
    "images": [
      "https://storage-asset.msi.com/global/picture/image/feature/mb/B850/b850-tomahawk-max-wifi/mag-b850-tomahawk-max-wifi-title.png",
    ],
    "description": "VISIONFORGE catalogue demo listing. AMD AM5 platform, DDR5, Wi-Fi, PCIe expansion, M.2 NVMe. Final manufacturer, exact model, and component compatibility must be confirmed before production sale.",
    "specifications": {
      "configuration": "AMD AM5 platform, DDR5, Wi-Fi, PCIe expansion, M.2 NVMe",
      "category": "Motherboards",
      "usage": "Gaming, productivity and everyday computing",
      "note": "Demo catalogue specification; confirm exact retail model before sale."
    },
    "features": [
      "Category-specific configuration",
      "Compatibility details to be confirmed",
      "VISIONFORGE catalogue listing"
    ],
    "whatsInTheBox": [
      "Product",
      "Quick Start Guide"
    ],
    "rating": 4.4,
    "reviews": 0,
    "stock": 0,
    "sku": "VF-MB-033",
    "warranty": "1 Year (demo placeholder)",
    "returnPolicy": "7 Days Replacement (demo placeholder)",
    "delivery": {
      "freeDelivery": true,
      "codAvailable": false,
      "estimatedDays": "3-5 Business Days"
    },
    "seller": {
      "name": "VISIONFORGE Official",
      "verified": true,
      "rating": 4.8,
      "location": "Mumbai, Maharashtra"
    }
  },
  {
    "id": 34,
    "name": "ASUS TUF Gaming B850-Plus WiFi Motherboard",
    "category": "Motherboards",
    "price": 17999,
    "images": [
      "https://www.arlt.com/out/pictures/master/product/1/1003981_001.jpg",
    ],
    "description": "VISIONFORGE catalogue demo listing. Intel LGA1700 platform, DDR5, PCIe expansion, M.2 NVMe. Final manufacturer, exact model, and component compatibility must be confirmed before production sale.",
    "specifications": {
      "configuration": "Intel LGA1700 platform, DDR5, PCIe expansion, M.2 NVMe",
      "category": "Motherboards",
      "usage": "Gaming, productivity and everyday computing",
      "note": "Demo catalogue specification; confirm exact retail model before sale."
    },
    "features": [
      "Category-specific configuration",
      "Compatibility details to be confirmed",
      "VISIONFORGE catalogue listing"
    ],
    "whatsInTheBox": [
      "Product",
      "Quick Start Guide"
    ],
    "rating": 4.4,
    "reviews": 0,
    "stock": 0,
    "sku": "VF-MB-034",
    "warranty": "1 Year (demo placeholder)",
    "returnPolicy": "7 Days Replacement (demo placeholder)",
    "delivery": {
      "freeDelivery": true,
      "codAvailable": false,
      "estimatedDays": "3-5 Business Days"
    },
    "seller": {
      "name": "VISIONFORGE Official",
      "verified": true,
      "rating": 4.8,
      "location": "Mumbai, Maharashtra"
    }
  },
  {
    "id": 35,
    "name": "Gigabyte B850 AORUS Elite WiFi7 ICE Motherboard",
    "category": "Motherboards",
    "price": 32999,
    "images": [
      "https://www.mlacom.si/iimg/179360/i.jpg",
    ],
    "description": "VISIONFORGE catalogue demo listing. AMD AM5 platform, DDR5, multiple M.2 slots, high-speed expansion. Final manufacturer, exact model, and component compatibility must be confirmed before production sale.",
    "specifications": {
      "configuration": "AMD AM5 platform, DDR5, multiple M.2 slots, high-speed expansion",
      "category": "Motherboards",
      "usage": "Gaming, productivity and everyday computing",
      "note": "Demo catalogue specification; confirm exact retail model before sale."
    },
    "features": [
      "Category-specific configuration",
      "Compatibility details to be confirmed",
      "VISIONFORGE catalogue listing"
    ],
    "whatsInTheBox": [
      "Product",
      "Quick Start Guide"
    ],
    "rating": 4.4,
    "reviews": 0,
    "stock": 0,
    "sku": "VF-MB-035",
    "warranty": "1 Year (demo placeholder)",
    "returnPolicy": "7 Days Replacement (demo placeholder)",
    "delivery": {
      "freeDelivery": true,
      "codAvailable": false,
      "estimatedDays": "3-5 Business Days"
    },
    "seller": {
      "name": "VISIONFORGE Official",
      "verified": true,
      "rating": 4.8,
      "location": "Mumbai, Maharashtra"
    }
  },
  {
    "id": 36,
    "name": "MSI MAG Z890 Tomahawk WiFi Motherboard",
    "category": "Motherboards",
    "price": 12999,
    "images": [
      "https://www.cclonline.com/images/avante/msi-mag-z890-tomahawk_wifi-box.jpg",
    ],
    "description": "VISIONFORGE catalogue demo listing. AMD AM4 platform, DDR4, PCIe expansion, M.2 NVMe. Final manufacturer, exact model, and component compatibility must be confirmed before production sale.",
    "specifications": {
      "configuration": "AMD AM4 platform, DDR4, PCIe expansion, M.2 NVMe",
      "category": "Motherboards",
      "usage": "Gaming, productivity and everyday computing",
      "note": "Demo catalogue specification; confirm exact retail model before sale."
    },
    "features": [
      "Category-specific configuration",
      "Compatibility details to be confirmed",
      "VISIONFORGE catalogue listing"
    ],
    "whatsInTheBox": [
      "Product",
      "Quick Start Guide"
    ],
    "rating": 4.4,
    "reviews": 0,
    "stock": 0,
    "sku": "VF-MB-036",
    "warranty": "1 Year (demo placeholder)",
    "returnPolicy": "7 Days Replacement (demo placeholder)",
    "delivery": {
      "freeDelivery": true,
      "codAvailable": false,
      "estimatedDays": "3-5 Business Days"
    },
    "seller": {
      "name": "VISIONFORGE Official",
      "verified": true,
      "rating": 4.8,
      "location": "Mumbai, Maharashtra"
    }
  },
  {
    "id": 37,
    "name": "Kingston FURY Beast 16GB DDR5 Desktop RAM",
    "category": "RAM",
    "price": 4299,
    "images": [
      "https://media.spdigital.cl/thumbnails/products/gmm5kpgn_8a8c845e_thumbnail_4096.jpg",
    ],
    "description": "VISIONFORGE catalogue demo listing. 16GB DDR5 desktop memory, 5600 MT/s class, compatible DIMM kit. Final manufacturer, exact model, and component compatibility must be confirmed before production sale.",
    "specifications": {
      "configuration": "16GB DDR5 desktop memory, 5600 MT/s class, compatible DIMM kit",
      "category": "RAM",
      "usage": "Gaming, productivity and everyday computing",
      "note": "Demo catalogue specification; confirm exact retail model before sale."
    },
    "features": [
      "Category-specific configuration",
      "Compatibility details to be confirmed",
      "VISIONFORGE catalogue listing"
    ],
    "whatsInTheBox": [
      "Product",
      "Quick Start Guide"
    ],
    "rating": 4.4,
    "reviews": 0,
    "stock": 0,
    "sku": "VF-RAM-037",
    "warranty": "1 Year (demo placeholder)",
    "returnPolicy": "7 Days Replacement (demo placeholder)",
    "delivery": {
      "freeDelivery": true,
      "codAvailable": false,
      "estimatedDays": "3-5 Business Days"
    },
    "seller": {
      "name": "VISIONFORGE Official",
      "verified": true,
      "rating": 4.8,
      "location": "Mumbai, Maharashtra"
    }
  },
  {
    "id": 38,
    "name": "Kingston FURY Beast 32GB DDR5-6000 CL30 RAM",
    "category": "RAM",
    "price": 8499,
    "images": [
      "https://www.kingstonstore.com.br/cdn/shop/files/FuryDIMM1_842599f8-8fff-4c64-ad18-73ef15e7bf33.jpg?v=1712782984",
    ],
    "description": "VISIONFORGE catalogue demo listing. 32GB DDR5 desktop memory, 6000 MT/s class, compatible DIMM kit. Final manufacturer, exact model, and component compatibility must be confirmed before production sale.",
    "specifications": {
      "configuration": "32GB DDR5 desktop memory, 6000 MT/s class, compatible DIMM kit",
      "category": "RAM",
      "usage": "Gaming, productivity and everyday computing",
      "note": "Demo catalogue specification; confirm exact retail model before sale."
    },
    "features": [
      "Category-specific configuration",
      "Compatibility details to be confirmed",
      "VISIONFORGE catalogue listing"
    ],
    "whatsInTheBox": [
      "Product",
      "Quick Start Guide"
    ],
    "rating": 4.4,
    "reviews": 0,
    "stock": 0,
    "sku": "VF-RAM-038",
    "warranty": "1 Year (demo placeholder)",
    "returnPolicy": "7 Days Replacement (demo placeholder)",
    "delivery": {
      "freeDelivery": true,
      "codAvailable": false,
      "estimatedDays": "3-5 Business Days"
    },
    "seller": {
      "name": "VISIONFORGE Official",
      "verified": true,
      "rating": 4.8,
      "location": "Mumbai, Maharashtra"
    }
  },
  {
    "id": 39,
    "name": "Corsair Vengeance 64GB DDR5 Desktop Memory Kit",
    "category": "RAM",
    "price": 16999,
    "images": [
      "https://cdn.multitronic.fi/images/prod/3/D/CMK32GX5M2X6200C32-5.webp",
    ],
    "description": "VISIONFORGE catalogue demo listing. 64GB DDR5 desktop memory kit for compatible workstations. Final manufacturer, exact model, and component compatibility must be confirmed before production sale.",
    "specifications": {
      "configuration": "64GB DDR5 desktop memory kit for compatible workstations",
      "category": "RAM",
      "usage": "Gaming, productivity and everyday computing",
      "note": "Demo catalogue specification; confirm exact retail model before sale."
    },
    "features": [
      "Category-specific configuration",
      "Compatibility details to be confirmed",
      "VISIONFORGE catalogue listing"
    ],
    "whatsInTheBox": [
      "Product",
      "Quick Start Guide"
    ],
    "rating": 4.4,
    "reviews": 0,
    "stock": 0,
    "sku": "VF-RAM-039",
    "warranty": "1 Year (demo placeholder)",
    "returnPolicy": "7 Days Replacement (demo placeholder)",
    "delivery": {
      "freeDelivery": true,
      "codAvailable": false,
      "estimatedDays": "3-5 Business Days"
    },
    "seller": {
      "name": "VISIONFORGE Official",
      "verified": true,
      "rating": 4.8,
      "location": "Mumbai, Maharashtra"
    }
  },
  {
    "id": 40,
    "name": "G.Skill Ripjaws S5 32GB DDR5-5600 Desktop RAM",
    "category": "RAM",
    "price": 5999,
    "images": [
      "https://media.ark-pc.co.jp/image/item/top/11738256.jpg",
    ],
    "description": "VISIONFORGE catalogue demo listing. 32GB DDR4 desktop memory kit for compatible systems. Final manufacturer, exact model, and component compatibility must be confirmed before production sale.",
    "specifications": {
      "configuration": "32GB DDR4 desktop memory kit for compatible systems",
      "category": "RAM",
      "usage": "Gaming, productivity and everyday computing",
      "note": "Demo catalogue specification; confirm exact retail model before sale."
    },
    "features": [
      "Category-specific configuration",
      "Compatibility details to be confirmed",
      "VISIONFORGE catalogue listing"
    ],
    "whatsInTheBox": [
      "Product",
      "Quick Start Guide"
    ],
    "rating": 4.4,
    "reviews": 0,
    "stock": 0,
    "sku": "VF-RAM-040",
    "warranty": "1 Year (demo placeholder)",
    "returnPolicy": "7 Days Replacement (demo placeholder)",
    "delivery": {
      "freeDelivery": true,
      "codAvailable": false,
      "estimatedDays": "3-5 Business Days"
    },
    "seller": {
      "name": "VISIONFORGE Official",
      "verified": true,
      "rating": 4.8,
      "location": "Mumbai, Maharashtra"
    }
  },
  {
    "id": 41,
    "name": "Crucial T500 1TB PCIe Gen4 NVMe SSD",
    "category": "Storage",
    "price": 3499,
    "images": [
      "https://static-media.laptopoutlet.co.uk/catalog/product/C/T/CT1000T500SSD8-3-LaptopOutlet-1.jpg?height=650",
    ],
    "description": "VISIONFORGE catalogue demo listing. 500GB M.2 NVMe solid-state drive for compatible desktops and laptops. Final manufacturer, exact model, and component compatibility must be confirmed before production sale.",
    "specifications": {
      "configuration": "500GB M.2 NVMe solid-state drive for compatible desktops and laptops",
      "category": "Storage",
      "usage": "Gaming, productivity and everyday computing",
      "note": "Demo catalogue specification; confirm exact retail model before sale."
    },
    "features": [
      "Category-specific configuration",
      "Compatibility details to be confirmed",
      "VISIONFORGE catalogue listing"
    ],
    "whatsInTheBox": [
      "Product",
      "Quick Start Guide"
    ],
    "rating": 4.4,
    "reviews": 0,
    "stock": 0,
    "sku": "VF-SSD-041",
    "warranty": "1 Year (demo placeholder)",
    "returnPolicy": "7 Days Replacement (demo placeholder)",
    "delivery": {
      "freeDelivery": true,
      "codAvailable": false,
      "estimatedDays": "3-5 Business Days"
    },
    "seller": {
      "name": "VISIONFORGE Official",
      "verified": true,
      "rating": 4.8,
      "location": "Mumbai, Maharashtra"
    }
  },
  {
    "id": 42,
    "name": "Samsung 990 PRO 1TB NVMe SSD",
    "category": "Storage",
    "price": 6999,
    "images": [
      "https://www.tnc.com.vn/uploads/product/duyen2021/o-cung-ssd-1tb-samsung-990-pro-nvme-m.2-mz-v9p1t0bw.jpg",
    ],
    "description": "VISIONFORGE catalogue demo listing. 1TB PCIe Gen4 M.2 NVMe solid-state drive. Final manufacturer, exact model, and component compatibility must be confirmed before production sale.",
    "specifications": {
      "configuration": "1TB PCIe Gen4 M.2 NVMe solid-state drive",
      "category": "Storage",
      "usage": "Gaming, productivity and everyday computing",
      "note": "Demo catalogue specification; confirm exact retail model before sale."
    },
    "features": [
      "Category-specific configuration",
      "Compatibility details to be confirmed",
      "VISIONFORGE catalogue listing"
    ],
    "whatsInTheBox": [
      "Product",
      "Quick Start Guide"
    ],
    "rating": 4.4,
    "reviews": 0,
    "stock": 0,
    "sku": "VF-SSD-042",
    "warranty": "1 Year (demo placeholder)",
    "returnPolicy": "7 Days Replacement (demo placeholder)",
    "delivery": {
      "freeDelivery": true,
      "codAvailable": false,
      "estimatedDays": "3-5 Business Days"
    },
    "seller": {
      "name": "VISIONFORGE Official",
      "verified": true,
      "rating": 4.8,
      "location": "Mumbai, Maharashtra"
    }
  },
  {
    "id": 43,
    "name": "WD_BLACK SN850X 2TB NVMe SSD",
    "category": "Storage",
    "price": 11999,
    "images": [
      "https://resources.ptec.pt/images/products/IAIDSO0634_ImgAdi1.jpg",
    ],
    "description": "VISIONFORGE catalogue demo listing. 2TB PCIe Gen4 M.2 NVMe solid-state drive. Final manufacturer, exact model, and component compatibility must be confirmed before production sale.",
    "specifications": {
      "configuration": "2TB PCIe Gen4 M.2 NVMe solid-state drive",
      "category": "Storage",
      "usage": "Gaming, productivity and everyday computing",
      "note": "Demo catalogue specification; confirm exact retail model before sale."
    },
    "features": [
      "Category-specific configuration",
      "Compatibility details to be confirmed",
      "VISIONFORGE catalogue listing"
    ],
    "whatsInTheBox": [
      "Product",
      "Quick Start Guide"
    ],
    "rating": 4.4,
    "reviews": 0,
    "stock": 0,
    "sku": "VF-SSD-043",
    "warranty": "1 Year (demo placeholder)",
    "returnPolicy": "7 Days Replacement (demo placeholder)",
    "delivery": {
      "freeDelivery": true,
      "codAvailable": false,
      "estimatedDays": "3-5 Business Days"
    },
    "seller": {
      "name": "VISIONFORGE Official",
      "verified": true,
      "rating": 4.8,
      "location": "Mumbai, Maharashtra"
    }
  },
  {
    "id": 44,
    "name": "Kingston FURY Renegade 2TB NVMe SSD",
    "category": "Storage",
    "price": 25999,
    "images": [
      "https://www.tncstore.vn/media/product/11879-o-cung-ssd-kingston-fury-renegade-2tb-sfyrd-2000g--2-.jpg",
    ],
    "description": "VISIONFORGE catalogue demo listing. 4TB M.2 NVMe solid-state drive for high-capacity storage. Final manufacturer, exact model, and component compatibility must be confirmed before production sale.",
    "specifications": {
      "configuration": "4TB M.2 NVMe solid-state drive for high-capacity storage",
      "category": "Storage",
      "usage": "Gaming, productivity and everyday computing",
      "note": "Demo catalogue specification; confirm exact retail model before sale."
    },
    "features": [
      "Category-specific configuration",
      "Compatibility details to be confirmed",
      "VISIONFORGE catalogue listing"
    ],
    "whatsInTheBox": [
      "Product",
      "Quick Start Guide"
    ],
    "rating": 4.4,
    "reviews": 0,
    "stock": 0,
    "sku": "VF-SSD-044",
    "warranty": "1 Year (demo placeholder)",
    "returnPolicy": "7 Days Replacement (demo placeholder)",
    "delivery": {
      "freeDelivery": true,
      "codAvailable": false,
      "estimatedDays": "3-5 Business Days"
    },
    "seller": {
      "name": "VISIONFORGE Official",
      "verified": true,
      "rating": 4.8,
      "location": "Mumbai, Maharashtra"
    }
  },
  {
    "id": 45,
    "name": "Lenovo Legion 5 Pro 16IRX10 83NN0046IN Gaming Laptop",
    "category": "Laptops",
    "price": 69999,
    "images": [
      "https://images.kaina24.lt/9/68/lenovo-legion-pro-5-16irx10-3.jpg",
    ],
    "description": "VISIONFORGE catalogue demo listing. 15.6-inch high-refresh display, 16GB RAM, 512GB SSD, dedicated GPU class. Final manufacturer, exact model, and component compatibility must be confirmed before production sale.",
    "specifications": {
      "configuration": "15.6-inch high-refresh display, 16GB RAM, 512GB SSD, dedicated GPU class",
      "category": "Laptops",
      "usage": "Gaming, productivity and everyday computing",
      "note": "Demo catalogue specification; confirm exact retail model before sale."
    },
    "features": [
      "Category-specific configuration",
      "Compatibility details to be confirmed",
      "VISIONFORGE catalogue listing"
    ],
    "whatsInTheBox": [
      "Product",
      "Quick Start Guide"
    ],
    "rating": 4.4,
    "reviews": 0,
    "stock": 0,
    "sku": "VF-LAP-045",
    "warranty": "1 Year (demo placeholder)",
    "returnPolicy": "7 Days Replacement (demo placeholder)",
    "delivery": {
      "freeDelivery": true,
      "codAvailable": false,
      "estimatedDays": "3-5 Business Days"
    },
    "seller": {
      "name": "VISIONFORGE Official",
      "verified": true,
      "rating": 4.8,
      "location": "Mumbai, Maharashtra"
    }
  },
  {
    "id": 46,
    "name": "HP OMEN 16-am0238TX Gaming Laptop",
    "category": "Laptops",
    "price": 89999,
    "images": [
      "https://www.redingtononline.com/_next/image?q=75&url=https%3A%2F%2Funbxd-pim-assets.s3.us-east-1.amazonaws.com%2Fimages%2Fcc8dcdfa06aa8325038897985e80cf08%2F1780558401%2FCHNBN00008_1.webp&w=1920",
    ],
    "description": "VISIONFORGE catalogue demo listing. 16-inch display, 32GB RAM, 1TB SSD, creator-focused processor class. Final manufacturer, exact model, and component compatibility must be confirmed before production sale.",
    "specifications": {
      "configuration": "16-inch display, 32GB RAM, 1TB SSD, creator-focused processor class",
      "category": "Laptops",
      "usage": "Gaming, productivity and everyday computing",
      "note": "Demo catalogue specification; confirm exact retail model before sale."
    },
    "features": [
      "Category-specific configuration",
      "Compatibility details to be confirmed",
      "VISIONFORGE catalogue listing"
    ],
    "whatsInTheBox": [
      "Product",
      "Quick Start Guide"
    ],
    "rating": 4.4,
    "reviews": 0,
    "stock": 0,
    "sku": "VF-LAP-046",
    "warranty": "1 Year (demo placeholder)",
    "returnPolicy": "7 Days Replacement (demo placeholder)",
    "delivery": {
      "freeDelivery": true,
      "codAvailable": false,
      "estimatedDays": "3-5 Business Days"
    },
    "seller": {
      "name": "VISIONFORGE Official",
      "verified": true,
      "rating": 4.8,
      "location": "Mumbai, Maharashtra"
    }
  },
  {
    "id": 47,
    "name": "Lenovo LOQ 15AHP10 83JG00GXIN Gaming Laptop",
    "category": "Laptops",
    "price": 74999,
    "images": [
      "https://p1-ofp.static.pub/medias/26974362123_15LOQ_202502060245011753992632857.png?height=700&width=700",
    ],
    "description": "VISIONFORGE catalogue demo listing. 14-inch display, 16GB RAM, 1TB SSD, portable performance configuration. Final manufacturer, exact model, and component compatibility must be confirmed before production sale.",
    "specifications": {
      "configuration": "14-inch display, 16GB RAM, 1TB SSD, portable performance configuration",
      "category": "Laptops",
      "usage": "Gaming, productivity and everyday computing",
      "note": "Demo catalogue specification; confirm exact retail model before sale."
    },
    "features": [
      "Category-specific configuration",
      "Compatibility details to be confirmed",
      "VISIONFORGE catalogue listing"
    ],
    "whatsInTheBox": [
      "Product",
      "Quick Start Guide"
    ],
    "rating": 4.4,
    "reviews": 0,
    "stock": 0,
    "sku": "VF-LAP-047",
    "warranty": "1 Year (demo placeholder)",
    "returnPolicy": "7 Days Replacement (demo placeholder)",
    "delivery": {
      "freeDelivery": true,
      "codAvailable": false,
      "estimatedDays": "3-5 Business Days"
    },
    "seller": {
      "name": "VISIONFORGE Official",
      "verified": true,
      "rating": 4.8,
      "location": "Mumbai, Maharashtra"
    }
  },
  {
    "id": 48,
    "name": "OnePlus 15 12GB+256GB",
    "category": "Mobiles",
    "price": 24999,
    "images": [
      "https://www.grifonul.ro/cs-photos/products/original/oneplus-15-256gb-dual-sim-12gb-ram-infinite-black_3061_1_1766597533.jpg",
    ],
    "description": "VISIONFORGE catalogue demo listing. 5G smartphone concept, 8GB RAM, 256GB storage, high-refresh display. Final manufacturer, exact model, and component compatibility must be confirmed before production sale.",
    "specifications": {
      "configuration": "5G smartphone concept, 8GB RAM, 256GB storage, high-refresh display",
      "category": "Mobiles",
      "usage": "Gaming, productivity and everyday computing",
      "note": "Demo catalogue specification; confirm exact retail model before sale."
    },
    "features": [
      "Category-specific configuration",
      "Compatibility details to be confirmed",
      "VISIONFORGE catalogue listing"
    ],
    "whatsInTheBox": [
      "Product",
      "Quick Start Guide"
    ],
    "rating": 4.4,
    "reviews": 0,
    "stock": 0,
    "sku": "VF-MOB-048",
    "warranty": "1 Year (demo placeholder)",
    "returnPolicy": "7 Days Replacement (demo placeholder)",
    "delivery": {
      "freeDelivery": true,
      "codAvailable": false,
      "estimatedDays": "3-5 Business Days"
    },
    "seller": {
      "name": "VISIONFORGE Official",
      "verified": true,
      "rating": 4.8,
      "location": "Mumbai, Maharashtra"
    }
  },
  {
    "id": 49,
    "name": "Samsung Galaxy S26 Ultra 256GB",
    "category": "Mobiles",
    "price": 32999,
    "images": [
      "https://www.lottedutyfree.com.au/cdn/shop/files/884046-Product-0-I-639058363204667625.jpg?v=1782171099",
    ],
    "description": "VISIONFORGE catalogue demo listing. 5G smartphone concept, 12GB RAM, 256GB storage, advanced camera class. Final manufacturer, exact model, and component compatibility must be confirmed before production sale.",
    "specifications": {
      "configuration": "5G smartphone concept, 12GB RAM, 256GB storage, advanced camera class",
      "category": "Mobiles",
      "usage": "Gaming, productivity and everyday computing",
      "note": "Demo catalogue specification; confirm exact retail model before sale."
    },
    "features": [
      "Category-specific configuration",
      "Compatibility details to be confirmed",
      "VISIONFORGE catalogue listing"
    ],
    "whatsInTheBox": [
      "Product",
      "Quick Start Guide"
    ],
    "rating": 4.4,
    "reviews": 0,
    "stock": 0,
    "sku": "VF-MOB-049",
    "warranty": "1 Year (demo placeholder)",
    "returnPolicy": "7 Days Replacement (demo placeholder)",
    "delivery": {
      "freeDelivery": true,
      "codAvailable": false,
      "estimatedDays": "3-5 Business Days"
    },
    "seller": {
      "name": "VISIONFORGE Official",
      "verified": true,
      "rating": 4.8,
      "location": "Mumbai, Maharashtra"
    }
  },
  {
    "id": 50,
    "name": "realme GT 8 Pro 16GB+512GB",
    "category": "Mobiles",
    "price": 42999,
    "images": [
      "https://http2.mlstatic.com/D_NQ_NP_956497-MLA102883474703_122025-O.webp",
    ],
    "description": "VISIONFORGE catalogue demo listing. 5G smartphone concept, 12GB RAM, 512GB storage, flagship processor class. Final manufacturer, exact model, and component compatibility must be confirmed before production sale.",
    "specifications": {
      "configuration": "5G smartphone concept, 12GB RAM, 512GB storage, flagship processor class",
      "category": "Mobiles",
      "usage": "Gaming, productivity and everyday computing",
      "note": "Demo catalogue specification; confirm exact retail model before sale."
    },
    "features": [
      "Category-specific configuration",
      "Compatibility details to be confirmed",
      "VISIONFORGE catalogue listing"
    ],
    "whatsInTheBox": [
      "Product",
      "Quick Start Guide"
    ],
    "rating": 4.4,
    "reviews": 0,
    "stock": 0,
    "sku": "VF-MOB-050",
    "warranty": "1 Year (demo placeholder)",
    "returnPolicy": "7 Days Replacement (demo placeholder)",
    "delivery": {
      "freeDelivery": true,
      "codAvailable": false,
      "estimatedDays": "3-5 Business Days"
    },
    "seller": {
      "name": "VISIONFORGE Official",
      "verified": true,
      "rating": 4.8,
      "location": "Mumbai, Maharashtra"
    }
  }
];

export default products;
