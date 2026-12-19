import { useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Check,
  Compass,
  Globe2,
  Scale,
  SlidersHorizontal,
  Sparkles,
} from 'lucide-react';
import { QuestionCategory } from '../types';

interface MateriViewProps {
  categories: QuestionCategory[];
  onStartTopicQuiz: (categoryId: string) => void;
}

type ModuleKey = 'kelangkaan' | 'masalah_modern' | 'sistem_ekonomi';
type SystemKey = 'tradisional' | 'komando' | 'pasar' | 'campuran';

interface PriorityItem {
  id: string;
  label: string;
  category: string;
  urgency: 1 | 2 | 3; // 3 = Sangat Mendesak
  cost: number;
}

const PRIORITY_ITEMS: PriorityItem[] = [
  { id: 'pangan', label: 'Makan & Pangan Pokok', category: 'Primer', urgency: 3, cost: 80000 },
  { id: 'buku', label: 'Buku & Kebutuhan Pendidikan', category: 'Primer', urgency: 3, cost: 70000 },
  { id: 'internet', label: 'Paket Internet Belajar', category: 'Sekunder', urgency: 2, cost: 50000 },
  { id: 'sepatu', label: 'Sepatu Baru (Cadangan)', category: 'Sekunder', urgency: 2, cost: 110000 },
  { id: 'hiburan', label: 'Tiket Hiburan & Nonton', category: 'Tersier', urgency: 1, cost: 65000 },
  { id: 'aksesoris', label: 'Aksesoris Gaya Terbaru', category: 'Tersier', urgency: 1, cost: 90000 },
];

const CASE_STUDIES = [
  {
    id: 'pakaian',
    name: 'Produsen Pakaian',
    what: 'Memutuskan apakah memproduksi seragam sekolah (kebutuhan mendesak siswa) atau pakaian pesta mewah.',
    how: 'Memilih kombinasi mesin jahit modern otomatis (hemat waktu & biaya) atau tenaga jahit manual lokal untuk kualitas detail.',
    forWhom: 'Menentukan target pembeli: siswa sekolah, pekerja kantoran, atau segmen menengah ke atas.',
  },
  {
    id: 'pangan',
    name: 'Pabrik Makanan Pokok',
    what: 'Memilih mengolah beras/mie bergizi terjangkau dibanding camilan impor berharga tinggi.',
    how: 'Menerapkan standar higienis dan mesin pengemas hemat energi agar biaya per bungkus rendah namun mutu tetap terjaga.',
    forWhom: 'Mendistribusikan ke pasar tradisional dan warung warga agar terjangkau kelompok menengah ke bawah.',
  },
  {
    id: 'sepatu',
    name: 'Industri Sepatu',
    what: 'Menentukan lini sepatu olahraga harian tahan lama dibanding koleksi edisi terbatas.',
    how: 'Menggunakan bahan kulit sintetis lokal berkualitas dan pembagian lini kerja efisien agar harga jual kompetitif.',
    forWhom: 'Menargetkan pelajar, mahasiswa, dan pekerja aktif di wilayah perkotaan maupun daerah.',
  },
];

const ECONOMIC_SYSTEMS: Record<
  SystemKey,
  {
    title: string;
    alias: string;
    govControl: number; // 0-100
    summary: string;
    features: string[];
    pros: string;
    cons: string;
    example: string;
  }
