-- ============================================================================
-- Seed Data Awal: Competitor Intelligence Map — UBSI Surakarta
-- 1 Titik Benchmark (UBSI Surakarta) + 8 Kampus Kompetitor Utama Solo Raya
-- Seluruh angka metrik ditandai is_sample_data = true dan siap diperbarui via /admin.
-- Aman dijalankan ulang (idempotent berdasarkan slug).
-- ============================================================================

begin;

-- 1a. Master Kampus Benchmark: UBSI Surakarta (di-insert terpisah terlebih dahulu
--     agar langsung terlihat oleh trigger Haversine saat insert 8 kampus kompetitor)
insert into public.campuses (
  slug, name, short_name, institution_type, is_benchmark, accreditation,
  address, regency_city, latitude, longitude,
  website_url, instagram_url, instagram_followers,
  tiktok_url, tiktok_followers, youtube_url, youtube_followers,
  data_updated_at, is_sample_data
) values (
  'ubsi-surakarta',
  'Universitas Bina Sarana Informatika (UBSI) Kampus Surakarta',
  'UBSI Surakarta',
  'PTS',
  true,
  'Unggul',
  'Jl. Letjen Sutoyo No.43, Cengklik, Nusukan, Kec. Banjarsari, Kota Surakarta, Jawa Tengah 57135',
  'Kota Surakarta',
  -7.54845208905361, 110.83016643280881,
  'https://bsi.ac.id',
  'https://www.instagram.com/bsi_solo/',
  18500,
  'https://www.tiktok.com/@bsi_solo',
  12400,
  'https://www.youtube.com/@KuliahBSIAja',
  42000,
  now(),
  true
)
on conflict (slug) do nothing;

-- 1b. 8 Kampus Kompetitor Utama Solo Raya (distance_from_ubsi_km dihitung otomatis oleh trigger)
insert into public.campuses (
  slug, name, short_name, institution_type, is_benchmark, accreditation,
  address, regency_city, latitude, longitude,
  website_url, instagram_url, instagram_followers,
  tiktok_url, tiktok_followers, youtube_url, youtube_followers,
  data_updated_at, is_sample_data
) values
(
  'uns',
  'Universitas Sebelas Maret (UNS)',
  'UNS',
  'PTN',
  false,
  'Unggul',
  'Jl. Ir. Sutami No.36, Kentingan, Kec. Jebres, Kota Surakarta, Jawa Tengah 57126',
  'Kota Surakarta',
  -7.559307787387145, 110.85687666624986,
  'https://uns.ac.id',
  'https://www.instagram.com/uns.official/',
  265000,
  'https://www.tiktok.com/@uns.official',
  94000,
  'https://www.youtube.com/@UniversitasSebelasMaret',
  112000,
  now(),
  true
),
(
  'ums',
  'Universitas Muhammadiyah Surakarta (UMS)',
  'UMS',
  'PTS',
  false,
  'Unggul',
  'Jl. A. Yani, Mendungan, Pabelan, Kec. Kartasura, Kabupaten Sukoharjo, Jawa Tengah 57162',
  'Kabupaten Sukoharjo',
  -7.557431948323428, 110.77357067442458,
  'https://www.ums.ac.id',
  'https://www.instagram.com/umsofficialid/',
  178000,
  'https://www.tiktok.com/@umsofficialid',
  86000,
  'https://www.youtube.com/@tvums',
  79000,
  now(),
  true
),
(
  'udb',
  'Universitas Duta Bangsa Surakarta (UDB)',
  'UDB Surakarta',
  'PTS',
  false,
  'Baik Sekali',
  'Jl. Bhayangkara No.55, Tipes, Kec. Serengan, Kota Surakarta, Jawa Tengah 57154',
  'Kota Surakarta',
  -7.576842855789882, 110.81201050470086,
  'https://udb.ac.id',
  'https://www.instagram.com/udb.official/',
  28400,
  'https://www.tiktok.com/@udb.official',
  19200,
  'https://www.youtube.com/@udbofficial',
  9800,
  now(),
  true
),
(
  'tsu',
  'Universitas Tiga Serangkai (TSU)',
  'TSU',
  'PTS',
  false,
  'Baik Sekali',
  'Jl. KH. Samanhudi No.84-86, Purwosari, Kec. Laweyan, Kota Surakarta, Jawa Tengah 57149',
  'Kota Surakarta',
  -7.566884825957107, 110.79961806440028,
  'https://tsu.ac.id',
  'https://www.instagram.com/tsuniversity.official/',
  11200,
  null,
  6400,
  'https://www.youtube.com/@TSU_Official_25',
  3400,
  now(),
  true
),
(
  'unisri',
  'Universitas Slamet Riyadi Surakarta (UNISRI)',
  'UNISRI',
  'PTS',
  false,
  'Baik Sekali',
  'Jl. Sumpah Pemuda No.18, Kadipiro, Kec. Banjarsari, Kota Surakarta, Jawa Tengah 57136',
  'Kota Surakarta',
  -7.540466977160212, 110.8227488985128,
  'https://unisri.ac.id',
  'https://www.instagram.com/unisri_solo/',
  24100,
  'https://www.tiktok.com/@unisri_solo',
  15800,
  'https://www.youtube.com/@UNISRIOfficial',
  8100,
  now(),
  true
),
(
  'usahid-surakarta',
  'Universitas Sahid Surakarta',
  'USAHID Solo',
  'PTS',
  false,
  'Baik Sekali',
  'Jl. Adi Sucipto No.154, Jajar, Kec. Laweyan, Kota Surakarta, Jawa Tengah 57144',
  'Kota Surakarta',
  -7.548974981659898, 110.78616660973088,
  'https://usahidsolo.ac.id',
  'https://www.instagram.com/usahidsolo/',
  14600,
  'https://www.tiktok.com/@usahidsolo',
  9200,
  'https://www.youtube.com/@usahidsolo',
  4500,
  now(),
  true
),
(
  'unsa',
  'Universitas Surakarta (UNSA)',
  'UNSA',
  'PTS',
  false,
  'Baik',
  'Jl. Raya Palur Km.5, Ngringo, Kec. Jaten, Kabupaten Karanganyar, Jawa Tengah 57731',
  'Kabupaten Karanganyar',
  -7.56535933839436, 110.8649544132678,
  'https://unsa.ac.id',
  'https://www.instagram.com/unsa_official/',
  9800,
  'https://www.tiktok.com/@unsa_official',
  5100,
  'https://www.youtube.com/@unsaofficial',
  2600,
  now(),
  true
),
(
  'itb-aas-indonesia',
  'Institut Teknologi Bisnis AAS Indonesia',
  'ITB AAS',
  'PTS',
  false,
  'Baik Sekali',
  'Jl. Slamet Riyadi No.361, Windan, Makamhaji, Kec. Kartasura, Kabupaten Sukoharjo, Jawa Tengah 57161',
  'Kabupaten Sukoharjo',
  -7.5658576511094315, 110.7733759767399,
  'https://itbaas.ac.id',
  'https://www.instagram.com/itbaas.indonesia/',
  13400,
  'https://www.tiktok.com/@itbaas.indonesia',
  8700,
  'https://www.youtube.com/@itbaasindonesia',
  3900,
  now(),
  true
)
on conflict (slug) do nothing;

