import { useState } from 'react';
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  Calendar,
  Database,
  GraduationCap,
  Layers,
  Shuffle,
  Users,
  X,
} from 'lucide-react';
import { ActiveTab, TeamMember } from '../types';
import { TEAM_MEMBERS } from '../data/teamAndMeta';
import { HeroEconomicsVisual } from './HeroEconomicsVisual';
import { AnastasyaAvatar } from './AnastasyaAvatar';

interface HomeViewProps {
  totalQuestions: number;
  customCount: number;
  onNavigate: (tab: ActiveTab) => void;
  onQuickRandomQuiz: () => void;
}

export function HomeView({
  totalQuestions,
  customCount,
  onNavigate,
  onQuickRandomQuiz,
}: HomeViewProps) {
  const [selectedMember, setSelectedMember] = useState<TeamMember | null>(null);

  return (
    <div className="space-y-8 pb-12">
      {/* Hero Banner matching reference screenshot */}
      <section className="relative overflow-hidden rounded-3xl border border-cyan-300/30 bg-gradient-to-br from-[#124ea0] via-[#1b74d6] to-[#0b8fc7] p-6 shadow-[0_24px_60px_rgba(3,18,46,0.55)] sm:p-10 lg:px-12 lg:py-10">
        {/* Subtle decorative grid lines inside hero */}
        <div
          className="pointer-events-none absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              'linear-gradient(rgba(255,255,255,0.22) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.22) 1px, transparent 1px)',
            backgroundSize: '40px 40px',
          }}
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -top-24 -left-16 h-64 w-64 rounded-full bg-cyan-300/25 blur-3xl"
          aria-hidden="true"
        />

        <div className="relative z-10 grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-7">
            <h1
              className="text-3xl font-extrabold leading-tight tracking-tight text-white sm:text-4xl lg:text-[2.75rem]"
              style={{ textWrap: 'balance' }}
            >
              Media Pembelajaran Ekonomi
            </h1>
            <p className="max-w-xl text-base leading-relaxed text-sky-50/92 sm:text-lg">
              Selamat datang di platform belajar mandiri ekonomi interaktif. Pelajari{' '}
              <strong className="font-semibold text-white">
                Masalah Pokok Ekonomi &amp; Sistem Ekonomi
              </strong>{' '}
              melalui simulasi visual,{' '}
              <strong className="font-semibold text-white tabular-nums">{totalQuestions} soal kuis acak</strong>,
              serta bank soal dengan fitur CRUD lengkap.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => onNavigate('materi')}
                className="btn-cyan-glow inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-bold text-[#042444] transition-transform duration-150 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:text-base"
              >
                <span>Mulai Eksplorasi Materi</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={onQuickRandomQuiz}
                className="inline-flex items-center gap-2 rounded-xl border border-white/40 bg-white/12 px-5 py-3 text-sm font-semibold text-white backdrop-blur-sm transition-colors hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300 sm:text-base"
              >
                <Shuffle className="h-4 w-4" aria-hidden="true" />
                <span>Langsung Uji Kemampuan (Kuis)</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-5">
            <HeroEconomicsVisual />
          </div>
        </div>
      </section>

      {/* Identitas Tim Pengembang Section matching reference screenshot */}
      <section className="relative rounded-3xl border border-white/12 bg-[#0c2b56]/80 px-5 pt-10 pb-7 shadow-[0_18px_45px_rgba(4,16,40,0.45)] backdrop-blur-sm sm:px-8 sm:pt-11 sm:pb-9">
        {/* Centered floating top label matching reference */}
        <div className="absolute -top-3.5 left-1/2 -translate-x-1/2">
          <span className="inline-block whitespace-nowrap rounded-lg bg-gradient-to-r from-cyan-400 to-sky-400 px-4 py-1 text-xs font-extrabold tracking-wide text-[#042140] shadow-md shadow-cyan-400/25">
            IDENTITAS TIM PENGEMBANG
          </span>
        </div>

        <div className="mb-6 text-center">
          <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Profil Anggota Kelompok
          </h2>
          <p className="mt-1.5 text-sm text-sky-100/75 sm:text-base">
            Media pembelajaran interaktif ini disusun bersama oleh tim pengembang mata kuliah / pelajaran Ekonomi
          </p>
        </div>

        {/* 4 Metadata Info Boxes */}
        <div className="mb-7 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="flex items-center gap-3.5 rounded-xl border border-white/10 bg-[#12386b]/70 px-4 py-3.5">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-sky-400/18 text-cyan-300">
              <BookOpen className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="text-xs font-medium text-sky-200/70">Mata Pelajaran</p>
              <p className="truncate text-sm font-bold text-white">Ekonomi</p>
            </div>
          </div>

          <div className="flex items-center gap-3.5 rounded-xl border border-white/10 bg-[#12386b]/70 px-4 py-3.5">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-sky-400/18 text-cyan-300">
              <GraduationCap className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="text-xs font-medium text-sky-200/70">Materi Utama</p>
              <p className="truncate text-sm font-bold text-white">Masalah &amp; Sistem Ekonomi</p>
            </div>
          </div>

          <div className="flex items-center gap-3.5 rounded-xl border border-white/10 bg-[#12386b]/70 px-4 py-3.5">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-sky-400/18 text-cyan-300">
              <Calendar className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="text-xs font-medium text-sky-200/70">Jumlah Bank Soal</p>
              <p className="truncate text-sm font-bold text-white tabular-nums">
                {totalQuestions} Soal Acak{customCount > 0 ? ` (+${customCount} baru)` : ''}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3.5 rounded-xl border border-white/10 bg-[#12386b]/70 px-4 py-3.5">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-sky-400/18 text-cyan-300">
              <Users className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="text-xs font-medium text-sky-200/70">Total Anggota</p>
              <p className="truncate text-sm font-bold text-white tabular-nums">6 Anggota Kelompok</p>
            </div>
          </div>
        </div>

        {/* 6 Crisp White Team Member Cards (3x2 grid on desktop) */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {TEAM_MEMBERS.map((member) => {
            const isLeader = member.role === 'Ketua' || member.role === 'Wakil Ketua';
            return (
              <button
                key={member.id}
                type="button"
                onClick={() => setSelectedMember(member)}
                className="group relative flex items-center gap-4 rounded-2xl border-2 border-cyan-200/80 bg-white p-4 text-left shadow-lg shadow-slate-950/25 transition-all duration-150 hover:-translate-y-1 hover:border-cyan-400 hover:shadow-cyan-400/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400"
              >
                {/* Numbered Cyan Corner Badge */}
                <span className="absolute -top-2.5 -left-2.5 flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-cyan-400 to-sky-500 font-mono text-xs font-bold text-[#042444] shadow-md tabular-nums">
                  {member.number}
                </span>

                {/* Circular Avatar */}
                <div className="h-16 w-16 shrink-0 overflow-hidden rounded-full border-2 border-sky-200 bg-[#e6f4fe]">
                  {member.avatarType === 'svg-anastasya' ? (
                    <AnastasyaAvatar className="h-full w-full" />
                  ) : (
                    <img
                      src={member.avatarUrl}
                      alt={`Potret ${member.name}`}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover"
                    />
                  )}
                </div>

                {/* Member Identity */}
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-extrabold tracking-tight text-slate-900 sm:text-[0.95rem]">
                    {member.name}
                  </p>
                  <p className="mt-0.5 font-mono text-xs font-medium text-slate-600 tabular-nums">
                    ID: {member.nim}
                  </p>
                  <p
                    className={`mt-1 text-xs font-bold ${
                      isLeader ? 'text-sky-700' : 'text-slate-700'
                    }`}
                  >
                    {member.role}
                  </p>
                </div>

                {/* Decorative Chart Icon like reference */}
                <span
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sky-50 text-sky-600 transition-colors group-hover:bg-cyan-50 group-hover:text-cyan-700"
                  aria-hidden="true"
                >
                  <BarChart3 className="h-5 w-5" />
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Quick Feature Strip below Team Section */}
      <section className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <button
          type="button"
          onClick={() => onNavigate('materi')}
          className="group flex flex-col justify-between rounded-2xl border border-white/12 bg-[#0c2b56]/75 p-6 text-left transition-all hover:border-cyan-300/45 hover:bg-[#103568]/85"
        >
          <div>
            <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-sky-500/20 text-cyan-300">
              <Layers className="h-5 w-5" aria-hidden="true" />
            </span>
            <h3 className="mt-4 text-lg font-bold text-white">3 Modul Materi Interaktif</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-sky-100/75">
              Kelangkaan &amp; skala prioritas, masalah pokok What/How/For Whom, serta perbandingan 4 sistem ekonomi dunia lengkap dengan simulator visual.
            </p>
          </div>
          <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-cyan-300 transition-transform group-hover:translate-x-1">
            Buka Materi <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </span>
        </button>

        <button
          type="button"
          onClick={onQuickRandomQuiz}
          className="group flex flex-col justify-between rounded-2xl border border-white/12 bg-[#0c2b56]/75 p-6 text-left transition-all hover:border-cyan-300/45 hover:bg-[#103568]/85"
        >
          <div>
            <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-cyan-400/20 text-cyan-300">
              <Shuffle className="h-5 w-5" aria-hidden="true" />
            </span>
            <h3 className="mt-4 text-lg font-bold text-white">
              Kuis {totalQuestions} Soal Acak Otomatis
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-sky-100/75">
              Setiap pengunjung membuka situs atau memulai ulang kuis, urutan soal dan opsi jawaban A–D langsung diacak ulang secara otomatis dengan pembahasan.
            </p>
          </div>
          <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-cyan-300 transition-transform group-hover:translate-x-1">
            Mulai Kuis Acak <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('bank')}
          className="group flex flex-col justify-between rounded-2xl border border-white/12 bg-[#0c2b56]/75 p-6 text-left transition-all hover:border-cyan-300/45 hover:bg-[#103568]/85"
        >
          <div>
            <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-blue-400/20 text-cyan-300">
              <Database className="h-5 w-5" aria-hidden="true" />
            </span>
            <h3 className="mt-4 text-lg font-bold text-white">Manajemen Bank Soal CRUD</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-sky-100/75">
              Tambah soal baru, ubah nama bank/kategori, perbarui isi &amp; kunci jawaban, hapus satuan atau massal, serta ekspor dan impor JSON dengan mudah.
            </p>
          </div>
          <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-cyan-300 transition-transform group-hover:translate-x-1">
            Kelola Bank Soal <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </span>
        </button>
      </section>

      {/* Member Detail Modal */}
      {selectedMember && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="member-modal-title"
          onClick={() => setSelectedMember(null)}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-cyan-300/30 bg-[#0d2d59] p-6 text-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="h-20 w-20 shrink-0 overflow-hidden rounded-full border-2 border-cyan-300 bg-[#e6f4fe]">
                  {selectedMember.avatarType === 'svg-anastasya' ? (
                    <AnastasyaAvatar className="h-full w-full" />
                  ) : (
                    <img
                      src={selectedMember.avatarUrl}
                      alt={`Potret ${selectedMember.name}`}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover"
                    />
                  )}
                </div>
                <div>
                  <p className="font-mono text-xs font-semibold text-cyan-300 tabular-nums">
                    Anggota #{selectedMember.number} · ID {selectedMember.nim}
                  </p>
                  <h3 id="member-modal-title" className="mt-0.5 text-lg font-extrabold text-white">
                    {selectedMember.name}
                  </h3>
                  <p className="text-sm font-semibold text-sky-200">{selectedMember.role}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedMember(null)}
                aria-label="Tutup profil anggota"
                className="rounded-lg p-1.5 text-slate-300 transition-colors hover:bg-white/10 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-5 rounded-xl border border-white/10 bg-[#082144] p-4 text-sm text-sky-100/90">
              <p className="text-xs font-semibold text-cyan-300">Peran dalam Proyek</p>
              <p className="mt-1">{selectedMember.focus}</p>
              <p className="mt-3 text-xs text-sky-200/70">
                Topik: Masalah Pokok Ekonomi &amp; Sistem Ekonomi · Bank Soal Interaktif 110 Soal Acak
              </p>
            </div>

            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedMember(null)}
                className="rounded-lg bg-cyan-400 px-4 py-2 text-sm font-bold text-[#052445] hover:bg-cyan-300"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
