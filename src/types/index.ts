export interface AnggotaWithGudep {
  id: number;
  gudepId: number;
  namaPangkalan: string;
  nomorGudep: string | null;
  nta: string | null;
  nik: string | null;
  namaLengkap: string;
  jenisKelamin: string;
  tempatLahir: string | null;
  tanggalLahir: string | null;
  noHp: string | null;
  alamat: string | null;
  jabatanKepramukaan: string;
  golonganBinaan: string | null;
  jenjangKursus: string | null;
  tahunKursus: number | null;
  statusAktif: string;
  statusVerifikasi: string;
  catatan: string | null;
  createdAt: Date | string | null;
  updatedAt: Date | string | null;
}

export interface RekapStats {
  totalAnggota: number;
  totalAktif: number;
  totalLaki: number;
  totalPerempuan: number;
  perJabatan: { jabatan: string; jumlah: number }[];
  perGolongan: { golongan: string; jumlah: number }[];
  perGudep: { namaPangkalan: string; jumlah: number }[];
}

export interface FilterAnggota {
  search?: string;
  gudepId?: string;
  jabatan?: string;
  golongan?: string;
  statusAktif?: string;
  statusVerifikasi?: string;
}
