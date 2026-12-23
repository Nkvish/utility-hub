import type { ComponentType } from "react";
import dynamic from "next/dynamic";
import type { LucideIcon } from "lucide-react";
import {
  FileStack,
  Scissors,
  Minimize2,
  Images,
  FileImage,
  ScanText,
  UserSquare2,
  Scaling,
  RefreshCw,
  QrCode,
  NotebookPen,
  Film,
  Mic,
  DownloadCloud,
  BookOpen,
  Tag,
  Ruler,
  Globe2,
  CalendarClock,
  Fuel,
  Percent,
  Scale,
  Landmark,
  TrendingUp,
  Coins,
  HeartPulse,
  PaintRoller,
  Zap,
  KeyRound,
  MonitorCheck,
  Keyboard,
  Webcam,
  FileText,
  MailCheck,
  Disc3,
  Dices,
  Gauge,
  Stamp,
  Crop,
  Timer,
  Receipt,
  FileCode2,
  Gamepad2,
  LayoutGrid,
  Boxes,
  FlaskConical,
  Bomb,
  Brain,
  Zap as ZapIcon,
  Plane,
  Bug,
  BrickWall,
  SpellCheck2,
  HelpCircle,
  Orbit,
  Target,
  Activity,
  Grid3X3,
  Hash,
  CarFront,
  Music2,
  Atom,
  Footprints,
  Bike,
  Eraser,
  Palette,
  SwatchBook,
  ImagePlus,
  FileDown,
  Braces,
  Sparkles,
  Clock,
  CalendarCheck,
  LayoutDashboard,
  CreditCard,
  AtSign,
  Database,
  UserCircle2,
  Notebook,
  Link2,
  Globe,
} from "lucide-react";

export type ToolCategoryId =
  | "pdf"
  | "image"
  | "stationery"
  | "media"
  | "school"
  | "units"
  | "time"
  | "finance"
  | "health-home"
  | "tech"
  | "text"
  | "fun"
  | "games";

export type GameGenreId = "puzzle" | "arcade" | "word" | "idle" | "sports";

export interface ToolCategoryMeta {
  id: ToolCategoryId;
  label: string;
  shortLabel: string;
  description: string;
  accentColor: string;
}

export interface ToolDefinition {
  id: string;
  name: string;
  category: ToolCategoryId;
  genre?: GameGenreId;
  description: string;
  icon: LucideIcon;
  route: string;
  keywords: string[];
  component: ComponentType;
}

export const TOOL_CATEGORIES: ToolCategoryMeta[] = [
  {
    id: "pdf",
    label: "Document & PDF Utilities",
    shortLabel: "PDF & Docs",
    description: "Merge, split, compress, convert, and extract text via OCR.",
    accentColor: "bg-rose-500",
  },
  {
    id: "image",
    label: "Image & Quick-Design",
    shortLabel: "Images & QR",
    description: "Passport photos, exact KB resizer, converter, and QR codes.",
    accentColor: "bg-violet-500",
  },
  {
    id: "stationery",
    label: "Printable A4 Stationery",
    shortLabel: "A4 Printables",
    description: "Ruled, dot-grid, handwriting, graph & music staff PDFs.",
    accentColor: "bg-amber-500",
  },
  {
    id: "media",
    label: "Media & Audio Utilities",
    shortLabel: "Media & Audio",
    description: "Browser trimmer/compressor, speech studio & downloader.",
    accentColor: "bg-sky-500",
  },
  {
    id: "school",
    label: "School, Kids & Stage",
    shortLabel: "School & Stage",
    description: "Poems, speeches, stories, fancy dress & printable labels.",
    accentColor: "bg-emerald-500",
  },
  {
    id: "units",
    label: "Measurement & Converters",
    shortLabel: "Unit Converters",
    description: "Length, kitchen weights, land area, speed, volume & data.",
    accentColor: "bg-cyan-500",
  },
  {
    id: "time",
    label: "Time, Date & Travel",
    shortLabel: "Time & Travel",
    description: "World clock meeting planner, exact age, workdays & fuel cost.",
    accentColor: "bg-blue-500",
  },
  {
    id: "finance",
    label: "Financial, Shopping & Tax",
    shortLabel: "Finance & Tax",
    description: "Discounts + GST, unit price compare, EMI, SIP & gold rate.",
    accentColor: "bg-green-600",
  },
  {
    id: "health-home",
    label: "Health, Fitness & Home",
    shortLabel: "Health & Home",
    description: "BMI/BMR/water, paint & tiles, AC tonnage & electricity bill.",
    accentColor: "bg-teal-500",
  },
  {
    id: "tech",
    label: "Tech, Security & Device",
    shortLabel: "Tech & Device",
    description: "Password entropy, dead-pixel check, keyboard & webcam test.",
    accentColor: "bg-indigo-500",
  },
  {
    id: "text",
    label: "Text & Writing Helpers",
    shortLabel: "Text & Letters",
    description: "Word counter, case converter & formal letter generator.",
    accentColor: "bg-fuchsia-500",
  },
  {
    id: "fun",
    label: "Fun & Decision Makers",
    shortLabel: "Fun & Random",
    description: "Spin-the-wheel, dice/coin/teams & WPM typing speed test.",
    accentColor: "bg-orange-500",
  },
  {
    id: "games",
    label: "HTML5 Games Arcade",
    shortLabel: "Games",
    description:
      "21 free browser games: puzzles, kart battle, rhythm, alchemy craft, stunt bike, runners & trivia.",
    accentColor: "bg-pink-500",
  },
];

