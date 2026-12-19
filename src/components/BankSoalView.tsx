import { useMemo, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Copy,
  Download,
  Edit3,
  FolderEdit,
  Plus,
  RotateCcw,
  Search,
  Shuffle,
  Tag,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { BankMeta, Difficulty, QuestionCategory, QuestionItem } from '../types';
import { generateNextCode, shuffleArray } from '../utils/quizUtils';

interface BankSoalViewProps {
  questions: QuestionItem[];
  categories: QuestionCategory[];
  bankMeta: BankMeta;
  onAddQuestion: (item: QuestionItem) => void;
  onUpdateQuestion: (item: QuestionItem) => void;
  onDeleteQuestions: (ids: string[]) => void;
  onRenameBank: (meta: BankMeta) => void;
  onSaveCategories: (categories: QuestionCategory[]) => void;
  onReplaceAllQuestions: (items: QuestionItem[], message: string) => void;
  onResetDefaults: () => void;
  onNotify: (text: string, tone?: 'success' | 'info' | 'warning' | 'error') => void;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'];
const PAGE_SIZE = 15;

export function BankSoalView({
  questions,
  categories,
  bankMeta,
  onAddQuestion,
  onUpdateQuestion,
  onDeleteQuestions,
  onRenameBank,
  onSaveCategories,
  onReplaceAllQuestions,
  onResetDefaults,
  onNotify,
}: BankSoalViewProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [search, setSearch] = useState('');
  const [filterCat, setFilterCat] = useState('all');
  const [filterSource, setFilterSource] = useState('all');
  const [filterDiff, setFilterDiff] = useState('all');
  const [sortBy, setSortBy] = useState<'default' | 'newest' | 'code' | 'az'>('default');
  const [page, setPage] = useState(1);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  // Modals
  const [editingQuestion, setEditingQuestion] = useState<QuestionItem | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [showRenameBankModal, setShowRenameBankModal] = useState(false);
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<{ ids: string[]; label: string } | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  // Rename Bank Form State
  const [draftTitle, setDraftTitle] = useState(bankMeta.bankTitle);
  const [draftSubtitle, setDraftSubtitle] = useState(bankMeta.bankSubtitle);

  // Category Edit State
  const [draftCategories, setDraftCategories] = useState<QuestionCategory[]>(categories);
  const [newCatName, setNewCatName] = useState('');

  // Question Form State
  const [formCode, setFormCode] = useState('');
  const [formTitle, setFormTitle] = useState('');
  const [formQuestion, setFormQuestion] = useState('');
  const [formOptions, setFormOptions] = useState<[string, string, string, string]>(['', '', '', '']);
  const [formCorrect, setFormCorrect] = useState<0 | 1 | 2 | 3>(0);
  const [formExplanation, setFormExplanation] = useState('');
  const [formCategory, setFormCategory] = useState<string>(categories[0]?.id || 'kelangkaan');
  const [formDifficulty, setFormDifficulty] = useState<Difficulty>('Mudah');

  const filteredQuestions = useMemo(() => {
    const q = search.trim().toLowerCase();
    let list = questions.filter((item) => {
      if (filterCat !== 'all' && item.categoryId !== filterCat) return false;
      if (filterSource !== 'all' && item.source !== filterSource) return false;
      if (filterDiff !== 'all' && item.difficulty !== filterDiff) return false;
      if (q) {
        const hay = [
          item.code,
          item.title || '',
          item.question,
          ...item.options,
          item.explanation,
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (sortBy === 'newest') {
      list = [...list].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
    } else if (sortBy === 'code') {
      list = [...list].sort((a, b) => a.code.localeCompare(b.code));
    } else if (sortBy === 'az') {
      list = [...list].sort((a, b) => a.question.localeCompare(b.question));
    }
    return list;
  }, [questions, search, filterCat, filterSource, filterDiff, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filteredQuestions.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginated = filteredQuestions.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const openCreateModal = () => {
    setIsCreating(true);
    setEditingQuestion(null);
    setFormCode(generateNextCode(questions, 'KS'));
    setFormTitle('');
    setFormQuestion('');
    setFormOptions(['', '', '', '']);
    setFormCorrect(0);
    setFormExplanation('');
    setFormCategory(categories[0]?.id || 'kelangkaan');
    setFormDifficulty('Sedang');
  };

  const openEditModal = (item: QuestionItem) => {
    setIsCreating(false);
    setEditingQuestion(item);
    setFormCode(item.code);
    setFormTitle(item.title || '');
    setFormQuestion(item.question);
    setFormOptions([...item.options] as [string, string, string, string]);
    setFormCorrect(item.correctIndex);
    setFormExplanation(item.explanation);
    setFormCategory(item.categoryId);
    setFormDifficulty(item.difficulty);
  };

  const handleSaveQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formQuestion.trim()) {
      onNotify('Isi pertanyaan tidak boleh kosong.', 'warning');
      return;
    }
    if (formOptions.some((o) => !o.trim())) {
      onNotify('Semua pilihan jawaban A, B, C, dan D wajib diisi.', 'warning');
      return;
    }

    const now = new Date().toISOString();
    if (isCreating) {
      const newItem: QuestionItem = {
        id: `custom-${Date.now()}`,
        code: formCode.trim() || generateNextCode(questions, 'KS'),
        title: formTitle.trim() || undefined,
        question: formQuestion.trim(),
        options: formOptions.map((o) => o.trim()) as [string, string, string, string],
        correctIndex: formCorrect,
        explanation:
          formExplanation.trim() || 'Pembahasan belum ditambahkan untuk soal ini.',
        categoryId: formCategory,
        difficulty: formDifficulty,
        source: 'kustom',
        updatedAt: now,
      };
      onAddQuestion(newItem);
      setIsCreating(false);
      setPage(1);
    } else if (editingQuestion) {
      const updated: QuestionItem = {
        ...editingQuestion,
        code: formCode.trim() || editingQuestion.code,
        title: formTitle.trim() || undefined,
        question: formQuestion.trim(),
        options: formOptions.map((o) => o.trim()) as [string, string, string, string],
        correctIndex: formCorrect,
        explanation: formExplanation.trim(),
        categoryId: formCategory,
        difficulty: formDifficulty,
        updatedAt: now,
      };
      onUpdateQuestion(updated);
      setEditingQuestion(null);
    }
  };

  const handleDuplicate = (item: QuestionItem) => {
    const copy: QuestionItem = {
      ...item,
      id: `dup-${Date.now()}`,
      code: generateNextCode(questions, 'KS'),
      title: item.title ? `${item.title} (Salinan)` : 'Salinan Soal',
      source: 'kustom',
      updatedAt: new Date().toISOString(),
    };
    onAddQuestion(copy);
  };

  const handleExportJson = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      meta: bankMeta,
      categories,
      questions,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'bank-soal-ekonomi-kita.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    onNotify(`Berhasil mengekspor ${questions.length} soal ke file JSON.`, 'success');
  };

  const handleImportJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        const incomingQuestions: QuestionItem[] = Array.isArray(parsed)
          ? parsed
          : Array.isArray(parsed?.questions)
          ? parsed.questions
          : [];
        if (incomingQuestions.length === 0) {
          onNotify('Format JSON tidak valid atau tidak berisi daftar soal.', 'error');
          return;
        }
        const sanitized: QuestionItem[] = incomingQuestions
          .filter((item) => item && typeof item.question === 'string' && Array.isArray(item.options) && item.options.length === 4)
          .map((item, idx) => ({
            id: item.id || `imp-${Date.now()}-${idx}`,
            code: item.code || `IMP-${String(idx + 1).padStart(3, '0')}`,
            title: typeof item.title === 'string' ? item.title : undefined,
            question: item.question,
            options: [
              String(item.options[0]),
              String(item.options[1]),
              String(item.options[2]),
              String(item.options[3]),
            ],
            correctIndex: ([0, 1, 2, 3].includes(item.correctIndex) ? item.correctIndex : 0) as 0 | 1 | 2 | 3,
            explanation: typeof item.explanation === 'string' ? item.explanation : '',
            categoryId: typeof item.categoryId === 'string' ? item.categoryId : 'kelangkaan',
            difficulty: item.difficulty === 'Sulit' || item.difficulty === 'Sedang' ? item.difficulty : 'Mudah',
            source: item.source === 'utama' || item.source === 'pg' ? item.source : 'kustom',
            updatedAt: item.updatedAt || new Date().toISOString(),
          }));

        if (parsed?.meta?.bankTitle) {
          onRenameBank({
            bankTitle: String(parsed.meta.bankTitle),
            bankSubtitle: String(parsed.meta.bankSubtitle || bankMeta.bankSubtitle),
          });
        }
        if (Array.isArray(parsed?.categories) && parsed.categories.length > 0) {
          onSaveCategories(parsed.categories);
        }
        onReplaceAllQuestions(sanitized, `Berhasil mengimpor ${sanitized.length} soal dari JSON.`);
        setPage(1);
      } catch {
        onNotify('Gagal membaca file JSON. Pastikan struktur file benar.', 'error');
      } finally {
        if (fileInputRef.current) fileInputRef.current.value = '';
      }
    };
    reader.readAsText(file);
  };

  const toggleSelectAllOnPage = () => {
    const pageIds = paginated.map((q) => q.id);
    const allSelected = pageIds.every((id) => selectedIds.includes(id));
    if (allSelected) {
      setSelectedIds((prev) => prev.filter((id) => !pageIds.includes(id)));
    } else {
      setSelectedIds((prev) => Array.from(new Set([...prev, ...pageIds])));
    }
  };

  const getCategoryShort = (id: string) =>
    categories.find((c) => c.id === id)?.shortName || id;

  return (
    <div className="space-y-6 pb-12">
      {/* Bank Header with Rename & Data Management Controls */}
      <div className="rounded-2xl border border-white/12 bg-[#0c2b56]/85 p-6 shadow-xl">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <p className="text-xs font-semibold text-cyan-300">
                Manajemen Data CRUD · {questions.length} Soal Tersimpan
              </p>
              <button
                type="button"
                onClick={() => {
                  setDraftTitle(bankMeta.bankTitle);
                  setDraftSubtitle(bankMeta.bankSubtitle);
                  setShowRenameBankModal(true);
                }}
                className="inline-flex items-center gap-1 rounded-md border border-cyan-300/35 bg-cyan-400/10 px-2 py-0.5 text-[11px] font-semibold text-cyan-200 hover:bg-cyan-400/20"
              >
                <Edit3 className="h-3 w-3" aria-hidden="true" />
                <span>Rename Bank</span>
              </button>
            </div>
            <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-white">
              {bankMeta.bankTitle}
            </h1>
            <p className="mt-1 text-sm text-sky-100/80">{bankMeta.bankSubtitle}</p>
          </div>

          {/* Primary CRUD Action Bar */}
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={openCreateModal}
              className="btn-cyan-glow inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-bold text-[#042444]"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Tambah Soal</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setDraftCategories(categories.map((c) => ({ ...c })));
                setNewCatName('');
                setShowCategoryModal(true);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-[#082144] px-3.5 py-2 text-xs font-semibold text-sky-100 hover:border-cyan-300/40 sm:text-sm"
            >
              <FolderEdit className="h-4 w-4 text-cyan-300" aria-hidden="true" />
              <span>Kelola Kategori</span>
            </button>

            <button
              type="button"
              onClick={() => {
                onReplaceAllQuestions(
                  shuffleArray(questions),
                  'Urutan tampilan bank soal berhasil diacak ulang.'
                );
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-[#082144] px-3.5 py-2 text-xs font-semibold text-sky-100 hover:border-cyan-300/40 sm:text-sm"
            >
              <Shuffle className="h-4 w-4 text-cyan-300" aria-hidden="true" />
              <span>Acak Urutan</span>
            </button>

            <button
              type="button"
              onClick={handleExportJson}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-[#082144] px-3.5 py-2 text-xs font-semibold text-sky-100 hover:border-cyan-300/40 sm:text-sm"
            >
              <Download className="h-4 w-4 text-cyan-300" aria-hidden="true" />
              <span>Ekspor JSON</span>
            </button>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-[#082144] px-3.5 py-2 text-xs font-semibold text-sky-100 hover:border-cyan-300/40 sm:text-sm"
            >
              <Upload className="h-4 w-4 text-cyan-300" aria-hidden="true" />
              <span>Impor JSON</span>
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              onChange={handleImportJson}
              className="hidden"
            />

            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-amber-400/35 bg-amber-500/12 px-3.5 py-2 text-xs font-semibold text-amber-200 hover:bg-amber-500/20 sm:text-sm"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>Reset 110 Soal</span>
            </button>
          </div>
        </div>

        {/* Summary Metrics Strip */}
        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-xl border border-white/10 bg-[#082144]/75 px-4 py-3">
            <p className="text-xs text-sky-200/70">Total Soal</p>
            <p className="font-mono text-xl font-extrabold text-white tabular-nums">
              {questions.length}
            </p>
          </div>
          <div className="rounded-xl border border-white/10 bg-[#082144]/75 px-4 py-3">
            <p className="text-xs text-sky-200/70">Soal Utama</p>
            <p className="font-mono text-xl font-extrabold text-cyan-300 tabular-nums">
              {questions.filter((q) => q.source === 'utama').length}
            </p>
          </div>
          <div className="rounded-xl border border-white/10 bg-[#082144]/75 px-4 py-3">
            <p className="text-xs text-sky-200/70">Soal PG Bawaan</p>
            <p className="font-mono text-xl font-extrabold text-sky-300 tabular-nums">
              {questions.filter((q) => q.source === 'pg').length}
            </p>
          </div>
          <div className="rounded-xl border border-white/10 bg-[#082144]/75 px-4 py-3">
            <p className="text-xs text-sky-200/70">Soal Kustom</p>
            <p className="font-mono text-xl font-extrabold text-emerald-300 tabular-nums">
              {questions.filter((q) => q.source === 'kustom').length}
            </p>
          </div>
        </div>
      </div>

      {/* Filter & Search Toolbar */}
      <div className="rounded-2xl border border-white/12 bg-[#0c2b56]/80 p-4 sm:p-5">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
          <div className="relative md:col-span-5">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-sky-200/60"
              aria-hidden="true"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Cari kode, judul, pertanyaan, atau pembahasan..."
              className="w-full rounded-xl border border-white/15 bg-[#082144] py-2.5 pr-4 pl-10 text-sm text-white placeholder:text-sky-200/50 focus:border-cyan-400 focus:outline-none"
            />
          </div>

          <select
            value={filterCat}
            onChange={(e) => {
              setFilterCat(e.target.value);
              setPage(1);
            }}
            aria-label="Filter kategori"
            className="rounded-xl border border-white/15 bg-[#082144] px-3 py-2.5 text-sm text-white focus:border-cyan-400 focus:outline-none md:col-span-3"
          >
            <option value="all">Semua Kategori</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.shortName}
              </option>
            ))}
          </select>

          <select
            value={filterSource}
            onChange={(e) => {
              setFilterSource(e.target.value);
              setPage(1);
            }}
            aria-label="Filter sumber soal"
            className="rounded-xl border border-white/15 bg-[#082144] px-3 py-2.5 text-sm text-white focus:border-cyan-400 focus:outline-none md:col-span-2"
          >
            <option value="all">Semua Sumber</option>
            <option value="utama">10 Utama</option>
            <option value="pg">100 PG</option>
            <option value="kustom">Kustom</option>
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
            aria-label="Urutkan soal"
            className="rounded-xl border border-white/15 bg-[#082144] px-3 py-2.5 text-sm text-white focus:border-cyan-400 focus:outline-none md:col-span-2"
          >
            <option value="default">Urutan Bank</option>
            <option value="newest">Terbaru Diubah</option>
            <option value="code">Kode Soal</option>
            <option value="az">Abjad A–Z</option>
          </select>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-sky-200/80">
          <div className="flex items-center gap-3">
            <label className="inline-flex cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                checked={paginated.length > 0 && paginated.every((q) => selectedIds.includes(q.id))}
                onChange={toggleSelectAllOnPage}
                className="h-4 w-4 accent-cyan-400"
              />
              <span>Pilih halaman ini</span>
            </label>
            <span className="tabular-nums">
              Menampilkan {paginated.length} dari {filteredQuestions.length} soal cocok
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {filterDiff !== 'all' && (
              <button
                type="button"
                onClick={() => setFilterDiff('all')}
                className="text-cyan-300 underline"
              >
                Reset Kesulitan
              </button>
            )}
            {selectedIds.length > 0 && (
              <button
                type="button"
                onClick={() =>
                  setConfirmDelete({
                    ids: selectedIds,
                    label: `${selectedIds.length} soal terpilih`,
                  })
                }
                className="inline-flex items-center gap-1.5 rounded-lg border border-rose-400/50 bg-rose-500/20 px-3 py-1 text-xs font-bold text-rose-100 hover:bg-rose-500/30"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Hapus Terpilih ({selectedIds.length})</span>
              </button>
            )}
          </div>
        </div>

        {/* Difficulty Quick Filter */}
        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          {(['all', 'Mudah', 'Sedang', 'Sulit'] as const).map((lvl) => (
            <button
              key={lvl}
              type="button"
              onClick={() => {
                setFilterDiff(lvl);
                setPage(1);
              }}
              className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors ${
                filterDiff === lvl
                  ? 'bg-cyan-400 text-[#052445]'
                  : 'bg-[#082144] text-sky-200 hover:bg-white/10'
              }`}
            >
              {lvl === 'all' ? 'Semua Level' : lvl}
            </button>
          ))}
        </div>

        {/* Questions List */}
        {paginated.length === 0 ? (
          <div className="mt-6 rounded-xl border border-dashed border-white/15 bg-[#082144]/50 p-10 text-center text-sm text-sky-200/75">
            Tidak ada soal yang cocok dengan pencarian atau filter saat ini.
          </div>
        ) : (
          <div className="mt-4 space-y-2.5">
            {paginated.map((item) => {
              const checked = selectedIds.includes(item.id);
              return (
                <article
                  key={item.id}
                  className={`rounded-xl border p-4 transition-colors ${
                    checked
                      ? 'border-cyan-400/70 bg-sky-500/15'
                      : 'border-white/10 bg-[#082144]/75 hover:border-white/25'
                  }`}
                >
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() =>
                        setSelectedIds((prev) =>
                          prev.includes(item.id)
                            ? prev.filter((id) => id !== item.id)
                            : [...prev, item.id]
                        )
                      }
                      aria-label={`Pilih soal ${item.code}`}
                      className="mt-1 h-4 w-4 shrink-0 accent-cyan-400"
                    />

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-sky-200/75">
                        <span className="font-mono font-bold text-cyan-300 tabular-nums">
                          {item.code}
                        </span>
                        {item.title && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="font-semibold text-white">{item.title}</span>
                          </>
                        )}
                        <span aria-hidden="true">·</span>
                        <span>{getCategoryShort(item.categoryId)}</span>
                        <span aria-hidden="true">·</span>
                        <span>{item.difficulty}</span>
                        <span aria-hidden="true">·</span>
                        <span>
                          {item.source === 'utama'
                            ? 'Utama'
                            : item.source === 'kustom'
                            ? 'Kustom'
                            : 'PG'}
                        </span>
                      </div>

                      <p className="mt-1.5 text-sm font-semibold leading-relaxed text-white">
                        {item.question}
                      </p>

                      <div className="mt-2 grid grid-cols-1 gap-1 text-xs text-sky-100/80 sm:grid-cols-2">
                        {item.options.map((opt, idx) => (
                          <p
                            key={idx}
                            className={
                              idx === item.correctIndex
                                ? 'font-bold text-emerald-300'
                                : ''
                            }
                          >
                            {OPTION_LETTERS[idx]}. {opt}
                            {idx === item.correctIndex ? ' ✓' : ''}
                          </p>
                        ))}
                      </div>
                      {item.explanation && (
                        <p className="mt-2 text-xs text-sky-200/70">
                          Pembahasan: {item.explanation}
                        </p>
                      )}
                    </div>

                    <div className="flex shrink-0 items-center gap-1.5 sm:flex-col sm:items-end">
                      <button
                        type="button"
                        onClick={() => openEditModal(item)}
                        className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-white/8 px-3 py-1.5 text-xs font-semibold text-white hover:border-cyan-300/60 hover:bg-cyan-400/20"
                      >
                        <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDuplicate(item)}
                        className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-semibold text-sky-200 hover:bg-white/15 hover:text-white"
                      >
                        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Duplikat</span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setConfirmDelete({ ids: [item.id], label: `soal ${item.code}` })
                        }
                        className="inline-flex items-center gap-1 rounded-lg border border-rose-400/30 bg-rose-500/12 px-3 py-1.5 text-xs font-semibold text-rose-200 hover:bg-rose-500/25"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Hapus</span>
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="mt-5 flex items-center justify-between gap-2 border-t border-white/10 pt-4 text-xs text-sky-200">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-[#082144] px-3 py-1.5 font-semibold text-white disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" /> Prev
            </button>
            <span className="font-mono tabular-nums">
              Halaman {safePage} / {totalPages}
            </span>
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-[#082144] px-3 py-1.5 font-semibold text-white disabled:opacity-40"
            >
              Next <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>

      {/* CREATE / EDIT QUESTION MODAL */}
      {(isCreating || editingQuestion) && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/75 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={handleSaveQuestion}
            className="my-8 w-full max-w-2xl rounded-2xl border border-cyan-300/30 bg-[#0d2d59] p-6 text-white shadow-2xl"
          >
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-lg font-extrabold">
                {isCreating ? 'Tambah Soal Baru' : `Edit / Rename Soal (${editingQuestion?.code})`}
              </h2>
              <button
                type="button"
                onClick={() => {
                  setIsCreating(false);
                  setEditingQuestion(null);
                }}
                aria-label="Tutup form"
                className="rounded-lg p-1.5 text-sky-200 hover:bg-white/10"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="text-xs font-semibold text-sky-200">Kode Soal</label>
                <input
                  type="text"
                  value={formCode}
                  onChange={(e) => setFormCode(e.target.value)}
                  placeholder="Misal: KS-001"
                  className="mt-1 w-full rounded-xl border border-white/15 bg-[#082144] px-3 py-2 font-mono text-sm text-white focus:border-cyan-400 focus:outline-none"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-sky-200">
                  Nama / Label Soal (Opsional)
                </label>
                <input
                  type="text"
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  placeholder="Misal: Studi Kasus Kelangkaan"
                  className="mt-1 w-full rounded-xl border border-white/15 bg-[#082144] px-3 py-2 text-sm text-white focus:border-cyan-400 focus:outline-none"
                />
              </div>
            </div>

            <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="text-xs font-semibold text-sky-200">Kategori Materi</label>
                <select
                  value={formCategory}
                  onChange={(e) => setFormCategory(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-white/15 bg-[#082144] px-3 py-2 text-sm text-white focus:border-cyan-400 focus:outline-none"
                >
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold text-sky-200">Tingkat Kesulitan</label>
                <select
                  value={formDifficulty}
                  onChange={(e) => setFormDifficulty(e.target.value as Difficulty)}
                  className="mt-1 w-full rounded-xl border border-white/15 bg-[#082144] px-3 py-2 text-sm text-white focus:border-cyan-400 focus:outline-none"
                >
                  <option value="Mudah">Mudah</option>
                  <option value="Sedang">Sedang</option>
                  <option value="Sulit">Sulit</option>
                </select>
              </div>
            </div>

            <div className="mt-3">
              <label className="text-xs font-semibold text-sky-200">Pertanyaan</label>
              <textarea
                rows={3}
                required
                value={formQuestion}
                onChange={(e) => setFormQuestion(e.target.value)}
                placeholder="Tuliskan teks pertanyaan pilihan ganda..."
                className="mt-1 w-full rounded-xl border border-white/15 bg-[#082144] px-3 py-2 text-sm text-white focus:border-cyan-400 focus:outline-none"
              />
            </div>

            <div className="mt-3 space-y-2">
              <p className="text-xs font-semibold text-sky-200">
                Pilihan Jawaban (pilih tombol radio untuk kunci yang benar)
              </p>
              {([0, 1, 2, 3] as const).map((idx) => (
                <div key={idx} className="flex items-center gap-2.5">
                  <input
                    type="radio"
                    name="correctKey"
                    checked={formCorrect === idx}
                    onChange={() => setFormCorrect(idx)}
                    aria-label={`Set opsi ${OPTION_LETTERS[idx]} sebagai jawaban benar`}
                    className="h-4 w-4 shrink-0 accent-emerald-400"
                  />
                  <span className="w-5 font-mono text-xs font-bold text-cyan-300">
                    {OPTION_LETTERS[idx]}.
                  </span>
                  <input
                    type="text"
                    required
                    value={formOptions[idx]}
                    onChange={(e) => {
                      const next = [...formOptions] as [string, string, string, string];
                      next[idx] = e.target.value;
                      setFormOptions(next);
                    }}
                    placeholder={`Pilihan ${OPTION_LETTERS[idx]}`}
                    className="flex-1 rounded-xl border border-white/15 bg-[#082144] px-3 py-2 text-sm text-white focus:border-cyan-400 focus:outline-none"
                  />
                </div>
              ))}
            </div>

            <div className="mt-3">
              <label className="text-xs font-semibold text-sky-200">Pembahasan / Penjelasan</label>
              <textarea
                rows={2}
                value={formExplanation}
                onChange={(e) => setFormExplanation(e.target.value)}
                placeholder="Jelaskan alasan mengapa kunci jawaban tersebut benar..."
                className="mt-1 w-full rounded-xl border border-white/15 bg-[#082144] px-3 py-2 text-sm text-white focus:border-cyan-400 focus:outline-none"
              />
            </div>

            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setIsCreating(false);
                  setEditingQuestion(null);
                }}
                className="rounded-xl border border-white/15 px-4 py-2 text-sm font-semibold text-sky-100 hover:bg-white/10"
              >
                Batal
              </button>
              <button
                type="submit"
                className="btn-cyan-glow rounded-xl px-5 py-2 text-sm font-bold text-[#042444]"
              >
                {isCreating ? 'Simpan Soal Baru' : 'Simpan Perubahan'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* RENAME BANK MODAL */}
      {showRenameBankModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!draftTitle.trim()) return;
              onRenameBank({
                bankTitle: draftTitle.trim(),
                bankSubtitle: draftSubtitle.trim(),
              });
              setShowRenameBankModal(false);
            }}
            className="w-full max-w-md rounded-2xl border border-cyan-300/30 bg-[#0d2d59] p-6 text-white shadow-2xl"
          >
            <h2 className="text-lg font-extrabold">Rename Bank Soal</h2>
            <p className="mt-1 text-xs text-sky-200/80">
              Ubah nama dan deskripsi bank soal agar sesuai kebutuhan kelas atau presentasi Anda.
            </p>
            <div className="mt-4 space-y-3">
              <div>
                <label className="text-xs font-semibold text-sky-200">Judul Bank Soal</label>
                <input
                  type="text"
                  required
                  value={draftTitle}
                  onChange={(e) => setDraftTitle(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-white/15 bg-[#082144] px-3 py-2 text-sm text-white focus:border-cyan-400 focus:outline-none"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-sky-200">Deskripsi Singkat</label>
                <textarea
                  rows={2}
                  value={draftSubtitle}
                  onChange={(e) => setDraftSubtitle(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-white/15 bg-[#082144] px-3 py-2 text-sm text-white focus:border-cyan-400 focus:outline-none"
                />
              </div>
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowRenameBankModal(false)}
                className="rounded-xl border border-white/15 px-4 py-2 text-sm font-semibold text-sky-100 hover:bg-white/10"
              >
                Batal
              </button>
              <button
                type="submit"
                className="btn-cyan-glow rounded-xl px-5 py-2 text-sm font-bold text-[#042444]"
              >
                Simpan Nama
              </button>
            </div>
          </form>
        </div>
      )}

      {/* MANAGE / RENAME CATEGORIES MODAL */}
      {showCategoryModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/75 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
        >
          <div className="my-8 w-full max-w-lg rounded-2xl border border-cyan-300/30 bg-[#0d2d59] p-6 text-white shadow-2xl">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Tag className="h-5 w-5 text-cyan-300" aria-hidden="true" />
                <h2 className="text-lg font-extrabold">Rename &amp; Tambah Kategori</h2>
              </div>
              <button
                type="button"
                onClick={() => setShowCategoryModal(false)}
                className="rounded-lg p-1.5 text-sky-200 hover:bg-white/10"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 space-y-3">
              {draftCategories.map((cat, idx) => (
                <div
                  key={cat.id}
                  className="rounded-xl border border-white/10 bg-[#082144]/80 p-3 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] text-cyan-300">ID: {cat.id}</span>
                    {draftCategories.length > 1 && idx >= 3 && (
                      <button
                        type="button"
                        onClick={() =>
                          setDraftCategories((prev) => prev.filter((c) => c.id !== cat.id))
                        }
                        className="text-xs text-rose-300 hover:underline"
                      >
                        Hapus
                      </button>
                    )}
                  </div>
                  <input
                    type="text"
                    value={cat.name}
                    onChange={(e) => {
                      const val = e.target.value;
                      setDraftCategories((prev) =>
                        prev.map((c) => (c.id === cat.id ? { ...c, name: val } : c))
                      );
                    }}
                    placeholder="Nama lengkap kategori"
                    className="w-full rounded-lg border border-white/15 bg-[#051633] px-3 py-1.5 text-sm text-white focus:border-cyan-400 focus:outline-none"
                  />
                  <input
                    type="text"
                    value={cat.shortName}
                    onChange={(e) => {
                      const val = e.target.value;
                      setDraftCategories((prev) =>
                        prev.map((c) => (c.id === cat.id ? { ...c, shortName: val } : c))
                      );
                    }}
                    placeholder="Label pendek (untuk tab/filter)"
                    className="w-full rounded-lg border border-white/15 bg-[#051633] px-3 py-1.5 text-xs text-sky-100 focus:border-cyan-400 focus:outline-none"
                  />
                </div>
              ))}
            </div>

            {/* Add New Category */}
            <div className="mt-4 flex gap-2">
              <input
                type="text"
                value={newCatName}
                onChange={(e) => setNewCatName(e.target.value)}
                placeholder="Tambah kategori baru..."
                className="flex-1 rounded-xl border border-white/15 bg-[#082144] px-3 py-2 text-sm text-white placeholder:text-sky-200/50 focus:border-cyan-400 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => {
                  const trimmed = newCatName.trim();
                  if (!trimmed) return;
                  const slug = `kat-${Date.now()}`;
                  setDraftCategories((prev) => [
                    ...prev,
                    { id: slug, name: trimmed, shortName: trimmed, description: '' },
                  ]);
                  setNewCatName('');
                }}
                className="rounded-xl border border-cyan-300/40 bg-cyan-400/20 px-3.5 py-2 text-xs font-bold text-cyan-200 hover:bg-cyan-400/30"
              >
                + Tambah
              </button>
            </div>

            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowCategoryModal(false)}
                className="rounded-xl border border-white/15 px-4 py-2 text-sm font-semibold text-sky-100 hover:bg-white/10"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={() => {
                  onSaveCategories(draftCategories);
                  setShowCategoryModal(false);
                }}
                className="btn-cyan-glow rounded-xl px-5 py-2 text-sm font-bold text-[#042444]"
              >
                Simpan Kategori
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CONFIRM DELETE MODAL */}
      {confirmDelete && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-sm rounded-2xl border border-rose-400/40 bg-[#0d2d59] p-6 text-white shadow-2xl">
            <h2 className="text-lg font-extrabold text-white">Konfirmasi Hapus</h2>
            <p className="mt-2 text-sm text-sky-100/85">
              Anda yakin ingin menghapus <strong>{confirmDelete.label}</strong> dari bank soal? Tindakan ini dapat dipulihkan lewat tombol Reset 110 Soal atau impor JSON.
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmDelete(null)}
                className="rounded-xl border border-white/15 px-4 py-2 text-sm font-semibold text-sky-100 hover:bg-white/10"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={() => {
                  onDeleteQuestions(confirmDelete.ids);
                  setSelectedIds((prev) =>
                    prev.filter((id) => !confirmDelete.ids.includes(id))
                  );
                  setConfirmDelete(null);
                }}
                className="rounded-xl bg-rose-500 px-4 py-2 text-sm font-bold text-white hover:bg-rose-400"
              >
                Ya, Hapus
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CONFIRM RESET MODAL */}
      {confirmReset && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-sm rounded-2xl border border-amber-400/40 bg-[#0d2d59] p-6 text-white shadow-2xl">
            <h2 className="text-lg font-extrabold text-white">Reset ke 110 Soal Awal?</h2>
            <p className="mt-2 text-sm text-sky-100/85">
              Seluruh perubahan kustom dan rename kategori akan dikembalikan ke 10 soal utama + 100 soal PG bawaan.
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="rounded-xl border border-white/15 px-4 py-2 text-sm font-semibold text-sky-100 hover:bg-white/10"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={() => {
                  onResetDefaults();
                  setSelectedIds([]);
                  setPage(1);
                  setConfirmReset(false);
                }}
                className="rounded-xl bg-amber-400 px-4 py-2 text-sm font-bold text-[#2b1a02] hover:bg-amber-300"
              >
                Ya, Reset
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