> = {
  tradisional: {
    title: 'Sistem Ekonomi Tradisional',
    alias: 'Berbasis Adat & Kebiasaan',
    govControl: 25,
    summary:
      'Kegiatan ekonomi dijalankan secara turun-temurun mengikuti adat istiadat leluhur dengan teknologi sederhana.',
    features: [
      'Kegiatan ekonomi dilakukan secara turun-temurun dan mengandalkan adat istiadat.',
      'Teknik produksi masih sangat sederhana dan alami.',
      'Belum mengenal pembagian kerja yang rumit.',
      'Umumnya berbasis sektor agraris atau maritim murni.',
    ],
    pros: 'Hubungan sosial kekeluargaan erat dan minim persaingan tidak sehat.',
    cons: 'Produktivitas rendah serta lambat beradaptasi dengan teknologi baru.',
    example: 'Masyarakat adat pedalaman atau komunitas agraris tradisional.',
  },
  komando: {
    title: 'Sistem Ekonomi Komando',
    alias: 'Terpusat (Sosialis)',
    govControl: 95,
    summary:
      'Seluruh sumber daya, alat produksi, penetapan harga, dan distribusi dikuasai serta dikendalikan penuh oleh pemerintah.',
    features: [
      'Seluruh sumber daya dan alat produksi dikuasai penuh oleh pemerintah.',
      'Penentuan jenis barang, jumlah produksi, dan harga diatur pusat.',
      'Kebebasan individu atau swasta dalam berusaha tidak ada atau sangat dibatasi.',
    ],
    pros: 'Pemerintah mudah mengendalikan inflasi dan menjamin distribusi kebutuhan dasar.',
    cons: 'Inisiatif serta kreativitas swasta dan individu menjadi sangat terbatas.',
    example: 'Model perencanaan ekonomi terpusat penuh.',
  },
  pasar: {
    title: 'Sistem Ekonomi Pasar Bebas',
    alias: 'Liberal (Kapitalis)',
    govControl: 10,
    summary:
      'Seluruh kegiatan ekonomi diserahkan sepenuhnya kepada mekanisme pasar (interaksi permintaan dan penawaran).',
    features: [
      'Kegiatan ekonomi berjalan melalui interaksi permintaan dan penawaran.',
      'Kepemilikan modal dan alat produksi berada di tangan swasta/masyarakat.',
      'Pemerintah tidak ikut campur dalam penentuan harga pasar.',
    ],
    pros: 'Kebebasan penuh untuk bersaing, berinovasi, dan mengejar efisiensi tinggi.',
    cons: 'Berisiko memunculkan praktik monopoli dan kesenjangan ekonomi tajam tanpa pengawasan.',
    example: 'Negara yang sangat mengutamakan mekanisme pasar bebas.',
  },
  campuran: {
    title: 'Sistem Ekonomi Campuran',
    alias: 'Kombinasi Komando & Pasar',
    govControl: 52,
    summary:
      'Gabungan antara sistem komando dan sistem pasar di mana pemerintah bersama pihak swasta sama-sama berperan aktif.',
    features: [
      'Pemerintah mengatur sektor strategis demi kesejahteraan masyarakat luas.',
      'Pihak swasta bebas berusaha dan bersaing secara sehat dengan regulasi.',
      'Mencegah monopoli sekaligus menjaga keseimbangan mekanisme pasar.',
    ],
    pros: 'Menggabungkan efisiensi pasar dengan perlindungan sosial dari pemerintah.',
    cons: 'Menuntut keseimbangan regulasi agar tidak terlalu dominan ke salah satu sisi.',
    example: 'Indonesia dengan Sistem Ekonomi Pancasila.',
  },
};