-- 2. Program Studi Irisan (SI / SIA / Informatika)
insert into public.campus_programs (
  campus_id, program_cluster, program_name, degree, accreditation, active_students_latest
)
select c.id, v.program_cluster, v.program_name, v.degree, v.accreditation, v.active_students_latest
from (
  values
    ('ubsi-surakarta', 'SI',          'Sistem Informasi',            'S1', 'Baik Sekali', 420),
    ('ubsi-surakarta', 'SIA',         'Sistem Informasi Akuntansi',  'D3', 'Unggul',      285),
    ('ubsi-surakarta', 'Informatika', 'Informatika',                 'S1', 'Baik Sekali', 360),

    ('uns',            'Informatika', 'Informatika',                 'S1', 'Unggul',      780),
    ('uns',            'Informatika', 'Teknik Informatika',          'D3', 'Unggul',      410),

    ('ums',            'Informatika', 'Teknik Informatika',          'S1', 'Unggul',      1420),
    ('ums',            'SI',          'Sistem Informasi',            'S1', 'Baik Sekali', 510),

    ('udb',            'SI',          'Sistem Informasi',            'S1', 'Baik Sekali', 640),
    ('udb',            'Informatika', 'Teknik Informatika',          'S1', 'Baik Sekali', 890),
    ('udb',            'SIA',         'Sistem Informasi Akuntansi',  'D3', 'Baik Sekali', 210),

    ('tsu',            'SI',          'Sistem Informasi',            'S1', 'Baik Sekali', 340),
    ('tsu',            'SI',          'Sistem Informasi',            'D3', 'Baik',        135),
    ('tsu',            'Informatika', 'Informatika',                 'S1', 'Baik Sekali', 480),

    ('unisri',         'Informatika', 'Informatika',                 'S1', 'Baik Sekali', 390),
    ('unisri',         'SI',          'Sistem Informasi',            'S1', 'Baik',        245),

    ('usahid-surakarta','Informatika','Teknik Informatika',          'S1', 'Baik Sekali', 310),
    ('usahid-surakarta','SI',         'Sistem Informasi',            'S1', 'Baik',        195),

    ('unsa',           'Informatika', 'Teknik Informatika',          'S1', 'Baik',        275),
    ('unsa',           'SI',          'Sistem Informasi',            'S1', 'Baik',        185),

    ('itb-aas-indonesia','Informatika','Informatika',                'S1', 'Baik Sekali', 320),
    ('itb-aas-indonesia','SI',        'Sistem Informasi',            'S1', 'Baik Sekali', 260),
    ('itb-aas-indonesia','SIA',       'Akuntansi Sistem Informasi',  'S1', 'Baik',        190)
) as v(slug, program_cluster, program_name, degree, accreditation, active_students_latest)
join public.campuses c on c.slug = v.slug
on conflict (campus_id, program_cluster, degree, program_name) do nothing;

-- 3. Histori Jumlah Mahasiswa per Semester (4 Semester Sampel PDDikti)
insert into public.student_enrollment_history (
  campus_id, academic_period, period_year_month,
  total_students, si_students, sia_students, if_students, source_label
)
select c.id, v.academic_period, v.period_year_month,
       v.total_students, v.si_students, v.sia_students, v.if_students, 'PDDikti (Sampel)'
