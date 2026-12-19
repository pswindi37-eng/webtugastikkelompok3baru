import { BankMeta, QuestionCategory, TeamMember } from '../types';

export const DEFAULT_BANK_META: BankMeta = {
  bankTitle: 'Bank Soal Masalah Pokok Ekonomi & Sistem Ekonomi',
  bankSubtitle: 'Kumpulan lengkap 10 soal kuis utama dan 100 soal pilihan ganda siap acak otomatis',
};

export const DEFAULT_CATEGORIES: QuestionCategory[] = [
  {
    id: 'kelangkaan',
    name: 'Kelangkaan & Kebutuhan Manusia',
    shortName: 'Materi 1: Kelangkaan',
    description: 'Kebutuhan tak terbatas, sumber daya terbatas, inti masalah ekonomi, dan skala prioritas.',
  },
  {
    id: 'masalah_modern',
    name: 'Tiga Masalah Pokok Ekonomi Modern',
    shortName: 'Materi 2: What, How, For Whom',
    description: 'Pertanyaan mendasar What (barang apa), How (cara produksi), dan For Whom (untuk siapa).',
  },
  {
    id: 'sistem_ekonomi',
    name: 'Sistem Ekonomi di Dunia',
    shortName: 'Materi 3: Sistem Ekonomi',
    description: 'Sistem ekonomi Tradisional, Komando/Terpusat, Pasar Bebas/Liberal, dan Campuran (Pancasila).',
  },
];

export const TEAM_MEMBERS: TeamMember[] = [
  {
    id: 'alfian',
    number: '01',
    name: 'ALFIAN ALIKA SURYA',
    nim: '2602293',
    role: 'Ketua',
    focus: 'Koordinasi Tim & Pengembangan Web',
    avatarUrl: '/src/assets/images/avatar_alfian_1797689537767.jpg',
    avatarType: 'image',
  },
  {
    id: 'galang',
    number: '02',
    name: 'GALANG PERMANA P.R.',
    nim: '2602019',
    role: 'Wakil Ketua',
    focus: 'Arsitektur Bank Soal & Evaluasi',
    avatarUrl: '/src/assets/images/avatar_galang_1797689536290.jpg',
    avatarType: 'image',
  },
  {
    id: 'anastasya',
    number: '03',
    name: 'ANASTASYA PUTRI',
    nim: '2602154',
    role: 'Anggota',
    focus: 'Kurasi Materi & Konsep Kelangkaan',
    avatarType: 'svg-anastasya',
  },
  {
    id: 'dafit',
    number: '04',
    name: 'DAFIT NURI ARFANDI',
    nim: '2602286',
    role: 'Anggota',
    focus: 'Penyusunan Soal & Verifikasi Kunci',
    avatarUrl: '/src/assets/images/avatar_dafit_1797689537875.jpg',
    avatarType: 'image',
  },
  {
    id: 'laelie',
    number: '05',
    name: 'LAELIE RAHMADANI',
    nim: '2602245',
    role: 'Anggota',
    focus: 'Desain Visual & Antarmuka Belajar',
    avatarUrl: '/src/assets/images/avatar_laelie_1797689537770.jpg',
    avatarType: 'image',
  },
  {
    id: 'windi',
    number: '06',
    name: 'WINDI PURNAMASARI',
    nim: '2602128',
    role: 'Anggota',
    focus: 'Pembahasan Kuis & Dokumentasi',
    avatarUrl: '/src/assets/images/avatar_windi_1797689536385.jpg',
    avatarType: 'image',
  },
];
