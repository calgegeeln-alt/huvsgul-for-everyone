import React, { useState } from 'react';
import {
  Award,
  Binoculars,
  CheckCircle2,
  HelpCircle,
  Leaf,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import {
  ECO_RULES,
  QUIZ_QUESTIONS,
  WILDLIFE_GUIDE,
} from '../data/khuvsgulData';

interface LearnViewProps {
  bestQuizScore: number | null;
  onSaveQuizScore: (score: number) => void;
  ecoPledged: boolean;
  onToggleEcoPledge: () => void;
}

type LearnTab = 'quiz' | 'eco' | 'wildlife';

export const LearnView: React.FC<LearnViewProps> = ({
  bestQuizScore,
  onSaveQuizScore,
  ecoPledged,
  onToggleEcoPledge,
}) => {
  const [tab, setTab] = useState<LearnTab>('quiz');

  // Quiz state
  const [qIndex, setQIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);
  const [studentName, setStudentName] = useState('');

  const currentQ = QUIZ_QUESTIONS[qIndex];
  const isAnswered = selectedOption !== null;
  const isCorrect = selectedOption === currentQ.correctIndex;

  const handleChoose = (optIdx: number) => {
    if (isAnswered) return;
    setSelectedOption(optIdx);
    if (optIdx === currentQ.correctIndex) {
      setScore((prev) => prev + 1);
    }
  };

  const handleNext = () => {
    if (qIndex + 1 < QUIZ_QUESTIONS.length) {
      setQIndex((prev) => prev + 1);
      setSelectedOption(null);
    } else {
      setFinished(true);
      onSaveQuizScore(score);
    }
  };

  const handleRestart = () => {
    setQIndex(0);
    setSelectedOption(null);
    setScore(0);
    setFinished(false);
  };

  const getRankLabel = (s: number) => {
    if (s >= 7) return 'Хөвсгөлийн шилдэг судлаач';
    if (s >= 5) return 'Идэвхтэй аялагч';
    return 'Шинэхэн танин мэдэгч';
  };

  return (
    <div className="space-y-6">
      <div className="pb-3 border-b border-[#1F7A45]/25">
        <h2 className="text-xl sm:text-2xl font-bold text-[#10253A]">
          Танин мэдэхүйн булан
        </h2>
        <p className="text-sm text-slate-600 mt-1">
          Сурагчдад зориулсан Хөвсгөлийн асуулт хариулт, байгаль хамгаалах дүрэм ба амьтны аймаг.
        </p>
      </div>

      {/* Segmented tabs */}
      <div
        className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg border border-slate-200/80"
        role="tablist"
      >
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'quiz'}
          onClick={() => setTab('quiz')}
          className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            tab === 'quiz'
              ? 'bg-white text-[#0B4F8A] shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <HelpCircle className="w-4 h-4" />
          Сорил ({QUIZ_QUESTIONS.length} асуулт)
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'eco'}
          onClick={() => setTab('eco')}
          className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            tab === 'eco'
              ? 'bg-white text-[#196339] shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Leaf className="w-4 h-4" />
          Байгаль хамгаалах дүрэм
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'wildlife'}
          onClick={() => setTab('wildlife')}
          className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            tab === 'wildlife'
              ? 'bg-white text-[#0B4F8A] shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Binoculars className="w-4 h-4" />
          Амьтан, байгаль
        </button>
      </div>

      {/* TAB 1: QUIZ */}
      {tab === 'quiz' && (
        <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6">
          {!finished ? (
            <div className="space-y-5">
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span className="font-medium text-[#0B4F8A] tabular-nums">
                  Асуулт {qIndex + 1} / {QUIZ_QUESTIONS.length} · {currentQ.relatedPlace}
                </span>
                <span className="font-mono tabular-nums">
                  Оноо: {score}
                  {bestQuizScore !== null ? ` · Дээд: ${bestQuizScore}/${QUIZ_QUESTIONS.length}` : ''}
                </span>
              </div>

              <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#0D62A8] transition-all duration-300"
                  style={{
                    width: `${((qIndex + (isAnswered ? 1 : 0)) / QUIZ_QUESTIONS.length) * 100}%`,
                  }}
                />
              </div>

              <h3 className="text-lg font-bold text-[#10253A] leading-snug">
                {currentQ.question}
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {currentQ.options.map((opt, idx) => {
                  let btnStyle =
                    'bg-white border-slate-200 text-[#10253A] hover:border-[#0D62A8] hover:bg-[#F2F7FC]';
                  if (isAnswered) {
                    if (idx === currentQ.correctIndex) {
                      btnStyle =
                        'bg-[#E4F3EA] border-[#1F7A45] text-[#124729] font-semibold';
                    } else if (idx === selectedOption) {
                      btnStyle =
                        'bg-red-50 border-red-400 text-red-900';
                    } else {
                      btnStyle =
                        'bg-slate-50 border-slate-200 text-slate-400';
                    }
                  }

                  return (
                    <button
                      key={opt}
                      type="button"
                      disabled={isAnswered}
                      onClick={() => handleChoose(idx)}
                      className={`p-3.5 rounded-lg border text-left text-sm transition-colors flex items-center justify-between gap-2 cursor-pointer disabled:cursor-default ${btnStyle}`}
                    >
                      <span>
                        <span className="font-mono text-xs mr-2 opacity-65">
                          {String.fromCharCode(65 + idx)}.
                        </span>
                        {opt}
                      </span>
                      {isAnswered && idx === currentQ.correctIndex && (
                        <CheckCircle2 className="w-4 h-4 text-[#1F7A45] shrink-0" />
                      )}
                      {isAnswered &&
                        idx === selectedOption &&
                        idx !== currentQ.correctIndex && (
                          <XCircle className="w-4 h-4 text-red-600 shrink-0" />
                        )}
                    </button>
                  );
                })}
              </div>

              {isAnswered && (
                <div
                  className={`p-4 rounded-lg border text-sm ${
                    isCorrect
                      ? 'bg-[#F1F8F4] border-[#1F7A45]/30 text-[#124729]'
                      : 'bg-amber-50 border-amber-200 text-amber-950'
                  }`}
                >
                  <p className="font-semibold mb-1">
                    {isCorrect ? 'Зөв хариуллаа!' : 'Анхаарах зүйл:'}
                  </p>
                  <p className="leading-relaxed opacity-90">
                    {currentQ.explanation}
                  </p>
                </div>
              )}

              <div className="flex justify-end pt-1">
                <button
                  type="button"
                  disabled={!isAnswered}
                  onClick={handleNext}
                  className="px-5 py-2.5 text-sm font-semibold rounded-lg bg-[#0D62A8] text-white hover:bg-[#0B4F8A] disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
                >
                  {qIndex + 1 < QUIZ_QUESTIONS.length
                    ? 'Дараагийн асуулт →'
                    : 'Үр дүнг харах'}
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="text-center max-w-md mx-auto">
                <Award className="w-12 h-12 text-[#1F7A45] mx-auto mb-2" />
                <h3 className="text-2xl font-bold text-[#10253A] tabular-nums">
                  Таны оноо: {score} / {QUIZ_QUESTIONS.length}
                </h3>
                <p className="text-sm font-medium text-[#0B4F8A] mt-1">
                  Цол: {getRankLabel(score)}
                </p>
              </div>

              {/* Interactive digital certificate preview */}
              <div className="max-w-lg mx-auto border border-[#0D62A8]/30 bg-gradient-to-br from-[#F2F7FC] via-white to-[#F1F8F4] rounded-xl p-6 text-center space-y-2.5">
                <p className="text-xs font-semibold text-[#1F7A45]">
                  Миний эх орон – Хөвсгөл тойрон · Танин мэдэхүйн батламж
                </p>
                <p className="text-xl font-display font-bold text-[#083963]">
                  {studentName.trim() || 'Сурагчийн нэр'}
                </p>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Хөвсгөл аймгийн 7 алхамт аяллын маршрутын сорилыг{' '}
                  <span className="font-mono font-semibold tabular-nums text-[#10253A]">
                    {Math.round((score / QUIZ_QUESTIONS.length) * 100)}%
                  </span>{' '}
                  амжилттай бөглөж, «{getRankLabel(score)}» тэмдэг хүртэв.
                </p>
              </div>

              <div className="max-w-md mx-auto flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  value={studentName}
                  onChange={(e) => setStudentName(e.target.value)}
                  placeholder="Батламж дээрх нэрээ бичнэ үү..."
                  className="flex-1 px-3.5 py-2 text-sm rounded-lg border border-slate-200 bg-white"
                />
                <button
                  type="button"
                  onClick={handleRestart}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-sm font-medium rounded-lg bg-[#1F7A45] text-white hover:bg-[#196339] cursor-pointer whitespace-nowrap"
                >
                  <RotateCcw className="w-4 h-4" />
                  Дахин өгөх
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: ECO RULES */}
      {tab === 'eco' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {ECO_RULES.map((rule) => (
              <div
                key={rule.number}
                className="bg-white border border-slate-200 rounded-xl p-5"
              >
                <p className="font-mono text-xs font-semibold text-[#1F7A45] mb-1">
                  Дүрэм {rule.number}
                </p>
                <h3 className="text-base font-bold text-[#10253A]">
                  {rule.title}
                </h3>
                <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
                  {rule.desc}
                </p>
              </div>
            ))}
          </div>

          <div className="bg-[#F1F8F4] border border-[#1F7A45]/25 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-base font-bold text-[#124729]">
                Эко-аялагчийн амлалт
              </h3>
              <p className="text-sm text-slate-700 mt-0.5">
                Би Хөвсгөл нуур болон эх орныхоо байгалийг цэвэр ариунаар нь хадгалж, дээрх 6 дүрмийг мөрдөн аялахаа амлаж байна.
              </p>
            </div>
            <button
              type="button"
              onClick={onToggleEcoPledge}
              className={`px-4 py-2.5 rounded-lg text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center gap-2 ${
                ecoPledged
                  ? 'bg-[#196339] text-white'
                  : 'bg-white border border-[#1F7A45] text-[#196339] hover:bg-[#1F7A45] hover:text-white'
              }`}
            >
              <CheckCircle2 className="w-4 h-4" />
              {ecoPledged ? 'Амлалт өгсөн' : 'Амлалт өгөх'}
            </button>
          </div>
        </div>
      )}

      {/* TAB 3: WILDLIFE GUIDE */}
      {tab === 'wildlife' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {WILDLIFE_GUIDE.map((item) => (
            <div
              key={item.name}
              className="bg-white border border-slate-200 rounded-xl p-5 space-y-2"
            >
              <div className="text-xs text-slate-500">
                <span className="font-medium text-[#0B4F8A]">{item.habitat}</span>
                <span className="mx-1.5" aria-hidden="true">·</span>
                <span className="text-[#1F7A45] font-medium">{item.status}</span>
              </div>
              <h3 className="text-base font-bold text-[#10253A]">
                {item.name}
              </h3>
              <p className="text-xs italic text-slate-400 font-mono">
                {item.latin}
              </p>
              <p className="text-sm text-slate-600 leading-relaxed pt-1">
                {item.desc}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
