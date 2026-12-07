import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Building2,
  Calendar,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  CloudSun,
  Compass,
  Droplets,
  Heart,
  Home,
  Image as ImageIcon,
  Landmark,
  Mail,
  MapPin,
  Maximize2,
  Megaphone,
  Menu,
  Mountain,
  Phone,
  Play,
  Search,
  Send,
  Star,
  Waves,
  X,
} from 'lucide-react';
import { BrandLogo } from './components/BrandLogo';
import { InteractiveMap } from './components/InteractiveMap';
import { LearnView } from './components/LearnView';
import {
  DestinationModal,
  ExpandedMapModal,
  GalleryLightbox,
  NewsModal,
} from './components/Modals';
import { PlannerView } from './components/PlannerView';
import { SafeImage } from './components/SafeImage';
import {
  DEFAULT_PACKING_ITEMS,
  DESTINATIONS,
  FAQ_ITEMS,
  GALLERY_PHOTOS,
  IMAGES,
  NEWS_ITEMS,
  QUIZ_QUESTIONS,
  ROUTE_STOPS,
  SEASON_WEATHER,
  TOTAL_ROUTE_KM,
} from './data/khuvsgulData';
import type {
  EmblemType,
  NavSection,
  PackingItem,
  PlaceCategory,
  SeasonKey,
} from './types';

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

const PlaceEmblem: React.FC<{ type: EmblemType }> = ({ type }) => {
  switch (type) {
    case 'lake':
      return <Droplets className="w-5 h-5 text-[#0D62A8]" />;
    case 'mountain':
      return <Mountain className="w-5 h-5 text-[#1F7A45]" />;
    case 'history':
      return <Landmark className="w-5 h-5 text-[#0B4F8A]" />;
    case 'cave':
      return <Compass className="w-5 h-5 text-[#196339]" />;
    case 'river':
      return <Waves className="w-5 h-5 text-[#1677C5]" />;
    case 'city':
      return <Building2 className="w-5 h-5 text-[#0B4F8A]" />;
  }
};

const TOP_NAV_ITEMS: Array<{ id: NavSection; label: string }> = [
  { id: 'home', label: 'Нүүр' },
  { id: 'route', label: 'Аяллын маршрут' },
  { id: 'places', label: 'Үзэх газрууд' },
  { id: 'gallery', label: 'Галерей' },
  { id: 'contact', label: 'Холбоо барих' },
];

const SIDEBAR_ITEMS: Array<{
  id: NavSection;
  label: string;
  icon: React.FC<{ className?: string }>;
}> = [
  { id: 'home', label: 'Нүүр', icon: Home },
  { id: 'route', label: 'Аяллын маршрут', icon: Compass },
  { id: 'places', label: 'Үзэх газрууд', icon: MapPin },
  { id: 'gallery', label: 'Галерей', icon: ImageIcon },
  { id: 'program', label: 'Хөтөлбөр', icon: Calendar },
  { id: 'learn', label: 'Танин мэдэхүй', icon: BookOpen },
  { id: 'contact', label: 'Холбоо барих', icon: Mail },
];

const PLACE_FILTER_OPTIONS: Array<{ key: PlaceCategory; label: string }> = [
  { key: 'all', label: 'Бүгд' },
  { key: 'saved', label: 'Хадгалсан' },
  { key: 'lake', label: 'Нуур' },
  { key: 'mountain', label: 'Уул нуруу' },
  { key: 'history', label: 'Түүх, соёл' },
  { key: 'cave', label: 'Агуй' },
  { key: 'river', label: 'Гол мөрөн' },
  { key: 'city', label: 'Хот' },
];

