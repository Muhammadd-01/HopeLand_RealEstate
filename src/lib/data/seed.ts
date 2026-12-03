/**
 * Seed content.
 *
 * VERIFIED  = taken from the public Google Business Profile on 3 Dec 2026
 *             (see docs/RESEARCH.md for what was and wasn't verifiable).
 * DEMO DATA = invented for the pitch. Every demo property has `isDemo: true`
 *             and renders a visible "Demo listing" label. Services that were
 *             not confirmed by public evidence have `verified: false`.
 */
import type {
  Amenity,
  Category,
  DatabaseShape,
  Location,
  Property,
  Service,
  Testimonial,
  WebsiteSettings,
} from "./types";

const img = (id: string) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=1600&q=80`;

const uuid = (ns: number, n: number) =>
  `${String(ns).padStart(8, "0")}-0000-4000-8000-${String(n).padStart(12, "0")}`;

const SEED_DATE = "2026-12-01T09:00:00.000Z";
const daysAgo = (d: number) =>
  new Date(Date.parse(SEED_DATE) - d * 86_400_000).toISOString();

/* ------------------------------------------------------------------ */
/* Website settings — VERIFIED from Google Business Profile             */
/* ------------------------------------------------------------------ */
export const seedSettings: WebsiteSettings = {
  businessName: { en: "Hopeland Real Estate", ar: "هوب لاند العقارية" },
  // Owner's own wording from a public reply on Google ("Wher your hopes find a home").
  tagline: {
    en: "Where your hopes find a home",
    ar: "حيث تجد آمالك بيتًا",
  },
  logoUrl: "",
  phone: "+974 7474 6368",
  whatsapp: "97474746368",
  email: "",
  address: { en: "312, Al Wakrah, Qatar", ar: "312، الوكرة، قطر" },
  plusCode: "5J85+F2 Al Wakrah",
  latitude: 25.1662141,
  longitude: 51.6075177,
  openingHours: [
    { day: 0, open: "10:00", close: "22:00", allDay: false, closed: false },
    { day: 1, open: "10:00", close: "22:00", allDay: false, closed: false },
    { day: 2, open: "10:00", close: "22:00", allDay: false, closed: false },
    { day: 3, open: "10:00", close: "22:30", allDay: false, closed: false },
    { day: 4, open: null, close: null, allDay: true, closed: false },
    { day: 5, open: null, close: null, allDay: true, closed: false },
    { day: 6, open: "10:00", close: "24:00", allDay: false, closed: false },
  ],
  social: {
    instagram: "https://www.instagram.com/hope_land_realestate/",
    facebook: "",
    x: "",
    linkedin: "",
    tiktok: "",
    youtube: "",
    googleMaps:
      "https://www.google.com/maps/place/Hopeland+realastate/@25.1662141,51.6049428,17z/data=!3m1!4b1!4m6!3m5!1s0x3e45cb33288e2be5:0x209203941dce3bfb!8m2!3d25.1662141!4d51.6075177",
  },
  announcement: {
    en: "Preview build — listings marked “Demo” are sample data for presentation only.",
    ar: "نسخة تجريبية — العقارات المميزة بعلامة «تجريبي» بيانات نموذجية للعرض فقط.",
  },
  announcementEnabled: true,
  heroHeadline: {
    en: "Discover a Place You'll Love to Call Home.",
    ar: "اكتشف مكانًا ستحب أن تسميه بيتك.",
  },
  heroSubheadline: {
    en: "Explore exceptional property opportunities and find a space that matches your lifestyle and ambitions.",
    ar: "استكشف فرصًا عقارية استثنائية وابحث عن مساحة تناسب أسلوب حياتك وطموحاتك.",
  },
  heroImageUrl: img("1600585154526-990dced4db0d"),
  aboutIntro: {
    en: "Hopeland Real Estate is a real estate agency based in Al Wakrah, Qatar. We help residents find homes that suit the way they live — and we stay involved after the keys are handed over.",
    ar: "هوب لاند العقارية وكالة عقارية مقرها الوكرة في قطر. نساعد السكان على إيجاد منازل تناسب أسلوب حياتهم، ونبقى إلى جانبهم بعد تسليم المفاتيح.",
  },
  aboutApproach: {
    en: "Our tenants describe a team that is professional, responsive and attentive to maintenance. That is the standard we hold ourselves to: homes kept in good condition, quick answers when something needs attention, and relationships that last for years rather than a single lease.",
    ar: "يصف مستأجرونا فريقنا بالاحترافية وسرعة الاستجابة والاهتمام بالصيانة. وهذا هو المعيار الذي نلتزم به: منازل في حالة جيدة، وردود سريعة عند الحاجة، وعلاقات تمتد لسنوات وليس لعقد إيجار واحد فقط.",
  },
  instagramGallery: [],
  newsletterEnabled: true,
  showDemoLabels: true,
  updatedAt: SEED_DATE,
};

/* ------------------------------------------------------------------ */
/* Taxonomy                                                            */
/* ------------------------------------------------------------------ */
export const seedCategories: Category[] = [
  { id: uuid(1, 1), slug: "apartment", name: { en: "Apartment", ar: "شقة" }, sortOrder: 1 },
  { id: uuid(1, 2), slug: "villa", name: { en: "Villa", ar: "فيلا" }, sortOrder: 2 },
  { id: uuid(1, 3), slug: "townhouse", name: { en: "Townhouse", ar: "تاون هاوس" }, sortOrder: 3 },
  { id: uuid(1, 4), slug: "penthouse", name: { en: "Penthouse", ar: "بنتهاوس" }, sortOrder: 4 },
  { id: uuid(1, 5), slug: "office", name: { en: "Office", ar: "مكتب" }, sortOrder: 5 },
  { id: uuid(1, 6), slug: "retail", name: { en: "Retail / Showroom", ar: "محل / صالة عرض" }, sortOrder: 6 },
];
const cat = (slug: string) => seedCategories.find((c) => c.slug === slug)!.id;

export const seedLocations: Location[] = [
  {
    id: uuid(2, 1),
    slug: "al-wakrah",
    name: { en: "Al Wakrah", ar: "الوكرة" },
    description: {
      en: "Our home base — a coastal city south of Doha with a relaxed pace, family neighbourhoods and the historic souq.",
      ar: "مقرنا — مدينة ساحلية جنوب الدوحة بإيقاع هادئ وأحياء عائلية وسوق تاريخي.",
    },
    imageUrl: img("1564013799919-ab600027ffc6"),
    featured: true,
    sortOrder: 1,
  },
  {
    id: uuid(2, 2),
    slug: "doha",
    name: { en: "Doha", ar: "الدوحة" },
    description: {
      en: "Qatar's capital, from West Bay towers to established residential districts.",
      ar: "عاصمة قطر، من أبراج الخليج الغربي إلى الأحياء السكنية العريقة.",
    },
    imageUrl: img("1486406146926-c627a92ad1ab"),
    featured: true,
    sortOrder: 2,
  },
  {
    id: uuid(2, 3),
    slug: "lusail",
    name: { en: "Lusail", ar: "لوسيل" },
    description: {
      en: "A planned waterfront city with marina living and modern towers.",
      ar: "مدينة مخططة على الواجهة البحرية تضم المارينا والأبراج الحديثة.",
    },
    imageUrl: img("1545324418-cc1a3fa10c00"),
    featured: true,
    sortOrder: 3,
  },
  {
    id: uuid(2, 4),
    slug: "the-pearl",
    name: { en: "The Pearl", ar: "اللؤلؤة" },
    description: {
      en: "An island community of marinas, promenades and sea-view apartments.",
      ar: "مجتمع على جزيرة يضم المراسي والممشى والشقق المطلة على البحر.",
    },
    imageUrl: img("1502672260266-1c1ef2d93688"),
    featured: true,
    sortOrder: 4,
  },
  {
    id: uuid(2, 5),
    slug: "al-wukair",
    name: { en: "Al Wukair", ar: "الوكير" },
    description: {
      en: "A growing residential area next to Al Wakrah, popular for spacious villas and compounds.",
      ar: "منطقة سكنية متنامية بجوار الوكرة، مفضلة للفلل الواسعة والمجمعات السكنية.",
    },
    imageUrl: img("1512917774080-9991f1c4c750"),
    featured: true,
    sortOrder: 5,
  },
];
const loc = (slug: string) => seedLocations.find((l) => l.slug === slug)!.id;

export const seedAmenities: Amenity[] = [
  ["pool", "Swimming pool", "مسبح", "waves"],
  ["gym", "Gym", "صالة رياضية", "dumbbell"],
  ["parking", "Covered parking", "موقف مظلل", "car"],
  ["ac", "Central A/C", "تكييف مركزي", "snowflake"],
  ["maids-room", "Maid's room", "غرفة خادمة", "bed-single"],
  ["balcony", "Balcony", "شرفة", "sun"],
  ["garden", "Private garden", "حديقة خاصة", "trees"],
  ["security", "24/7 security", "أمن على مدار الساعة", "shield-check"],
  ["play-area", "Children's play area", "منطقة ألعاب للأطفال", "baby"],
  ["sea-view", "Sea view", "إطلالة بحرية", "sailboat"],
  ["wardrobes", "Built-in wardrobes", "خزائن مدمجة", "archive"],
  ["elevator", "Elevator", "مصعد", "arrow-up-down"],
  ["appliances", "Kitchen appliances", "أجهزة مطبخ", "cooking-pot"],
  ["maintenance", "Maintenance included", "صيانة مشمولة", "wrench"],
].map(([slug, en, ar, icon], i) => ({
  id: uuid(3, i + 1),
  slug,
  name: { en, ar },
  icon,
}));
const am = (...slugs: string[]) =>
  slugs.map((s) => seedAmenities.find((a) => a.slug === s)!.id);

/* ------------------------------------------------------------------ */
/* Services                                                            */
/* ------------------------------------------------------------------ */
export const seedServices: Service[] = [
  {
    id: uuid(4, 1),
    slug: "residential-rentals",
    icon: "key-round",
    title: { en: "Residential Rentals", ar: "تأجير العقارات السكنية" },
    summary: {
      en: "Villas and homes for long-term living, matched to how your family lives.",
      ar: "فلل ومنازل للسكن طويل الأمد، تناسب أسلوب حياة عائلتك.",
    },
    description: {
      en: "Residential leasing is at the heart of what we do. Our tenants have stayed with us for years, which tells us we get the fundamentals right: a fair match between home and household, clear terms, and a responsive team once you have moved in.",
      ar: "يمثل تأجير العقارات السكنية جوهر عملنا. بقي مستأجرونا معنا لسنوات، وهذا يؤكد أننا نتقن الأساسيات: توافق صحيح بين المنزل والأسرة، وشروط واضحة، وفريق سريع الاستجابة بعد انتقالك.",
    },
    benefits: {
      en: ["Villas suited to families", "Clear, straightforward tenancy terms", "Support that continues after move-in"],
      ar: ["فلل مناسبة للعائلات", "شروط إيجار واضحة ومباشرة", "دعم مستمر بعد الانتقال"],
    },
    imageUrl: img("1600210492486-724fe5c67fb0"),
    verified: true,
    published: true,
    sortOrder: 1,
  },
  {
    id: uuid(4, 2),
    slug: "maintenance-care",
    icon: "wrench",
    title: { en: "Maintenance & Property Care", ar: "الصيانة والعناية بالعقار" },
    summary: {
      en: "Periodic, timely maintenance so homes stay in excellent condition.",
      ar: "صيانة دورية وفي الوقت المناسب لتبقى المنازل في أفضل حال.",
    },
    description: {
      en: "Our reviewers single out maintenance: homes that are well kept and a team that responds quickly when something needs attention. We schedule periodic checks and handle requests promptly so residents can live without worry.",
      ar: "يشيد المراجعون بالصيانة تحديدًا: منازل في حالة ممتازة وفريق يستجيب بسرعة عند الحاجة. نجدول فحوصات دورية ونتعامل مع الطلبات فورًا ليعيش السكان دون قلق.",
    },
    benefits: {
      en: ["Periodic preventive maintenance", "Quick response to requests", "Well-kept homes year after year"],
      ar: ["صيانة وقائية دورية", "استجابة سريعة للطلبات", "منازل في حالة ممتازة عامًا بعد عام"],
    },
    imageUrl: img("1600566753190-17f0baa2a6c3"),
    verified: true,
    published: true,
    sortOrder: 2,
  },
  {
    id: uuid(4, 3),
    slug: "property-sales",
    icon: "badge-dollar-sign",
    title: { en: "Property Sales", ar: "بيع العقارات" },
    summary: {
      en: "Guidance for buyers and sellers through each step of a transaction.",
      ar: "إرشاد المشترين والبائعين في كل خطوة من خطوات الصفقة.",
    },
    description: {
      en: "Support for buying or selling residential property in Qatar — from pricing and viewings to paperwork coordination.",
      ar: "دعم في شراء أو بيع العقارات السكنية في قطر — من التسعير والمعاينات إلى تنسيق الإجراءات.",
    },
    benefits: {
      en: ["Market-informed pricing", "Organised viewings", "Coordination through to handover"],
      ar: ["تسعير مبني على السوق", "معاينات منظمة", "تنسيق حتى التسليم"],
    },
    imageUrl: img("1600607687939-ce8a6c25118c"),
    verified: false,
    published: true,
    sortOrder: 3,
  },
  {
    id: uuid(4, 4),
    slug: "commercial-properties",
    icon: "building-2",
    title: { en: "Commercial Properties", ar: "العقارات التجارية" },
    summary: {
      en: "Offices and retail spaces for businesses establishing or growing in Qatar.",
      ar: "مكاتب ومحلات للشركات التي تؤسس أعمالها أو تتوسع في قطر.",
    },
    description: {
      en: "Help finding offices, showrooms and retail units that fit your operations, location needs and budget.",
      ar: "مساعدة في إيجاد المكاتب وصالات العرض والمحلات التي تناسب عملك وموقعك وميزانيتك.",
    },
    benefits: {
      en: ["Office and retail options", "Location-led search", "Lease negotiation support"],
      ar: ["خيارات مكاتب ومحلات", "بحث يركز على الموقع", "دعم في التفاوض على الإيجار"],
    },
    imageUrl: img("1497366216548-37526070297c"),
    verified: false,
    published: true,
    sortOrder: 4,
  },
  {
    id: uuid(4, 5),
    slug: "property-management",
    icon: "clipboard-check",
    title: { en: "Property Management", ar: "إدارة العقارات" },
    summary: {
      en: "Day-to-day management for owners who want reliable, hands-off income.",
      ar: "إدارة يومية للملاك الراغبين في دخل موثوق دون عناء.",
    },
    description: {
      en: "Tenant relations, rent collection and maintenance coordination handled on the owner's behalf.",
      ar: "إدارة العلاقة مع المستأجرين وتحصيل الإيجار وتنسيق الصيانة نيابة عن المالك.",
    },
    benefits: {
      en: ["Tenant communication", "Maintenance coordination", "Regular owner updates"],
      ar: ["التواصل مع المستأجرين", "تنسيق الصيانة", "تقارير منتظمة للمالك"],
    },
    imageUrl: img("1600573472550-8090b5e0745e"),
    verified: false,
    published: true,
    sortOrder: 5,
  },
  {
    id: uuid(4, 6),
    slug: "consultation",
    icon: "messages-square",
    title: { en: "Real Estate Consultation", ar: "الاستشارات العقارية" },
    summary: {
      en: "Practical advice on areas, budgets and the right property type for you.",
      ar: "نصائح عملية حول المناطق والميزانيات ونوع العقار المناسب لك.",
    },
    description: {
      en: "A conversation to clarify what you need — area, budget, timing — before you commit to viewings.",
      ar: "محادثة لتحديد احتياجاتك — المنطقة والميزانية والتوقيت — قبل البدء بالمعاينات.",
    },
    benefits: {
      en: ["Area guidance", "Budget planning", "Shortlist preparation"],
      ar: ["إرشاد حول المناطق", "تخطيط الميزانية", "إعداد قائمة مختصرة"],
    },
    imageUrl: img("1524758631624-e2822e304c36"),
    verified: false,
    published: true,
    sortOrder: 6,
  },
];

/* ------------------------------------------------------------------ */
/* Testimonials — VERIFIED public Google reviews, quoted as published  */
/* Relative dates ("6 months ago") were captured on 3 Dec 2026, so the */
/* stored dates are approximate and flagged as such.                   */
/* ------------------------------------------------------------------ */
const GOOGLE_REVIEWS_URL =
  "https://www.google.com/maps/place/Hopeland+realastate/@25.1662141,51.6075177,17z/data=!4m8!3m7!1s0x3e45cb33288e2be5:0x209203941dce3bfb!8m2!3d25.1662141!4d51.6075177!9m1!1b1";

export const seedTestimonials: Testimonial[] = [
  {
    id: uuid(5, 1),
    authorName: "Amith",
    authorMeta: "Google review",
    text: "Excellent service  past 3 years we are staying their villa they are professional and responsive villa is well maintained and respond quickly as we need assistance.",
    rating: 5,
    reviewDate: "2026-06-01",
    dateApproximate: true,
    source: "google",
    sourceUrl: GOOGLE_REVIEWS_URL,
    ownerReply: "",
    approved: true,
    sortOrder: 1,
    createdAt: SEED_DATE,
  },
  {
    id: uuid(5, 2),
    authorName: "Nikhil Reghunathan",
    authorMeta: "Google Local Guide",
    text: "One of the best real estate 🏡 with periodic and timely maintenance with zero worries …",
    rating: 5,
    reviewDate: "2026-03-01",
    dateApproximate: true,
    source: "google",
    sourceUrl: GOOGLE_REVIEWS_URL,
    ownerReply: "Wher your hopes find a home ❤️",
    approved: true,
    sortOrder: 2,
    createdAt: SEED_DATE,
  },
  {
    id: uuid(5, 3),
    authorName: "MUHAMMED ALI",
    authorMeta: "Google review",
    text: "Good service",
    rating: 5,
    reviewDate: "2026-06-01",
    dateApproximate: true,
    source: "google",
    sourceUrl: GOOGLE_REVIEWS_URL,
    ownerReply: "Thank you and welcome to Hopeland REALESTATE Qatar",
    approved: true,
    sortOrder: 3,
    createdAt: SEED_DATE,
  },
];

/* ------------------------------------------------------------------ */
/* Properties — ALL DEMO DATA (isDemo: true)                           */
/* ------------------------------------------------------------------ */
type PropertySeed = Omit<
  Property,
  "id" | "images" | "createdAt" | "updatedAt" | "isDemo" | "published" | "locationVerified"
> & { photos: string[]; ageDays: number };

const propertySeeds: PropertySeed[] = [
  {
    slug: "modern-two-bedroom-apartment-the-pearl",
    reference: "HL-D101",
    title: { en: "Modern Two-Bedroom Apartment", ar: "شقة حديثة بغرفتي نوم" },
    summary: {
      en: "Bright marina-side apartment with open-plan living and a sea-facing balcony.",
      ar: "شقة مشرقة بجانب المارينا مع معيشة مفتوحة وشرفة مطلة على البحر.",
    },
    description: {
      en: "A light-filled two-bedroom apartment in a well-run marina tower. The open-plan living and dining area flows onto a balcony with sea views, while the fitted kitchen comes with appliances. Both bedrooms have built-in wardrobes and the master is en-suite. Residents enjoy a pool, gym and covered parking, with promenade cafés a short walk away.",
      ar: "شقة بغرفتي نوم مليئة بالضوء في برج مُدار بعناية على المارينا. تمتد منطقة المعيشة والطعام المفتوحة إلى شرفة بإطلالة بحرية، ويأتي المطبخ مجهزًا بالأجهزة. تحتوي غرفتا النوم على خزائن مدمجة، والرئيسية مزودة بحمام خاص. يستمتع السكان بمسبح وصالة رياضية وموقف مظلل، مع مقاهٍ على الممشى على بعد خطوات.",
    },
    listingType: "rent",
    categoryId: cat("apartment"),
    locationId: loc("the-pearl"),
    address: { en: "Porto Arabia, The Pearl", ar: "بورتو أرابيا، اللؤلؤة" },
    price: 11500,
    pricePeriod: "month",
    bedrooms: 2,
    bathrooms: 3,
    area: 135,
    parking: 1,
    furnished: false,
    availability: "available",
    featured: true,
    features: {
      en: ["Open-plan living and dining", "En-suite master bedroom", "Sea-facing balcony", "Fitted kitchen with appliances"],
      ar: ["معيشة وطعام بتصميم مفتوح", "غرفة نوم رئيسية بحمام خاص", "شرفة مطلة على البحر", "مطبخ مجهز بالأجهزة"],
    },
    amenityIds: am("pool", "gym", "parking", "ac", "balcony", "sea-view", "elevator", "security", "wardrobes", "appliances"),
    latitude: 25.3711,
    longitude: 51.5513,
    photos: ["1502672260266-1c1ef2d93688", "1522708323590-d24dbb6b0267", "1484154218962-a197022b5858", "1505691938895-1758d7feb511"],
    ageDays: 2,
  },
  {
    slug: "luxury-five-bedroom-villa-lusail",
    reference: "HL-D102",
    title: { en: "Luxury Five-Bedroom Villa", ar: "فيلا فاخرة بخمس غرف نوم" },
    summary: {
      en: "Contemporary villa with a private pool, landscaped garden and generous entertaining spaces.",
      ar: "فيلا عصرية بمسبح خاص وحديقة منسقة ومساحات واسعة للاستقبال.",
    },
    description: {
      en: "Designed for family life and entertaining, this contemporary villa pairs double-height living spaces with a landscaped garden and private pool. The ground floor includes formal majlis and dining rooms, a family lounge and a show kitchen with a separate preparation kitchen. Upstairs, five en-suite bedrooms include a master suite with dressing room and terrace.",
      ar: "صُممت هذه الفيلا العصرية للحياة العائلية والاستقبال، وتجمع بين مساحات معيشة مرتفعة السقف وحديقة منسقة ومسبح خاص. يضم الطابق الأرضي مجلسًا رسميًا وغرفة طعام وصالة عائلية ومطبخًا مفتوحًا مع مطبخ تحضير منفصل. وفي الطابق العلوي خمس غرف نوم بحمامات خاصة، منها جناح رئيسي مع غرفة ملابس وتراس.",
    },
    listingType: "sale",
    categoryId: cat("villa"),
    locationId: loc("lusail"),
    address: { en: "Fox Hills, Lusail", ar: "فوكس هيلز، لوسيل" },
    price: 6850000,
    pricePeriod: null,
    bedrooms: 5,
    bathrooms: 6,
    area: 620,
    parking: 3,
    furnished: false,
    availability: "available",
    featured: true,
    features: {
      en: ["Private swimming pool", "Formal majlis", "Show kitchen + preparation kitchen", "Master suite with terrace"],
      ar: ["مسبح خاص", "مجلس رسمي", "مطبخ مفتوح ومطبخ تحضير", "جناح رئيسي مع تراس"],
    },
    amenityIds: am("pool", "garden", "parking", "ac", "maids-room", "security", "wardrobes"),
    latitude: 25.4301,
    longitude: 51.4906,
    photos: ["1613490493576-7fde63acd811", "1613977257363-707ba9348227", "1600607687939-ce8a6c25118c", "1604709177225-055f99402ea3", "1600596542815-ffad4c1539a9"],
    ageDays: 5,
  },
  {
    slug: "family-villa-al-wakrah",
    reference: "HL-D103",
    title: { en: "Spacious Family Villa", ar: "فيلا عائلية واسعة" },
    summary: {
      en: "Four-bedroom villa in a quiet Al Wakrah neighbourhood, with maintenance included.",
      ar: "فيلا بأربع غرف نوم في حي هادئ بالوكرة، مع صيانة مشمولة.",
    },
    description: {
      en: "A comfortable standalone villa on a quiet street close to schools, mosques and Al Wakrah's shops. The layout suits family life: a separate majlis, large family hall, closed kitchen and a maid's room. The private yard has shaded parking for two cars. Periodic maintenance is included in the rent.",
      ar: "فيلا مستقلة مريحة في شارع هادئ قريب من المدارس والمساجد ومحلات الوكرة. يناسب التصميم الحياة العائلية: مجلس منفصل وصالة عائلية كبيرة ومطبخ مغلق وغرفة خادمة. يضم الفناء الخاص موقفًا مظللًا لسيارتين. الصيانة الدورية مشمولة في الإيجار.",
    },
    listingType: "rent",
    categoryId: cat("villa"),
    locationId: loc("al-wakrah"),
    address: { en: "Al Wakrah", ar: "الوكرة" },
    price: 12000,
    pricePeriod: "month",
    bedrooms: 4,
    bathrooms: 5,
    area: 420,
    parking: 2,
    furnished: false,
    availability: "available",
    featured: true,
    features: {
      en: ["Separate majlis", "Large family hall", "Private yard", "Periodic maintenance included"],
      ar: ["مجلس منفصل", "صالة عائلية كبيرة", "فناء خاص", "صيانة دورية مشمولة"],
    },
    amenityIds: am("parking", "ac", "maids-room", "garden", "maintenance", "wardrobes"),
    latitude: 25.1712,
    longitude: 51.6001,
    photos: ["1564013799919-ab600027ffc6", "1600210492486-724fe5c67fb0", "1556911220-bff31c812dba", "1540518614846-7eded433c457"],
    ageDays: 1,
  },
  {
    slug: "marina-penthouse-lusail",
    reference: "HL-D104",
    title: { en: "Marina Penthouse with Terrace", ar: "بنتهاوس على المارينا مع تراس" },
    summary: {
      en: "Top-floor three-bedroom penthouse with a wraparound terrace and marina views.",
      ar: "بنتهاوس بثلاث غرف نوم في الطابق الأخير مع تراس محيط وإطلالة على المارينا.",
    },
    description: {
      en: "Occupying the top floor of a waterfront tower, this penthouse offers floor-to-ceiling glazing and a wraparound terrace overlooking the marina. Interiors are finished in natural stone and oak, with a designer kitchen, three en-suite bedrooms and a private lift lobby.",
      ar: "يشغل هذا البنتهاوس الطابق الأخير من برج على الواجهة البحرية، ويتميز بواجهات زجاجية من الأرض إلى السقف وتراس محيط يطل على المارينا. التشطيبات من الحجر الطبيعي والبلوط، مع مطبخ مصمم بعناية وثلاث غرف نوم بحمامات خاصة وردهة مصعد خاصة.",
    },
    listingType: "sale",
    categoryId: cat("penthouse"),
    locationId: loc("lusail"),
    address: { en: "Lusail Marina", ar: "مارينا لوسيل" },
    price: 4950000,
    pricePeriod: null,
    bedrooms: 3,
    bathrooms: 4,
    area: 310,
    parking: 2,
    furnished: false,
    availability: "available",
    featured: true,
    features: {
      en: ["Wraparound terrace", "Floor-to-ceiling glazing", "Private lift lobby", "Designer kitchen"],
      ar: ["تراس محيط", "واجهات زجاجية كاملة", "ردهة مصعد خاصة", "مطبخ بتصميم راقٍ"],
    },
    amenityIds: am("pool", "gym", "parking", "ac", "sea-view", "elevator", "security", "balcony"),
    latitude: 25.4183,
    longitude: 51.5182,
    photos: ["1600607687644-c7171b42498f", "1618221195710-dd6b41faaea6", "1600566752355-35792bedcfea", "1616594039964-ae9021a400a0"],
    ageDays: 9,
  },
  {
    slug: "grade-a-office-west-bay-doha",
    reference: "HL-D105",
    title: { en: "Grade A Office Suite", ar: "مكتب من الفئة الأولى" },
    summary: {
      en: "Fitted 180 m² office in a West Bay tower with meeting rooms and city views.",
      ar: "مكتب مجهز بمساحة 180 م² في برج بالخليج الغربي مع غرف اجتماعات وإطلالة على المدينة.",
    },
    description: {
      en: "A ready-to-use office suite on a high floor in West Bay. The fit-out includes a reception, two meeting rooms, a manager's office, open workstations and a pantry. The building offers 24/7 access, security and allocated basement parking.",
      ar: "مكتب جاهز للاستخدام في طابق مرتفع بالخليج الغربي. يشمل التجهيز استقبالًا وغرفتي اجتماعات ومكتب مدير ومساحة عمل مفتوحة ومطبخًا صغيرًا. يوفر المبنى دخولًا على مدار الساعة وأمنًا ومواقف مخصصة في القبو.",
    },
    listingType: "rent",
    categoryId: cat("office"),
    locationId: loc("doha"),
    address: { en: "West Bay, Doha", ar: "الخليج الغربي، الدوحة" },
    price: 18000,
    pricePeriod: "month",
    bedrooms: 0,
    bathrooms: 2,
    area: 180,
    parking: 3,
    furnished: true,
    availability: "available",
    featured: false,
    features: {
      en: ["Reception area", "Two meeting rooms", "Open workstations", "Allocated basement parking"],
      ar: ["منطقة استقبال", "غرفتا اجتماعات", "مساحة عمل مفتوحة", "مواقف مخصصة في القبو"],
    },
    amenityIds: am("parking", "ac", "elevator", "security"),
    latitude: 25.3247,
    longitude: 51.5310,
    photos: ["1497366216548-37526070297c", "1497366811353-6870744d04b2", "1524758631624-e2822e304c36", "1486406146926-c627a92ad1ab"],
    ageDays: 12,
  },
  {
    slug: "three-bedroom-townhouse-al-wakrah",
    reference: "HL-D106",
    title: { en: "Three-Bedroom Townhouse", ar: "تاون هاوس بثلاث غرف نوم" },
    summary: {
      en: "Contemporary townhouse in a gated community with shared pool and play areas.",
      ar: "تاون هاوس عصري في مجمع مسوّر مع مسبح مشترك ومناطق ألعاب.",
    },
    description: {
      en: "A well-proportioned townhouse in a gated community close to Al Wakrah's coastline. The ground floor has an open living and dining area leading to a private courtyard; upstairs are three bedrooms, including an en-suite master. Community facilities include a shared pool, gym and children's play area.",
      ar: "تاون هاوس بتصميم متناسق في مجمع مسوّر قرب ساحل الوكرة. يضم الطابق الأرضي منطقة معيشة وطعام مفتوحة تطل على فناء خاص، وفي الطابق العلوي ثلاث غرف نوم منها غرفة رئيسية بحمام خاص. تشمل مرافق المجمع مسبحًا مشتركًا وصالة رياضية ومنطقة ألعاب للأطفال.",
    },
    listingType: "sale",
    categoryId: cat("townhouse"),
    locationId: loc("al-wakrah"),
    address: { en: "Al Wakrah", ar: "الوكرة" },
    price: 2400000,
    pricePeriod: null,
    bedrooms: 3,
    bathrooms: 4,
    area: 260,
    parking: 2,
    furnished: false,
    availability: "available",
    featured: true,
    features: {
      en: ["Private courtyard", "Gated community", "En-suite master bedroom", "Close to the coastline"],
      ar: ["فناء خاص", "مجمع مسوّر", "غرفة رئيسية بحمام خاص", "قريب من الساحل"],
    },
    amenityIds: am("pool", "gym", "play-area", "parking", "ac", "security", "garden"),
    latitude: 25.1648,
    longitude: 51.6112,
    photos: ["1600047509807-ba8f99d2cdde", "1600573472550-8090b5e0745e", "1586023492125-27b2c045efd7", "1617806118233-18e1de247200"],
    ageDays: 15,
  },
  {
    slug: "furnished-one-bedroom-apartment-al-wakrah",
    reference: "HL-D107",
    title: { en: "Furnished One-Bedroom Apartment", ar: "شقة مفروشة بغرفة نوم واحدة" },
    summary: {
      en: "Move-in-ready apartment with modern furnishings, close to Al Wakrah Souq.",
      ar: "شقة جاهزة للسكن بأثاث عصري، قريبة من سوق الوكرة.",
    },
    description: {
      en: "A fully furnished one-bedroom apartment ideal for professionals or couples. It comes with a fitted kitchen, washing machine, smart TV and quality furniture throughout. Utilities can be included on request, and the building has an elevator and covered parking.",
      ar: "شقة مفروشة بالكامل بغرفة نوم واحدة، مثالية للمهنيين أو الأزواج. تأتي مع مطبخ مجهز وغسالة وتلفاز ذكي وأثاث عالي الجودة. يمكن تضمين الخدمات عند الطلب، ويحتوي المبنى على مصعد وموقف مظلل.",
    },
    listingType: "rent",
    categoryId: cat("apartment"),
    locationId: loc("al-wakrah"),
    address: { en: "Near Al Wakrah Souq", ar: "بالقرب من سوق الوكرة" },
    price: 5500,
    pricePeriod: "month",
    bedrooms: 1,
    bathrooms: 1,
    area: 75,
    parking: 1,
    furnished: true,
    availability: "available",
    featured: false,
    features: {
      en: ["Fully furnished", "Utilities available on request", "Washing machine and smart TV", "Walk to the souq"],
      ar: ["مفروشة بالكامل", "الخدمات متاحة عند الطلب", "غسالة وتلفاز ذكي", "على مسافة مشي من السوق"],
    },
    amenityIds: am("parking", "ac", "elevator", "appliances", "wardrobes", "maintenance"),
    latitude: 25.1745,
    longitude: 51.6052,
    photos: ["1560448204-e02f11c3d0e2", "1493809842364-78817add7ffb", "1598928506311-c55ded91a20c", "1631049307264-da0ec9d70304"],
    ageDays: 4,
  },
  {
    slug: "premium-compound-villa-al-wukair",
    reference: "HL-D108",
    title: { en: "Premium Compound Villa", ar: "فيلا مميزة في مجمع سكني" },
    summary: {
      en: "Five-bedroom villa in a secure compound with pool, gym and landscaped grounds.",
      ar: "فيلا بخمس غرف نوم في مجمع آمن مع مسبح وصالة رياضية ومساحات خضراء.",
    },
    description: {
      en: "A generously sized villa inside a secure, landscaped compound. The ground floor offers a formal majlis, a separate family living room and a modern kitchen; upstairs are five bedrooms, four of them en-suite. Residents share a pool, gym and children's play area, and maintenance is handled by the management team.",
      ar: "فيلا واسعة داخل مجمع آمن ومنسق. يضم الطابق الأرضي مجلسًا رسميًا وصالة معيشة عائلية منفصلة ومطبخًا حديثًا، وفي الطابق العلوي خمس غرف نوم أربع منها بحمامات خاصة. يتشارك السكان المسبح والصالة الرياضية ومنطقة ألعاب الأطفال، ويتولى فريق الإدارة أعمال الصيانة.",
    },
    listingType: "rent",
    categoryId: cat("villa"),
    locationId: loc("al-wukair"),
    address: { en: "Al Wukair", ar: "الوكير" },
    price: 16500,
    pricePeriod: "month",
    bedrooms: 5,
    bathrooms: 6,
    area: 480,
    parking: 2,
    furnished: false,
    availability: "reserved",
    featured: true,
    features: {
      en: ["Secure gated compound", "Four en-suite bedrooms", "Formal majlis", "Compound maintenance team"],
      ar: ["مجمع مسوّر وآمن", "أربع غرف نوم بحمامات خاصة", "مجلس رسمي", "فريق صيانة للمجمع"],
    },
    amenityIds: am("pool", "gym", "play-area", "parking", "ac", "maids-room", "security", "maintenance", "garden"),
    latitude: 25.1501,
    longitude: 51.5402,
    photos: ["1512917774080-9991f1c4c750", "1580587771525-78b9dba3b914", "1600121848594-d8644e57abab", "1595526114035-0d45ed16cfbf"],
    ageDays: 7,
  },
  {
    slug: "sea-view-two-bedroom-apartment-al-wakrah",
    reference: "HL-D109",
    title: { en: "Sea-View Two-Bedroom Apartment", ar: "شقة بغرفتي نوم بإطلالة بحرية" },
    summary: {
      en: "Bright apartment near the Al Wakrah corniche with a balcony and sea glimpses.",
      ar: "شقة مشرقة قرب كورنيش الوكرة مع شرفة وإطلالة على البحر.",
    },
    description: {
      en: "A bright, well-maintained two-bedroom apartment a short walk from the Al Wakrah corniche. Living spaces open onto a balcony with sea glimpses, the kitchen is closed and fully fitted, and both bedrooms have built-in wardrobes. The building has a gym, covered parking and an elevator.",
      ar: "شقة مشرقة ومُعتنى بها بغرفتي نوم على بعد خطوات من كورنيش الوكرة. تطل مساحات المعيشة على شرفة بإطلالة بحرية، والمطبخ مغلق ومجهز بالكامل، وتحتوي غرفتا النوم على خزائن مدمجة. يضم المبنى صالة رياضية وموقفًا مظللًا ومصعدًا.",
    },
    listingType: "rent",
    categoryId: cat("apartment"),
    locationId: loc("al-wakrah"),
    address: { en: "Al Wakrah Corniche", ar: "كورنيش الوكرة" },
    price: 7000,
    pricePeriod: "month",
    bedrooms: 2,
    bathrooms: 2,
    area: 110,
    parking: 1,
    furnished: false,
    availability: "available",
    featured: false,
    features: {
      en: ["Balcony with sea glimpses", "Closed fitted kitchen", "Walk to the corniche", "Built-in wardrobes"],
      ar: ["شرفة بإطلالة بحرية", "مطبخ مغلق ومجهز", "على مسافة مشي من الكورنيش", "خزائن مدمجة"],
    },
    amenityIds: am("gym", "parking", "ac", "balcony", "sea-view", "elevator", "wardrobes"),
    latitude: 25.1689,
    longitude: 51.6121,
    photos: ["1502005229762-cf1b2da7c5d6", "1567496898669-ee935f5f647a", "1600563438938-a9a27216b4f5", "1616046229478-9901c5536a45"],
    ageDays: 3,
  },
  {
    slug: "retail-showroom-al-wakrah-main-street",
    reference: "HL-D110",
    title: { en: "Main-Road Retail Showroom", ar: "صالة عرض تجارية على الشارع الرئيسي" },
    summary: {
      en: "Ground-floor showroom with full-height frontage on a busy Al Wakrah road.",
      ar: "صالة عرض في الطابق الأرضي بواجهة زجاجية كاملة على طريق حيوي في الوكرة.",
    },
    description: {
      en: "A ground-floor retail unit with full-height glazed frontage and strong passing traffic. The open floor plate suits a showroom, clinic or service business, with a rear storage room, washroom and customer parking in front.",
      ar: "وحدة تجارية في الطابق الأرضي بواجهة زجاجية كاملة وحركة مرور كثيفة. تناسب المساحة المفتوحة صالة عرض أو عيادة أو نشاطًا خدميًا، مع غرفة تخزين خلفية ودورة مياه ومواقف للعملاء في الأمام.",
    },
    listingType: "rent",
    categoryId: cat("retail"),
    locationId: loc("al-wakrah"),
    address: { en: "Al Wakrah Main Street", ar: "شارع الوكرة الرئيسي" },
    price: 9500,
    pricePeriod: "month",
    bedrooms: 0,
    bathrooms: 1,
    area: 140,
    parking: 4,
    furnished: false,
    availability: "available",
    featured: false,
    features: {
      en: ["Full-height glazed frontage", "Open floor plate", "Rear storage room", "Customer parking"],
      ar: ["واجهة زجاجية كاملة", "مساحة مفتوحة", "غرفة تخزين خلفية", "مواقف للعملاء"],
    },
    amenityIds: am("parking", "ac"),
    latitude: 25.1655,
    longitude: 51.6018,
    photos: ["1531973576160-7125cd663d86", "1600880292203-757bb62b4baf"],
    ageDays: 20,
  },
];

export const seedProperties: Property[] = propertySeeds.map((p, i) => {
  const { photos, ageDays, ...rest } = p;
  const created = daysAgo(ageDays);
  return {
    ...rest,
    id: uuid(6, i + 1),
    isDemo: true,
    published: true,
    locationVerified: false,
    images: photos.map((photo, j) => ({
      id: uuid(7, (i + 1) * 100 + j),
      url: img(photo),
      alt: {
        en: `${rest.title.en} — photo ${j + 1}`,
        ar: `${rest.title.ar} — صورة ${j + 1}`,
      },
      sortOrder: j,
    })),
    createdAt: created,
    updatedAt: created,
  };
});

export function createSeedDatabase(): DatabaseShape {
  // Deep clone so callers can mutate freely.
  return structuredClone({
    properties: seedProperties,
    categories: seedCategories,
    locations: seedLocations,
    amenities: seedAmenities,
    services: seedServices,
    testimonials: seedTestimonials,
    enquiries: [],
    viewingRequests: [],
    newsletterSubscribers: [],
    media: [],
    settings: seedSettings,
  });
}