export const CATEGORY_MAP: Record<ToolCategoryId, ToolCategoryMeta> =
  TOOL_CATEGORIES.reduce(
    (acc, cat) => {
      acc[cat.id] = cat;
      return acc;
    },
    {} as Record<ToolCategoryId, ToolCategoryMeta>
  );

export const TOOLS_REGISTRY: ToolDefinition[] = [
  // 1. Document & PDF Utilities
  {
    id: "pdf-merge",
    name: "Merge PDFs",
    category: "pdf",
    description:
      "Combine multiple PDF files in any order completely in your browser.",
    icon: FileStack,
    route: "/tools/pdf-merge",
    keywords: ["pdf", "merge", "combine", "join", "document"],
    component: dynamic(() => import("@/components/tools/pdf/PdfMergeTool")),
  },
  {
    id: "pdf-split",
    name: "Split & Extract PDF",
    category: "pdf",
    description:
      "Extract custom page ranges or split every PDF page into a ZIP archive.",
    icon: Scissors,
    route: "/tools/pdf-split",
    keywords: ["pdf", "split", "extract", "pages", "cut"],
    component: dynamic(() => import("@/components/tools/pdf/PdfSplitTool")),
  },
  {
    id: "pdf-compress",
    name: "Compress PDF",
    category: "pdf",
    description:
      "Reduce PDF file size locally using stream optimization or DPI downsampling.",
    icon: Minimize2,
    route: "/tools/pdf-compress",
    keywords: ["pdf", "compress", "shrink", "optimize", "size"],
    component: dynamic(() => import("@/components/tools/pdf/PdfCompressTool")),
  },
  {
    id: "images-to-pdf",
    name: "Images to PDF",
    category: "pdf",
    description:
      "Convert JPG, PNG, or WebP photos into a clean A4 or Letter PDF.",
    icon: Images,
    route: "/tools/images-to-pdf",
    keywords: ["images", "jpg", "png", "pdf", "convert"],
    component: dynamic(() => import("@/components/tools/pdf/ImagesToPdfTool")),
  },
  {
    id: "pdf-to-images",
    name: "PDF to Images",
    category: "pdf",
    description:
      "Render PDF pages as crisp PNG or JPG images and download individually or as ZIP.",
    icon: FileImage,
    route: "/tools/pdf-to-images",
    keywords: ["pdf", "png", "jpg", "images", "render"],
    component: dynamic(() => import("@/components/tools/pdf/PdfToImagesTool")),
  },
  {
    id: "client-ocr",
    name: "Image to Text (OCR)",
    category: "pdf",
    description:
      "Extract editable text from scans, screenshots, and photos using Tesseract.js.",
    icon: ScanText,
    route: "/tools/client-ocr",
    keywords: ["ocr", "tesseract", "text", "scan", "image"],
    component: dynamic(() => import("@/components/tools/pdf/ClientOcrTool")),
  },
  {
    id: "pdf-watermark",
    name: "PDF Watermark & Page Numbers",
    category: "pdf",
    description:
      "Stamp diagonal text watermarks and automatic page numbers onto any PDF locally.",
    icon: Stamp,
    route: "/tools/pdf-watermark",
    keywords: ["pdf", "watermark", "page numbers", "stamp", "confidential"],
    component: dynamic(() => import("@/components/tools/pdf/PdfWatermarkTool")),
  },
  {
    id: "text-to-pdf",
    name: "Text to PDF Exporter",
    category: "pdf",
    description:
      "Paste notes, essays, or plain text and export a clean multi-page printable PDF.",
    icon: FileDown,
    route: "/tools/text-to-pdf",
    keywords: ["text to pdf", "plain text", "export pdf", "notes", "printable"],
    component: dynamic(() => import("@/components/tools/pdf/TextToPdfTool")),
  },

  // 2. Image & Quick-Design Tools
  {
    id: "passport-photo",
    name: "Passport Size Photo Maker",
    category: "image",
    description:
      "Crop to 2x2 in or 35x45mm, set background color, and export an A4 print sheet.",
    icon: UserSquare2,
    route: "/tools/passport-photo",
    keywords: ["passport", "visa", "photo", "id", "a4", "print"],
    component: dynamic(
      () => import("@/components/tools/image/PassportPhotoTool")
    ),
  },
  {
    id: "image-resizer",
    name: "Exact KB & Pixel Image Resizer",
    category: "image",
    description:
      "Resize by pixels and compress to an exact target KB size in your browser.",
    icon: Scaling,
    route: "/tools/image-resizer",
    keywords: ["resize", "kb", "compress", "image", "pixels"],
    component: dynamic(() => import("@/components/tools/image/ImageResizerTool")),
  },
  {
    id: "format-converter",
    name: "Image Format Converter",
    category: "image",
    description:
      "Batch-convert images between WebP, PNG, and JPG with quality control.",
    icon: RefreshCw,
    route: "/tools/format-converter",
    keywords: ["webp", "png", "jpg", "convert", "image"],
    component: dynamic(
      () => import("@/components/tools/image/FormatConverterTool")
    ),
  },
  {
    id: "qr-generator",
    name: "QR Code Generator",
    category: "image",
    description:
      "Create customizable PNG & SVG QR codes for URLs, Wi-Fi, vCards, and UPI payments.",
    icon: QrCode,
    route: "/tools/qr-generator",
    keywords: ["qr", "wifi", "vcard", "upi", "url", "barcode"],
    component: dynamic(() => import("@/components/tools/image/QrGeneratorTool")),
  },
  {
    id: "image-cropper",
    name: "Image Crop, Rotate & Flip",
    category: "image",
    description:
      "Crop to 1:1, 16:9, 4:3, or custom ratios, rotate 90°, flip, and export PNG/JPG/WebP.",
    icon: Crop,
    route: "/tools/image-cropper",
    keywords: ["crop", "rotate", "flip", "image", "aspect ratio"],
    component: dynamic(() => import("@/components/tools/image/ImageCropperTool")),
  },
  {
    id: "bg-remover",
    name: "Background Remover",
    category: "image",
    description:
      "Remove solid or clean image backgrounds locally with tolerance & edge-flood controls.",
    icon: Eraser,
    route: "/tools/bg-remover",
    keywords: ["background remover", "transparent png", "cutout", "eraser"],
    component: dynamic(() => import("@/components/tools/image/BgRemoverTool")),
  },
  {
    id: "color-palette-extractor",
    name: "Color Palette Extractor",
    category: "image",
    description:
      "Upload any photo or screenshot to extract dominant HEX colors and CSS variables.",
    icon: Palette,
    route: "/tools/color-palette-extractor",
    keywords: ["color palette", "extractor", "hex", "image colors", "css"],
    component: dynamic(
      () => import("@/components/tools/image/ColorPaletteExtractorTool")
    ),
  },
  {
    id: "color-harmony",
    name: "Color Harmony Generator",
    category: "image",
    description:
      "Build complementary, triadic, analogous & monochromatic palettes from any hue.",
    icon: SwatchBook,
    route: "/tools/color-harmony",
    keywords: ["color harmony", "palette generator", "triadic", "analogous", "hsl"],
    component: dynamic(() => import("@/components/tools/image/ColorHarmonyTool")),
  },
  {
    id: "text-to-image",
    name: "Text to Social Image Card",
    category: "image",
    description:
      "Turn quotes or snippets into gradient PNG cards sized for X, Instagram, or LinkedIn.",
    icon: ImagePlus,
    route: "/tools/text-to-image",
    keywords: ["text to image", "quote card", "social card", "png generator"],
    component: dynamic(() => import("@/components/tools/image/TextToImageTool")),
  },

  // 3. Printable A4 Stationery & Templates
  {
    id: "a4-stationery",
    name: "Printable A4 Stationery Studio",
    category: "stationery",
    description:
      "Generate ruled, 4-line handwriting, dot-grid, graph, and music staff A4 PDFs.",
    icon: NotebookPen,
    route: "/tools/a4-stationery",
    keywords: ["a4", "ruled", "dot grid", "graph", "music staff", "handwriting"],
    component: dynamic(
      () => import("@/components/tools/stationery/A4StationeryTool")
    ),
  },

  // 4. Media & Audio Utilities
  {
    id: "media-trimmer",
    name: "Audio & Video Trimmer / Compressor",
    category: "media",
    description:
      "Trim audio/video clips and re-encode video resolution/bitrate in browser.",
    icon: Film,
    route: "/tools/media-trimmer",
    keywords: ["video", "audio", "trim", "compress", "wav", "webm"],
    component: dynamic(
      () => import("@/components/tools/media/MediaTrimmerTool")
    ),
  },
  {
    id: "speech-studio",
    name: "Voice-to-Text & Text-to-Speech",
    category: "media",
    description:
      "Dictate live notes with your microphone or read text aloud using Web Speech API.",
    icon: Mic,
    route: "/tools/speech-studio",
    keywords: ["speech", "tts", "stt", "voice", "dictation", "audio"],
    component: dynamic(
      () => import("@/components/tools/media/SpeechStudioTool")
    ),
  },
  {
    id: "media-downloader",
    name: "External Media Downloader",
    category: "media",
    description:
      "Modular media downloader client wired to NEXT_PUBLIC_MEDIA_API_URL.",
    icon: DownloadCloud,
    route: "/tools/media-downloader",
    keywords: ["download", "media", "video", "api", "url"],
    component: dynamic(
      () => import("@/components/tools/media/MediaDownloaderTool")
    ),
  },

  // 5. School, Kids & Stage Resources
  {
    id: "stage-resources",
    name: "Poems, Speeches, Stories & Dialogues",
    category: "school",
    description:
      "Filterable grade-wise poems, 2-3 min speeches, moral stories & fancy dress scripts.",
    icon: BookOpen,
    route: "/tools/stage-resources",
    keywords: ["school", "poem", "speech", "moral story", "fancy dress", "kids"],
    component: dynamic(
      () => import("@/components/tools/school/StageResourcesTool")
    ),
  },
  {
    id: "school-labels",
    name: "Printable School Labels & Borders",
    category: "school",
    description:
      "Design custom notebook name slips and A4 project borders ready for print.",
    icon: Tag,
    route: "/tools/school-labels",
    keywords: ["labels", "school", "notebook", "border", "printable", "a4"],
    component: dynamic(
      () => import("@/components/tools/school/SchoolLabelsTool")
    ),
  },

  // 6. Measurement & Unit Converters
  {
    id: "unit-converter",
    name: "All-in-One Unit Converter",
    category: "units",
    description:
      "Convert length, kitchen cups/grams, land units (bigha/marla/kanal), temp, speed & data.",
    icon: Ruler,
    route: "/tools/unit-converter",
    keywords: [
      "convert",
      "length",
      "kitchen",
      "cups",
      "bigha",
      "marla",
      "mbps",
      "temperature",
    ],
    component: dynamic(
      () => import("@/components/tools/units/UnitConverterTool")
    ),
  },

  // 7. Time, Date & Travel Utilities
  {
    id: "world-clock",
    name: "World Clock & Meeting Planner",
    category: "time",
    description:
      "Compare live time zones and find overlapping business hours for global meetings.",
    icon: Globe2,
    route: "/tools/world-clock",
    keywords: ["timezone", "world clock", "meeting", "utc", "time"],
    component: dynamic(() => import("@/components/tools/time/WorldClockTool")),
  },
  {
    id: "date-age-calc",
    name: "Age, Date Diff & Working Days",
    category: "time",
    description:
      "Calculate exact age, days between dates, and business days excluding holidays.",
    icon: CalendarClock,
    route: "/tools/date-age-calc",
    keywords: ["age", "days", "working days", "business days", "date"],
    component: dynamic(() => import("@/components/tools/time/DateAgeTool")),
  },
  {
    id: "trip-fuel-calc",
    name: "Trip Fuel Cost Estimator",
    category: "time",
    description:
      "Estimate fuel consumption, total trip cost, and per-passenger split.",
    icon: Fuel,
    route: "/tools/trip-fuel-calc",
    keywords: ["fuel", "trip", "mileage", "petrol", "diesel", "travel"],
    component: dynamic(() => import("@/components/tools/time/TripFuelTool")),
  },
  {
    id: "pomodoro-timer",
    name: "Pomodoro Focus Timer",
    category: "time",
    description:
      "25/5/15 study & deep-work timer with audio chime alerts and session log.",
    icon: Timer,
    route: "/tools/pomodoro-timer",
    keywords: ["pomodoro", "focus", "timer", "study", "productivity"],
    component: dynamic(() => import("@/components/tools/time/PomodoroTimerTool")),
  },
  {
    id: "timestamp-converter",
    name: "UNIX Timestamp Converter",
    category: "time",
    description:
      "Convert UNIX seconds/ms to human dates across 12 world timezones with a live clock.",
    icon: Clock,
    route: "/tools/timestamp-converter",
    keywords: ["unix", "timestamp", "epoch", "utc", "timezone", "date converter"],
    component: dynamic(
      () => import("@/components/tools/time/TimestampConverterTool")
    ),
  },
  {
    id: "habit-tracker",
    name: "Habit Tracker & Streaks",
    category: "time",
    description:
      "Build daily habits with a 7-day check-in grid and streak counter saved locally.",
    icon: CalendarCheck,
    route: "/tools/habit-tracker",
    keywords: ["habit", "tracker", "streaks", "daily", "productivity", "routine"],
    component: dynamic(() => import("@/components/tools/time/HabitTrackerTool")),
  },
  {
    id: "mini-life-dashboard",
    name: "Mini Life Dashboard",
    category: "time",
    description:
      "Calm daily focus snapshot with live clock, top 3 intentions, breath timer & notes.",
    icon: LayoutDashboard,
    route: "/tools/mini-life-dashboard",
    keywords: ["life dashboard", "daily focus", "intentions", "calm", "clock"],
    component: dynamic(() => import("@/components/tools/time/LifeDashboardTool")),
  },

  // 8. Financial, Shopping & Tax Calculators
  {
    id: "discount-tax-calc",
    name: "Discount + VAT / GST Calculator",
    category: "finance",
    description:
      "Calculate stacked discounts and inclusive or exclusive GST/VAT totals.",
    icon: Percent,
    route: "/tools/discount-tax-calc",
    keywords: ["discount", "gst", "vat", "tax", "shopping", "sale"],
    component: dynamic(
      () => import("@/components/tools/finance/DiscountTaxTool")
    ),
  },
  {
    id: "unit-price-compare",
    name: "Unit Price Comparator",
    category: "finance",
    description:
      "Compare grocery packs by price per gram, ml, or piece to spot the best deal.",
    icon: Scale,
    route: "/tools/unit-price-compare",
    keywords: ["unit price", "grocery", "compare", "shopping", "value"],
    component: dynamic(
      () => import("@/components/tools/finance/UnitPriceTool")
    ),
  },
  {
    id: "emi-loan-calc",
    name: "EMI & Loan Calculator",
    category: "finance",
    description:
      "Compute monthly EMI, total interest payable, and principal breakdown.",
    icon: Landmark,
    route: "/tools/emi-loan-calc",
    keywords: ["emi", "loan", "mortgage", "interest", "finance"],
    component: dynamic(() => import("@/components/tools/finance/EmiLoanTool")),
  },
  {
    id: "sip-compound-calc",
    name: "SIP & Compound Interest Calculator",
    category: "finance",
    description:
      "Project wealth growth for monthly SIPs or lump-sum investments with yearly breakdown.",
    icon: TrendingUp,
    route: "/tools/sip-compound-calc",
    keywords: ["sip", "compound interest", "investment", "wealth", "returns"],
    component: dynamic(
      () => import("@/components/tools/finance/SipCompoundTool")
    ),
  },
  {
    id: "gold-price-calc",
    name: "Gold Weight-to-Price Calculator",
    category: "finance",
    description:
      "Calculate 24K/22K/18K gold jewelry price with making charges and GST.",
    icon: Coins,
    route: "/tools/gold-price-calc",
    keywords: ["gold", "22k", "24k", "jewelry", "making charges"],
    component: dynamic(
      () => import("@/components/tools/finance/GoldPriceTool")
    ),
  },
  {
    id: "invoice-generator",
    name: "Invoice & Receipt PDF Generator",
    category: "finance",
    description:
      "Build itemized invoices with tax, discount, and multi-currency support and export PDF.",
    icon: Receipt,
    route: "/tools/invoice-generator",
    keywords: ["invoice", "receipt", "billing", "pdf", "freelance", "gst"],
    component: dynamic(
      () => import("@/components/tools/finance/InvoiceGeneratorTool")
    ),
  },
  {
    id: "subscription-calculator",
    name: "Subscription Cost Calculator",
    category: "finance",
    description:
      "Add monthly/yearly subscriptions and uncover your true annual, daily & 5-year cost.",
    icon: CreditCard,
    route: "/tools/subscription-calculator",
    keywords: ["subscription", "calculator", "recurring", "budget", "annual cost"],
    component: dynamic(
      () => import("@/components/tools/finance/SubscriptionCalcTool")
    ),
  },

  // 9. Health, Fitness & Home Estimators
  {
    id: "health-calculators",
    name: "BMI, BMR, Calories & Water",
    category: "health-home",
    description:
      "Check Body Mass Index, daily calorie needs (Mifflin-St Jeor), and hydration goal.",
    icon: HeartPulse,
    route: "/tools/health-calculators",
    keywords: ["bmi", "bmr", "calories", "water", "health", "fitness"],
    component: dynamic(
      () => import("@/components/tools/health-home/HealthCalculatorsTool")
    ),
  },
  {
    id: "paint-tile-calc",
    name: "Room Paint & Tile Estimator",
    category: "health-home",
    description:
      "Estimate liters of wall paint and boxes of floor tiles including wastage.",
    icon: PaintRoller,
    route: "/tools/paint-tile-calc",
    keywords: ["paint", "tile", "flooring", "room", "home", "renovation"],
    component: dynamic(
      () => import("@/components/tools/health-home/PaintTileTool")
    ),
  },
  {
    id: "ac-electricity-calc",
    name: "AC Tonnage & Electricity Bill",
    category: "health-home",
    description:
      "Size your room AC in Tons/BTU and calculate appliance kWh electricity cost.",
    icon: Zap,
    route: "/tools/ac-electricity-calc",
    keywords: ["ac", "tonnage", "electricity", "watt", "kwh", "bill"],
    component: dynamic(
      () => import("@/components/tools/health-home/AcElectricityTool")
    ),
  },

  // 10. Tech, Security & Device Checks
  {
    id: "password-generator",
    name: "Password Generator & Entropy",
    category: "tech",
    description:
      "Generate cryptographic passwords or passphrases with live entropy bit analysis.",
    icon: KeyRound,
    route: "/tools/password-generator",
    keywords: ["password", "entropy", "security", "passphrase", "random"],
    component: dynamic(
      () => import("@/components/tools/tech/PasswordGeneratorTool")
    ),
  },
  {
    id: "dead-pixel-tester",
    name: "Screen Dead-Pixel Tester",
    category: "tech",
    description:
      "Full-screen solid colors & test patterns to inspect monitors for dead pixels.",
    icon: MonitorCheck,
    route: "/tools/dead-pixel-tester",
    keywords: ["dead pixel", "screen", "monitor", "display", "color"],
    component: dynamic(
      () => import("@/components/tools/tech/DeadPixelTool")
    ),
  },
  {
    id: "keyboard-tester",
    name: "Keyboard Key Tester",
    category: "tech",
    description:
      "Interactive QWERTY tester showing live key presses, codes, and sticky keys.",
    icon: Keyboard,
    route: "/tools/keyboard-tester",
    keywords: ["keyboard", "keys", "keycode", "hardware", "test"],
    component: dynamic(
      () => import("@/components/tools/tech/KeyboardTesterTool")
    ),
  },
  {
    id: "mic-webcam-tester",
    name: "Mic & Webcam Tester",
    category: "tech",
    description:
      "Preview webcam video, capture snapshots, and monitor microphone audio levels.",
    icon: Webcam,
    route: "/tools/mic-webcam-tester",
    keywords: ["mic", "microphone", "webcam", "camera", "audio", "test"],
    component: dynamic(
      () => import("@/components/tools/tech/MicWebcamTool")
    ),
  },
  {
    id: "second-brain",
    name: "Second Brain Quick Notes",
    category: "tech",
    description:
      "Capture notes, links, and ideas with tags, pins, instant search & JSON backup.",
    icon: Notebook,
    route: "/tools/second-brain",
    keywords: ["second brain", "notes", "inbox", "ideas", "bookmarks", "local"],
    component: dynamic(() => import("@/components/tools/tech/SecondBrainTool")),
  },
  {
    id: "bio-page-builder",
    name: "Bio Page (Link-in-Bio) Builder",
    category: "tech",
    description:
      "Create a clean Linktree-style bio page with live preview and export index.html.",
    icon: Link2,
    route: "/tools/bio-page-builder",
    keywords: ["bio page", "linktree", "links", "html export", "creator"],
    component: dynamic(
      () => import("@/components/tools/tech/BioPageBuilderTool")
    ),
  },
  {
    id: "link-preview",
    name: "Open Graph & Link Preview Studio",
    category: "tech",
    description:
      "Preview social share cards, parse pasted <head> HTML & generate OG meta tags.",
    icon: Globe,
    route: "/tools/link-preview",
    keywords: ["open graph", "link preview", "og tags", "meta tags", "seo"],
    component: dynamic(() => import("@/components/tools/tech/LinkPreviewTool")),
  },

  // 11. Text & Writing Helpers
  {
    id: "text-analyzer",
    name: "Word Counter & Case Converter",
    category: "text",
    description:
      "Count words, characters, reading time, and transform text across 8 case styles.",
    icon: FileText,
    route: "/tools/text-analyzer",
    keywords: ["word count", "character", "case", "camelCase", "reading time"],
    component: dynamic(
      () => import("@/components/tools/text/TextAnalyzerTool")
    ),
  },
  {
    id: "letter-generator",
    name: "Formal Letter & Biodata Generator",
    category: "text",
    description:
      "Create Leave, Resignation, Bonafide letters, or simple Biodata and export PDF.",
    icon: MailCheck,
    route: "/tools/letter-generator",
    keywords: ["letter", "leave", "resignation", "biodata", "application", "pdf"],
    component: dynamic(
      () => import("@/components/tools/text/LetterGeneratorTool")
    ),
  },
  {
    id: "markdown-pdf",
    name: "Markdown Studio & PDF Exporter",
    category: "text",
    description:
      "Write Markdown with live formatted preview, copy clean HTML, or export A4 PDF.",
    icon: FileCode2,
    route: "/tools/markdown-pdf",
    keywords: ["markdown", "html", "pdf", "notes", "editor", "preview"],
    component: dynamic(
      () => import("@/components/tools/text/MarkdownPdfTool")
    ),
  },
  {
    id: "json-formatter",
    name: "JSON Formatter & Validator",
    category: "text",
    description:
      "Format, minify, sort keys, and validate JSON with instant syntax error feedback.",
    icon: Braces,
    route: "/tools/json-formatter",
    keywords: ["json", "formatter", "validator", "minify", "pretty print"],
    component: dynamic(
      () => import("@/components/tools/text/JsonFormatterTool")
    ),
  },
  {
    id: "text-cleaner",
    name: "Text Cleaner & Sanitizer",
    category: "text",
    description:
      "Strip extra spaces, line breaks, duplicates, HTML tags, URLs & weird Unicode.",
    icon: Sparkles,
    route: "/tools/text-cleaner",
    keywords: ["text cleaner", "sanitize", "strip spaces", "unicode", "dedupe"],
    component: dynamic(() => import("@/components/tools/text/TextCleanerTool")),
  },

  // 12. Fun & Decision Makers
  {
    id: "spin-wheel",
    name: "Spin-the-Wheel Picker",
    category: "fun",
    description:
      "Customize wheel slices and spin with realistic physics to pick a random winner.",
    icon: Disc3,
    route: "/tools/spin-wheel",
    keywords: ["wheel", "spin", "random", "picker", "decision"],
    component: dynamic(() => import("@/components/tools/fun/SpinWheelTool")),
  },
  {
    id: "dice-coin-teams",
    name: "Dice, Coin Flip & Team Generator",
    category: "fun",
    description:
      "Roll multi-sided dice, flip coins with stats, and split names into random teams.",
    icon: Dices,
    route: "/tools/dice-coin-teams",
    keywords: ["dice", "coin", "flip", "teams", "random", "shuffle"],
    component: dynamic(
      () => import("@/components/tools/fun/DiceCoinTeamsTool")
    ),
  },
  {
    id: "typing-test",
    name: "Typing Speed (WPM) Test",
    category: "fun",
    description:
      "Measure your live words-per-minute speed and accuracy over 30s, 60s, or 120s.",
    icon: Gauge,
    route: "/tools/typing-test",
    keywords: ["typing", "wpm", "speed", "accuracy", "keyboard"],
    component: dynamic(() => import("@/components/tools/fun/TypingTestTool")),
  },
  {
    id: "nickname-generator",
    name: "Nickname & Handle Generator",
    category: "fun",
    description:
      "Spin gamer-style usernames with adjustable vibes (Cyber, Pro, Chill, Mythic).",
    icon: AtSign,
    route: "/tools/nickname-generator",
    keywords: ["nickname", "username", "gamertag", "handle", "generator"],
    component: dynamic(
      () => import("@/components/tools/fun/NicknameGeneratorTool")
    ),
  },
  {
    id: "random-data-generator",
    name: "Random Mock Data Generator",
    category: "fun",
    description:
      "Generate fake names, emails, phones, cities, UUIDs & balances as JSON or CSV.",
    icon: Database,
    route: "/tools/random-data-generator",
    keywords: ["mock data", "fake data", "random", "json", "csv", "testing"],
    component: dynamic(
      () => import("@/components/tools/fun/RandomDataGeneratorTool")
    ),
  },
  {
    id: "internet-persona-generator",
    name: "Internet Persona Generator",
    category: "fun",
    description:
      "Roll a playful online persona card with handle, setup stack, traits & aura score.",
    icon: UserCircle2,
    route: "/tools/internet-persona-generator",
    keywords: ["persona", "internet", "bio", "archetype", "random", "fun"],
    component: dynamic(
      () => import("@/components/tools/fun/PersonaGeneratorTool")
    ),
  },

  // 13. HTML5 Games Arcade (21 games across 5 top genres)
  {
    id: "game-2048",
    name: "2048 Neon Merge",
    category: "games",
    genre: "puzzle",
    description:
      "Slide and merge numbered tiles to reach 2048 with undo and swipe support.",
    icon: LayoutGrid,
    route: "/tools/game-2048",
    keywords: ["game", "2048", "merge", "puzzle", "tiles", "numbers"],
    component: dynamic(() => import("@/components/tools/games/Merge2048Game")),
  },
  {
    id: "game-block-drop",
    name: "Block Drop 8×8",
    category: "games",
    genre: "puzzle",
    description:
      "Place polyomino shapes on an 8×8 board and clear rows or columns for combos.",
    icon: Boxes,
    route: "/tools/game-block-drop",
    keywords: ["game", "block", "woodoku", "puzzle", "tetris", "combo"],
    component: dynamic(() => import("@/components/tools/games/BlockDropGame")),
  },
  {
    id: "game-color-sort",
    name: "Color Sort Tubes",
    category: "games",
    genre: "puzzle",
    description:
      "Pour matching liquid colors between glass tubes with unlimited undo and levels.",
    icon: FlaskConical,
    route: "/tools/game-color-sort",
    keywords: ["game", "water sort", "color sort", "puzzle", "tubes"],
    component: dynamic(() => import("@/components/tools/games/ColorSortGame")),
  },
  {
    id: "game-minesweeper",
    name: "Minesweeper Classic",
    category: "games",
    genre: "puzzle",
    description:
      "Uncover safe tiles with logic, flag mines on desktop or mobile, and beat best times.",
    icon: Bomb,
    route: "/tools/game-minesweeper",
    keywords: ["game", "minesweeper", "mines", "logic", "puzzle"],
    component: dynamic(() => import("@/components/tools/games/MinesweeperGame")),
  },
  {
    id: "game-memory-match",
    name: "Memory Card Match",
    category: "games",
    genre: "puzzle",
    description:
      "Flip cards to match pairs across 4×4, 6×4, or 6×6 grids in minimal moves.",
    icon: Brain,
    route: "/tools/game-memory-match",
    keywords: ["game", "memory", "cards", "match", "pairs", "brain"],
    component: dynamic(() => import("@/components/tools/games/MemoryMatchGame")),
  },
  {
    id: "game-sudoku",
    name: "Sudoku Classic",
    category: "games",
    genre: "puzzle",
    description:
      "Infinite Easy, Medium, and Hard Sudoku puzzles with hints and mistake highlights.",
    icon: Grid3X3,
    route: "/tools/game-sudoku",
    keywords: ["game", "sudoku", "numbers", "logic", "puzzle"],
    component: dynamic(() => import("@/components/tools/games/SudokuMiniGame")),
  },
  {
    id: "game-neon-runner",
    name: "Sky Dash Runner",
    category: "games",
    genre: "arcade",
    description:
      "Endless one-tap runner with double-jump, ducking under drones, coins & speed ramp.",
    icon: ZapIcon,
    route: "/tools/game-neon-runner",
    keywords: ["game", "runner", "endless", "arcade", "jump", "coins"],
    component: dynamic(() => import("@/components/tools/games/NeonRunnerGame")),
  },
  {
    id: "game-flappy-bounce",
    name: "Flappy Neon Jet",
    category: "games",
    genre: "arcade",
    description:
      "One-tap arcade flyer — thread the needle through glowing gates and chase high scores.",
    icon: Plane,
    route: "/tools/game-flappy-bounce",
    keywords: ["game", "flappy", "arcade", "tap", "fly", "endless"],
    component: dynamic(() => import("@/components/tools/games/FlappyBounceGame")),
  },
  {
    id: "game-snake",
    name: "Snake Arena",
    category: "games",
    genre: "arcade",
    description:
      "Classic snake with wrap/solid wall toggle, speed modes, swipe & touch D-pad.",
    icon: Bug,
    route: "/tools/game-snake",
    keywords: ["game", "snake", "retro", "arcade", "classic"],
    component: dynamic(() => import("@/components/tools/games/SnakeArenaGame")),
  },
  {
    id: "game-brick-breaker",
    name: "Brick Breaker Arcade",
    category: "games",
    genre: "arcade",
    description:
      "Smash multi-hit brick walls across escalating levels with smooth paddle controls.",
    icon: BrickWall,
    route: "/tools/game-brick-breaker",
    keywords: ["game", "brick", "breakout", "arcade", "ball", "paddle"],
    component: dynamic(
      () => import("@/components/tools/games/BrickBreakerGame")
    ),
  },
  {
    id: "game-word-guess",
    name: "5-Letter Word Guess",
    category: "games",
    genre: "word",
    description:
      "Guess the hidden 5-letter word in 6 attempts with color hints and win streaks.",
    icon: SpellCheck2,
    route: "/tools/game-word-guess",
    keywords: ["game", "word", "wordle", "guess", "vocabulary", "streak"],
    component: dynamic(() => import("@/components/tools/games/WordGuessGame")),
  },
  {
    id: "game-trivia-quiz",
    name: "Quick Trivia Blitz",
    category: "games",
    genre: "word",
    description:
      "Timed 10-question quizzes across Tech, Science, World & General knowledge.",
    icon: HelpCircle,
    route: "/tools/game-trivia-quiz",
    keywords: ["game", "trivia", "quiz", "knowledge", "questions"],
    component: dynamic(() => import("@/components/tools/games/TriviaQuizGame")),
  },
  {
    id: "game-cyber-clicker",
    name: "Orbit Energy Clicker",
    category: "games",
    genre: "idle",
    description:
      "Tap to harvest energy, buy auto-miners, trigger 2× boosts & prestige with auto-save.",
    icon: Orbit,
    route: "/tools/game-cyber-clicker",
    keywords: ["game", "idle", "clicker", "tycoon", "upgrade", "incremental"],
    component: dynamic(
      () => import("@/components/tools/games/CyberClickerGame")
    ),
  },
  {
    id: "game-penalty-kick",
    name: "Penalty Shootout",
    category: "games",
    genre: "sports",
    description:
      "Aim your shots past a diving AI goalkeeper and build an unstoppable goal streak.",
    icon: Target,
    route: "/tools/game-penalty-kick",
    keywords: ["game", "penalty", "soccer", "football", "sports", "goal"],
    component: dynamic(
      () => import("@/components/tools/games/PenaltyKickGame")
    ),
  },
  {
    id: "game-reaction-reflex",
    name: "Reaction & Aim Trainer",
    category: "games",
    genre: "sports",
    description:
      "Measure your millisecond reaction time and test precision in a 20s target drill.",
    icon: Activity,
    route: "/tools/game-reaction-reflex",
    keywords: ["game", "reaction", "aim", "reflex", "speed", "trainer"],
    component: dynamic(
      () => import("@/components/tools/games/ReactionReflexGame")
    ),
  },
  {
    id: "game-tic-tac-toe",
    name: "Tic-Tac-Toe Pro",
    category: "games",
    genre: "sports",
    description:
      "Play against Easy AI, unbeatable Minimax AI, or a friend on the same screen.",
    icon: Hash,
    route: "/tools/game-tic-tac-toe",
    keywords: ["game", "tic tac toe", "xo", "ai", "minimax", "multiplayer"],
    component: dynamic(() => import("@/components/tools/games/TicTacToeAiGame")),
  },
  {
    id: "game-kart-arena",
    name: "Turbo Kart Arena",
    category: "games",
    genre: "arcade",
    description:
      "Top-down kart battle arena with boost pads, shields, rockets & AI rivals.",
    icon: CarFront,
    route: "/tools/game-kart-arena",
    keywords: ["game", "kart", "smash karts", "racing", "battle", "arena", "rockets"],
    component: dynamic(() => import("@/components/tools/games/KartArenaGame")),
  },
  {
    id: "game-rhythm-beat",
    name: "Neon Beat Drop",
    category: "games",
    genre: "arcade",
    description:
      "4-lane rhythm arrow battle with synthesized beats, combos & 3 tempo modes.",
    icon: Music2,
    route: "/tools/game-rhythm-beat",
    keywords: ["game", "rhythm", "music", "fnf", "beat", "arrows", "friday night"],
    component: dynamic(() => import("@/components/tools/games/RhythmBeatGame")),
  },
  {
    id: "game-element-craft",
    name: "Alchemy Craft Lab",
    category: "games",
    genre: "puzzle",
    description:
      "Combine Water, Fire, Earth & Air to unlock 100+ handcrafted & endless inventions.",
    icon: Atom,
    route: "/tools/game-element-craft",
    keywords: ["game", "craft", "infinite craft", "alchemy", "elements", "combine"],
    component: dynamic(() => import("@/components/tools/games/ElementCraftGame")),
  },
  {
    id: "game-lane-dash",
    name: "Candy Lane Dash",
    category: "games",
    genre: "arcade",
    description:
      "3-lane endless runner — swipe to dodge walls, jump low barriers & collect gems.",
    icon: Footprints,
    route: "/tools/game-lane-dash",
    keywords: ["game", "lane runner", "om nom run", "subway", "dash", "endless"],
    component: dynamic(() => import("@/components/tools/games/LaneDashGame")),
  },
  {
    id: "game-stunt-bike",
    name: "Stunt Moto X",
    category: "games",
    genre: "sports",
    description:
      "2D physics stunt dirt-bike course — hit ramps, land mid-air flips & reach the flag.",
    icon: Bike,
    route: "/tools/game-stunt-bike",
    keywords: ["game", "moto", "moto x3m", "bike", "stunt", "flip", "physics"],
    component: dynamic(() => import("@/components/tools/games/StuntBikeGame")),
  },
];

export const GAMES_LIST = TOOLS_REGISTRY.filter((t) => t.category === "games");
export { Gamepad2 };

export function getToolById(id: string): ToolDefinition | undefined {
  return TOOLS_REGISTRY.find((t) => t.id === id);
}
