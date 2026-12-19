import { useCallback, useEffect, useState } from 'react';
import { Navbar } from './components/Navbar';
import { HomeView } from './components/HomeView';
import { MateriView } from './components/MateriView';
import { QuizView } from './components/QuizView';
import { BankSoalView } from './components/BankSoalView';
import { ToastContainer } from './components/ToastContainer';
import {
  ActiveTab,
  BankMeta,
  QuestionCategory,
  QuestionItem,
  QuizHistoryEntry,
  ToastMessage,
} from './types';
import { DEFAULT_BANK_META, DEFAULT_CATEGORIES } from './data/teamAndMeta';
import { DEFAULT_QUESTIONS } from './data/defaultQuestions';
import {
  loadQuizHistory,
  loadStoredCategories,
  loadStoredMeta,
  loadStoredQuestions,
  saveQuizHistory,
  saveStoredCategories,
  saveStoredMeta,
  saveStoredQuestions,
  shuffleArray,
} from './utils/quizUtils';

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('beranda');

  // Always randomize question order on every fresh visit to the website
  const [questions, setQuestions] = useState<QuestionItem[]>(() =>
    shuffleArray(loadStoredQuestions())
  );
  const [categories, setCategories] = useState<QuestionCategory[]>(() =>
    loadStoredCategories()
  );
  const [bankMeta, setBankMeta] = useState<BankMeta>(() => loadStoredMeta());
  const [history, setHistory] = useState<QuizHistoryEntry[]>(() => loadQuizHistory());
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const [preselectedCategory, setPreselectedCategory] = useState<string | null>(null);
  const [autoStartTrigger, setAutoStartTrigger] = useState<number>(0);

  // Persist changes to localStorage
  useEffect(() => {
    saveStoredQuestions(questions);
  }, [questions]);

  useEffect(() => {
    saveStoredCategories(categories);
  }, [categories]);

  useEffect(() => {
    saveStoredMeta(bankMeta);
  }, [bankMeta]);

  useEffect(() => {
    saveQuizHistory(history);
  }, [history]);

  const notify = useCallback(
    (text: string, tone: ToastMessage['tone'] = 'info') => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev, { id, text, tone }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3600);
    },
    []
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const handleSelectTab = (tab: ActiveTab) => {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleQuickRandomQuiz = () => {
    setPreselectedCategory('all');
    setAutoStartTrigger((n) => n + 1);
    setActiveTab('kuis');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleStartTopicQuiz = (categoryId: string) => {
    setPreselectedCategory(categoryId);
    setActiveTab('kuis');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // CRUD Handlers
  const handleAddQuestion = (item: QuestionItem) => {
    setQuestions((prev) => [item, ...prev]);
    notify(`Soal ${item.code} berhasil ditambahkan.`, 'success');
  };

  const handleUpdateQuestion = (updated: QuestionItem) => {
    setQuestions((prev) =>
      prev.map((q) => (q.id === updated.id ? updated : q))
    );
    notify(`Soal ${updated.code} berhasil diperbarui.`, 'success');
  };

  const handleDeleteQuestions = (ids: string[]) => {
    const idSet = new Set(ids);
    setQuestions((prev) => prev.filter((q) => !idSet.has(q.id)));
    notify(`${ids.length} soal berhasil dihapus.`, 'warning');
  };

  const handleRenameBank = (meta: BankMeta) => {
    setBankMeta(meta);
    notify('Nama bank soal berhasil diperbarui.', 'success');
  };

  const handleSaveCategories = (next: QuestionCategory[]) => {
    setCategories(next);
    notify('Daftar & nama kategori berhasil disimpan.', 'success');
  };

  const handleReplaceAllQuestions = (items: QuestionItem[], message: string) => {
    setQuestions(items);
    notify(message, 'success');
  };

  const handleResetDefaults = () => {
    setQuestions(shuffleArray(DEFAULT_QUESTIONS));
    setCategories(DEFAULT_CATEGORIES);
    setBankMeta(DEFAULT_BANK_META);
    notify('Bank soal dikembalikan ke 110 soal awal (teracak).', 'info');
  };

  const handleSaveHistory = (entry: QuizHistoryEntry) => {
    setHistory((prev) => [entry, ...prev].slice(0, 30));
  };

  const handleClearHistory = () => {
    setHistory([]);
    notify('Riwayat nilai kuis telah dibersihkan.', 'info');
  };

  const customCount = questions.filter((q) => q.source === 'kustom').length;

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar
        activeTab={activeTab}
        onSelectTab={handleSelectTab}
        totalQuestions={questions.length}
      />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pt-6 sm:px-6 lg:px-8 lg:pt-8">
        {activeTab === 'beranda' && (
          <HomeView
            totalQuestions={questions.length}
            customCount={customCount}
            onNavigate={handleSelectTab}
            onQuickRandomQuiz={handleQuickRandomQuiz}
          />
        )}

        {activeTab === 'materi' && (
          <MateriView
            categories={categories}
            onStartTopicQuiz={handleStartTopicQuiz}
          />
        )}

        {activeTab === 'kuis' && (
          <QuizView
            questions={questions}
            categories={categories}
            history={history}
            preselectedCategory={preselectedCategory}
            autoStartTrigger={autoStartTrigger}
            onSaveHistory={handleSaveHistory}
            onClearHistory={handleClearHistory}
          />
        )}

        {activeTab === 'bank' && (
          <BankSoalView
            questions={questions}
            categories={categories}
            bankMeta={bankMeta}
            onAddQuestion={handleAddQuestion}
            onUpdateQuestion={handleUpdateQuestion}
            onDeleteQuestions={handleDeleteQuestions}
            onRenameBank={handleRenameBank}
            onSaveCategories={handleSaveCategories}
            onReplaceAllQuestions={handleReplaceAllQuestions}
            onResetDefaults={handleResetDefaults}
            onNotify={notify}
          />
        )}
      </main>

      <footer className="mt-auto border-t border-white/10 bg-[#051836]/80">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-4 py-5 text-xs text-sky-200/70 sm:flex-row sm:px-6 lg:px-8">
          <p className="text-center sm:text-left">
            Ekonomi Kita · Masalah Pokok Ekonomi &amp; Sistem Ekonomi · Tim Pengembang (6 Anggota)
          </p>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => handleSelectTab('materi')}
              className="hover:text-cyan-300"
            >
              Materi
            </button>
            <button
              type="button"
              onClick={() => handleSelectTab('kuis')}
              className="hover:text-cyan-300"
            >
              Kuis Acak
            </button>
            <button
              type="button"
              onClick={() => handleSelectTab('bank')}
              className="hover:text-cyan-300"
            >
              Bank Soal ({questions.length})
            </button>
          </div>
        </div>
      </footer>

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