from (
  values
    ('ubsi-surakarta', '2024 Ganjil', '2024-09', 940,  370, 260, 310),
    ('ubsi-surakarta', '2024 Genap',  '2025-03', 980,  390, 265, 325),
    ('ubsi-surakarta', '2025 Ganjil', '2025-09', 1025, 405, 275, 345),
    ('ubsi-surakarta', '2025 Genap',  '2026-03', 1065, 420, 285, 360),

    ('uns', '2024 Ganjil', '2024-09', 1080, 0, 0, 1080),
    ('uns', '2024 Genap',  '2025-03', 1110, 0, 0, 1110),
    ('uns', '2025 Ganjil', '2025-09', 1155, 0, 0, 1155),
    ('uns', '2025 Genap',  '2026-03', 1190, 0, 0, 1190),

    ('ums', '2024 Ganjil', '2024-09', 1760, 440, 0, 1320),
    ('ums', '2024 Genap',  '2025-03', 1815, 465, 0, 1350),
    ('ums', '2025 Ganjil', '2025-09', 1875, 485, 0, 1390),
    ('ums', '2025 Genap',  '2026-03', 1930, 510, 0, 1420),

    ('udb', '2024 Ganjil', '2024-09', 1520, 560, 190, 770),
    ('udb', '2024 Genap',  '2025-03', 1595, 585, 195, 815),
    ('udb', '2025 Ganjil', '2025-09', 1670, 615, 200, 855),
    ('udb', '2025 Genap',  '2026-03', 1740, 640, 210, 890),

    ('tsu', '2024 Ganjil', '2024-09', 880, 435, 0, 445),
    ('tsu', '2024 Genap',  '2025-03', 905, 450, 0, 455),
    ('tsu', '2025 Ganjil', '2025-09', 930, 460, 0, 470),
    ('tsu', '2025 Genap',  '2026-03', 955, 475, 0, 480),

    ('unisri', '2024 Ganjil', '2024-09', 560, 215, 0, 345),
    ('unisri', '2024 Genap',  '2025-03', 585, 225, 0, 360),
    ('unisri', '2025 Ganjil', '2025-09', 610, 235, 0, 375),
    ('unisri', '2025 Genap',  '2026-03', 635, 245, 0, 390),

    ('usahid-surakarta', '2024 Ganjil', '2024-09', 450, 175, 0, 275),
    ('usahid-surakarta', '2024 Genap',  '2025-03', 468, 182, 0, 286),
    ('usahid-surakarta', '2025 Ganjil', '2025-09', 486, 188, 0, 298),
    ('usahid-surakarta', '2025 Genap',  '2026-03', 505, 195, 0, 310),

    ('unsa', '2024 Ganjil', '2024-09', 415, 165, 0, 250),
    ('unsa', '2024 Genap',  '2025-03', 430, 172, 0, 258),
    ('unsa', '2025 Ganjil', '2025-09', 445, 178, 0, 267),
    ('unsa', '2025 Genap',  '2026-03', 460, 185, 0, 275),

    ('itb-aas-indonesia', '2024 Ganjil', '2024-09', 665, 225, 165, 275),
    ('itb-aas-indonesia', '2024 Genap',  '2025-03', 700, 238, 172, 290),
    ('itb-aas-indonesia', '2025 Ganjil', '2025-09', 735, 248, 182, 305),
    ('itb-aas-indonesia', '2025 Genap',  '2026-03', 770, 260, 190, 320)
) as v(slug, academic_period, period_year_month, total_students, si_students, sia_students, if_students)
join public.campuses c on c.slug = v.slug
on conflict (campus_id, period_year_month) do nothing;

