import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Heart,
  MapPin,
  Pause,
  Play,
  X,
} from 'lucide-react';
import { NEWS_ITEMS, ROUTE_STOPS } from '../data/khuvsgulData';
import type { Destination, GalleryPhoto } from '../types';
import { InteractiveMap } from './InteractiveMap';
import { SafeImage } from './SafeImage';

/* =========================================================
   1. DESTINATION DETAIL MODAL
========================================================= */
interface DestinationModalProps {
  destination: Destination | null;
  isSaved: boolean;
  isVisited: boolean;
  note: string;
  onClose: () => void;
  onToggleSave: (id: string) => void;
  onToggleVisited: (steps: number[]) => void;
  onChangeNote: (id: string, value: string) => void;
  onShowOnRoute: (step: number) => void;
}

export const DestinationModal: React.FC<DestinationModalProps> = ({
  destination,
  isSaved,
  isVisited,
  note,
  onClose,
  onToggleSave,
  onToggleVisited,
  onChangeNote,
  onShowOnRoute,
}) => {
  useEffect(() => {
    if (!destination) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [destination, onClose]);

  if (!destination) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 overflow-y-auto"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="dest-modal-title"
    >
      <div
        className="relative w-full max-w-2xl bg-white rounded-xl overflow-hidden border border-slate-200 max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative aspect-[16/9] w-full shrink-0 bg-slate-100">
          <SafeImage
            src={destination.image}
            alt={destination.imageAlt}
            fallbackTitle={destination.name}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />
          <button
            type="button"
            onClick={onClose}
            aria-label="Хаах"
            className="absolute top-3 right-3 w-9 h-9 rounded-lg bg-white/90 hover:bg-white text-slate-800 flex items-center justify-center cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
          <div className="absolute bottom-4 left-5 right-5 text-white">
            <p className="text-xs text-white/85 font-medium">
              {destination.stepNumbers.join(' ба ')}-р алхам · {destination.soum} · {destination.categoryLabel}
            </p>
            <h3 id="dest-modal-title" className="text-2xl font-bold mt-0.5">
              {destination.name}
            </h3>
          </div>
        </div>

        <div className="p-5 sm:p-6 overflow-y-auto space-y-5">
          {/* Quick stats row */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pb-4 border-b border-slate-100 text-xs">
            <div>
              <span className="text-slate-500 block">Өндөршил</span>
              <span className="font-mono tabular-nums font-semibold text-[#10253A] text-sm">
                {destination.elevationM.toLocaleString()} м
              </span>
            </div>
            <div>
              <span className="text-slate-500 block">Мөрөнгөөс зай</span>
              <span className="font-mono tabular-nums font-semibold text-[#10253A] text-sm">
                {destination.distanceFromMurunKm} км
              </span>
            </div>
            <div>
              <span className="text-slate-500 block">Хүндрэл</span>
              <span className="font-semibold text-[#196339] text-sm">
                {destination.difficulty}
              </span>
            </div>
            <div>
              <span className="text-slate-500 block">Координат</span>
              <span className="font-mono text-[#10253A] text-xs">
                {destination.coordinates}
              </span>
            </div>
          </div>

          <p className="text-sm sm:text-[15px] text-slate-700 leading-relaxed">
            {destination.fullDesc}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <h4 className="text-sm font-bold text-[#083963] mb-2">
                Онцлох баримтууд
              </h4>
              <ul className="space-y-1.5 text-sm text-slate-600 list-disc pl-4">
                {destination.highlights.map((h) => (
                  <li key={h}>{h}</li>
                ))}
              </ul>
            </div>
            <div>
              <h4 className="text-sm font-bold text-[#196339] mb-2">
                Ажиглаж болох амьтад
              </h4>
              <p className="text-sm text-slate-600 leading-relaxed">
                {destination.wildlife.join(' · ')}
              </p>
              <p className="text-xs text-slate-500 mt-3">
                Тохиромжтой улирал:{' '}
                <span className="text-slate-700 font-medium">
                  {destination.bestSeason}
                </span>
              </p>
            </div>
          </div>

          <div className="bg-[#F2F7FC] border border-[#0D62A8]/20 rounded-lg p-4 text-sm text-[#083963]">
            <span className="font-semibold">Сонирхолтой баримт: </span>
            {destination.funFact}
          </div>

          {/* Interactive Student Field Note */}
          <div>
            <label
              htmlFor="student-field-note"
              className="block text-sm font-bold text-[#10253A] mb-1.5"
            >
              Миний ажиглалтын тэмдэглэл
            </label>
            <textarea
              id="student-field-note"
              rows={2}
              value={note}
              onChange={(e) => onChangeNote(destination.id, e.target.value)}
              placeholder="Энэ газрын талаар тэмдэглэх зүйл, асуух асуултаа энд бичээрэй (автоматаар хадгалагдана)..."
              className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-200 focus:border-[#0D62A8] bg-white"
            />
          </div>

          {/* Action buttons */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => onToggleSave(destination.id)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg border transition-colors cursor-pointer ${
                  isSaved
                    ? 'bg-rose-50 border-rose-200 text-rose-700'
                    : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                <Heart className={`w-4 h-4 ${isSaved ? 'fill-rose-600' : ''}`} />
                {isSaved ? 'Хадгалсан' : 'Хадгалах'}
              </button>
              <button
                type="button"
                onClick={() => onToggleVisited(destination.stepNumbers)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg border transition-colors cursor-pointer ${
                  isVisited
                    ? 'bg-[#E4F3EA] border-[#1F7A45]/40 text-[#124729]'
                    : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                <CheckCircle2 className="w-4 h-4" />
                {isVisited ? 'Очсон гэж тэмдэглэсэн' : 'Очсоноор тэмдэглэх'}
              </button>
            </div>
            <button
              type="button"
              onClick={() => {
                onShowOnRoute(destination.stepNumbers[0]);
                onClose();
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg bg-[#0D62A8] text-white hover:bg-[#0B4F8A] cursor-pointer"
            >
              <MapPin className="w-4 h-4" />
              Маршрутаас харах
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

/* =========================================================
   2. NEWS READER MODAL
========================================================= */
interface NewsModalProps {
  initialNewsId: string | null;
  onClose: () => void;
  onRegisterClick: () => void;
}

export const NewsModal: React.FC<NewsModalProps> = ({
  initialNewsId,
  onClose,
  onRegisterClick,
}) => {
  const [selectedId, setSelectedId] = useState<string>(
    initialNewsId ?? NEWS_ITEMS[0].id
  );

  useEffect(() => {
    if (initialNewsId) setSelectedId(initialNewsId);
  }, [initialNewsId]);

  useEffect(() => {
    if (!initialNewsId) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [initialNewsId, onClose]);

  if (!initialNewsId) return null;

  const activeNews =
    NEWS_ITEMS.find((n) => n.id === selectedId) ?? NEWS_ITEMS[0];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Шинэ мэдээ"
    >
      <div
        className="w-full max-w-3xl bg-white rounded-xl border border-slate-200 overflow-hidden max-h-[88vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
          <h3 className="text-lg font-bold text-[#083963]">
            Аяллын шинэ мэдээ, зарлал
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Хаах"
            className="p-1.5 text-slate-500 hover:text-slate-900 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 overflow-y-auto flex-1">
          <div className="md:col-span-4 border-b md:border-b-0 md:border-r border-slate-100 divide-y divide-slate-100 bg-slate-50/60">
            {NEWS_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelectedId(item.id)}
                className={`w-full text-left p-4 transition-colors cursor-pointer ${
                  item.id === activeNews.id
                    ? 'bg-white text-[#083963]'
                    : 'text-slate-600 hover:bg-white/70'
                }`}
              >
                <p className="text-[11px] text-slate-500">
                  {item.date} · {item.category}
                </p>
                <p className="text-sm font-semibold mt-0.5 leading-snug">
                  {item.title}
                </p>
              </button>
            ))}
          </div>

          <div className="md:col-span-8 p-5 sm:p-6 space-y-4">
            <div className="aspect-[16/9] rounded-lg overflow-hidden bg-slate-100">
              <SafeImage
                src={activeNews.image}
                alt={activeNews.title}
                className="w-full h-full object-cover"
              />
            </div>
            <p className="text-xs text-slate-500">
              {activeNews.date} · {activeNews.category} · {activeNews.author}
            </p>
            <h4 className="text-xl font-bold text-[#10253A]">
              {activeNews.title}
            </h4>
            <div className="space-y-3 text-sm text-slate-700 leading-relaxed">
              {activeNews.body.map((p, idx) => (
                <p key={idx}>{p}</p>
              ))}
            </div>
            <div className="pt-3 border-t border-slate-100 flex justify-end">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onRegisterClick();
                }}
                className="px-4 py-2 text-sm font-semibold rounded-lg bg-[#1F7A45] text-white hover:bg-[#196339] cursor-pointer"
              >
                Аялалд бүртгүүлэх →
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

/* =========================================================
   3. EXPANDED INTERACTIVE MAP SIMULATOR MODAL
========================================================= */
interface ExpandedMapModalProps {
  open: boolean;
  activeStep: number;
  visitedSteps: number[];
  onSelectStep: (step: number) => void;
  onOpenPlace: (placeId: string) => void;
  onClose: () => void;
}

export const ExpandedMapModal: React.FC<ExpandedMapModalProps> = ({
  open,
  activeStep,
  visitedSteps,
  onSelectStep,
  onOpenPlace,
  onClose,
}) => {
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (!open) {
      setPlaying(false);
      return;
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  useEffect(() => {
    if (!playing || !open) return;
    const timer = window.setInterval(() => {
      onSelectStep(activeStep >= 7 ? 1 : activeStep + 1);
    }, 2400);
    return () => window.clearInterval(timer);
  }, [playing, open, activeStep, onSelectStep]);

  if (!open) return null;

  const stop =
    ROUTE_STOPS.find((s) => s.step === activeStep) ?? ROUTE_STOPS[0];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Маршрутын томруулсан зураг"
    >
      <div
        className="w-full max-w-4xl bg-white rounded-xl border border-slate-200 overflow-hidden max-h-[92vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between gap-3">
          <div>
            <h3 className="text-lg font-bold text-[#083963]">
              Хөвсгөл тойрон — 7 алхамт маршрутын зураг
            </h3>
            <p className="text-xs text-slate-500">
              Цэгүүд дээр дарж эсвэл «Аялал тоглуулах» товчоор дарааллыг харна уу.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Хаах"
            className="p-1.5 text-slate-500 hover:text-slate-900 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-7">
            <InteractiveMap
              activeStep={activeStep}
              visitedSteps={visitedSteps}
              onSelectStep={(s) => {
                setPlaying(false);
                onSelectStep(s);
              }}
              expanded
            />
          </div>
          <div className="lg:col-span-5 space-y-4">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setPlaying((p) => !p)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg bg-[#0D62A8] text-white hover:bg-[#0B4F8A] cursor-pointer"
              >
                {playing ? (
                  <>
                    <Pause className="w-3.5 h-3.5" /> Түр зогсоох
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5" /> Аялал тоглуулах
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => {
                  setPlaying(false);
                  onSelectStep(activeStep <= 1 ? 7 : activeStep - 1);
                }}
                aria-label="Өмнөх алхам"
                className="p-2 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setPlaying(false);
                  onSelectStep(activeStep >= 7 ? 1 : activeStep + 1);
                }}
                aria-label="Дараагийн алхам"
                className="p-2 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            <div className="bg-[#F2F7FC] border border-[#0D62A8]/20 rounded-lg p-4 space-y-2">
              <p className="text-xs font-semibold text-[#1F7A45]">
                Алхам {stop.step} / 7 · {stop.dayLabel}
              </p>
              <h4 className="text-base font-bold text-[#083963]">
                {stop.routeStatement}
              </h4>
              <p className="text-xs text-slate-500 font-mono tabular-nums">
                {stop.soum} · {stop.elevationM.toLocaleString()} м · {stop.driveDuration}
              </p>
              <p className="text-sm text-slate-700 leading-relaxed pt-1">
                {stop.summary}
              </p>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenPlace(stop.placeId);
                }}
                className="mt-2 inline-flex items-center text-xs font-semibold text-[#0D62A8] hover:underline cursor-pointer"
              >
                Газрын дэлгэрэнгүй үзэх →
              </button>
            </div>

            <ol className="space-y-1 text-xs">
              {ROUTE_STOPS.map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => {
                      setPlaying(false);
                      onSelectStep(item.step);
                    }}
                    className={`w-full text-left px-3 py-1.5 rounded-md flex items-center justify-between gap-2 cursor-pointer transition-colors ${
                      item.step === activeStep
                        ? 'bg-[#083963] text-white font-semibold'
                        : 'text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <span className="truncate">
                      {item.step}. {item.shortName}
                    </span>
                    <span className="font-mono tabular-nums text-[11px] opacity-80 shrink-0">
                      {item.distanceFromPrevKm > 0
                        ? `+${item.distanceFromPrevKm} км`
                        : 'Гараа'}
                    </span>
                  </button>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </div>
  );
};

/* =========================================================
   4. GALLERY LIGHTBOX MODAL
========================================================= */
interface GalleryLightboxProps {
  photos: GalleryPhoto[];
  activePhotoId: string | null;
  likedIds: string[];
  onClose: () => void;
  onSelectPhoto: (id: string) => void;
  onToggleLike: (id: string) => void;
  onOpenPlace: (placeId: string) => void;
}

export const GalleryLightbox: React.FC<GalleryLightboxProps> = ({
  photos,
  activePhotoId,
  likedIds,
  onClose,
  onSelectPhoto,
  onToggleLike,
  onOpenPlace,
}) => {
  const index = photos.findIndex((p) => p.id === activePhotoId);
  const photo = index >= 0 ? photos[index] : null;

  useEffect(() => {
    if (!photo) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') {
        onSelectPhoto(photos[(index + 1) % photos.length].id);
      }
      if (e.key === 'ArrowLeft') {
        onSelectPhoto(photos[(index - 1 + photos.length) % photos.length].id);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [photo, index, photos, onClose, onSelectPhoto]);

  if (!photo) return null;

  const isLiked = likedIds.includes(photo.id);
  const likesCount = photo.defaultLikes + (isLiked ? 1 : 0);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={photo.title}
    >
      <div
        className="w-full max-w-4xl bg-white rounded-xl overflow-hidden border border-slate-200"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative bg-slate-900 aspect-[16/10] max-h-[68vh]">
          <SafeImage
            src={photo.image}
            alt={photo.title}
            className="w-full h-full object-contain"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Хаах"
            className="absolute top-3 right-3 w-9 h-9 rounded-lg bg-white/90 hover:bg-white text-slate-900 flex items-center justify-center cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={() =>
              onSelectPhoto(photos[(index - 1 + photos.length) % photos.length].id)
            }
            aria-label="Өмнөх зураг"
            className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-lg bg-white/85 hover:bg-white text-slate-900 flex items-center justify-center cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={() =>
              onSelectPhoto(photos[(index + 1) % photos.length].id)
            }
            aria-label="Дараагийн зураг"
            className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-lg bg-white/85 hover:bg-white text-slate-900 flex items-center justify-center cursor-pointer"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <p className="text-xs text-slate-500">
              {photo.location} · {photo.season} · Зураг: {photo.photographer}
            </p>
            <h4 className="text-base font-bold text-[#10253A] mt-0.5">
              {photo.title}
            </h4>
            <p className="text-sm text-slate-600 mt-0.5">{photo.caption}</p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onToggleLike(photo.id)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg border cursor-pointer tabular-nums ${
                isLiked
                  ? 'bg-rose-50 border-rose-200 text-rose-700'
                  : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              <Heart className={`w-4 h-4 ${isLiked ? 'fill-rose-600' : ''}`} />
              {likesCount}
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenPlace(photo.placeId);
              }}
              className="px-3.5 py-2 text-xs font-semibold rounded-lg bg-[#0D62A8] text-white hover:bg-[#0B4F8A] cursor-pointer"
            >
              Газрыг үзэх →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