export default function App() {
  const [section, setSection] = useState<NavSection>('home');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Interactive route & map state
  const [activeStep, setActiveStep] = useState<number>(3);
  const [expandedStep, setExpandedStep] = useState<number>(1);
  const [visitedSteps, setVisitedSteps] = useState<number[]>(() =>
    readStorage<number[]>('khv_visited_steps', [1])
  );

  // Places & Notes state
  const [placeFilter, setPlaceFilter] = useState<PlaceCategory>('all');
  const [placeSearch, setPlaceSearch] = useState('');
  const [savedPlaceIds, setSavedPlaceIds] = useState<string[]>(() =>
    readStorage<string[]>('khv_saved_places', ['khuvsgul-lake'])
  );
  const [studentNotes, setStudentNotes] = useState<Record<string, string>>(() =>
    readStorage<Record<string, string>>('khv_notes', {})
  );

  // Gallery state
  const [galleryFilter, setGalleryFilter] = useState<
    'all' | Exclude<PlaceCategory, 'all' | 'saved'>
  >('all');
  const [likedPhotoIds, setLikedPhotoIds] = useState<string[]>(() =>
    readStorage<string[]>('khv_liked_photos', [])
  );
  const [lightboxPhotoId, setLightboxPhotoId] = useState<string | null>(null);

  // Packing checklist state
  const [customPacking, setCustomPacking] = useState<PackingItem[]>(() =>
    readStorage<PackingItem[]>('khv_custom_packing', [])
  );
  const [checkedPackingIds, setCheckedPackingIds] = useState<string[]>(() =>
    readStorage<string[]>('khv_checked_packing', ['pk-1', 'pk-6', 'pk-13'])
  );

  // Learn / Quiz state
  const [bestQuizScore, setBestQuizScore] = useState<number | null>(() =>
    readStorage<number | null>('khv_quiz_best', null)
  );
  const [ecoPledged, setEcoPledged] = useState<boolean>(() =>
    readStorage<boolean>('khv_eco_pledge', false)
  );

  // Right sidebar weather state
  const [season, setSeason] = useState<SeasonKey>('summer');

  // Modals state
  const [modalPlaceId, setModalPlaceId] = useState<string | null>(null);
  const [newsModalId, setNewsModalId] = useState<string | null>(null);
  const [mapExpanded, setMapExpanded] = useState(false);

  // Contact / Registration form state
  const [formRole, setFormRole] = useState<'Сурагч' | 'Багш' | 'Эцэг эх'>('Сурагч');
  const [formName, setFormName] = useState('');
  const [formSchool, setFormSchool] = useState('');
  const [formContact, setFormContact] = useState('');
  const [formMonth, setFormMonth] = useState('2026 оны 6-р сар');
  const [formMessage, setFormMessage] = useState('');
  const [submittedTicket, setSubmittedTicket] = useState<{
    code: string;
    name: string;
    role: string;
    month: string;
  } | null>(null);
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);

  // Persist user progress in localStorage
  useEffect(() => {
    window.localStorage.setItem('khv_visited_steps', JSON.stringify(visitedSteps));
  }, [visitedSteps]);
  useEffect(() => {
    window.localStorage.setItem('khv_saved_places', JSON.stringify(savedPlaceIds));
  }, [savedPlaceIds]);
  useEffect(() => {
    window.localStorage.setItem('khv_notes', JSON.stringify(studentNotes));
  }, [studentNotes]);
  useEffect(() => {
    window.localStorage.setItem('khv_liked_photos', JSON.stringify(likedPhotoIds));
  }, [likedPhotoIds]);
  useEffect(() => {
    window.localStorage.setItem('khv_custom_packing', JSON.stringify(customPacking));
  }, [customPacking]);
  useEffect(() => {
    window.localStorage.setItem('khv_checked_packing', JSON.stringify(checkedPackingIds));
  }, [checkedPackingIds]);
  useEffect(() => {
    window.localStorage.setItem('khv_quiz_best', JSON.stringify(bestQuizScore));
  }, [bestQuizScore]);
  useEffect(() => {
    window.localStorage.setItem('khv_eco_pledge', JSON.stringify(ecoPledged));
  }, [ecoPledged]);

  const allPackingItems = useMemo(
    () => [...DEFAULT_PACKING_ITEMS, ...customPacking],
    [customPacking]
  );

  const packedPercent = useMemo(() => {
    if (allPackingItems.length === 0) return 0;
    const count = allPackingItems.filter((i) =>
      checkedPackingIds.includes(i.id)
    ).length;
    return Math.round((count / allPackingItems.length) * 100);
  }, [allPackingItems, checkedPackingIds]);

  const featuredDestinations = useMemo(
    () => DESTINATIONS.filter((d) => d.featuredOnHome),
    []
  );

  const filteredDestinations = useMemo(() => {
    const q = placeSearch.trim().toLowerCase();
    return DESTINATIONS.filter((d) => {
      if (placeFilter === 'saved' && !savedPlaceIds.includes(d.id)) return false;
      if (
        placeFilter !== 'all' &&
        placeFilter !== 'saved' &&
        d.category !== placeFilter
      ) {
        return false;
      }
      if (!q) return true;
      return (
        d.name.toLowerCase().includes(q) ||
        d.soum.toLowerCase().includes(q) ||
        d.shortDesc.toLowerCase().includes(q) ||
        d.categoryLabel.toLowerCase().includes(q)
      );
    });
  }, [placeFilter, placeSearch, savedPlaceIds]);

  const filteredGallery = useMemo(() => {
    if (galleryFilter === 'all') return GALLERY_PHOTOS;
    return GALLERY_PHOTOS.filter((p) => p.category === galleryFilter);
  }, [galleryFilter]);

  const activeWeather =
    SEASON_WEATHER.find((w) => w.key === season) ?? SEASON_WEATHER[0];

  const activeModalPlace =
    DESTINATIONS.find((d) => d.id === modalPlaceId) ?? null;

  const navigateTo = (target: NavSection) => {
    setSection(target);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const toggleVisitedStep = (step: number) => {
    setVisitedSteps((prev) =>
      prev.includes(step) ? prev.filter((s) => s !== step) : [...prev, step]
    );
  };

  const toggleVisitedStepsGroup = (steps: number[]) => {
    setVisitedSteps((prev) => {
      const allMarked = steps.every((s) => prev.includes(s));
      if (allMarked) {
        return prev.filter((s) => !steps.includes(s));
      }
      return Array.from(new Set([...prev, ...steps]));
    });
  };

  const toggleSavePlace = (id: string) => {
    setSavedPlaceIds((prev) =>
      prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id]
    );
  };

  const toggleLikePhoto = (id: string) => {
    setLikedPhotoIds((prev) =>
      prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id]
    );
  };

  const handleMapSelectStep = (step: number) => {
    setActiveStep(step);
    setExpandedStep(step);
  };

  const handleSaveQuizScore = (score: number) => {
    setBestQuizScore((prev) => (prev === null ? score : Math.max(prev, score)));
  };

  const handleAddPackingItem = (
    name: string,
    category: PackingItem['category']
  ) => {
    const newItem: PackingItem = {
      id: `custom-${Date.now()}`,
      name,
      category,
      required: false,
      note: 'Таны нэмсэн',
    };
    setCustomPacking((prev) => [...prev, newItem]);
  };

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim() || !formContact.trim()) return;
    const code = `KHV-2026-${Math.floor(100 + Math.random() * 900)}`;
    setSubmittedTicket({
      code,
      name: formName.trim(),
      role: formRole,
      month: formMonth,
    });
    setFormName('');
    setFormSchool('');
    setFormContact('');
    setFormMessage('');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F2F6FA] text-[#10253A]">
      {/* =========================================================
          1. HEADER (Strict 3-zone Top Bar Contract)
      ========================================================= */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-slate-200">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Brand mark (single line, no subtext) */}
          <button
            type="button"
            onClick={() => navigateTo('home')}
            className="inline-flex items-center gap-2.5 text-left whitespace-nowrap shrink-0 cursor-pointer"
          >
            <BrandLogo size="sm" />
            <span className="font-display font-bold text-base sm:text-lg tracking-tight text-[#124729]">
              Хөвсгөл нуурын аялал
            </span>
          </button>

          {/* Zone 2: 5 clean single-line navigation links */}
          <nav
            className="hidden lg:flex items-center gap-6 text-sm font-medium text-slate-600"
            aria-label="Үндсэн цэс"
          >
            {TOP_NAV_ITEMS.map((item) => {
              const active = section === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigateTo(item.id)}
                  className={`py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer border-b-2 ${
                    active
                      ? 'text-[#0B4F8A] border-[#0D62A8] font-semibold'
                      : 'text-slate-600 border-transparent hover:text-[#0B4F8A] hover:border-slate-300'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 primary CTA (+ mobile menu trigger) */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => navigateTo('program')}
              className="hidden sm:inline-flex items-center px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-[#0D62A8] hover:bg-[#0B4F8A] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Аялал төлөвлөх
            </button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((o) => !o)}
              aria-label="Цэс нээх"
              className="lg:hidden p-2 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              {mobileMenuOpen ? (
                <X className="w-5 h-5" />
              ) : (
                <Menu className="w-5 h-5" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile navigation drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden bg-white border-t border-slate-200 px-4 py-3 space-y-1">
            {SIDEBAR_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = section === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigateTo(item.id)}
                  className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium cursor-pointer ${
                    active
                      ? 'bg-[#1F7A45] text-white'
                      : 'text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <span className="inline-flex items-center gap-2.5">
                    <Icon className="w-4 h-4" />
                    {item.label}
                  </span>
                  <ChevronRight className="w-4 h-4 opacity-70" />
                </button>
              );
            })}
          </div>
        )}
      </header>

      {/* =========================================================
          2. MAIN PORTAL GRID (Template layout: Left+Content & Right Sidebar)
      ========================================================= */}
      <main className="flex-1 max-w-[1320px] w-full mx-auto px-4 sm:px-6 py-5 sm:py-6">
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          {/* LEFT + CENTER AREA (9 columns on xl) */}
          <div className="xl:col-span-9 space-y-6 min-w-0">
            {/* HERO BANNER (full emphasis on Home, compact banner option elsewhere) */}
            {section === 'home' ? (
              <section className="relative rounded-xl overflow-hidden border border-slate-200 bg-[#083963] min-h-[300px] sm:min-h-[350px] flex items-end">
                <SafeImage
                  src={IMAGES.khuvsgulHero}
                  alt="Хөвсгөл нуур ба Хорьдол Сарьдагийн цаст оргилууд"
                  fallbackTitle="Хөвсгөл нуурын байгаль"
                  className="absolute inset-0 w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-[#072B49]/88 via-[#083963]/55 to-[#083963]/15" />
                <div className="relative z-10 p-6 sm:p-9 max-w-2xl text-white">
                  <p className="text-xs sm:text-sm font-medium text-sky-100 mb-2">
                    Миний эх орон – Хөвсгөл тойрон · Сургалтын аялал
                  </p>
                  <h1 className="text-2xl sm:text-4xl font-bold leading-tight tracking-tight">
                    Хөвсгөл нуурын үзэсгэлэнт байгалиар аялъя
                  </h1>
                  <p className="text-sm sm:text-base text-slate-100/95 mt-3 leading-relaxed max-w-xl">
                    Мөрөн хотоос эхэлж, нуур, уул, агуй, голын үзэсгэлэнгээр
                    аялах 7 алхамт маршрут
                  </p>
                  <div className="mt-5 flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => navigateTo('route')}
                      className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-lg bg-[#0D62A8] hover:bg-[#1677C5] text-white transition-colors cursor-pointer whitespace-nowrap"
                    >
                      Маршрут үзэх
                      <ArrowRight className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setMapExpanded(true)}
                      className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-lg bg-white/15 hover:bg-white/25 backdrop-blur-xs text-white border border-white/30 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <Play className="w-3.5 h-3.5" />
                      Газрын зургаар тоглуулах
                    </button>
                  </div>
                </div>
              </section>
            ) : (
              <section className="relative rounded-xl overflow-hidden border border-slate-200 bg-[#083963] px-6 py-5 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <SafeImage
                  src={IMAGES.khuvsgulHero}
                  alt="Хөвсгөл нуур"
                  className="absolute inset-0 w-full h-full object-cover opacity-35"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-[#083963]/95 via-[#0B4F8A]/80 to-[#124729]/75" />
                <div className="relative z-10">
                  <p className="text-xs text-sky-100/90">
                    Миний эх орон – Хөвсгөл тойрон
                  </p>
                  <h1 className="text-xl sm:text-2xl font-bold mt-0.5">
                    {SIDEBAR_ITEMS.find((i) => i.id === section)?.label}
                  </h1>
                </div>
                <button
                  type="button"
                  onClick={() => navigateTo('home')}
                  className="relative z-10 text-xs font-semibold text-white/95 hover:text-white underline underline-offset-4 self-start sm:self-auto cursor-pointer whitespace-nowrap"
                >
                  ← Нүүр хуудас руу буцах
                </button>
              </section>
            )}

            {/* INNER SPLIT: LEFT SIDEBAR + CENTER CONTENT (matching mockup) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* SIDEBAR LEFT («Аяллын цэс») */}
              <aside
                className="hidden lg:block lg:col-span-3 sticky top-20"
                aria-label="Аяллын хажуу цэс"
              >
                <div className="rounded-xl overflow-hidden border border-slate-200 bg-white">
                  <div className="bg-[#1F7A45] text-white px-4 py-3 font-display font-semibold text-sm">
                    Аяллын цэс
                  </div>
                  <nav className="p-1.5 space-y-0.5">
                    {SIDEBAR_ITEMS.map((item) => {
                      const Icon = item.icon;
                      const active = section === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => navigateTo(item.id)}
                          className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#1F7A45] text-white'
                              : 'text-[#1E3A2F] hover:bg-[#F1F8F4] hover:text-[#124729]'
                          }`}
                        >
                          <span className="inline-flex items-center gap-2.5 truncate">
                            <Icon
                              className={`w-4 h-4 shrink-0 ${
                                active ? 'text-white' : 'text-[#1F7A45]'
                              }`}
                            />
                            <span className="truncate">{item.label}</span>
                          </span>
                          <ChevronRight
                            className={`w-4 h-4 shrink-0 ${
                              active ? 'text-white' : 'text-slate-400'
                            }`}
                          />
                        </button>
                      );
                    })}
                  </nav>
                </div>
              </aside>

              {/* CENTER CONTENT AREA */}
              <div className="lg:col-span-9 min-w-0 space-y-6">
                {/* ==================== SECTION: HOME ==================== */}
                {section === 'home' && (
                  <>
                    {/* Featured Highlights matching mockup */}
                    <section className="space-y-4">
                      <div className="flex items-center gap-2.5">
                        <Star className="w-5 h-5 text-[#1F7A45] fill-[#1F7A45] shrink-0" />
                        <h2 className="text-lg sm:text-xl font-bold text-[#124729] whitespace-nowrap">
                          Аяллын онцлох газрууд
                        </h2>
                        <div className="h-px bg-[#1F7A45]/30 flex-1" />
                      </div>
                      <p className="text-sm text-slate-600">
                        Хөвсгөл аймгийн үзэсгэлэнт байгаль, түүхийн өвөөр аялахад
                        тохиромжтой маршрутын онцлох 3 газар.
                      </p>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        {featuredDestinations.map((place) => {
                          const isSaved = savedPlaceIds.includes(place.id);
                          return (
                            <article
                              key={place.id}
                              className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col group"
                            >
                              <div className="relative aspect-[4/3] bg-slate-100 overflow-hidden">
                                <SafeImage
                                  src={place.image}
                                  alt={place.imageAlt}
                                  fallbackTitle={place.name}
                                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                                />
                                <button
                                  type="button"
                                  onClick={() => toggleSavePlace(place.id)}
                                  aria-label={`${place.name} хадгалах`}
                                  className="absolute top-2.5 right-2.5 w-8 h-8 rounded-lg bg-white/90 hover:bg-white text-slate-700 flex items-center justify-center cursor-pointer"
                                >
                                  <Heart
                                    className={`w-4 h-4 ${
                                      isSaved
                                        ? 'fill-rose-600 text-rose-600'
                                        : ''
                                    }`}
                                  />
                                </button>
                              </div>

                              {/* Overlapping circular emblem motif from mockup */}
                              <div className="flex justify-center -mt-6 relative z-10">
                                <div className="w-12 h-12 rounded-full bg-white border border-slate-200 flex items-center justify-center shadow-xs">
                                  <PlaceEmblem type={place.emblem} />
                                </div>
                              </div>

                              <div className="px-4 pt-2.5 pb-4 flex-1 flex flex-col">
                                <h3 className="text-base font-bold text-[#10253A]">
                                  {place.name}
                                </h3>
                                <p className="text-xs text-slate-500 mt-0.5">
                                  {place.soum} · {place.stepNumbers[0]}-р алхам
                                </p>
                                <p className="text-sm text-slate-600 mt-2 leading-relaxed flex-1">
                                  {place.shortDesc}
                                </p>
                                <button
                                  type="button"
                                  onClick={() => setModalPlaceId(place.id)}
                                  className="mt-3.5 inline-flex items-center gap-1 text-sm font-semibold text-[#0D62A8] hover:text-[#083963] cursor-pointer self-start"
                                >
                                  Дэлгэрэнгүй
                                  <ArrowRight className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </article>
                          );
                        })}
                      </div>
                    </section>

                    {/* 4-column quantitative trip overview strip */}
                    <section className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-white border border-slate-200 rounded-xl p-4 sm:p-5">
                      <div>
                        <p className="text-xs text-slate-500">Нийт маршрут</p>
                        <p className="text-xl font-bold font-mono tabular-nums text-[#083963] mt-0.5">
                          {TOTAL_ROUTE_KM} км
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-slate-500">Үндсэн алхам</p>
                        <p className="text-xl font-bold font-mono tabular-nums text-[#1F7A45] mt-0.5">
                          7 цэг
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-slate-500">Нуурын гүн</p>
                        <p className="text-xl font-bold font-mono tabular-nums text-[#083963] mt-0.5">
                          262 м
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-slate-500">Ноён оргил</p>
                        <p className="text-xl font-bold font-mono tabular-nums text-[#1F7A45] mt-0.5">
                          3,093 м
                        </p>
                      </div>
                    </section>

                    {/* Quick 7-step route preview */}
                    <section className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
                        <div>
                          <h2 className="text-base sm:text-lg font-bold text-[#10253A]">
                            7 алхамт аяллын төлөвлөгөө
                          </h2>
                          <p className="text-xs text-slate-500 mt-0.5">
                            Дараах цэг дээр дарж газрын зураг дээрх байрлалыг харна уу.
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => navigateTo('route')}
                          className="text-xs sm:text-sm font-semibold text-[#0D62A8] hover:underline cursor-pointer"
                        >
                          Бүрэн маршрут →
                        </button>
                      </div>

                      <ol className="divide-y divide-slate-100">
                        {ROUTE_STOPS.map((stop) => {
                          const isVisited = visitedSteps.includes(stop.step);
                          const isSelected = activeStep === stop.step;
                          return (
                            <li key={stop.id} className="py-2.5">
                              <button
                                type="button"
                                onClick={() => handleMapSelectStep(stop.step)}
                                className={`w-full flex items-center justify-between gap-3 text-left rounded-lg px-2.5 py-1.5 transition-colors cursor-pointer ${
                                  isSelected
                                    ? 'bg-[#E6F1FA] text-[#083963]'
                                    : 'hover:bg-slate-50'
                                }`}
                              >
                                <div className="flex items-center gap-3 min-w-0">
                                  <span
                                    className={`w-6 h-6 rounded-full text-xs font-bold font-mono tabular-nums flex items-center justify-center shrink-0 ${
                                      isVisited
                                        ? 'bg-[#1F7A45] text-white'
                                        : isSelected
                                        ? 'bg-[#083963] text-white'
                                        : 'bg-slate-100 text-slate-700'
                                    }`}
                                  >
                                    {stop.step}
                                  </span>
                                  <span className="text-sm font-medium truncate">
                                    {stop.routeStatement}
                                  </span>
                                </div>
                                <span className="text-xs text-slate-500 font-mono tabular-nums shrink-0 hidden sm:inline">
                                  {stop.distanceFromPrevKm > 0
                                    ? `+${stop.distanceFromPrevKm} км`
                                    : 'Эхлэл'}
                                </span>
                              </button>
                            </li>
                          );
                        })}
                      </ol>
                    </section>

                    {/* Interactive student & teacher tools strip */}
                    <section className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="bg-[#F1F8F4] border border-[#1F7A45]/25 rounded-xl p-5 flex flex-col justify-between">
                        <div>
                          <p className="text-xs font-semibold text-[#1F7A45]">
                            Интерактив бэлтгэл
                          </p>
                          <h3 className="text-base font-bold text-[#124729] mt-1">
                            Цүнхний жагсаалт ба төсөв
                          </h3>
                          <p className="text-sm text-slate-700 mt-1.5 leading-relaxed">
                            Юу авч явахаа тэмдэглэж, анги хамт олны аяллын ойролцоо зардлыг шууд тооцоолоорой.
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => navigateTo('program')}
                          className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-[#196339] hover:text-[#124729] cursor-pointer self-start"
                        >
                          Хөтөлбөр нээх <ArrowRight className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="bg-[#F2F7FC] border border-[#0D62A8]/25 rounded-xl p-5 flex flex-col justify-between">
                        <div>
                          <p className="text-xs font-semibold text-[#0D62A8]">
                            Сурагчдын сорил
                          </p>
                          <h3 className="text-base font-bold text-[#083963] mt-1">
                            Хөвсгөлийн мэдлэгээ шалгая
                          </h3>
                          <p className="text-sm text-slate-700 mt-1.5 leading-relaxed">
                            8 асуулттай танин мэдэхүйн сорилыг бөглөж, өөрийн нэртэй дижитал батламж аваарай.
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => navigateTo('learn')}
                          className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-[#0B4F8A] hover:text-[#083963] cursor-pointer self-start"
                        >
                          Сорил эхлүүлэх <ArrowRight className="w-4 h-4" />
                        </button>
                      </div>
                    </section>
                  </>
                )}

                {/* ==================== SECTION: ROUTE (7 STEPS) ==================== */}
                {section === 'route' && (
                  <section className="space-y-5">
                    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-3 border-b border-[#1F7A45]/25">
                      <div>
                        <h2 className="text-xl sm:text-2xl font-bold text-[#10253A]">
                          Аяллын чиглэл: Хөвсгөл аймгийн аялал
                        </h2>
                        <p className="text-sm text-slate-600 mt-1">
                          Мөрөн хотоос гараад буцаж ирэх нийт{' '}
                          <span className="font-mono tabular-nums font-semibold text-[#083963]">
                            {TOTAL_ROUTE_KM} км
                          </span>{' '}
                          урттай 7 алхамт тойрон маршрут.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setMapExpanded(true)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg bg-[#0D62A8] text-white hover:bg-[#0B4F8A] cursor-pointer self-start sm:self-auto whitespace-nowrap"
                      >
                        <Play className="w-3.5 h-3.5" />
                        Симулятор тоглуулах
                      </button>
                    </div>

                    {/* Progress bar */}
                    <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="flex-1">
                        <div className="flex justify-between text-xs mb-1.5">
                          <span className="font-semibold text-[#10253A]">
                            Аяллын явц (очсон цэгээ тэмдэглэнэ үү)
                          </span>
                          <span className="font-mono tabular-nums font-semibold text-[#1F7A45]">
                            {visitedSteps.length} / 7 алхам
                          </span>
                        </div>
                        <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-[#1F7A45] transition-all duration-300"
                            style={{
                              width: `${(visitedSteps.length / ROUTE_STOPS.length) * 100}%`,
                            }}
                          />
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0 text-xs">
                        <button
                          type="button"
                          onClick={() =>
                            setVisitedSteps(ROUTE_STOPS.map((s) => s.step))
                          }
                          className="px-2.5 py-1.5 rounded-md border border-slate-200 text-slate-700 hover:bg-slate-50 cursor-pointer"
                        >
                          Бүгдийг
                        </button>
                        <button
                          type="button"
                          onClick={() => setVisitedSteps([])}
                          className="px-2.5 py-1.5 rounded-md border border-slate-200 text-slate-600 hover:bg-slate-50 cursor-pointer"
                        >
                          Цэвэрлэх
                        </button>
                      </div>
                    </div>

                    {/* 7-step ordered interactive list */}
                    <ol className="space-y-3">
                      {ROUTE_STOPS.map((stop) => {
                        const isVisited = visitedSteps.includes(stop.step);
                        const isOpen = expandedStep === stop.step;
                        const isSelectedOnMap = activeStep === stop.step;
                        const linkedPlace = DESTINATIONS.find(
                          (d) => d.id === stop.placeId
                        );

                        return (
                          <li
                            key={stop.id}
                            className={`bg-white rounded-xl border transition-colors ${
                              isSelectedOnMap
                                ? 'border-[#0D62A8]'
                                : 'border-slate-200'
                            }`}
                          >
                            <div className="p-4 sm:p-5 flex items-start gap-3.5">
                              {/* Number circle */}
                              <button
                                type="button"
                                onClick={() => toggleVisitedStep(stop.step)}
                                aria-label={`${stop.step}-р алхмыг очсоноор тэмдэглэх`}
                                title={
                                  isVisited
                                    ? 'Очсон гэж тэмдэглэсэн'
                                    : 'Очсоноор тэмдэглэх'
                                }
                                className={`w-9 h-9 rounded-full font-display font-bold text-sm flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
                                  isVisited
                                    ? 'bg-[#1F7A45] text-white'
                                    : 'bg-[#E6F1FA] text-[#083963] hover:bg-[#0D62A8] hover:text-white'
                                }`}
                              >
                                {isVisited ? (
                                  <CheckCircle2 className="w-5 h-5" />
                                ) : (
                                  stop.step
                                )}
                              </button>

                              {/* Header body */}
                              <div className="flex-1 min-w-0">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setActiveStep(stop.step);
                                    setExpandedStep(isOpen ? 0 : stop.step);
                                  }}
                                  className="w-full text-left flex items-start justify-between gap-2 cursor-pointer"
                                >
                                  <div>
                                    <p className="text-xs text-slate-500">
                                      {stop.dayLabel} · {stop.soum}
                                      {stop.distanceFromPrevKm > 0
                                        ? ` · +${stop.distanceFromPrevKm} км (${stop.driveDuration})`
                                        : ' · Гарааны цэг'}
                                    </p>
                                    <h3 className="text-base sm:text-lg font-bold text-[#10253A] mt-0.5">
                                      {stop.step}. {stop.routeStatement}
                                    </h3>
                                  </div>
                                  <ChevronDown
                                    className={`w-5 h-5 text-slate-400 shrink-0 mt-1 transition-transform ${
                                      isOpen ? 'rotate-180 text-[#0D62A8]' : ''
                                    }`}
                                  />
                                </button>

                                {isOpen && (
                                  <div className="mt-4 pt-4 border-t border-slate-100 space-y-4">
                                    <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
                                      {linkedPlace && (
                                        <div className="md:col-span-4 aspect-[4/3] rounded-lg overflow-hidden bg-slate-100">
                                          <SafeImage
                                            src={linkedPlace.image}
                                            alt={linkedPlace.imageAlt}
                                            className="w-full h-full object-cover"
                                          />
                                        </div>
                                      )}
                                      <div className="md:col-span-8 space-y-3 text-sm">
                                        <p className="text-slate-700 leading-relaxed">
                                          {stop.summary}
                                        </p>
                                        <div className="grid grid-cols-2 gap-2 text-xs text-slate-600">
                                          <div>
                                            <span className="text-slate-400 block">
                                              Далайн түвшнээс
                                            </span>
                                            <span className="font-mono tabular-nums font-semibold text-[#10253A]">
                                              {stop.elevationM.toLocaleString()} м
                                            </span>
                                          </div>
                                          <div>
                                            <span className="text-slate-400 block">
                                              Зам, тээвэр
                                            </span>
                                            <span className="font-medium text-[#10253A]">
                                              {stop.transport}
                                            </span>
                                          </div>
                                        </div>
                                      </div>
                                    </div>

                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                                      <div className="bg-[#F2F7FC] border border-[#0D62A8]/15 rounded-lg p-3.5">
                                        <p className="font-bold text-[#083963] mb-1">
                                          Сурагчийн даалгавар
                                        </p>
                                        <p className="text-slate-700 leading-relaxed">
                                          {stop.studentTask}
                                        </p>
                                      </div>
                                      <div className="bg-[#F1F8F4] border border-[#1F7A45]/15 rounded-lg p-3.5">
                                        <p className="font-bold text-[#124729] mb-1">
                                          Багшийн зөвлөмж
                                        </p>
                                        <p className="text-slate-700 leading-relaxed">
                                          {stop.teacherNote}
                                        </p>
                                      </div>
                                    </div>

                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                      <button
                                        type="button"
                                        onClick={() => toggleVisitedStep(stop.step)}
                                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border cursor-pointer ${
                                          isVisited
                                            ? 'bg-[#E4F3EA] border-[#1F7A45]/40 text-[#124729]'
                                            : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                                        }`}
                                      >
                                        <CheckCircle2 className="w-3.5 h-3.5" />
                                        {isVisited
                                          ? 'Очсон гэж тэмдэглэсэн'
                                          : 'Очсоноор тэмдэглэх'}
                                      </button>
                                      {linkedPlace && (
                                        <button
                                          type="button"
                                          onClick={() =>
                                            setModalPlaceId(linkedPlace.id)
                                          }
                                          className="inline-flex items-center gap-1 text-xs font-semibold text-[#0D62A8] hover:underline cursor-pointer"
                                        >
                                          Дэлгэрэнгүй ба тэмдэглэл нээх →
                                        </button>
                                      )}
                                    </div>
                                  </div>
                                )}
                              </div>
                            </div>
                          </li>
                        );
                      })}
                    </ol>
                  </section>
                )}

                {/* ==================== SECTION: PLACES ==================== */}
                {section === 'places' && (
                  <section className="space-y-5">
                    <div className="pb-3 border-b border-[#1F7A45]/25">
                      <h2 className="text-xl sm:text-2xl font-bold text-[#10253A]">
                        Үзэх газруудын лавлах
                      </h2>
                      <p className="text-sm text-slate-600 mt-1">
                        Хөвсгөл нуур, уул нуруу, эртний хөшөө, агуй, голын талаарх дэлгэрэнгүй мэдээлэл ба ажиглалтын тэмдэглэл.
                      </p>
                    </div>

                    {/* Search & filter controls */}
                    <div className="flex flex-col sm:flex-row gap-3">
                      <div className="relative flex-1">
                        <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          value={placeSearch}
                          onChange={(e) => setPlaceSearch(e.target.value)}
                          placeholder="Газрын нэр, сум, онцлогоор хайх..."
                          className="w-full pl-9 pr-3.5 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:border-[#0D62A8]"
                        />
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      {PLACE_FILTER_OPTIONS.map((opt) => (
                        <button
                          key={opt.key}
                          type="button"
                          onClick={() => setPlaceFilter(opt.key)}
                          className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-colors cursor-pointer whitespace-nowrap ${
                            placeFilter === opt.key
                              ? 'bg-[#0D62A8] text-white border-[#0D62A8]'
                              : 'bg-white text-slate-600 border-slate-200 hover:border-[#0D62A8]/50'
                          }`}
                        >
                          {opt.label}
                          {opt.key === 'saved'
                            ? ` (${savedPlaceIds.length})`
                            : ''}
                        </button>
                      ))}
                    </div>

                    {filteredDestinations.length === 0 ? (
                      <div className="bg-white border border-slate-200 rounded-xl p-8 text-center text-sm text-slate-500">
                        Тохирох газар олдсонгүй. Шүүлтүүрээ өөрчилж үзнэ үү.
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        {filteredDestinations.map((place) => {
                          const isSaved = savedPlaceIds.includes(place.id);
                          const hasNote = Boolean(
                            studentNotes[place.id]?.trim()
                          );
                          return (
                            <article
                              key={place.id}
                              className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col group"
                            >
                              <div className="relative aspect-[16/10] bg-slate-100 overflow-hidden">
                                <SafeImage
                                  src={place.image}
                                  alt={place.imageAlt}
                                  fallbackTitle={place.name}
                                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                                />
                                <button
                                  type="button"
                                  onClick={() => toggleSavePlace(place.id)}
                                  aria-label={`${place.name} хадгалах`}
                                  className="absolute top-3 right-3 w-8 h-8 rounded-lg bg-white/90 hover:bg-white text-slate-700 flex items-center justify-center cursor-pointer"
                                >
                                  <Heart
                                    className={`w-4 h-4 ${
                                      isSaved
                                        ? 'fill-rose-600 text-rose-600'
                                        : ''
                                    }`}
                                  />
                                </button>
                              </div>

                              <div className="p-5 flex-1 flex flex-col">
                                <p className="text-xs text-slate-500">
                                  <span className="font-semibold text-[#1F7A45]">
                                    {place.categoryLabel}
                                  </span>
                                  <span className="mx-1.5">·</span>
                                  <span>{place.soum}</span>
                                  <span className="mx-1.5">·</span>
                                  <span className="font-mono tabular-nums">
                                    {place.elevationM.toLocaleString()} м
                                  </span>
                                </p>
                                <h3 className="text-lg font-bold text-[#10253A] mt-1">
                                  {place.name}
                                </h3>
                                <p className="text-sm text-slate-600 mt-1.5 leading-relaxed flex-1">
                                  {place.shortDesc}
                                </p>
                                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                                  <span className="text-slate-500 tabular-nums">
                                    {place.stepNumbers.join(', ')}-р алхам ·{' '}
                                    {place.difficulty}
                                    {hasNote ? ' · Тэмдэглэлтэй' : ''}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => setModalPlaceId(place.id)}
                                    className="inline-flex items-center gap-1 font-semibold text-[#0D62A8] hover:text-[#083963] cursor-pointer"
                                  >
                                    Дэлгэрэнгүй →
                                  </button>
                                </div>
                              </div>
                            </article>
                          );
                        })}
                      </div>
                    )}
                  </section>
                )}

                {/* ==================== SECTION: GALLERY ==================== */}
                {section === 'gallery' && (
                  <section className="space-y-5">
                    <div className="pb-3 border-b border-[#1F7A45]/25">
                      <h2 className="text-xl sm:text-2xl font-bold text-[#10253A]">
                        Гэрэл зургийн галерей
                      </h2>
                      <p className="text-sm text-slate-600 mt-1">
                        Хөвсгөл нуур, Хорьдол Сарьдаг, буган хөшөө, Даян дээрхийн агуй, Шишгэд голын зургууд. Томруулахын тулд зураг дээр дарна уу.
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      {[
                        { key: 'all', label: 'Бүх зураг' },
                        { key: 'lake', label: 'Нуур' },
                        { key: 'mountain', label: 'Уул' },
                        { key: 'history', label: 'Түүх' },
                        { key: 'cave', label: 'Агуй' },
                        { key: 'river', label: 'Гол' },
                        { key: 'city', label: 'Хот' },
                      ].map((item) => (
                        <button
                          key={item.key}
                          type="button"
                          onClick={() =>
                            setGalleryFilter(
                              item.key as
                                | 'all'
                                | Exclude<PlaceCategory, 'all' | 'saved'>
                            )
                          }
                          className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-colors cursor-pointer ${
                            galleryFilter === item.key
                              ? 'bg-[#1F7A45] text-white border-[#1F7A45]'
                              : 'bg-white text-slate-600 border-slate-200 hover:border-[#1F7A45]/50'
                          }`}
                        >
                          {item.label}
                        </button>
                      ))}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {filteredGallery.map((photo) => {
                        const isLiked = likedPhotoIds.includes(photo.id);
                        const likes = photo.defaultLikes + (isLiked ? 1 : 0);
                        return (
                          <figure
                            key={photo.id}
                            className="bg-white border border-slate-200 rounded-xl overflow-hidden group"
                          >
                            <button
                              type="button"
                              onClick={() => setLightboxPhotoId(photo.id)}
                              className="relative aspect-[4/3] w-full block overflow-hidden bg-slate-100 cursor-pointer"
                            >
                              <SafeImage
                                src={photo.image}
                                alt={photo.title}
                                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                              />
                              <span className="absolute bottom-2.5 right-2.5 w-8 h-8 rounded-lg bg-black/55 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                <Maximize2 className="w-4 h-4" />
                              </span>
                            </button>
                            <figcaption className="p-4 flex items-start justify-between gap-3">
                              <div className="min-w-0">
                                <p className="text-xs text-slate-500 truncate">
                                  {photo.location} · {photo.season}
                                </p>
                                <h3 className="text-sm font-bold text-[#10253A] mt-0.5">
                                  {photo.title}
                                </h3>
                                <p className="text-xs text-slate-600 mt-1 line-clamp-2">
                                  {photo.caption}
                                </p>
                              </div>
                              <button
                                type="button"
                                onClick={() => toggleLikePhoto(photo.id)}
                                aria-label="Таалагдлаа"
                                className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-xs font-medium tabular-nums shrink-0 cursor-pointer ${
                                  isLiked
                                    ? 'bg-rose-50 border-rose-200 text-rose-700'
                                    : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                                }`}
                              >
                                <Heart
                                  className={`w-3.5 h-3.5 ${
                                    isLiked ? 'fill-rose-600' : ''
                                  }`}
                                />
                                {likes}
                              </button>
                            </figcaption>
                          </figure>
                        );
                      })}
                    </div>
                  </section>
                )}

                {/* ==================== SECTION: PROGRAM (PLANNER) ==================== */}
                {section === 'program' && (
                  <PlannerView
                    packingItems={allPackingItems}
                    checkedPackingIds={checkedPackingIds}
                    onTogglePacking={(id) =>
                      setCheckedPackingIds((prev) =>
                        prev.includes(id)
                          ? prev.filter((x) => x !== id)
                          : [...prev, id]
                      )
                    }
                    onAddPackingItem={handleAddPackingItem}
                    onDeleteCustomItem={(id) => {
                      setCustomPacking((prev) => prev.filter((x) => x.id !== id));
                      setCheckedPackingIds((prev) =>
                        prev.filter((x) => x !== id)
                      );
                    }}
                    onResetPacking={() => setCheckedPackingIds([])}
                    onJumpToContact={(summary) => {
                      setFormMessage(summary);
                      navigateTo('contact');
                    }}
                  />
                )}

                {/* ==================== SECTION: LEARN (QUIZ & ECO) ==================== */}
                {section === 'learn' && (
                  <LearnView
                    bestQuizScore={bestQuizScore}
                    onSaveQuizScore={handleSaveQuizScore}
                    ecoPledged={ecoPledged}
                    onToggleEcoPledge={() => setEcoPledged((p) => !p)}
                  />
                )}

                {/* ==================== SECTION: CONTACT ==================== */}
                {section === 'contact' && (
                  <section className="space-y-6">
                    <div className="pb-3 border-b border-[#1F7A45]/25">
                      <h2 className="text-xl sm:text-2xl font-bold text-[#10253A]">
                        Холбоо барих ба аяллын бүртгэл
                      </h2>
                      <p className="text-sm text-slate-600 mt-1">
                        Анги, сургуулиараа бүртгүүлэх эсвэл зохион байгуулагч багш нараас асуух зүйлээ илгээнэ үү.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                      <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-5 sm:p-6">
                        {submittedTicket ? (
                          <div className="space-y-4 py-4 text-center">
                            <CheckCircle2 className="w-12 h-12 text-[#1F7A45] mx-auto" />
                            <h3 className="text-xl font-bold text-[#124729]">
                              Хүсэлт амжилттай бүртгэгдлээ!
                            </h3>
                            <p className="text-sm text-slate-600 max-w-md mx-auto leading-relaxed">
                              Баярлалаа,{' '}
                              <span className="font-semibold text-[#10253A]">
                                {submittedTicket.name}
                              </span>{' '}
                              ({submittedTicket.role}). Таны{' '}
                              <span className="font-medium">
                                {submittedTicket.month}
                              </span>
                              -ын аяллын хүсэлтийг хүлээн авлаа.
                            </p>
                            <p className="font-mono text-sm font-semibold text-[#083963] bg-[#F2F7FC] border border-[#0D62A8]/20 inline-block px-4 py-2 rounded-lg">
                              Бүртгэлийн дугаар: {submittedTicket.code}
                            </p>
                            <div>
                              <button
                                type="button"
                                onClick={() => setSubmittedTicket(null)}
                                className="px-4 py-2 text-xs font-semibold rounded-lg bg-[#0D62A8] text-white hover:bg-[#0B4F8A] cursor-pointer"
                              >
                                Шинэ хүсэлт илгээх
                              </button>
                            </div>
                          </div>
                        ) : (
                          <form onSubmit={handleContactSubmit} className="space-y-4">
                            <div>
                              <span className="block text-xs font-semibold text-slate-700 mb-1.5">
                                Таны ангилал
                              </span>
                              <div className="inline-flex gap-1 p-1 bg-slate-100 rounded-lg">
                                {(['Сурагч', 'Багш', 'Эцэг эх'] as const).map(
                                  (role) => (
                                    <button
                                      key={role}
                                      type="button"
                                      onClick={() => setFormRole(role)}
                                      className={`px-3.5 py-1.5 text-xs font-medium rounded-md cursor-pointer transition-colors ${
                                        formRole === role
                                          ? 'bg-white text-[#0B4F8A] shadow-xs'
                                          : 'text-slate-600 hover:text-slate-900'
                                      }`}
                                    >
                                      {role}
                                    </button>
                                  )
                                )}
                              </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                              <div>
                                <label
                                  htmlFor="f-name"
                                  className="block text-xs font-semibold text-slate-700 mb-1"
                                >
                                  Овог, нэр *
                                </label>
                                <input
                                  id="f-name"
                                  type="text"
                                  required
                                  value={formName}
                                  onChange={(e) => setFormName(e.target.value)}
                                  placeholder="Ж: Б. Тэмүүлэн"
                                  className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-200 focus:border-[#0D62A8]"
                                />
                              </div>
                              <div>
                                <label
                                  htmlFor="f-school"
                                  className="block text-xs font-semibold text-slate-700 mb-1"
                                >
                                  Сургууль, анги
                                </label>
                                <input
                                  id="f-school"
                                  type="text"
                                  value={formSchool}
                                  onChange={(e) => setFormSchool(e.target.value)}
                                  placeholder="Ж: Мөрөн 1-р сургууль, 10А"
                                  className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-200 focus:border-[#0D62A8]"
                                />
                              </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                              <div>
                                <label
                                  htmlFor="f-contact"
                                  className="block text-xs font-semibold text-slate-700 mb-1"
                                >
                                  Утас эсвэл имэйл *
                                </label>
                                <input
                                  id="f-contact"
                                  type="text"
                                  required
                                  value={formContact}
                                  onChange={(e) => setFormContact(e.target.value)}
                                  placeholder="9911-XXXX эсвэл имэйл"
                                  className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-200 focus:border-[#0D62A8]"
                                />
                              </div>
                              <div>
                                <label
                                  htmlFor="f-month"
                                  className="block text-xs font-semibold text-slate-700 mb-1"
                                >
                                  Төлөвлөж буй сар
                                </label>
                                <select
                                  id="f-month"
                                  value={formMonth}
                                  onChange={(e) => setFormMonth(e.target.value)}
                                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 bg-white"
                                >
                                  <option>2026 оны 6-р сар</option>
                                  <option>2026 оны 7-р сар</option>
                                  <option>2026 оны 8-р сар</option>
                                  <option>2026 оны 9-р сар (намар)</option>
                                </select>
                              </div>
                            </div>

                            <div>
                              <label
                                htmlFor="f-msg"
                                className="block text-xs font-semibold text-slate-700 mb-1"
                              >
                                Нэмэлт мэдээлэл, асуулт
                              </label>
                              <textarea
                                id="f-msg"
                                rows={3}
                                value={formMessage}
                                onChange={(e) => setFormMessage(e.target.value)}
                                placeholder="Оролцох хүний тоо, сонирхож буй маршрут эсвэл асуултаа бичнэ үү..."
                                className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-200 focus:border-[#0D62A8]"
                              />
                            </div>

                            <button
                              type="submit"
                              className="inline-flex items-center justify-center gap-2 w-full sm:w-auto px-5 py-2.5 text-sm font-semibold rounded-lg bg-[#1F7A45] text-white hover:bg-[#196339] transition-colors cursor-pointer"
                            >
                              <Send className="w-4 h-4" />
                              Хүсэлт илгээх
                            </button>
                          </form>
                        )}
                      </div>

                      <div className="lg:col-span-5 space-y-4">
                        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3 text-sm">
                          <h3 className="text-base font-bold text-[#083963]">
                            Зохицуулагчийн мэдээлэл
                          </h3>
                          <p className="flex items-center gap-2.5 text-slate-700">
                            <Phone className="w-4 h-4 text-[#1F7A45] shrink-0" />
                            <span className="font-mono tabular-nums">
                              9938-2244, 7038-4510
                            </span>
                          </p>
                          <p className="flex items-center gap-2.5 text-slate-700">
                            <Mail className="w-4 h-4 text-[#0D62A8] shrink-0" />
                            <span>info@khuvsgul-ayalal.edu.mn</span>
                          </p>
                          <p className="flex items-start gap-2.5 text-slate-700">
                            <MapPin className="w-4 h-4 text-[#1F7A45] shrink-0 mt-0.5" />
                            <span>
                              Хөвсгөл аймаг, Мөрөн сум, Боловсролын төвийн байр, 204 тоот
                            </span>
                          </p>
                        </div>

                        <div className="bg-[#F2F7FC] border border-[#0D62A8]/20 rounded-xl p-5 space-y-2 text-xs">
                          <h3 className="text-sm font-bold text-[#083963]">
                            Яаралтай тусламжийн дугаарууд
                          </h3>
                          <div className="grid grid-cols-2 gap-2 font-mono tabular-nums pt-1 text-slate-700">
                            <span>101 · Гал түймэр</span>
                            <span>102 · Цагдаа</span>
                            <span>103 · Түргэн тусламж</span>
                            <span>105 · Онцгой байдал</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* FAQ Accordion */}
                    <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-3">
                      <h3 className="text-base font-bold text-[#10253A]">
                        Түгээмэл асуулт, хариулт
                      </h3>
                      <div className="divide-y divide-slate-100">
                        {FAQ_ITEMS.map((item, idx) => {
                          const isOpen = openFaqIdx === idx;
                          return (
                            <div key={item.q} className="py-3">
                              <button
                                type="button"
                                onClick={() =>
                                  setOpenFaqIdx(isOpen ? null : idx)
                                }
                                className="w-full flex items-center justify-between gap-3 text-left text-sm font-semibold text-[#10253A] cursor-pointer"
                              >
                                <span>{item.q}</span>
                                <ChevronDown
                                  className={`w-4 h-4 text-slate-400 shrink-0 transition-transform ${
                                    isOpen ? 'rotate-180 text-[#0D62A8]' : ''
                                  }`}
                                />
                              </button>
                              {isOpen && (
                                <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                                  {item.a}
                                </p>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </section>
                )}
              </div>
            </div>
          </div>

          {/* =========================================================
              3. SIDEBAR RIGHT (Matches mockup template structure)
          ========================================================= */}
          <aside className="xl:col-span-3 space-y-5 xl:sticky xl:top-20">
            {/* Widget 1: Шинэ мэдээ (News card from mockup) */}
            <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-3.5">
              <div className="flex items-center gap-2 pb-2.5 border-b border-slate-100">
                <Megaphone className="w-4 h-4 text-[#0D62A8]" />
                <h2 className="font-display font-bold text-sm text-[#083963]">
                  Шинэ мэдээ
                </h2>
              </div>

              <div className="flex gap-3 items-start">
                <div className="w-20 h-16 rounded-lg overflow-hidden shrink-0 bg-slate-100">
                  <SafeImage
                    src={NEWS_ITEMS[0].image}
                    alt={NEWS_ITEMS[0].title}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="min-w-0">
                  <button
                    type="button"
                    onClick={() => setNewsModalId(NEWS_ITEMS[0].id)}
                    className="text-left text-xs font-bold text-[#0B4F8A] hover:underline leading-snug cursor-pointer"
                  >
                    {NEWS_ITEMS[0].title}
                  </button>
                  <p className="text-[11px] text-slate-600 mt-1 leading-relaxed line-clamp-2">
                    {NEWS_ITEMS[0].excerpt}
                  </p>
                </div>
              </div>

              <ul className="space-y-1.5 pt-2 border-t border-slate-100 text-xs">
                {NEWS_ITEMS.slice(1, 3).map((item) => (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => setNewsModalId(item.id)}
                      className="text-left text-slate-600 hover:text-[#0B4F8A] truncate block w-full cursor-pointer"
                    >
                      {item.date} · {item.title}
                    </button>
                  </li>
                ))}
              </ul>

              <button
                type="button"
                onClick={() => setNewsModalId(NEWS_ITEMS[0].id)}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#0D62A8] hover:text-[#083963] cursor-pointer"
              >
                Бүх мэдээ <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Widget 2: Маршрутын зураг (Interactive SVG Map from mockup) */}
            <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-3">
              <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-[#1F7A45]" />
                  <h2 className="font-display font-bold text-sm text-[#124729]">
                    Маршрутын зураг
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setMapExpanded(true)}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#0D62A8] hover:underline cursor-pointer"
                >
                  <Maximize2 className="w-3 h-3" />
                  Томруулах
                </button>
              </div>

              <InteractiveMap
                activeStep={activeStep}
                visitedSteps={visitedSteps}
                onSelectStep={(step) => {
                  handleMapSelectStep(step);
                  if (section !== 'route') {
                    const stop = ROUTE_STOPS.find((s) => s.step === step);
                    if (stop) setModalPlaceId(stop.placeId);
                  }
                }}
              />
            </div>

            {/* Widget 3: Улирлын цаг агаар */}
            <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-3">
              <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
                <CloudSun className="w-4 h-4 text-[#0D62A8]" />
                <h2 className="font-display font-bold text-sm text-[#083963]">
                  Улирлын мэдээ
                </h2>
              </div>

              <div className="grid grid-cols-4 gap-1 p-1 bg-slate-100 rounded-lg">
                {SEASON_WEATHER.map((w) => (
                  <button
                    key={w.key}
                    type="button"
                    onClick={() => setSeason(w.key)}
                    className={`py-1 text-[11px] font-medium rounded-md cursor-pointer transition-colors ${
                      season === w.key
                        ? 'bg-white text-[#083963] shadow-xs font-semibold'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {w.label}
                  </button>
                ))}
              </div>

              <div className="space-y-1.5 text-xs">
                <p className="text-slate-500">
                  {activeWeather.months} ·{' '}
                  <span className="font-semibold text-[#1F7A45]">
                    {activeWeather.rating}
                  </span>
                </p>
                <div className="grid grid-cols-2 gap-2 font-mono tabular-nums text-[11px] py-1">
                  <div>
                    <span className="text-slate-400 block font-sans">Өдөртөө</span>
                    <span className="font-semibold text-[#10253A]">
                      {activeWeather.dayTemp}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block font-sans">Шөнөдөө</span>
                    <span className="font-semibold text-[#0B4F8A]">
                      {activeWeather.nightTemp}
                    </span>
                  </div>
                </div>
                <p className="text-[11px] text-slate-600">
                  Нуур: <span className="font-medium">{activeWeather.lakeState}</span>
                </p>
                <p className="text-[11px] text-slate-600 leading-relaxed pt-1">
                  {activeWeather.tip}
                </p>
              </div>
            </div>

            {/* Widget 4: Миний аяллын дэвтэр */}
            <div className="bg-[#F1F8F4] border border-[#1F7A45]/25 rounded-xl p-4 space-y-2.5 text-xs">
              <h2 className="font-display font-bold text-sm text-[#124729]">
                Миний аяллын дэвтэр
              </h2>
              <dl className="space-y-1.5 text-slate-700">
                <div className="flex justify-between">
                  <dt>Очсон цэгүүд</dt>
                  <dd className="font-mono tabular-nums font-semibold text-[#124729]">
                    {visitedSteps.length} / 7
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt>Цүнхний бэлтгэл</dt>
                  <dd className="font-mono tabular-nums font-semibold text-[#0B4F8A]">
                    {packedPercent}%
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt>Хадгалсан газар</dt>
                  <dd className="font-mono tabular-nums font-semibold">
                    {savedPlaceIds.length}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt>Сорилын дээд оноо</dt>
                  <dd className="font-mono tabular-nums font-semibold">
                    {bestQuizScore !== null
                      ? `${bestQuizScore} / ${QUIZ_QUESTIONS.length}`
                      : 'Өгөөгүй'}
                  </dd>
                </div>
              </dl>
              {ecoPledged && (
                <p className="text-[11px] font-semibold text-[#1F7A45] pt-1 border-t border-[#1F7A45]/15">
                  Эко-аялагчийн амлалт өгсөн
                </p>
              )}
            </div>
          </aside>
        </div>
      </main>

      {/* =========================================================
          4. FOOTER (Faithful to mockup structure)
      ========================================================= */}
      <footer className="bg-white border-t-2 border-[#1F7A45]/30 mt-8">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 py-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Col 1: Brand */}
          <div className="space-y-2">
            <div className="flex items-center gap-2.5">
              <BrandLogo size="md" />
              <div>
                <p className="font-display font-bold text-base text-[#124729] leading-tight">
                  Миний эх орон
                </p>
                <p className="text-xs text-[#0B4F8A] font-medium">
                  Хөвсгөл тойрон
                </p>
              </div>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed pt-1">
              Тойрон аялъя, эх орноо таньж мэдье! Сурагчид болон багш нарт зориулсан танин мэдэхүйн аяллын хөтөч.
            </p>
          </div>

          {/* Col 2: Contact */}
          <div className="space-y-2 text-xs text-slate-600">
            <h3 className="font-display font-bold text-sm text-[#10253A]">
              Холбоо барих
            </h3>
            <p className="font-mono tabular-nums">Утас: 9938-2244</p>
            <p>Имэйл: info@khuvsgul-ayalal.edu.mn</p>
            <p>Хаяг: Мөрөн хот, Хөвсгөл аймаг</p>
          </div>

          {/* Col 3: Quick sections */}
          <div className="space-y-2 text-xs">
            <h3 className="font-display font-bold text-sm text-[#10253A]">
              Үндсэн хэсгүүд
            </h3>
            <ul className="space-y-1.5 text-slate-600">
              <li>
                <button
                  type="button"
                  onClick={() => navigateTo('route')}
                  className="hover:text-[#0B4F8A] cursor-pointer"
                >
                  7 алхамт аяллын маршрут
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigateTo('places')}
                  className="hover:text-[#0B4F8A] cursor-pointer"
                >
                  Үзэх газруудын лавлах
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigateTo('gallery')}
                  className="hover:text-[#0B4F8A] cursor-pointer"
                >
                  Гэрэл зургийн галерей
                </button>
              </li>
            </ul>
          </div>

          {/* Col 4: Student resources */}
          <div className="space-y-2 text-xs">
            <h3 className="font-display font-bold text-sm text-[#10253A]">
              Сургалтын хэрэгсэл
            </h3>
            <ul className="space-y-1.5 text-slate-600">
              <li>
                <button
                  type="button"
                  onClick={() => navigateTo('program')}
                  className="hover:text-[#196339] cursor-pointer"
                >
                  Цагийн хуваарь ба төсөв
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigateTo('learn')}
                  className="hover:text-[#196339] cursor-pointer"
                >
                  Танин мэдэхүйн сорил
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setMapExpanded(true)}
                  className="hover:text-[#196339] cursor-pointer"
                >
                  Интерактив газрын зураг
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigateTo('contact')}
                  className="hover:text-[#196339] cursor-pointer"
                >
                  Аялалд бүртгүүлэх
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-slate-100 bg-[#F7FAFC] py-3.5 px-4 text-center text-xs text-slate-500">
          © 2026 Миний эх орон – Хөвсгөл тойрон. Сурагчид болон багш нарт зориулсан боловсролын төсөл.
        </div>
      </footer>

      {/* =========================================================
          5. INTERACTIVE MODALS
      ========================================================= */}
      <DestinationModal
        destination={activeModalPlace}
        isSaved={
          activeModalPlace ? savedPlaceIds.includes(activeModalPlace.id) : false
        }
        isVisited={
          activeModalPlace
            ? activeModalPlace.stepNumbers.every((s) =>
                visitedSteps.includes(s)
              )
            : false
        }
        note={activeModalPlace ? studentNotes[activeModalPlace.id] ?? '' : ''}
        onClose={() => setModalPlaceId(null)}
        onToggleSave={toggleSavePlace}
        onToggleVisited={toggleVisitedStepsGroup}
        onChangeNote={(id, value) =>
          setStudentNotes((prev) => ({ ...prev, [id]: value }))
        }
        onShowOnRoute={(step) => {
          setActiveStep(step);
          setExpandedStep(step);
          navigateTo('route');
        }}
      />

      <NewsModal
        initialNewsId={newsModalId}
        onClose={() => setNewsModalId(null)}
        onRegisterClick={() => navigateTo('contact')}
      />

      <ExpandedMapModal
        open={mapExpanded}
        activeStep={activeStep}
        visitedSteps={visitedSteps}
        onSelectStep={handleMapSelectStep}
        onOpenPlace={(placeId) => setModalPlaceId(placeId)}
        onClose={() => setMapExpanded(false)}
      />

      <GalleryLightbox
        photos={filteredGallery.length > 0 ? filteredGallery : GALLERY_PHOTOS}
        activePhotoId={lightboxPhotoId}
        likedIds={likedPhotoIds}
        onClose={() => setLightboxPhotoId(null)}
        onSelectPhoto={(id) => setLightboxPhotoId(id)}
        onToggleLike={toggleLikePhoto}
        onOpenPlace={(placeId) => setModalPlaceId(placeId)}
      />
    </div>
  );
}