-- 4. Metrik Konten Medsos (5 Reels IG + 5 TikTok per kampus — hanya insert jika kampus belum punya metrik)
with seed_posts(slug, platform, title, post_url, published_date, views, likes, comments) as (
  values
    -- UBSI Surakarta
    ('ubsi-surakarta', 'instagram_reels', 'Tour Lab Komputer & Studio Kreatif UBSI Solo', 'https://www.instagram.com/bsi_solo/', date '2026-11-05', 14200, 820, 46),
    ('ubsi-surakarta', 'instagram_reels', 'Beasiswa Talenta Digital & Jalur Prestasi 2026', 'https://www.instagram.com/bsi_solo/', date '2026-11-12', 19800, 1180, 74),
    ('ubsi-surakarta', 'instagram_reels', 'A Day in My Life Mahasiswa SIA UBSI Surakarta',  'https://www.instagram.com/bsi_solo/', date '2026-11-19', 11600, 690, 38),
    ('ubsi-surakarta', 'instagram_reels', 'Recap Seminar AI & Data Analytics Solo Raya',    'https://www.instagram.com/bsi_solo/', date '2026-11-26', 9400,  510, 29),
    ('ubsi-surakarta', 'instagram_reels', 'Prospek Karier Lulusan Sistem Informasi UBSI',   'https://www.instagram.com/bsi_solo/', date '2026-12-03', 16500, 960, 52),
    ('ubsi-surakarta', 'tiktok', 'POV Kuliah Kelas Karyawan di UBSI Surakarta',           'https://www.tiktok.com/@bsi_solo',    date '2026-11-06', 24500, 1650, 94),
    ('ubsi-surakarta', 'tiktok', 'Tanya Mahasiswa: Kenapa Pilih Prodi Informatika?',      'https://www.tiktok.com/@bsi_solo',    date '2026-11-14', 31200, 2240, 132),
    ('ubsi-surakarta', 'tiktok', 'Tips Lolos Beasiswa Markom UBSI Solo',                  'https://www.tiktok.com/@bsi_solo',    date '2026-11-21', 28400, 1980, 118),
    ('ubsi-surakarta', 'tiktok', 'Spill Biaya Kuliah & Cicilan Bulanan UBSI',             'https://www.tiktok.com/@bsi_solo',    date '2026-11-28', 42800, 3150, 215),
    ('ubsi-surakarta', 'tiktok', 'Showcase Project Web Mahasiswa Semester 3',             'https://www.tiktok.com/@bsi_solo',    date '2026-12-04', 18900, 1210, 67),

    -- UNS
    ('uns', 'instagram_reels', 'Profil Fakultas Teknologi Informasi & Sains Data UNS',    'https://www.instagram.com/uns.official/', date '2026-11-04', 86000, 5400, 240),
    ('uns', 'instagram_reels', 'Info Jalur SNBP & SNBT UNS 2027',                         'https://www.instagram.com/uns.official/', date '2026-11-11', 124000, 8900, 410),
    ('uns', 'instagram_reels', 'Prestasi Tim Robotika & AI Mahasiswa UNS',                'https://www.instagram.com/uns.official/', date '2026-11-18', 68000, 4200, 185),
    ('uns', 'instagram_reels', 'Suasana Kampus Kentingan Pagi Hari',                      'https://www.instagram.com/uns.official/', date '2026-11-25', 92000, 6800, 290),
    ('uns', 'instagram_reels', 'Wisuda Periode Akhir Tahun UNS',                          'https://www.instagram.com/uns.official/', date '2026-12-02', 74000, 5100, 210),
    ('uns', 'tiktok', 'Spill Kampus Kentingan UNS buat Calon Maba',                       'https://www.tiktok.com/@uns.official',    date '2026-11-05', 148000, 12400, 560),
    ('uns', 'tiktok', 'Fakta Unik Prodi Informatika UNS',                                 'https://www.tiktok.com/@uns.official',    date '2026-11-13', 98000, 7600, 320),
    ('uns', 'tiktok', 'Jalur Mandiri UNS yang Wajib Kamu Tahu',                           'https://www.tiktok.com/@uns.official',    date '2026-11-20', 135000, 10800, 490),
    ('uns', 'tiktok', 'Tanya UKT & Beasiswa KIP-K di UNS',                                'https://www.tiktok.com/@uns.official',    date '2026-11-27', 162000, 13200, 640),
    ('uns', 'tiktok', 'Vibes Sore di Danau UNS Kentingan',                                'https://www.tiktok.com/@uns.official',    date '2026-12-03', 112000, 9100, 380),

    -- UMS
    ('ums', 'instagram_reels', 'Gedung Induk Siti Walidah & Fasilitas Digital UMS',       'https://www.instagram.com/umsofficialid/', date '2026-11-03', 64000, 3900, 175),
    ('ums', 'instagram_reels', 'Pendaftaran PMB Gelombang Awal UMS 2027',                 'https://www.instagram.com/umsofficialid/', date '2026-11-10', 89000, 5600, 285),
    ('ums', 'instagram_reels', 'Program Double Degree & Pertukaran Mahasiswa FKI UMS',    'https://www.instagram.com/umsofficialid/', date '2026-11-17', 52000, 3100, 140),
    ('ums', 'instagram_reels', 'Showcase Startup Mahasiswa Informatika UMS',              'https://www.instagram.com/umsofficialid/', date '2026-11-24', 47000, 2850, 120),
    ('ums', 'instagram_reels', 'Beasiswa K.H. Ahmad Dahlan & Prestasi UMS',               'https://www.instagram.com/umsofficialid/', date '2026-12-01', 78000, 4950, 230),
    ('ums', 'tiktok', 'Room Tour Kampus 2 Pabelan UMS',                                   'https://www.tiktok.com/@umsofficialid',    date '2026-11-06', 118000, 9400, 420),
    ('ums', 'tiktok', 'Bedah Prodi Informatika vs Sistem Informasi UMS',                  'https://www.tiktok.com/@umsofficialid',    date '2026-11-14', 94000, 7200, 350),
    ('ums', 'tiktok', 'Spill Beasiswa Penuh di UMS Solo',                                 'https://www.tiktok.com/@umsofficialid',    date '2026-11-21', 142000, 11600, 580),
    ('ums', 'tiktok', 'POV Ujian Akhir Mahasiswa FKI UMS',                                'https://www.tiktok.com/@umsofficialid',    date '2026-11-28', 81000, 6100, 260),
    ('ums', 'tiktok', 'Testimoni Alumni UMS Kerja di Tech Company',                       'https://www.tiktok.com/@umsofficialid',    date '2026-12-04', 73000, 5400, 215),

    -- UDB Surakarta
    ('udb', 'instagram_reels', 'Open House Fakultas Ilmu Komputer UDB Tipes',             'https://www.instagram.com/udb.official/', date '2026-11-04', 22400, 1380, 68),
    ('udb', 'instagram_reels', 'Promo Gelombang Dini PMB UDB Surakarta',                  'https://www.instagram.com/udb.official/', date '2026-11-11', 29600, 1840, 96),
    ('udb', 'instagram_reels', 'Pameran Tugas Akhir Aplikasi Mobile & Web UDB',           'https://www.instagram.com/udb.official/', date '2026-11-18', 18200, 1050, 54),
    ('udb', 'instagram_reels', 'Testimoni Mahasiswa Kelas Reguler & Karyawan UDB',        'https://www.instagram.com/udb.official/', date '2026-11-25', 16400, 920, 49),
    ('udb', 'instagram_reels', 'Kunjungan Industri Mahasiswa SI & TI UDB',                'https://www.instagram.com/udb.official/', date '2026-12-02', 20800, 1290, 61),
    ('udb', 'tiktok', 'Spill Biaya & Fasilitas Kampus UDB Solo',                          'https://www.tiktok.com/@udb.official',    date '2026-11-05', 38500, 2890, 168),
    ('udb', 'tiktok', 'Tanya Maba: Kenapa Pilih Fikom UDB?',                              'https://www.tiktok.com/@udb.official',    date '2026-11-12', 27400, 1960, 104),
    ('udb', 'tiktok', 'Highlight Kompetisi Coding Mahasiswa Solo Raya',                   'https://www.tiktok.com/@udb.official',    date '2026-11-19', 21900, 1480, 79),
    ('udb', 'tiktok', 'Info Beasiswa KIP-K & Prestasi UDB',                               'https://www.tiktok.com/@udb.official',    date '2026-11-26', 44200, 3420, 198),
    ('udb', 'tiktok', 'A Day in My Life Anak TI UDB Surakarta',                           'https://www.tiktok.com/@udb.official',    date '2026-12-03', 31600, 2310, 122),

    -- Universitas Tiga Serangkai (TSU)
    ('tsu', 'instagram_reels', 'Profil Lab Jaringan & Keamanan Siber TSU',          'https://www.instagram.com/tsuniversity.official/', date '2026-11-05', 8400, 420, 24),
    ('tsu', 'instagram_reels', 'Pendaftaran Jalur Undangan & Beasiswa TSU',         'https://www.instagram.com/tsuniversity.official/', date '2026-11-12', 11200, 610, 36),
    ('tsu', 'instagram_reels', 'Demo Project IoT Mahasiswa Informatika TSU',        'https://www.instagram.com/tsuniversity.official/', date '2026-11-19', 9600, 530, 29),
    ('tsu', 'instagram_reels', 'Workshop UI/UX Design untuk Siswa SMK Solo',        'https://www.instagram.com/tsuniversity.official/', date '2026-11-26', 7800, 390, 19),
    ('tsu', 'instagram_reels', 'Cerita Alumni Bekerja sebagai Software Engineer',   'https://www.instagram.com/tsuniversity.official/', date '2026-12-03', 10500, 580, 31),
    ('tsu', 'tiktok', 'Kenalan Sama Kampus TSU Purwosari Solo',                     'https://tsu.ac.id', date '2026-11-06', 14200, 890, 48),
    ('tsu', 'tiktok', 'Perbedaan SI dan Informatika di Universitas Tiga Serangkai', 'https://tsu.ac.id', date '2026-11-14', 18600, 1240, 72),
    ('tsu', 'tiktok', 'POV Praktikum Pemrograman Web di TSU',                       'https://tsu.ac.id', date '2026-11-21', 12400, 760, 41),
    ('tsu', 'tiktok', 'Info Kuliah & Teaching Factory TSU Surakarta',               'https://tsu.ac.id', date '2026-11-28', 16800, 1120, 65),
    ('tsu', 'tiktok', 'Tips Memilih Laptop untuk Mahasiswa IT',                     'https://tsu.ac.id', date '2026-12-04', 21400, 1510, 83),

    -- UNISRI
    ('unisri', 'instagram_reels', 'Campus Tour UNISRI Joglo Surakarta',                   'https://www.instagram.com/unisri_solo/', date '2026-11-04', 16200, 910, 45),
    ('unisri', 'instagram_reels', 'Info PMB & Beasiswa Prestasi UNISRI',                  'https://www.instagram.com/unisri_solo/', date '2026-11-11', 21400, 1260, 64),
    ('unisri', 'instagram_reels', 'Kegiatan UKM & Organisasi Mahasiswa UNISRI',           'https://www.instagram.com/unisri_solo/', date '2026-11-18', 13800, 760, 38),
    ('unisri', 'instagram_reels', 'Kuliah Tamu Transformasi Digital Solo Raya',           'https://www.instagram.com/unisri_solo/', date '2026-11-25', 11900, 640, 31),
    ('unisri', 'instagram_reels', 'Highlight Wisuda & Penghargaan Lulusan Terbaik',       'https://www.instagram.com/unisri_solo/', date '2026-12-02', 18500, 1080, 52),
    ('unisri', 'tiktok', 'Tanya Mahasiswa UNISRI: Jurusan Paling Favorit',                'https://www.tiktok.com/@unisri_solo',    date '2026-11-05', 26800, 1890, 96),
    ('unisri', 'tiktok', 'Suasana Pagi di Kampus UNISRI Banjarsari',                      'https://www.tiktok.com/@unisri_solo',    date '2026-11-13', 22400, 1520, 74),
    ('unisri', 'tiktok', 'Info Pendaftaran Jalur Rapor UNISRI',                           'https://www.tiktok.com/@unisri_solo',    date '2026-11-20', 31500, 2340, 128),
    ('unisri', 'tiktok', 'Spill Fasilitas Perpustakaan & Lab Komputer',                   'https://www.tiktok.com/@unisri_solo',    date '2026-11-27', 19200, 1280, 62),
    ('unisri', 'tiktok', 'Rekomendasi Tempat Nongkrong Dekat UNISRI',                     'https://www.tiktok.com/@unisri_solo',    date '2026-12-03', 34800, 2680, 145),

    -- USAHID Surakarta
    ('usahid-surakarta', 'instagram_reels', 'Profil Prodi Informatika & DKV USAHID Solo', 'https://www.instagram.com/usahidsolo/', date '2026-11-05', 11400, 620, 32),
    ('usahid-surakarta', 'instagram_reels', 'Beasiswa Jalur Prestasi Akademik & Non-Akademik', 'https://www.instagram.com/usahidsolo/', date '2026-11-12', 14800, 840, 44),
    ('usahid-surakarta', 'instagram_reels', 'Kolaborasi Mahasiswa IT & Pariwisata Digital','https://www.instagram.com/usahidsolo/', date '2026-11-19', 9800, 510, 26),
    ('usahid-surakarta', 'instagram_reels', 'Recap Seminar Kewirausahaan Digital',        'https://www.instagram.com/usahidsolo/', date '2026-11-26', 8900, 460, 22),
    ('usahid-surakarta', 'instagram_reels', 'Tour Kampus Jalan Adi Sucipto Laweyan',      'https://www.instagram.com/usahidsolo/', date '2026-12-03', 12600, 710, 35),
    ('usahid-surakarta', 'tiktok', 'Vibes Kampus USAHID Solo di Jalan Adi Sucipto',       'https://www.tiktok.com/@usahidsolo',    date '2026-11-06', 19400, 1320, 68),
    ('usahid-surakarta', 'tiktok', 'Spill Prodi Teknologi Informasi USAHID',              'https://www.tiktok.com/@usahidsolo',    date '2026-11-14', 15800, 1020, 52),
    ('usahid-surakarta', 'tiktok', 'Tanya Maba: Enaknya Kuliah di Laweyan Solo',          'https://www.tiktok.com/@usahidsolo',    date '2026-11-21', 22600, 1640, 89),
    ('usahid-surakarta', 'tiktok', 'Info PMB Online & Potongan SPP Awal',                 'https://www.tiktok.com/@usahidsolo',    date '2026-11-28', 24900, 1810, 97),
    ('usahid-surakarta', 'tiktok', 'Behind The Scene Event Kampus USAHID',                'https://www.tiktok.com/@usahidsolo',    date '2026-12-04', 17200, 1140, 58),

    -- UNSA
    ('unsa', 'instagram_reels', 'Info PMB Fakultas Teknik & Informatika UNSA',            'https://www.instagram.com/unsa_official/', date '2026-11-04', 7200, 360, 18),
    ('unsa', 'instagram_reels', 'Kelas Fleksibel untuk Pekerja Area Karanganyar-Solo',    'https://www.instagram.com/unsa_official/', date '2026-11-11', 9800, 520, 29),
    ('unsa', 'instagram_reels', 'Kegiatan Pengabdian Masyarakat Mahasiswa UNSA',          'https://www.instagram.com/unsa_official/', date '2026-11-18', 6400, 310, 15),
    ('unsa', 'instagram_reels', 'Suasana Kampus Palur Jaten',                             'https://www.instagram.com/unsa_official/', date '2026-11-25', 8100, 410, 21),
    ('unsa', 'instagram_reels', 'Testimoni Alumni Fakultas Teknik UNSA',                  'https://www.instagram.com/unsa_official/', date '2026-12-02', 7600, 390, 19),
    ('unsa', 'tiktok', 'Kenalan Sama Kampus UNSA di Perbatasan Solo Timur',               'https://www.tiktok.com/@unsa_official',    date '2026-11-05', 11800, 740, 39),
    ('unsa', 'tiktok', 'Spill Program Kelas Karyawan UNSA',                               'https://www.tiktok.com/@unsa_official',    date '2026-11-13', 15400, 1020, 56),
    ('unsa', 'tiktok', 'Tanya Mahasiswa Teknik Informatika UNSA',                         'https://www.tiktok.com/@unsa_official',    date '2026-11-20', 10200, 620, 31),
    ('unsa', 'tiktok', 'Info Biaya Kuliah Terjangkau Area Solo Raya',                     'https://www.tiktok.com/@unsa_official',    date '2026-11-27', 17600, 1210, 68),
    ('unsa', 'tiktok', 'Highlight Acara Dies Natalis UNSA',                               'https://www.tiktok.com/@unsa_official',    date '2026-12-03', 12900, 810, 42),

    -- ITB AAS Indonesia
    ('itb-aas-indonesia', 'instagram_reels', 'Profil Prodi Informatika & Bisnis Digital ITB AAS', 'https://www.instagram.com/itbaas.indonesia/', date '2026-11-05', 12100, 680, 34),
    ('itb-aas-indonesia', 'instagram_reels', 'Beasiswa Tahfidz & Prestasi ITB AAS Indonesia',     'https://www.instagram.com/itbaas.indonesia/', date '2026-11-12', 16400, 960, 51),
    ('itb-aas-indonesia', 'instagram_reels', 'Seminar Akuntansi & Sistem Informasi Modern',       'https://www.instagram.com/itbaas.indonesia/', date '2026-11-19', 10200, 540, 28),
    ('itb-aas-indonesia', 'instagram_reels', 'Tour Gedung Kampus Makamhaji Kartasura',            'https://www.instagram.com/itbaas.indonesia/', date '2026-11-26', 11500, 630, 33),
    ('itb-aas-indonesia', 'instagram_reels', 'Showcase Proyek Aplikasi Bisnis Mahasiswa',         'https://www.instagram.com/itbaas.indonesia/', date '2026-12-03', 13800, 790, 41),
    ('itb-aas-indonesia', 'tiktok', 'Spill Jurusan Teknologi + Bisnis di ITB AAS',                'https://www.tiktok.com/@itbaas.indonesia',    date '2026-11-06', 21200, 1490, 78),
    ('itb-aas-indonesia', 'tiktok', 'Info Beasiswa Penuh & KIP-K ITB AAS',                        'https://www.tiktok.com/@itbaas.indonesia',    date '2026-11-14', 29800, 2210, 124),
    ('itb-aas-indonesia', 'tiktok', 'POV Kuliah Sambil Kerja di Area Kartasura',                  'https://www.tiktok.com/@itbaas.indonesia',    date '2026-11-21', 24600, 1780, 95),
    ('itb-aas-indonesia', 'tiktok', 'Beda Sistem Informasi vs Informatika Secara Singkat',        'https://www.tiktok.com/@itbaas.indonesia',    date '2026-11-28', 18900, 1310, 67),
    ('itb-aas-indonesia', 'tiktok', 'Testimoni Maba ITB AAS Indonesia',                           'https://www.tiktok.com/@itbaas.indonesia',    date '2026-12-04', 16400, 1090, 54)
)
insert into public.social_content_metrics (
  campus_id, platform, title, post_url, published_date, views, likes, comments
)
select c.id, sp.platform, sp.title, sp.post_url, sp.published_date, sp.views, sp.likes, sp.comments
from seed_posts sp
join public.campuses c on c.slug = sp.slug
where not exists (
  select 1
  from public.social_content_metrics existing
  where existing.campus_id = c.id
    and existing.platform = sp.platform
    and existing.title = sp.title
);

