import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  Flag,
  History,
  RotateCcw,
  Shuffle,
  Trophy,
  XCircle,
} from 'lucide-react';
import {
  QuestionCategory,
  QuestionItem,
  QuizHistoryEntry,
  ShuffledQuestion,
} from '../types';
import { buildShuffledQuiz, formatDuration, formatShortDate } from '../utils/quizUtils';

interface QuizViewProps {
  questions: QuestionItem[];
  categories: QuestionCategory[];
  history: QuizHistoryEntry[];
  preselectedCategory?: string | null;
  autoStartTrigger?: number;
  onSaveHistory: (entry: QuizHistoryEntry) => void;
  onClearHistory: () => void;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'];

export function QuizView({
  questions,
  categories,
  history,
  preselectedCategory,
  autoStartTrigger,
  onSaveHistory,
  onClearHistory,
}: QuizViewProps) {
  const [phase, setPhase] = useState<'setup' | 'running' | 'result'>('setup');
  const [filterKey, setFilterKey] = useState<string>('all');
  const [requestedCount, setRequestedCount] = useState<number>(20);
  const [shuffleOptions, setShuffleOptions] = useState<boolean>(true);
  const [instantFeedback, setInstantFeedback] = useState<boolean>(true);

  const [session, setSession] = useState<ShuffledQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [flagged, setFlagged] = useState<Record<string, boolean>>({});
  const [elapsedSec, setElapsedSec] = useState<number>(0);
  const [showNavGrid, setShowNavGrid] = useState<boolean>(false);
  const [lastCategoryLabel, setLastCategoryLabel] = useState<string>('Semua Materi');

  const getFilteredPool = (key: string): QuestionItem[] => {
    if (key === 'all') return questions;
    if (key === 'utama') return questions.filter((q) => q.source === 'utama');
    if (key === 'kustom') return questions.filter((q) => q.source === 'kustom');
    return questions.filter((q) => q.categoryId === key);
  };

  const getFilterLabel = (key: string): string => {
    if (key === 'all') return 'Semua Materi';
    if (key === 'utama') return '10 Soal Kuis Utama';
    if (key === 'kustom') return 'Soal Kustom';
    return categories.find((c) => c.id === key)?.shortName || 'Materi Terpilih';
  };

  const filteredPool = useMemo(() => getFilteredPool(filterKey), [filterKey, questions]);

  const startQuiz = (customPool?: QuestionItem[], customCount?: number, customLabel?: string) => {
    const pool = customPool ?? filteredPool;
    if (pool.length === 0) return;
    const count = customCount ?? Math.min(requestedCount, pool.length);
    const label = customLabel ?? getFilterLabel(filterKey);
    const shuffled = buildShuffledQuiz(pool, count, shuffleOptions);
    setSession(shuffled);
    setCurrentIndex(0);
    setAnswers({});
    setFlagged({});
    setElapsedSec(0);
    setLastCategoryLabel(label);
    setShowNavGrid(false);
    setPhase('running');
  };

  // Sync preselected category from Materi view
  useEffect(() => {
    if (preselectedCategory) {
      setFilterKey(preselectedCategory);
    }
  }, [preselectedCategory]);

  // Quick randomized launch triggered from Hero / Home card
  useEffect(() => {
    if (autoStartTrigger && autoStartTrigger > 0) {
      const pool = questions;
      if (pool.length > 0) {
        const shuffled = buildShuffledQuiz(pool, pool.length, true);
        setFilterKey('all');
        setRequestedCount(pool.length);
        setSession(shuffled);
        setCurrentIndex(0);
        setAnswers({});
        setFlagged({});
        setElapsedSec(0);
        setLastCategoryLabel(`Semua Materi (${pool.length} Soal Acak)`);
        setShowNavGrid(false);
        setPhase('running');
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoStartTrigger]);

  // Elapsed timer while running
  useEffect(() => {
    if (phase !== 'running') return;
    const timer = window.setInterval(() => setElapsedSec((prev) => prev + 1), 1000);
    return () => window.clearInterval(timer);
  }, [phase]);

  // Keyboard shortcuts during running quiz
  useEffect(() => {
    if (phase !== 'running' || session.length === 0) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      const item = session[currentIndex];
      if (!item) return;
      const key = e.key.toLowerCase();
      const map: Record<string, number> = { '1': 0, '2': 1, '3': 2, '4': 3, a: 0, b: 1, c: 2, d: 3 };
      if (key in map) {
        const chosenIdx = map[key];
        const alreadyAnswered = item.original.id in answers;
        if (!(instantFeedback && alreadyAnswered)) {
          setAnswers((prev) => ({ ...prev, [item.original.id]: chosenIdx }));
        }
      } else if (key === 'enter' || key === 'arrowright') {
        if (currentIndex < session.length - 1) setCurrentIndex((i) => i + 1);
      } else if (key === 'arrowleft') {
        if (currentIndex > 0) setCurrentIndex((i) => i - 1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [phase, session, currentIndex, answers, instantFeedback]);

  const finishQuiz = () => {
    let correct = 0;
    for (const s of session) {
      if (answers[s.original.id] === s.correctDisplayIndex) {
        correct++;
      }
    }
    const score = session.length > 0 ? Math.round((correct / session.length) * 100) : 0;
    onSaveHistory({
      id: `hist-${Date.now()}`,
      date: new Date().toISOString(),
      totalQuestions: session.length,
      correctCount: correct,
      score,
      durationSec: elapsedSec,
      categoryLabel: lastCategoryLabel,
    });
    setPhase('result');
  };

  // --- SETUP SCREEN ---
  if (phase === 'setup') {
    const countPresets = [10, 25, 50, filteredPool.length].filter(
      (v, idx, arr) => v > 0 && v <= filteredPool.length && arr.indexOf(v) === idx
    );

    return (
      <div className="space-y-6 pb-12">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="rounded-2xl border border-white/12 bg-[#0c2b56]/85 p-6 shadow-xl lg:col-span-8">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-xs font-semibold text-cyan-300">Pengacakan Otomatis Fisher-Yates</p>
                <h1 className="mt-1 text-2xl font-extrabold text-white sm:text-3xl">
                  Kuis Interaktif Ekonomi
                </h1>
              </div>
              <span className="font-mono text-xs font-semibold text-cyan-200 tabular-nums">
                Bank Tersedia: {questions.length} soal
              </span>
            </div>
            <p className="mt-2 text-sm text-sky-100/80">
              Setiap kali Anda memulai kuis, urutan soal dan posisi pilihan jawaban A–D langsung diacak ulang secara otomatis agar setiap sesi selalu berbeda.
            </p>

            {/* Filter by Topic */}
            <div className="mt-6">
              <p className="text-xs font-bold text-sky-200">1. Pilih cakupan materi</p>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {[
                  { id: 'all', label: `Semua Materi (${questions.length})` },
                  { id: 'utama', label: `10 Soal Utama (${questions.filter((q) => q.source === 'utama').length})` },
                  ...categories.map((cat) => ({
                    id: cat.id,
                    label: `${cat.shortName} (${questions.filter((q) => q.categoryId === cat.id).length})`,
                  })),
                  ...(questions.some((q) => q.source === 'kustom')
                    ? [{ id: 'kustom', label: `Soal Kustom (${questions.filter((q) => q.source === 'kustom').length})` }]
                    : []),
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      setFilterKey(opt.id);
                      const nextLen = getFilteredPool(opt.id).length;
                      if (requestedCount > nextLen) setRequestedCount(nextLen);
                    }}
                    className={`rounded-xl border px-3.5 py-2 text-xs font-semibold transition-all sm:text-sm ${
                      filterKey === opt.id
                        ? 'border-cyan-300 bg-cyan-400 text-[#052445] shadow-sm'
                        : 'border-white/12 bg-[#082144] text-sky-100 hover:border-white/30'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Count Selection */}
            <div className="mt-6">
              <p className="text-xs font-bold text-sky-200">2. Pilih jumlah soal</p>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {countPresets.map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setRequestedCount(n)}
                    className={`rounded-xl border px-4 py-2 font-mono text-sm font-bold tabular-nums transition-all ${
                      Math.min(requestedCount, filteredPool.length) === n
                        ? 'border-cyan-300 bg-sky-500/35 text-white'
                        : 'border-white/12 bg-[#082144] text-sky-200 hover:border-white/30'
                    }`}
                  >
                    {n === filteredPool.length ? `Semua (${n})` : `${n} Soal`}
                  </button>
                ))}
              </div>
            </div>

            {/* Mode Toggles */}
            <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <label className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#082144]/80 px-4 py-3 text-sm">
                <div>
                  <p className="font-semibold text-white">Acak urutan opsi A–D</p>
                  <p className="text-xs text-sky-200/70">Letak kunci jawaban ikut diacak</p>
                </div>
                <input
                  type="checkbox"
                  checked={shuffleOptions}
                  onChange={(e) => setShuffleOptions(e.target.checked)}
                  className="h-4 w-4 accent-cyan-400"
                />
              </label>

              <label className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#082144]/80 px-4 py-3 text-sm">
                <div>
                  <p className="font-semibold text-white">Pembahasan langsung</p>
                  <p className="text-xs text-sky-200/70">Tampilkan koreksi setelah klik</p>
                </div>
                <input
                  type="checkbox"
                  checked={instantFeedback}
                  onChange={(e) => setInstantFeedback(e.target.checked)}
                  className="h-4 w-4 accent-cyan-400"
                />
              </label>
            </div>

            {/* Launch Button */}
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                type="button"
                disabled={filteredPool.length === 0}
                onClick={() => startQuiz()}
                className="btn-cyan-glow inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-extrabold text-[#042444] disabled:opacity-50 sm:text-base"
              >
                <Shuffle className="h-4 w-4" aria-hidden="true" />
                <span>
                  Mulai Kuis Acak ({Math.min(requestedCount, filteredPool.length)} Soal)
                </span>
              </button>
              <button
                type="button"
                onClick={() => startQuiz(questions, questions.length, `Semua Materi (${questions.length} Soal Acak)`)}
                disabled={questions.length === 0}
                className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/8 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/15"
              >
                <Trophy className="h-4 w-4 text-cyan-300" aria-hidden="true" />
                <span>Ujian Penuh ({questions.length} Soal)</span>
              </button>
            </div>
          </div>

          {/* Quiz History Panel */}
          <div className="rounded-2xl border border-white/12 bg-[#0c2b56]/80 p-6 lg:col-span-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <History className="h-5 w-5 text-cyan-300" aria-hidden="true" />
                <h2 className="text-base font-bold text-white">Riwayat Nilai</h2>
              </div>
              {history.length > 0 && (
                <button
                  type="button"
                  onClick={onClearHistory}
                  className="text-xs font-medium text-sky-200/75 underline-offset-2 hover:text-rose-300 hover:underline"
                >
                  Hapus Riwayat
                </button>
              )}
            </div>

            {history.length === 0 ? (
              <div className="mt-5 rounded-xl border border-dashed border-white/15 bg-[#082144]/50 p-6 text-center text-sm text-sky-200/70">
                Belum ada riwayat kuis tersimpan. Selesaikan satu sesi kuis untuk melihat perkembangan skor Anda.
              </div>
            ) : (
              <ul className="mt-4 max-h-80 space-y-2.5 overflow-y-auto pr-1">
                {history.slice(0, 8).map((entry) => (
                  <li
                    key={entry.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#082144]/75 px-3.5 py-2.5"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-white">{entry.categoryLabel}</p>
                      <p className="mt-0.5 text-[11px] text-sky-200/70 tabular-nums">
                        {entry.correctCount}/{entry.totalQuestions} benar · {formatDuration(entry.durationSec)} ·{' '}
                        {formatShortDate(entry.date)}
                      </p>
                    </div>
                    <span
                      className={`shrink-0 font-mono text-base font-extrabold tabular-nums ${
                        entry.score >= 80
                          ? 'text-emerald-300'
                          : entry.score >= 60
                          ? 'text-cyan-300'
                          : 'text-amber-300'
                      }`}
                    >
                      {entry.score}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    );
  }

  // --- RUNNING SCREEN ---
  if (phase === 'running' && session.length > 0) {
    const current = session[currentIndex];
    const qId = current.original.id;
    const selectedIdx = answers[qId];
    const hasAnswered = selectedIdx !== undefined;
    const isCorrect = hasAnswered && selectedIdx === current.correctDisplayIndex;
    const answeredCount = Object.keys(answers).length;
    const catName =
      categories.find((c) => c.id === current.original.categoryId)?.shortName || 'Materi Ekonomi';

    return (
      <div className="space-y-4 pb-12">
        {/* Progress Top Bar */}
        <div className="rounded-2xl border border-white/12 bg-[#0c2b56]/85 px-5 py-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setPhase('setup')}
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 px-3 py-1.5 text-xs font-semibold text-sky-100 hover:bg-white/10"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Atur Ulang</span>
              </button>
              <span className="font-mono text-xs font-bold text-white tabular-nums">
                Soal {currentIndex + 1} / {session.length}
              </span>
            </div>

            <div className="flex items-center gap-3 text-xs font-semibold text-sky-100">
              <span className="inline-flex items-center gap-1.5 font-mono tabular-nums text-cyan-300">
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                {formatDuration(elapsedSec)}
              </span>
              <button
                type="button"
                onClick={() => setShowNavGrid((v) => !v)}
                className="rounded-lg border border-white/15 bg-[#082144] px-3 py-1.5 text-xs font-semibold text-white hover:border-cyan-300/50"
              >
                {showNavGrid ? 'Sembunyikan Nomor' : `Navigasi (${answeredCount}/${session.length})`}
              </button>
            </div>
          </div>

          <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-900/70">
            <div
              className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-sky-400 transition-all duration-200"
              style={{ width: `${Math.round(((currentIndex + 1) / session.length) * 100)}%` }}
            />
          </div>

          {showNavGrid && (
            <div className="mt-4 flex max-h-40 flex-wrap gap-1.5 overflow-y-auto border-t border-white/10 pt-3">
              {session.map((s, idx) => {
                const ans = answers[s.original.id];
                const isCur = idx === currentIndex;
                const isFlg = flagged[s.original.id];
                let style = 'bg-[#082144] text-sky-200 border-white/12';
                if (ans !== undefined) {
                  if (instantFeedback) {
                    style =
                      ans === s.correctDisplayIndex
                        ? 'bg-emerald-500/25 text-emerald-200 border-emerald-400/50'
                        : 'bg-rose-500/25 text-rose-200 border-rose-400/50';
                  } else {
                    style = 'bg-sky-500/30 text-white border-sky-400/50';
                  }
                }
                if (isCur) style = 'bg-cyan-400 text-[#052445] border-cyan-200 font-extrabold';
                return (
                  <button
                    key={s.original.id}
                    type="button"
                    onClick={() => setCurrentIndex(idx)}
                    className={`relative flex h-8 w-8 items-center justify-center rounded-lg border font-mono text-xs tabular-nums transition-colors ${style}`}
                  >
                    {idx + 1}
                    {isFlg && (
                      <span
                        className="absolute -top-0.5 -right-0.5 h-2 w-2 rounded-full bg-amber-400"
                        aria-label="Ditandai"
                      />
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Question Card */}
        <div className="rounded-2xl border border-white/12 bg-[#0c2b56]/90 p-6 shadow-xl sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-sky-200/80">
            <span>
              {current.original.code} · {catName} · {current.original.difficulty}
              {current.original.title ? ` · ${current.original.title}` : ''}
            </span>
            <button
              type="button"
              onClick={() => setFlagged((prev) => ({ ...prev, [qId]: !prev[qId] }))}
              className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors ${
                flagged[qId]
                  ? 'bg-amber-400/20 text-amber-200'
                  : 'text-sky-200/75 hover:bg-white/10 hover:text-white'
              }`}
            >
              <Flag className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{flagged[qId] ? 'Ditandai' : 'Tandai'}</span>
            </button>
          </div>

          <h2 className="mt-4 text-lg font-bold leading-relaxed text-white sm:text-xl">
            {current.original.question}
          </h2>

          {/* Options */}
          <div className="mt-6 space-y-3">
            {current.displayOptions.map((opt, idx) => {
              const isSelected = selectedIdx === idx;
              const isCorrectOption = idx === current.correctDisplayIndex;

              let btnClass =
                'border-white/15 bg-[#082144]/85 text-sky-50 hover:border-cyan-300/60 hover:bg-[#103263]';
              if (instantFeedback && hasAnswered) {
                if (isCorrectOption) {
                  btnClass = 'border-emerald-400 bg-emerald-500/20 text-emerald-50';
                } else if (isSelected && !isCorrectOption) {
                  btnClass = 'border-rose-400 bg-rose-500/20 text-rose-50';
                } else {
                  btnClass = 'border-white/8 bg-[#082144]/50 text-sky-200/60';
                }
              } else if (isSelected) {
                btnClass = 'border-cyan-300 bg-sky-500/30 text-white';
              }

              return (
                <button
                  key={`${qId}-${opt.originalIndex}`}
                  type="button"
                  disabled={instantFeedback && hasAnswered}
                  onClick={() => setAnswers((prev) => ({ ...prev, [qId]: idx }))}
                  className={`flex w-full items-start gap-3.5 rounded-xl border p-4 text-left text-sm leading-relaxed transition-all sm:text-base ${btnClass}`}
                >
                  <span
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg font-mono text-xs font-extrabold ${
                      instantFeedback && hasAnswered && isCorrectOption
                        ? 'bg-emerald-400 text-[#042419]'
                        : instantFeedback && hasAnswered && isSelected && !isCorrectOption
                        ? 'bg-rose-400 text-[#350712]'
                        : isSelected
                        ? 'bg-cyan-400 text-[#052445]'
                        : 'bg-white/10 text-cyan-200'
                    }`}
                  >
                    {OPTION_LETTERS[idx]}
                  </span>
                  <span className="flex-1 pt-0.5">{opt.text}</span>
                  {instantFeedback && hasAnswered && isCorrectOption && (
                    <span className="inline-flex shrink-0 items-center gap-1 pt-0.5 text-xs font-bold text-emerald-300">
                      <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                      Benar
                    </span>
                  )}
                  {instantFeedback && hasAnswered && isSelected && !isCorrectOption && (
                    <span className="inline-flex shrink-0 items-center gap-1 pt-0.5 text-xs font-bold text-rose-300">
                      <XCircle className="h-4 w-4" aria-hidden="true" />
                      Salah
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Instant Feedback Explanation */}
          {instantFeedback && hasAnswered && (
            <div
              className={`mt-5 rounded-xl border p-4 text-sm leading-relaxed ${
                isCorrect
                  ? 'border-emerald-400/40 bg-emerald-500/12 text-emerald-50'
                  : 'border-rose-400/40 bg-rose-500/12 text-rose-50'
              }`}
            >
              <p className="font-bold">
                {isCorrect
                  ? 'Jawaban Anda benar.'
                  : `Jawaban kurang tepat. Kunci yang benar: ${OPTION_LETTERS[current.correctDisplayIndex]}.`}
              </p>
              <p className="mt-1.5 text-sky-50/90">
                <strong className="font-semibold text-white">Pembahasan:</strong>{' '}
                {current.original.explanation}
              </p>
            </div>
          )}

          {/* Action Bar */}
          <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-5">
            <button
              type="button"
              disabled={currentIndex === 0}
              onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
              className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-[#082144] px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-40"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Sebelumnya</span>
            </button>

            <div className="flex items-center gap-2">
              {currentIndex < session.length - 1 ? (
                <button
                  type="button"
                  onClick={() => setCurrentIndex((i) => Math.min(session.length - 1, i + 1))}
                  className="btn-cyan-glow inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-bold text-[#042444]"
                >
                  <span>Soal Berikutnya</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              ) : null}

              <button
                type="button"
                onClick={finishQuiz}
                className={`inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-bold ${
                  currentIndex === session.length - 1
                    ? 'btn-cyan-glow text-[#042444]'
                    : 'border border-cyan-300/40 bg-cyan-400/15 text-cyan-200 hover:bg-cyan-400/25'
                }`}
              >
                <Trophy className="h-4 w-4" aria-hidden="true" />
                <span>Selesai &amp; Nilai</span>
              </button>
            </div>
          </div>

          <p className="mt-3 text-center text-[11px] text-sky-200/60">
            Pintasan papan ketik: tekan A–D atau 1–4 untuk menjawab, panah kiri/kanan atau Enter untuk berpindah soal.
          </p>
        </div>
      </div>
    );
  }

  // --- RESULT SCREEN ---
  const total = session.length;
  const correctList = session.filter((s) => answers[s.original.id] === s.correctDisplayIndex);
  const wrongItems = session
    .filter((s) => answers[s.original.id] !== s.correctDisplayIndex)
    .map((s) => s.original);
  const unansweredCount = session.filter((s) => answers[s.original.id] === undefined).length;
  const finalScore = total > 0 ? Math.round((correctList.length / total) * 100) : 0;

  return (
    <div className="space-y-6 pb-12">
      <div className="rounded-2xl border border-cyan-300/30 bg-gradient-to-br from-[#0e3973] to-[#0b274f] p-6 shadow-xl sm:p-8">
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-xs font-semibold text-cyan-300">
              Hasil Evaluasi · {lastCategoryLabel}
            </p>
            <h1 className="mt-1 text-2xl font-extrabold text-white sm:text-3xl">
              Skor Akhir: <span className="font-mono text-cyan-300 tabular-nums">{finalScore}</span> / 100
            </h1>
            <p className="mt-1.5 text-sm text-sky-100/85">
              {finalScore >= 85
                ? 'Sangat baik. Pemahaman Anda terhadap Masalah Pokok & Sistem Ekonomi sudah mantap.'
                : finalScore >= 65
                ? 'Bagus. Tingkatkan kembali beberapa poin melalui pembahasan soal di bawah.'
                : 'Tetap semangat. Pelajari kembali ringkasan materi dan coba ulangi soal yang masih salah.'}
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="rounded-xl border border-white/12 bg-[#082144]/80 px-4 py-3">
              <p className="font-mono text-xl font-extrabold text-emerald-300 tabular-nums">
                {correctList.length}
              </p>
              <p className="text-xs text-sky-200/80">Benar</p>
            </div>
            <div className="rounded-xl border border-white/12 bg-[#082144]/80 px-4 py-3">
              <p className="font-mono text-xl font-extrabold text-rose-300 tabular-nums">
                {wrongItems.length - unansweredCount}
              </p>
              <p className="text-xs text-sky-200/80">Salah</p>
            </div>
            <div className="rounded-xl border border-white/12 bg-[#082144]/80 px-4 py-3">
              <p className="font-mono text-xl font-extrabold text-cyan-300 tabular-nums">
                {formatDuration(elapsedSec)}
              </p>
              <p className="text-xs text-sky-200/80">Durasi</p>
            </div>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => startQuiz(filteredPool, total, lastCategoryLabel)}
            className="btn-cyan-glow inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-bold text-[#042444]"
          >
            <Shuffle className="h-4 w-4" aria-hidden="true" />
            <span>Ulangi (Acak Baru)</span>
          </button>

          {wrongItems.length > 0 && (
            <button
              type="button"
              onClick={() => startQuiz(wrongItems, wrongItems.length, `Perbaikan (${wrongItems.length} Soal)`)}
              className="inline-flex items-center gap-2 rounded-xl border border-amber-300/45 bg-amber-500/15 px-5 py-2.5 text-sm font-bold text-amber-100 hover:bg-amber-500/25"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>Ulangi Soal Salah ({wrongItems.length})</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setPhase('setup')}
            className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/8 px-5 py-2.5 text-sm font-semibold text-white hover:bg-white/15"
          >
            <span>Kembali ke Pengaturan</span>
          </button>
        </div>
      </div>

      {/* Review List */}
      <div className="rounded-2xl border border-white/12 bg-[#0c2b56]/80 p-6">
        <h2 className="text-lg font-bold text-white">Pembahasan Lengkap ({total} Soal)</h2>
        <div className="mt-4 space-y-3">
          {session.map((s, idx) => {
            const userIdx = answers[s.original.id];
            const ok = userIdx === s.correctDisplayIndex;
            return (
              <div
                key={s.original.id}
                className={`rounded-xl border p-4 ${
                  ok
                    ? 'border-emerald-400/30 bg-emerald-500/8'
                    : 'border-rose-400/30 bg-rose-500/8'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-mono font-bold text-sky-200 tabular-nums">
                    #{idx + 1} · {s.original.code}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 font-bold ${
                      ok ? 'text-emerald-300' : 'text-rose-300'
                    }`}
                  >
                    {ok ? (
                      <>
                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" /> Benar
                      </>
                    ) : (
                      <>
                        <XCircle className="h-3.5 w-3.5" aria-hidden="true" />{' '}
                        {userIdx === undefined ? 'Belum Dijawab' : 'Salah'}
                      </>
                    )}
                  </span>
                </div>
                <p className="mt-2 text-sm font-semibold text-white">{s.original.question}</p>
                <p className="mt-1.5 text-xs text-sky-100/85">
                  <strong>Kunci:</strong> {OPTION_LETTERS[s.correctDisplayIndex]}.{' '}
                  {s.displayOptions[s.correctDisplayIndex]?.text}
                  {userIdx !== undefined && !ok && (
                    <>
                      {' '}
                      · <strong className="text-rose-200">Jawaban Anda:</strong>{' '}
                      {OPTION_LETTERS[userIdx]}. {s.displayOptions[userIdx]?.text}
                    </>
                  )}
                </p>
                <p className="mt-1 text-xs text-sky-200/75">
                  <strong>Pembahasan:</strong> {s.original.explanation}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
