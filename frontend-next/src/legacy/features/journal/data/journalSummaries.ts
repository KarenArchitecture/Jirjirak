export interface JournalSummary {
  id: string;
  slug: string;
  category: 'DESIGN' | 'BUILD' | 'GROW' | 'EXPERIMENT';
  categoryLabelEn: string;
  categoryLabelFa: string;
  titleEn: string;
  titleFa: string;
  excerptEn: string;
  excerptFa: string;
  readTimeEn: string;
  readTimeFa: string;
  dateEn: string;
  dateFa: string;
  featured?: boolean;
  image: string;
  author: {
    nameEn: string;
    nameFa: string;
    roleEn: string;
    roleFa: string;
    avatar: string;
  };
  tagsEn: string[];
  tagsFa: string[];
}

export const JOURNAL_SUMMARIES: JournalSummary[] = [
  {
    id: '1',
    slug: 'why-we-killed-our-first-idea',
    category: 'DESIGN',
    categoryLabelEn: 'Design',
    categoryLabelFa: 'طراحی',
    titleEn: 'Why we killed our first idea',
    titleFa: 'چرا اولین ایده خود را کنار گذاشتیم؟',
    excerptEn: 'How letting go of months of polished work opened the door to something truly authentic, lightweight, and meaningful.',
    excerptFa: 'چگونه دل کندن از ماه‌ها کار پولیش‌شده اما کم‌اثر، راه را برای محصولی اصیل، چابک و واقعی باز کرد.',
    readTimeEn: '8 min read',
    readTimeFa: '۸ دقیقه مطالعه',
    dateEn: 'October 12, 2026',
    dateFa: '۲۱ مهر ۱۴۰۵',
    featured: true,
    image: '/assets/images/journal/killed-idea.webp',
    author: {
      nameEn: 'Abdollah',
      nameFa: 'عبدالله',
      roleEn: 'Lead Software Architect',
      roleFa: 'معمار ارشد نرم‌افزار',
      avatar: '/assets/images/team/abdollah.webp',
    },
    tagsEn: ['Product Strategy', 'UX Philosophy', 'Lessons', 'Design Thinking'],
    tagsFa: ['استراتژی محصول', 'فلسفه تجربه کاربری', 'درس‌های مسیر', 'تفکر طراحی'],
  },
  {
    id: '2',
    slug: 'the-power-of-good-constraints',
    category: 'BUILD',
    categoryLabelEn: 'Build',
    categoryLabelFa: 'توسعه',
    titleEn: 'The power of good constraints',
    titleFa: 'قدرت محدودیت‌های درست و هدفمند',
    excerptEn: 'Why infinite possibilities lead to creative paralysis, and how voluntary boundaries foster engineering elegance.',
    excerptFa: 'چرا آزادی بی‌نهایت سرچشمه سردرگمی است و چگونه محدودیت‌های خودخواسته باعث نبوغ مهندسی و سرعت اجرایی می‌شوند.',
    readTimeEn: '6 min read',
    readTimeFa: '۶ دقیقه مطالعه',
    dateEn: 'September 28, 2026',
    dateFa: '۶ مهر ۱۴۰۵',
    featured: false,
    image: '/assets/images/journal/constraints.webp',
    author: {
      nameEn: 'Rouhollah',
      nameFa: 'روح‌الله',
      roleEn: 'Creative Director',
      roleFa: 'مدیر هنری و خلاقیت',
      avatar: '/assets/images/team/rouhollah.webp',
    },
    tagsEn: ['Engineering', 'Architecture', 'Performance', 'Minimalism'],
    tagsFa: ['مهندسی نرم‌افزار', 'معماری سیستم', 'عملکرد بالا', 'مینیمالیسم'],
  },
  {
    id: '3',
    slug: 'seo-is-not-a-tactic',
    category: 'GROW',
    categoryLabelEn: 'Grow',
    categoryLabelFa: 'رشد',
    titleEn: "SEO is not a tactic, it's a mindset",
    titleFa: 'سئو یک ترفند نیست، یک طرز فکر است',
    excerptEn: 'Why treating search as an afterthought breaks modern brands, and how architectural relevance compounds organic reach over years.',
    excerptFa: 'چرا نگاه ابزاری به سئو به هویت برند لطمه می‌زند و چگونه درهم‌تنیدگی معماری محتوا با کد باعث رشد ارگانیک تصاعدی می‌شود.',
    readTimeEn: '9 min read',
    readTimeFa: '۹ دقیقه مطالعه',
    dateEn: 'September 15, 2026',
    dateFa: '۲۴ شهریور ۱۴۰۵',
    featured: false,
    image: '/assets/images/journal/seo-growth.webp',
    author: {
      nameEn: 'Sina',
      nameFa: 'سینا',
      roleEn: 'Brand & Spatial Designer',
      roleFa: 'طراح هویت برند و سیستم‌های بصری',
      avatar: '/assets/images/team/sina.webp',
    },
    tagsEn: ['Organic Growth', 'Semantic Web', 'Search Architecture', 'Content Strategy'],
    tagsFa: ['رشد ارگانیک', 'وب معنایی', 'معماری جستجو', 'استراتژی محتوا'],
  },
  {
    id: '4',
    slug: 'what-we-learned-from-building-a-game',
    category: 'EXPERIMENT',
    categoryLabelEn: 'Experiment',
    categoryLabelFa: 'تجربه',
    titleEn: 'What we learned from building a game',
    titleFa: 'آنچه از ساخت یک بازی دیجیتال آموختیم',
    excerptEn: 'Translating game physics, tactile soundscapes, and game loop principles into interactive web architecture.',
    excerptFa: 'چگونه اصول فیزیک بازی، طراحی صدا و چرخه‌های گیم‌پلی به جذابیت نرم‌افزارهای تجاری و تجارب تعاملی وب جان می‌بخشند.',
    readTimeEn: '7 min read',
    readTimeFa: '۷ دقیقه مطالعه',
    dateEn: 'August 30, 2026',
    dateFa: '۸ شهریور ۱۴۰۵',
    featured: false,
    image: '/assets/images/journal/game-craft.webp',
    author: {
      nameEn: 'Abdollah',
      nameFa: 'عبدالله',
      roleEn: 'Lead Software Architect',
      roleFa: 'معمار ارشد نرم‌افزار',
      avatar: '/assets/images/team/abdollah.webp',
    },
    tagsEn: ['Game Design', 'Interactive Audio', 'Creative Coding', 'Playfulness'],
    tagsFa: ['طراحی بازی', 'صدای تعاملی', 'برنامه‌نویسی خلاق', 'روح سرگرمی'],
  },
];