-- 5. Catatan & Rekomendasi Strategis Markom Analytic (1-to-1 per kampus)
insert into public.markom_insights (
  campus_id, content_patterns, strengths, weaknesses, recommended_actions
)
select c.id, v.content_patterns, v.strengths, v.weaknesses, v.recommended_actions
from (
  values
    (
      'ubsi-surakarta',
      'Konten POV mahasiswa kelas karyawan, spill biaya/cicilan bulanan, dan informasi beasiswa menghasilkan rata-rata views & interaksi tertinggi di TikTok maupun Reels.',
      'Akreditasi institusi Unggul, lokasi strategis dekat pusat kota Solo Utara (Nusukan), fleksibilitas kelas reguler & karyawan, serta irisan lengkap prodi SI, SIA, dan Informatika.',
      'Frekuensi kolaborasi konten dengan siswa SMA/SMK dan showcase portofolio teknis mahasiswa masih bisa ditingkatkan dibanding kompetitor besar.',
      'Perbanyak seri konten mingguan berbasis portofolio nyata mahasiswa SI/SIA/Informatika, optimalkan hook 3 detik pertama di TikTok, dan dorong CTA konsultasi PMB.'
    ),
    (
      'uns',
      'Dominasi konten informasional jalur masuk nasional (SNBP/SNBT/Mandiri), kebanggaan prestasi mahasiswa, dan visual suasana kampus Kentingan yang sinematik.',
      'Brand PTN Unggul dengan jangkauan organik sangat besar dan tingkat kepercayaan tinggi di Jawa Tengah.',
      'Daya tampung prodi Informatika ketat sehingga banyak pendaftar tidak tertampung di jalur PTN.',
      'Jadikan masa pengumuman SNBP/SNBT sebagai momentum kampanye "Jalur Alternatif Berkualitas & Akreditasi Unggul" UBSI Surakarta bagi calon mahasiswa yang belum lolos PTN.'
    ),
    (
      'ums',
      'Produksi video sangat konsisten memadukan fasilitas modern (Gedung Induk), program internasional/double degree, dan edukasi perbandingan prodi di TikTok.',
      'Skala PTS terbesar di Solo Raya dengan volume mahasiswa FKI sangat besar dan brand awareness kuat hingga luar kota.',
      'Biaya kuliah relatif lebih tinggi bagi segmen sensitif harga dan lokasi kampus berada di sisi barat (Kartasura).',
      'Tonjolkan keunggulan nilai biaya kuliah terjangkau, cicilan transparan, dan kemudahan akses pusat kota Surakarta pada materi promosi UBSI.'
    ),
    (
      'udb',
      'Kompetitor langsung paling agresif di klaster prodi SI/SIA/Informatika; rutin membuat konten Q&A mahasiswa, open house Fikom, dan info KIP-K di TikTok.',
      'Memiliki irisan ketiga prodi (SI, SIA, Informatika) yang sama persis dengan UBSI Surakarta dan aktif menyasar segmen SMK/SMA Solo Raya.',
      'Akreditasi institusi saat ini masih di bawah level Unggul dan rata-rata engagement di Instagram Reels masih fluktuatif.',
      'Perkuat pembeda Akreditasi Institusi Unggul UBSI Surakarta dan buat konten head-to-head edukatif tentang prospek karier & sertifikasi kompetensi lulusan.'
    ),
    (
      'tsu',
      'Fokus pada identitas kampus kolaborasi industri (Teaching Factory) hasil merger STMIK Sinar Nusantara & ASDI Surakarta dengan konten praktikum, demo IoT, dan tips prodi teknologi.',
      'Rebranding baru Universitas Tiga Serangkai (TSU) didukung grup Tiga Serangkai dengan lokasi strategis di area Laweyan/Purwosari serta prodi S1/D3 Sistem Informasi dan S1 Informatika.',
      'Brand baru masih dalam fase pengenalan publik pasca-merger sehingga volume followers organik dan konten video pendek masih terus dibangun.',
      'Ambil ceruk konten edukasi praktis IT & akuntansi digital (SIA) dengan gaya storytelling mahasiswa agar UBSI tetap unggul di segmen siswa SMK Solo.'
    ),
    (
      'unisri',
      'Banyak mengangkat sisi kehidupan kampus, UKM, jalur rapor, serta konten gaya hidup sekitar Banjarsari yang dekat dengan audiens Gen Z.',
      'Lokasi sangat dekat dengan UBSI Surakarta (sama-sama di Kec. Banjarsari, < 2 km) sehingga bersaing langsung di wilayah tangkapan Solo Utara.',
      'Fokus komunikasi masih terbagi ke banyak fakultas non-IT sehingga positioning prodi Informatika/SI belum sekuat kampus berbasis teknologi.',
      'Tingkatkan intensitas sosialisasi ke SMA/SMK di ring 3 km Banjarsari/Kadipiro dan tampilkan keunggulan ekosistem digital kampus UBSI.'
    ),
    (
      'usahid-surakarta',
      'Konten visual estetis menonjolkan kolaborasi teknologi dengan industri kreatif/pariwisata serta lokasi koridor Adi Sucipto.',
      'Positioning kreatif yang menarik bagi siswa yang menyukai perpaduan IT dan desain/bisnis.',
      'Tidak memiliki prodi SIA dan volume konten rutin mingguan masih terbatas.',
      'Tonjolkan kelengkapan ekosistem karir bisnis-digital UBSI termasuk jalur SIA bagi lulusan SMK Akuntansi/TKJ/RPL.'
    ),
    (
      'unsa',
      'Konten menargetkan pekerja dan calon mahasiswa di koridor timur Solo–Karanganyar dengan pesan utama kelas karyawan dan biaya terjangkau.',
      'Basis kuat di area Palur/Jaten/Karanganyar dan segmen kelas karyawan.',
      'Performa jangkauan organik Instagram Reels & TikTok masih rendah dan akreditasi institusi masih Baik.',
      'Perluas jangkauan iklan/konten kelas karyawan UBSI Surakarta ke segmen pekerja area Karanganyar–Palur dengan menonjolkan akreditasi Unggul.'
    ),
    (
      'itb-aas-indonesia',
      'Aktif mengemas narasi gabungan Teknologi + Bisnis + Beasiswa Tahfidz/KIP-K dengan gaya video pendek yang rapi di TikTok.',
      'Irisan prodi lengkap di ranah teknologi & akuntansi bisnis serta pertumbuhan mahasiswa cukup stabil di area Sukoharjo/Kartasura.',
      'Jangkauan brand di sisi utara dan timur Surakarta masih lebih kecil dibanding area Kartasura.',
      'Perkuat kampanye beasiswa prestasi & konten testimoni alumni sukses UBSI Surakarta untuk mengimbangi narasi beasiswa ITB AAS.'
    )
) as v(slug, content_patterns, strengths, weaknesses, recommended_actions)
join public.campuses c on c.slug = v.slug
on conflict (campus_id) do nothing;

commit;

-- ============================================================================
-- CATATAN ADMIN PERTAMA (Jalankan manual setelah membuat akun di Authentication -> Users):
--
-- update public.profiles
-- set role = 'admin', full_name = 'Admin Markom Analytic'
-- where email = 'admin@ubsi.ac.id';
-- ============================================================================
