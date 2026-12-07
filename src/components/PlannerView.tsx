import React, { useMemo, useState } from 'react';
import {
  Backpack,
  Calculator,
  Calendar,
  CheckSquare,
  Plus,
  RotateCcw,
  Square,
  Trash2,
} from 'lucide-react';
import { SCHEDULE_DAYS } from '../data/khuvsgulData';
import type { PackingItem } from '../types';

interface PlannerViewProps {
  packingItems: PackingItem[];
  checkedPackingIds: string[];
  onTogglePacking: (id: string) => void;
  onAddPackingItem: (name: string, category: PackingItem['category']) => void;
  onDeleteCustomItem: (id: string) => void;
  onResetPacking: () => void;
  onJumpToContact: (summary: string) => void;
}

type PlannerTab = 'schedule' | 'packing' | 'budget';
type LodgingType = 'tent' | 'mixed' | 'ger';

const CATEGORIES: Array<'Бүгд' | PackingItem['category']> = [
  'Бүгд',
  'Хувцас',
  'Сургалт',
  'Аюулгүй байдал',
  'Хувийн хэрэгсэл',
];

const formatMnt = (value: number) =>
  `${Math.round(value).toLocaleString('mn-MN')} ₮`;

export const PlannerView: React.FC<PlannerViewProps> = ({
  packingItems,
  checkedPackingIds,
  onTogglePacking,
  onAddPackingItem,
  onDeleteCustomItem,
  onResetPacking,
  onJumpToContact,
}) => {
  const [tab, setTab] = useState<PlannerTab>('schedule');
  const [activeDay, setActiveDay] = useState<number>(1);
  const [packCategory, setPackCategory] =
    useState<'Бүгд' | PackingItem['category']>('Бүгд');
  const [newItemName, setNewItemName] = useState('');
  const [newItemCategory, setNewItemCategory] =
    useState<PackingItem['category']>('Хувийн хэрэгсэл');

  // Budget calculator state
  const [students, setStudents] = useState(18);
  const [teachers, setTeachers] = useState(2);
  const [days, setDays] = useState(7);
  const [lodging, setLodging] = useState<LodgingType>('mixed');
  const [includeMuseum, setIncludeMuseum] = useState(true);

  const selectedDay =
    SCHEDULE_DAYS.find((d) => d.day === activeDay) ?? SCHEDULE_DAYS[0];

  const filteredPacking = useMemo(() => {
    if (packCategory === 'Бүгд') return packingItems;
    return packingItems.filter((item) => item.category === packCategory);
  }, [packingItems, packCategory]);

  const packedCount = packingItems.filter((i) =>
    checkedPackingIds.includes(i.id)
  ).length;
  const packedPct =
    packingItems.length > 0
      ? Math.round((packedCount / packingItems.length) * 100)
      : 0;

  const budget = useMemo(() => {
    const totalPeople = students + teachers;
    const nights = Math.max(1, days - 1);
    const lodgingRate =
      lodging === 'tent' ? 18000 : lodging === 'mixed' ? 48000 : 85000;
    const lodgingTotal = totalPeople * nights * lodgingRate;
    const foodTotal = totalPeople * days * 32000;
    const vehicles = Math.ceil(totalPeople / 12);
    const transportTotal = vehicles * days * 340000;
    const museumAndParkTotal = includeMuseum
      ? students * 18000 + teachers * 25000
      : students * 8000 + teachers * 12000;
    const grandTotal =
      lodgingTotal + foodTotal + transportTotal + museumAndParkTotal;
    const perPerson = totalPeople > 0 ? grandTotal / totalPeople : 0;

    return {
      totalPeople,
      nights,
      vehicles,
      lodgingTotal,
      foodTotal,
      transportTotal,
      museumAndParkTotal,
      grandTotal,
      perPerson,
    };
  }, [students, teachers, days, lodging, includeMuseum]);

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newItemName.trim();
    if (!trimmed) return;
    onAddPackingItem(trimmed, newItemCategory);
    setNewItemName('');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-3 border-b border-[#1F7A45]/25">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-[#10253A]">
            Аяллын хөтөлбөр ба төлөвлөлт
          </h2>
          <p className="text-sm text-slate-600 mt-1">
            7 өдрийн цагийн хуваарь, цүнхний бэлтгэл болон ангийн зардлын тооцоолуур.
          </p>
        </div>
      </div>

      {/* Segmented interactive tabs */}
      <div
        className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg border border-slate-200/80"
        role="tablist"
        aria-label="Төлөвлөлтийн хэсгүүд"
      >
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'schedule'}
          onClick={() => setTab('schedule')}
          className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            tab === 'schedule'
              ? 'bg-white text-[#0B4F8A] shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Calendar className="w-4 h-4" />
          Цагийн хуваарь
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'packing'}
          onClick={() => setTab('packing')}
          className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            tab === 'packing'
              ? 'bg-white text-[#196339] shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Backpack className="w-4 h-4" />
          Цүнхний жагсаалт ({packedCount}/{packingItems.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'budget'}
          onClick={() => setTab('budget')}
          className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            tab === 'budget'
              ? 'bg-white text-[#0B4F8A] shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Calculator className="w-4 h-4" />
          Зардлын тооцоолуур
        </button>
      </div>

      {/* TAB 1: 7-DAY SCHEDULE */}
      {tab === 'schedule' && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-1.5">
            {SCHEDULE_DAYS.map((day) => (
              <button
                key={day.day}
                type="button"
                onClick={() => setActiveDay(day.day)}
                className={`px-3 py-2 text-xs sm:text-sm font-semibold rounded-lg border transition-colors cursor-pointer whitespace-nowrap tabular-nums ${
                  activeDay === day.day
                    ? 'bg-[#0D62A8] text-white border-[#0D62A8]'
                    : 'bg-white text-slate-700 border-slate-200 hover:border-[#0D62A8]/50 hover:text-[#0B4F8A]'
                }`}
              >
                {day.day}-р өдөр
              </button>
            ))}
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-100">
              <div>
                <p className="text-xs font-medium text-[#1F7A45]">
                  {selectedDay.day}-р өдөр · {selectedDay.route}
                </p>
                <h3 className="text-lg font-bold text-[#10253A] mt-0.5">
                  {selectedDay.title}
                </h3>
              </div>
              <p className="text-xs text-slate-500">
                Хоноглох: <span className="text-slate-700 font-medium">{selectedDay.overnight}</span>
              </p>
            </div>

            <div className="divide-y divide-slate-100 mt-2">
              {selectedDay.activities.map((act) => (
                <div
                  key={`${selectedDay.day}-${act.time}`}
                  className="py-3.5 flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-5"
                >
                  <span className="font-mono tabular-nums text-sm font-semibold text-[#0D62A8] w-16 shrink-0">
                    {act.time}
                  </span>
                  <div>
                    <h4 className="text-sm font-semibold text-[#10253A]">
                      {act.title}
                    </h4>
                    <p className="text-sm text-slate-600 mt-0.5 leading-relaxed">
                      {act.detail}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between">
              <button
                type="button"
                disabled={activeDay === 1}
                onClick={() => setActiveDay((d) => Math.max(1, d - 1))}
                className="px-3.5 py-2 text-xs font-medium rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              >
                ← Өмнөх өдөр
              </button>
              <span className="text-xs text-slate-500 tabular-nums">
                {activeDay} / {SCHEDULE_DAYS.length} өдөр
              </span>
              <button
                type="button"
                disabled={activeDay === SCHEDULE_DAYS.length}
                onClick={() =>
                  setActiveDay((d) => Math.min(SCHEDULE_DAYS.length, d + 1))
                }
                className="px-3.5 py-2 text-xs font-medium rounded-lg bg-[#1F7A45] text-white hover:bg-[#196339] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              >
                Дараагийн өдөр →
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: INTERACTIVE PACKING CHECKLIST */}
      {tab === 'packing' && (
        <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-bold text-[#10253A]">
                Аяллын бэлтгэлийн явц
              </h3>
              <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
                Нийт {packingItems.length} зүйлээс {packedCount} бэлдсэн ({packedPct}%) · Таны хөтөч дээр автоматаар хадгалагдана
              </p>
            </div>
            <button
              type="button"
              onClick={onResetPacking}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-[#0B4F8A] cursor-pointer self-start sm:self-auto"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Шинэчлэх
            </button>
          </div>

          <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-[#1F7A45] transition-all duration-300"
              style={{ width: `${packedPct}%` }}
            />
          </div>

          {/* Category filter buttons */}
          <div className="flex flex-wrap gap-1.5">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setPackCategory(cat)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-colors cursor-pointer ${
                  packCategory === cat
                    ? 'bg-[#E4F3EA] border-[#1F7A45]/40 text-[#124729]'
                    : 'bg-white border-slate-200 text-slate-600 hover:text-slate-900'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Checklist rows */}
          <ul className="divide-y divide-slate-100">
            {filteredPacking.map((item) => {
              const checked = checkedPackingIds.includes(item.id);
              const isCustom = item.id.startsWith('custom-');
              return (
                <li
                  key={item.id}
                  className="py-2.5 flex items-start justify-between gap-3"
                >
                  <button
                    type="button"
                    onClick={() => onTogglePacking(item.id)}
                    className="flex items-start gap-3 text-left flex-1 cursor-pointer group"
                  >
                    {checked ? (
                      <CheckSquare className="w-5 h-5 text-[#1F7A45] shrink-0 mt-0.5" />
                    ) : (
                      <Square className="w-5 h-5 text-slate-400 group-hover:text-[#0D62A8] shrink-0 mt-0.5" />
                    )}
                    <div className="min-w-0">
                      <span
                        className={`text-sm font-medium block ${
                          checked
                            ? 'line-through text-slate-400'
                            : 'text-[#10253A]'
                        }`}
                      >
                        {item.name}
                      </span>
                      <span className="text-xs text-slate-500">
                        {item.category}
                        {item.required ? ' · Заавал' : ' · Нэмэлт'}
                        {item.note ? ` · ${item.note}` : ''}
                      </span>
                    </div>
                  </button>
                  {isCustom && (
                    <button
                      type="button"
                      onClick={() => onDeleteCustomItem(item.id)}
                      aria-label={`${item.name} устгах`}
                      className="p-1.5 text-slate-400 hover:text-red-600 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </li>
              );
            })}
          </ul>

          {/* Add custom item form */}
          <form
            onSubmit={handleAddSubmit}
            className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row gap-2"
          >
            <input
              type="text"
              value={newItemName}
              onChange={(e) => setNewItemName(e.target.value)}
              placeholder="Өөрийн нэмэх зүйл (ж: зургийн дэвтэр, гитар)..."
              className="flex-1 px-3.5 py-2 text-sm rounded-lg border border-slate-200 focus:border-[#0D62A8] bg-white"
            />
            <select
              value={newItemCategory}
              onChange={(e) =>
                setNewItemCategory(e.target.value as PackingItem['category'])
              }
              aria-label="Ангилал сонгох"
              className="px-3 py-2 text-sm rounded-lg border border-slate-200 bg-white text-slate-700"
            >
              <option value="Хувцас">Хувцас</option>
              <option value="Сургалт">Сургалт</option>
              <option value="Аюулгүй байдал">Аюулгүй байдал</option>
              <option value="Хувийн хэрэгсэл">Хувийн хэрэгсэл</option>
            </select>
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-sm font-medium rounded-lg bg-[#0D62A8] text-white hover:bg-[#0B4F8A] transition-colors cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              Нэмэх
            </button>
          </form>
        </div>
      )}

      {/* TAB 3: TRIP BUDGET ESTIMATOR */}
      {tab === 'budget' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-5">
            <div>
              <h3 className="text-base font-bold text-[#10253A]">
                Багийн мэдээлэл тохируулах
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Сургалтын аяллын жишиг үнээр ойролцоо төсөв тооцоолно (Мөрөн хотоос эхлэх).
              </p>
            </div>

            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-sm mb-1.5">
                  <label htmlFor="slider-students" className="font-medium text-slate-700">
                    Сурагчдын тоо
                  </label>
                  <span className="font-mono tabular-nums font-semibold text-[#0B4F8A]">
                    {students} сурагч
                  </span>
                </div>
                <input
                  id="slider-students"
                  type="range"
                  min={5}
                  max={40}
                  value={students}
                  onChange={(e) => setStudents(Number(e.target.value))}
                  className="w-full accent-[#0D62A8]"
                />
                <div className="flex justify-between text-[11px] text-slate-400 font-mono">
                  <span>5</span>
                  <span>20</span>
                  <span>40</span>
                </div>
              </div>

              <div>
                <div className="flex justify-between text-sm mb-1.5">
                  <label htmlFor="slider-teachers" className="font-medium text-slate-700">
                    Багш, удирдагчийн тоо
                  </label>
                  <span className="font-mono tabular-nums font-semibold text-[#0B4F8A]">
                    {teachers} багш
                  </span>
                </div>
                <input
                  id="slider-teachers"
                  type="range"
                  min={1}
                  max={6}
                  value={teachers}
                  onChange={(e) => setTeachers(Number(e.target.value))}
                  className="w-full accent-[#0D62A8]"
                />
              </div>

              <div>
                <div className="flex justify-between text-sm mb-1.5">
                  <label htmlFor="slider-days" className="font-medium text-slate-700">
                    Аяллын үргэлжлэх хугацаа
                  </label>
                  <span className="font-mono tabular-nums font-semibold text-[#196339]">
                    {days} өдөр / {budget.nights} шөнө
                  </span>
                </div>
                <input
                  id="slider-days"
                  type="range"
                  min={3}
                  max={10}
                  value={days}
                  onChange={(e) => setDays(Number(e.target.value))}
                  className="w-full accent-[#1F7A45]"
                />
              </div>

              <div>
                <span className="block text-sm font-medium text-slate-700 mb-2">
                  Байрлах хэлбэр
                </span>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { key: 'tent', label: 'Майхан отог', sub: '18,000 ₮/шөнө' },
                    { key: 'mixed', label: 'Холимог', sub: '48,000 ₮/шөнө' },
                    { key: 'ger', label: 'Гэр бааз', sub: '85,000 ₮/шөнө' },
                  ].map((opt) => (
                    <button
                      key={opt.key}
                      type="button"
                      onClick={() => setLodging(opt.key as LodgingType)}
                      className={`p-2.5 text-left rounded-lg border transition-colors cursor-pointer ${
                        lodging === opt.key
                          ? 'bg-[#E6F1FA] border-[#0D62A8] text-[#083963]'
                          : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <span className="block text-xs font-semibold">
                        {opt.label}
                      </span>
                      <span className="block text-[11px] text-slate-500 font-mono tabular-nums mt-0.5">
                        {opt.sub}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              <label className="flex items-center gap-2.5 text-sm text-slate-700 cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={includeMuseum}
                  onChange={(e) => setIncludeMuseum(e.target.checked)}
                  className="w-4 h-4 accent-[#1F7A45] rounded"
                />
                Мөрөний музей ба орон нутгийн хөтөч багтаах
              </label>
            </div>
          </div>

          <div className="lg:col-span-5 bg-[#F4F8FC] border border-[#0D62A8]/20 rounded-xl p-5 sm:p-6 space-y-4">
            <div>
              <p className="text-xs font-medium text-[#0B4F8A]">
                1 хүний дундаж зардал
              </p>
              <p className="text-2xl sm:text-3xl font-bold font-mono tabular-nums text-[#083963] mt-1">
                {formatMnt(budget.perPerson)}
              </p>
              <p className="text-xs text-slate-500 mt-1 tabular-nums">
                Нийт {budget.totalPeople} хүн · {budget.vehicles} тээврийн хэрэгсэл · {days} хоног
              </p>
            </div>

            <dl className="divide-y divide-slate-200/80 text-sm">
              <div className="py-2.5 flex justify-between gap-2">
                <dt className="text-slate-600">Байр, отог ({budget.nights} шөнө)</dt>
                <dd className="font-mono tabular-nums font-medium text-[#10253A]">
                  {formatMnt(budget.lodgingTotal)}
                </dd>
              </div>
              <div className="py-2.5 flex justify-between gap-2">
                <dt className="text-slate-600">Өдрийн 3 хоол, унд</dt>
                <dd className="font-mono tabular-nums font-medium text-[#10253A]">
                  {formatMnt(budget.foodTotal)}
                </dd>
              </div>
              <div className="py-2.5 flex justify-between gap-2">
                <dt className="text-slate-600">Тээвэр, шатахуун ({budget.vehicles} машин)</dt>
                <dd className="font-mono tabular-nums font-medium text-[#10253A]">
                  {formatMnt(budget.transportTotal)}
                </dd>
              </div>
              <div className="py-2.5 flex justify-between gap-2">
                <dt className="text-slate-600">Тусгай хамгаалалт, музей</dt>
                <dd className="font-mono tabular-nums font-medium text-[#10253A]">
                  {formatMnt(budget.museumAndParkTotal)}
                </dd>
              </div>
              <div className="pt-3 flex justify-between gap-2 font-bold text-[#083963]">
                <dt>Нийт багийн төсөв</dt>
                <dd className="font-mono tabular-nums">
                  {formatMnt(budget.grandTotal)}
                </dd>
              </div>
            </dl>

            <button
              type="button"
              onClick={() =>
                onJumpToContact(
                  `Урьдчилсан тооцоолол: ${students} сурагч, ${teachers} багш, ${days} хоног (${
                    lodging === 'tent'
                      ? 'майхан отог'
                      : lodging === 'mixed'
                      ? 'холимог'
                      : 'гэр бааз'
                  }). Ойролцоо нийт төсөв: ${formatMnt(budget.grandTotal)}.`
                )
              }
              className="w-full py-2.5 px-4 text-sm font-semibold rounded-lg bg-[#1F7A45] text-white hover:bg-[#196339] transition-colors cursor-pointer"
            >
              Энэ тооцооллоор бүртгүүлэх →
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