export function MateriView({ categories, onStartTopicQuiz }: MateriViewProps) {
  const [activeModule, setActiveModule] = useState<ModuleKey>('kelangkaan');

  // Module 1 Simulator state
  const [budget, setBudget] = useState<number>(200000);
  const [selectedIds, setSelectedIds] = useState<string[]>(['pangan', 'buku', 'internet']);

  // Module 2 Case study state
  const [activeCaseId, setActiveCaseId] = useState<string>('pakaian');

  // Module 3 System state & supply/demand interactive shift
  const [activeSystem, setActiveSystem] = useState<SystemKey>('campuran');
  const [demandShift, setDemandShift] = useState<number>(0); // -25 to +25

  const catName = (id: string, fallback: string) =>
    categories.find((c) => c.id === id)?.name || fallback;

  const selectedItems = useMemo(
    () => PRIORITY_ITEMS.filter((item) => selectedIds.includes(item.id)),
    [selectedIds]
  );

  const totalSpent = useMemo(
    () => selectedItems.reduce((sum, item) => sum + item.cost, 0),
    [selectedItems]
  );

  const remaining = budget - totalSpent;

  const hasUrgentMissing = useMemo(() => {
    return PRIORITY_ITEMS.some((i) => i.urgency === 3 && !selectedIds.includes(i.id));
  }, [selectedIds]);

  const togglePriorityItem = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const activeCase = CASE_STUDIES.find((c) => c.id === activeCaseId) ?? CASE_STUDIES[0];
  const systemData = ECONOMIC_SYSTEMS[activeSystem];

  // Supply & Demand curve SVG coordinates
  const eqX = 150 + demandShift * 1.4;
  const eqY = 100 - demandShift * 0.9;
  const demandPath = `M 55 ${42 - demandShift * 1.2} Q 150 ${100 - demandShift * 1.2} 255 ${158 - demandShift * 1.2}`;
  const supplyPath = `M 55 158 Q 150 100 255 42`;

  return (
    <div className="space-y-6 pb-12">
      {/* Header & Module Tabs */}
      <div className="rounded-2xl border border-white/12 bg-[#0c2b56]/80 p-6 shadow-xl backdrop-blur-sm">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-xs font-semibold text-cyan-300">Materi Pembelajaran Inti</p>
            <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
              Masalah Pokok Ekonomi &amp; Sistem Ekonomi
            </h1>
            <p className="mt-1.5 max-w-2xl text-sm text-sky-100/80 sm:text-base">
              Pilih salah satu bab di bawah untuk membaca ringkasan konsep lengkap sekaligus mencoba simulasi interaktifnya.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onStartTopicQuiz(activeModule)}
            className="btn-cyan-glow inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-xl px-4 py-2.5 text-sm font-bold text-[#042444]"
          >
            <span>Latihan Soal Bab Ini</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Interactive Module Switcher */}
        <div className="mt-6 grid grid-cols-1 gap-2 sm:grid-cols-3">
          <button
            type="button"
            onClick={() => setActiveModule('kelangkaan')}
            className={`flex items-center gap-3 rounded-xl border px-4 py-3 text-left transition-all ${
              activeModule === 'kelangkaan'
                ? 'border-cyan-300 bg-gradient-to-r from-sky-500/35 to-cyan-400/25 text-white shadow-md'
                : 'border-white/10 bg-[#082144]/70 text-sky-100/80 hover:border-white/25 hover:text-white'
            }`}
          >
            <Scale className="h-5 w-5 shrink-0 text-cyan-300" aria-hidden="true" />
            <div className="min-w-0">
              <p className="font-mono text-[11px] font-semibold text-cyan-200">Materi 1</p>
              <p className="truncate text-sm font-bold">{catName('kelangkaan', 'Kelangkaan & Kebutuhan')}</p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setActiveModule('masalah_modern')}
            className={`flex items-center gap-3 rounded-xl border px-4 py-3 text-left transition-all ${
              activeModule === 'masalah_modern'
                ? 'border-cyan-300 bg-gradient-to-r from-sky-500/35 to-cyan-400/25 text-white shadow-md'
                : 'border-white/10 bg-[#082144]/70 text-sky-100/80 hover:border-white/25 hover:text-white'
            }`}
          >
            <Compass className="h-5 w-5 shrink-0 text-cyan-300" aria-hidden="true" />
            <div className="min-w-0">
              <p className="font-mono text-[11px] font-semibold text-cyan-200">Materi 2</p>
              <p className="truncate text-sm font-bold">
                {catName('masalah_modern', 'What, How, For Whom')}
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setActiveModule('sistem_ekonomi')}
            className={`flex items-center gap-3 rounded-xl border px-4 py-3 text-left transition-all ${
              activeModule === 'sistem_ekonomi'
                ? 'border-cyan-300 bg-gradient-to-r from-sky-500/35 to-cyan-400/25 text-white shadow-md'
                : 'border-white/10 bg-[#082144]/70 text-sky-100/80 hover:border-white/25 hover:text-white'
            }`}
          >
            <Globe2 className="h-5 w-5 shrink-0 text-cyan-300" aria-hidden="true" />
            <div className="min-w-0">
              <p className="font-mono text-[11px] font-semibold text-cyan-200">Materi 3</p>
              <p className="truncate text-sm font-bold">
                {catName('sistem_ekonomi', 'Macam Sistem Ekonomi')}
              </p>
            </div>
          </button>
        </div>
      </div>

      {/* MODULE 1: Kelangkaan & Kebutuhan Manusia */}
      {activeModule === 'kelangkaan' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Concept cards */}
          <div className="space-y-4 lg:col-span-6">
            <div className="rounded-2xl border border-white/12 bg-[#0c2b56]/80 p-6">
              <h2 className="text-xl font-bold text-white">1. Kelangkaan (Scarcity) dan Kebutuhan Manusia</h2>
              <div className="mt-4 space-y-4 text-sm leading-relaxed text-sky-100/90">
                <div className="rounded-xl border border-white/10 bg-[#082144]/70 p-4">
                  <h3 className="font-bold text-cyan-300">Kebutuhan Manusia yang Tak Terbatas</h3>
                  <p className="mt-1">
                    Manusia memiliki kebutuhan (sandang, pangan, papan, pendidikan, hiburan, dan lainnya) yang sifatnya tidak pernah habis. Setelah satu kebutuhan terpenuhi, kebutuhan lain akan muncul.
                  </p>
                </div>

                <div className="rounded-xl border border-white/10 bg-[#082144]/70 p-4">
                  <h3 className="font-bold text-cyan-300">Alat Pemuas Kebutuhan yang Terbatas</h3>
                  <p className="mt-1">
                    Sumber daya alam, tenaga kerja, modal, dan keterampilan yang tersedia di bumi memiliki keterbatasan jumlah maupun ketersediaannya.
                  </p>
                </div>

                <div className="rounded-xl border border-cyan-400/35 bg-cyan-500/12 p-4">
                  <h3 className="font-bold text-white">Inti Masalah Ekonomi: Kelangkaan (Scarcity)</h3>
                  <p className="mt-1 text-sky-50">
                    Ketidakseimbangan antara <strong>kebutuhan manusia yang tidak terbatas</strong> dengan <strong>alat pemuas kebutuhan yang terbatas</strong> disebut <strong>kelangkaan</strong>.
                  </p>
                </div>

                <div className="rounded-xl border border-white/10 bg-[#082144]/70 p-4">
                  <h3 className="font-bold text-cyan-300">Skala Prioritas</h3>
                  <p className="mt-1">
                    Karena sumber daya terbatas, manusia harus menyusun daftar kebutuhan berdasarkan tingkat kepentingannya (dari yang paling mendesak hingga kurang mendesak) agar sumber daya yang ada tidak sia-sia.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Interactive Scarcity / Skala Prioritas Simulator */}
          <div className="lg:col-span-6">
            <div className="h-full rounded-2xl border border-cyan-300/25 bg-[#0c2b56]/85 p-6">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <SlidersHorizontal className="h-5 w-5 text-cyan-300" aria-hidden="true" />
                  <h3 className="text-lg font-bold text-white">Simulasi Skala Prioritas</h3>
                </div>
                <span className="font-mono text-xs text-sky-200/80 tabular-nums">
                  Interaktif
                </span>
              </div>
              <p className="mt-1 text-sm text-sky-100/75">
                Atur anggaran sumber daya terbatas Anda, lalu pilih kebutuhan yang paling mendesak agar tidak melebihi batas.
              </p>

              {/* Budget Slider */}
              <div className="mt-5 rounded-xl border border-white/10 bg-[#082144]/80 p-4">
                <div className="flex items-center justify-between text-sm">
                  <label htmlFor="budget-slider" className="font-semibold text-sky-100">
                    Anggaran Tersedia
                  </label>
                  <span className="font-mono text-base font-bold text-cyan-300 tabular-nums">
                    Rp {budget.toLocaleString('id-ID')}
                  </span>
                </div>
                <input
                  id="budget-slider"
                  type="range"
                  min={100000}
                  max={400000}
                  step={10000}
                  value={budget}
                  onChange={(e) => setBudget(Number(e.target.value))}
                  className="mt-3 w-full accent-cyan-400"
                />
                <div className="mt-1 flex justify-between font-mono text-[11px] text-sky-200/60 tabular-nums">
                  <span>Rp 100.000</span>
                  <span>Rp 250.000</span>
                  <span>Rp 400.000</span>
                </div>
              </div>

              {/* Selectable Needs */}
              <div className="mt-4 space-y-2.5">
                {PRIORITY_ITEMS.map((item) => {
                  const isSelected = selectedIds.includes(item.id);
                  const urgencyText =
                    item.urgency === 3
                      ? 'Sangat Mendesak'
                      : item.urgency === 2
                      ? 'Penting'
                      : 'Kurang Mendesak';
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => togglePriorityItem(item.id)}
                      className={`flex w-full items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left transition-all ${
                        isSelected
                          ? 'border-cyan-300/70 bg-sky-500/20 text-white'
                          : 'border-white/10 bg-[#082144]/55 text-sky-100/80 hover:border-white/25'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <span
                          className={`flex h-5 w-5 shrink-0 items-center justify-center rounded border ${
                            isSelected
                              ? 'border-cyan-300 bg-cyan-400 text-[#052445]'
                              : 'border-white/30 bg-transparent'
                          }`}
                        >
                          {isSelected && <Check className="h-3.5 w-3.5 stroke-[3]" />}
                        </span>
                        <div>
                          <p className="text-sm font-semibold">{item.label}</p>
                          <p className="text-xs text-sky-200/70">
                            {item.category} · {urgencyText}
                          </p>
                        </div>
                      </div>
                      <span className="shrink-0 font-mono text-xs font-semibold tabular-nums">
                        Rp {item.cost.toLocaleString('id-ID')}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Result Feedback */}
              <div
                className={`mt-5 rounded-xl border p-4 text-sm ${
                  remaining < 0
                    ? 'border-rose-400/50 bg-rose-500/15 text-rose-100'
                    : hasUrgentMissing
                    ? 'border-amber-400/45 bg-amber-500/15 text-amber-100'
                    : 'border-emerald-400/45 bg-emerald-500/15 text-emerald-100'
                }`}
              >
                <div className="flex items-center justify-between gap-2 font-mono text-xs font-bold tabular-nums">
                  <span>Total Dipilih: Rp {totalSpent.toLocaleString('id-ID')}</span>
                  <span>
                    {remaining < 0
                      ? `Kurang: Rp ${Math.abs(remaining).toLocaleString('id-ID')}`
                      : `Sisa: Rp ${remaining.toLocaleString('id-ID')}`}
                  </span>
                </div>
                <p className="mt-2 font-medium">
                  {remaining < 0
                    ? 'Status: Melebihi sumber daya. Terapkan skala prioritas dengan melepas kebutuhan tersier terlebih dahulu.'
                    : hasUrgentMissing
                    ? 'Status: Anggaran cukup, namun ada kebutuhan sangat mendesak (primer) yang belum terpenuhi.'
                    : 'Status: Optimal. Seluruh kebutuhan paling mendesak terpenuhi tanpa memboroskan sumber daya.'}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODULE 2: Tiga Masalah Pokok Ekonomi Modern */}
      {activeModule === 'masalah_modern' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div className="rounded-2xl border border-white/12 bg-[#0c2b56]/80 p-6">
              <p className="font-mono text-xs font-semibold text-cyan-300">Pertanyaan 01</p>
              <h2 className="mt-1.5 text-xl font-extrabold text-white">What</h2>
              <p className="text-sm font-semibold text-sky-200">Barang Apa yang Akan Diproduksi</p>
              <p className="mt-3 text-sm leading-relaxed text-sky-100/85">
                Menentukan jenis barang atau jasa apa saja yang paling dibutuhkan oleh masyarakat untuk diproduksi terlebih dahulu agar sumber daya tepat guna.
              </p>
            </div>

            <div className="rounded-2xl border border-white/12 bg-[#0c2b56]/80 p-6">
              <p className="font-mono text-xs font-semibold text-cyan-300">Pertanyaan 02</p>
              <h2 className="mt-1.5 text-xl font-extrabold text-white">How</h2>
              <p className="text-sm font-semibold text-sky-200">Bagaimana Cara Memproduksi</p>
              <p className="mt-3 text-sm leading-relaxed text-sky-100/85">
                Menentukan metode, teknik, dan kombinasi sumber daya serta teknologi yang paling efisien agar biaya produksi serendah mungkin namun kualitas tetap terjaga.
              </p>
            </div>

            <div className="rounded-2xl border border-white/12 bg-[#0c2b56]/80 p-6">
              <p className="font-mono text-xs font-semibold text-cyan-300">Pertanyaan 03</p>
              <h2 className="mt-1.5 text-xl font-extrabold text-white">For Whom</h2>
              <p className="text-sm font-semibold text-sky-200">Untuk Siapa Barang Diproduksi</p>
              <p className="mt-3 text-sm leading-relaxed text-sky-100/85">
                Menentukan siapa target konsumen atau kelompok masyarakat yang akan menikmati dan memanfaatkan hasil produksi tersebut.
              </p>
            </div>
          </div>

          {/* Interactive Case Explorer */}
          <div className="rounded-2xl border border-cyan-300/25 bg-[#0c2b56]/85 p-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-cyan-300" aria-hidden="true" />
                <h3 className="text-lg font-bold text-white">Eksplorasi Studi Kasus Nyata</h3>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {CASE_STUDIES.map((cs) => (
                  <button
                    key={cs.id}
                    type="button"
                    onClick={() => setActiveCaseId(cs.id)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                      activeCaseId === cs.id
                        ? 'bg-cyan-400 text-[#052445]'
                        : 'bg-[#082144] text-sky-200 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    {cs.name}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3">
              <div className="rounded-xl border border-white/10 bg-[#082144]/80 p-4">
                <p className="font-mono text-xs font-bold text-cyan-300">WHAT (Barang Apa)</p>
                <p className="mt-2 text-sm leading-relaxed text-sky-50">{activeCase.what}</p>
              </div>
              <div className="rounded-xl border border-white/10 bg-[#082144]/80 p-4">
                <p className="font-mono text-xs font-bold text-cyan-300">HOW (Bagaimana Caranya)</p>
                <p className="mt-2 text-sm leading-relaxed text-sky-50">{activeCase.how}</p>
              </div>
              <div className="rounded-xl border border-white/10 bg-[#082144]/80 p-4">
                <p className="font-mono text-xs font-bold text-cyan-300">FOR WHOM (Untuk Siapa)</p>
                <p className="mt-2 text-sm leading-relaxed text-sky-50">{activeCase.forWhom}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODULE 3: Macam-Macam Sistem Ekonomi */}
      {activeModule === 'sistem_ekonomi' && (
        <div className="space-y-6">
          <div className="rounded-2xl border border-white/12 bg-[#0c2b56]/80 p-6">
            <h2 className="text-xl font-bold text-white">3. Macam-Macam Sistem Ekonomi di Dunia</h2>
            <p className="mt-1.5 text-sm leading-relaxed text-sky-100/85">
              Sistem ekonomi adalah cara atau aturan yang digunakan suatu negara untuk mengatur seluruh kegiatan ekonominya. Pilih sistem ekonomi di bawah untuk membandingkan ciri, peran pemerintah, dan contohnya.
            </p>

            {/* System Selector Buttons */}
            <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4">
              {([
                ['tradisional', 'A. Tradisional'],
                ['komando', 'B. Komando'],
                ['pasar', 'C. Pasar Bebas'],
                ['campuran', 'D. Campuran'],
              ] as [SystemKey, string][]).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setActiveSystem(key)}
                  className={`rounded-xl border px-3 py-2.5 text-sm font-bold transition-all ${
                    activeSystem === key
                      ? 'border-cyan-300 bg-cyan-400 text-[#052445] shadow-md'
                      : 'border-white/12 bg-[#082144] text-sky-100 hover:border-white/30'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
              {/* System Details */}
              <div className="space-y-4 lg:col-span-7">
                <div>
                  <h3 className="text-xl font-extrabold text-white">{systemData.title}</h3>
                  <p className="text-sm font-semibold text-cyan-300">{systemData.alias}</p>
                  <p className="mt-2 text-sm leading-relaxed text-sky-100/90">{systemData.summary}</p>
                </div>

                {/* Spectrum Bar */}
                <div className="rounded-xl border border-white/10 bg-[#082144]/80 p-4">
                  <div className="flex justify-between text-xs font-semibold text-sky-200">
                    <span>Mekanisme Pasar Bebas</span>
                    <span>Kendali Pemerintah</span>
                  </div>
                  <div className="mt-2 h-3 w-full overflow-hidden rounded-full bg-slate-800">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-blue-500 transition-all duration-300"
                      style={{ width: `${systemData.govControl}%` }}
                    />
                  </div>
                  <p className="mt-1.5 font-mono text-xs text-cyan-300 tabular-nums">
                    Estimasi Peran Pemerintah: {systemData.govControl}% · Peran Pasar/Masyarakat:{' '}
                    {100 - systemData.govControl}%
                  </p>
                </div>

                <div className="space-y-2">
                  <p className="text-sm font-bold text-white">Ciri-Ciri Utama</p>
                  <ul className="space-y-2 text-sm text-sky-100/90">
                    {systemData.features.map((feat, idx) => (
                      <li key={idx} className="flex items-start gap-2.5">
                        <BookOpen className="mt-0.5 h-4 w-4 shrink-0 text-cyan-300" aria-hidden="true" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="rounded-xl border border-emerald-400/30 bg-emerald-500/10 p-3.5 text-sm">
                    <p className="text-xs font-bold text-emerald-300">Kelebihan</p>
                    <p className="mt-1 text-emerald-50/90">{systemData.pros}</p>
                  </div>
                  <div className="rounded-xl border border-amber-400/30 bg-amber-500/10 p-3.5 text-sm">
                    <p className="text-xs font-bold text-amber-300">Tantangan / Kelemahan</p>
                    <p className="mt-1 text-amber-50/90">{systemData.cons}</p>
                  </div>
                </div>

                <p className="text-xs text-sky-200/80">
                  <strong className="text-white">Contoh Penerapan:</strong> {systemData.example}
                </p>
              </div>

              {/* Interactive Supply & Demand Curve */}
              <div className="rounded-2xl border border-cyan-300/20 bg-[#082144]/85 p-5 lg:col-span-5">
                <h4 className="text-base font-bold text-white">
                  Visualisasi Mekanisme Pasar
                </h4>
                <p className="mt-1 text-xs text-sky-200/75">
                  Geser permintaan untuk melihat perubahan titik keseimbangan harga (E).
                </p>

                <svg viewBox="0 0 300 190" className="mt-4 w-full rounded-xl bg-[#051633] p-2">
                  {/* Subtle grid */}
                  {[40, 75, 110, 145].map((y) => (
                    <line key={y} x1="42" y1={y} x2="275" y2={y} stroke="#1e3a5f" strokeWidth="1" strokeDasharray="3 3" />
                  ))}
                  {/* Axes */}
                  <line x1="42" y1="20" x2="42" y2="165" stroke="#94a3b8" strokeWidth="2" />
                  <line x1="42" y1="165" x2="275" y2="165" stroke="#94a3b8" strokeWidth="2" />
                  <text x="16" y="30" fill="#cbd5e1" fontSize="10" fontWeight="700">
                    P
                  </text>
                  <text x="266" y="180" fill="#cbd5e1" fontSize="10" fontWeight="700">
                    Q
                  </text>

                  {/* Supply Curve */}
                  <path d={supplyPath} fill="none" stroke="#38bdf8" strokeWidth="3" strokeLinecap="round" />
                  <text x="242" y="36" fill="#38bdf8" fontSize="10" fontWeight="700">
                    S
                  </text>

                  {/* Demand Curve */}
                  <path d={demandPath} fill="none" stroke="#fbbf24" strokeWidth="3" strokeLinecap="round" />
                  <text x="252" y={Math.min(160, Math.max(30, 152 - demandShift * 1.2))} fill="#fbbf24" fontSize="10" fontWeight="700">
                    D
                  </text>

                  {/* Equilibrium dashed lines */}
                  <line x1="42" y1={eqY} x2={eqX} y2={eqY} stroke="#67e8f9" strokeWidth="1.2" strokeDasharray="4 3" />
                  <line x1={eqX} y1={eqY} x2={eqX} y2="165" stroke="#67e8f9" strokeWidth="1.2" strokeDasharray="4 3" />
                  <circle cx={eqX} cy={eqY} r="5.5" fill="#22d3ee" stroke="#051633" strokeWidth="2" />
                  <text x={eqX + 8} y={eqY - 6} fill="#a5f3fc" fontSize="10" fontWeight="700">
                    E
                  </text>
                </svg>

                <div className="mt-4">
                  <div className="flex justify-between text-xs font-semibold text-sky-100">
                    <label htmlFor="demand-shift">Pergeseran Permintaan</label>
                    <span className="font-mono text-cyan-300 tabular-nums">
                      {demandShift > 0 ? `+${demandShift}%` : `${demandShift}%`}
                    </span>
                  </div>
                  <input
                    id="demand-shift"
                    type="range"
                    min={-25}
                    max={25}
                    step={5}
                    value={demandShift}
                    onChange={(e) => setDemandShift(Number(e.target.value))}
                    className="mt-2 w-full accent-amber-400"
                  />
                  <p className="mt-2 text-xs text-sky-200/80">
                    {demandShift > 0
                      ? 'Permintaan meningkat: kurva bergeser ke kanan atas, mendorong harga keseimbangan naik.'
                      : demandShift < 0
                      ? 'Permintaan menurun: kurva bergeser ke kiri bawah, mendorong harga keseimbangan turun.'
                      : 'Posisi seimbang: permintaan dan penawaran bertemu pada harga pasar normal.'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
