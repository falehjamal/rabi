-- Remap invitations kategori merdika + kolom sub_category
-- Sumber: docs/mapping/undangan-mapping.xlsx
-- Baris berlabel ASUMSI perlu dicek manual.

ALTER TABLE `invitations`
  ADD COLUMN `sub_category` varchar(40) NULL DEFAULT NULL AFTER `category`;

-- Catatan asumsi:
-- ASUMSI id=79: DB 'Denilla Estika' -> 'Denilla Estieka' | ejaan Estika -> Estieka (xlsx)
-- ASUMSI id=88: DB 'Ingti & Ajik' -> 'Ingti Binova A. & Anjasmara Aji G.' | Ingti & Ajik = INGTI BINOVA A. & ANJASMARA AJI G.
-- ASUMSI id=101: tetap 'Dwi Margirizki ( SMK )' | tidak ada di xlsx; sub diinfer dari address lama '-' | sub=None
-- ASUMSI id=104: tetap 'Ayuk Jembluk ( PMI )' | tidak ada di xlsx; sub diinfer dari address lama '-' | sub=None
-- ASUMSI id=106: tetap 'Dek Nia ( PSI )' | tidak ada di xlsx; sub diinfer dari address lama 'PSI' | sub=Perum
-- ASUMSI id=108: tetap 'Mas Bagas ( PSI )' | tidak ada di xlsx; sub diinfer dari address lama '-' | sub=None
-- ASUMSI id=110: DB 'Wawan TW (PSI)' -> 'Tri Wibawan' | Wawan TW = TRI WIBAWAN
-- ASUMSI id=111: DB 'Mafud (PSI)' -> 'Mahfud Riskiawan' | Mafud = MAHFUD RISKIAWAN
-- ASUMSI id=112: tetap 'Mba Echa' | tidak ada di xlsx; sub diinfer dari address lama '-' | sub=None
-- ASUMSI id=127: DB 'Mba Dian' -> 'Dyan Sulistyaningrum, A.Md.Farm' | Mba Dian = DYAN SULISTYANINGRUM
-- ASUMSI id=136: DB 'Wahyu' -> 'Wahyu Sulistyo' | Wahyu (Sd 4) = WAHYU SULISTYO
-- ASUMSI id=142: DB 'Riski' -> 'Risky Budi Widyowati, A.Md.Farm.' | Riski (Farmasi) = RISKY BUDI WIDYOWATI
-- ASUMSI id=144: DB 'Mas Teguh (Om T)' -> 'Teguh Arief Riyadi, S.Farm' | Mas Teguh (Om T) = TEGUH ARIEF RIYADI
-- ASUMSI id=146: DB 'Mba Ita' -> 'Ita Rahayu Adiansari' | Mba Ita = ITA RAHAYU ADIANSARI
-- ASUMSI id=147: DB 'Anis' -> 'Ultha Anis Pratiwi, A.Md.Kes.' | Anis = ULTHA ANIS PRATIWI
-- ASUMSI id=148: DB 'Putri' -> 'Dwi Putri Handayani, SE' | Putri = DWI PUTRI HANDAYANI, SE
-- ASUMSI id=149: DB 'Indi' -> 'Indi Amanda Putri' | Indi = INDI AMANDA PUTRI
-- ASUMSI id=150: DB 'Mba Endang' -> 'Endang Sri Wahyuni' | Mba Endang = ENDANG SRI WAHYUNI
-- ASUMSI id=155: DB 'Mas Teguh (capcin)' -> 'Teguh Dwi Purwanto' | Mas Teguh (capcin) = TEGUH DWI PURWANTO
-- ASUMSI id=165: DB 'Mba Tyas RM' -> 'Tyas Kusuma Wardani, A.Md.Farm' | Mba Tyas RM = TYAS KUSUMA WARDANI
-- ASUMSI id=166: tetap 'Mas Iyon' | tidak ada di xlsx; sub diinfer dari address lama 'Gunungwungkal' | sub=EX RS
-- ASUMSI id=169: tetap 'Mba Gik (ex Ppa)' | tidak ada di xlsx; sub diinfer dari address lama '-' | sub=None
-- ASUMSI id=170: tetap 'Mas Wahyu (Sakura)' | tidak ada di xlsx; sub diinfer dari address lama '-' | sub=None
-- ASUMSI id=171: DB 'Bu Tiko (Lab)' -> 'Mustikowati, S.Tr.A.K' | Bu Tiko (Lab) = MUSTIKOWATI
-- ASUMSI id=175: tetap 'Mas Thoriq Pembayaran' | tidak ada di xlsx; sub diinfer dari address lama 'RSU' | sub=RS Other
-- ASUMSI id=176: tetap 'Mba Cindy Pendaftaran' | tidak ada di xlsx; sub diinfer dari address lama 'RSU' | sub=RS Other
-- ASUMSI id=178: DB 'Mas Aziz UP' -> 'Abdul Azis' | Mas Aziz UP = ABDUL AZIS
-- ASUMSI id=179: DB 'Mba Lis UP' -> 'Sulistyawati, S.E.' | Mba Lis UP = SULISTYAWATI
-- ASUMSI id=181: tetap 'Mas Eko (ex Apotek)' | tidak ada di xlsx; sub diinfer dari address lama '-' | sub=None
-- ASUMSI id=193: DB 'Mas Rofiq' -> 'Roviq Prasetyo, S.Farm, Apt.' | Mas Rofiq = ROVIQ PRASETYO
-- ASUMSI id=197: DB 'Mba Nana Saptriana' -> 'Saptriana, S.Farm, Apt.' | Mba Nana Saptriana = SAPTRIANA
-- ASUMSI id=198: DB 'Dek Febri ( Admin )' -> 'Febrina Indah Setyani' | Dek Febri (Admin) = FEBRINA INDAH SETYANI
-- ASUMSI id=202: DB 'Mba Fitri (ex Apotek)' -> 'Fitria, S.Farm, Apt.' | Mba Fitri (ex Apotek) = FITRIA S.Farm Apt (bukan Fitri Tepoz)
-- ASUMSI id=203: tetap 'Mba Selly' | tidak ada di xlsx; sub diinfer dari address lama 'RSU' | sub=RS Other
-- ASUMSI id=207: tetap 'Mba Ucik GF' | tidak ada di xlsx; sub diinfer dari address lama 'Gudang Farmasi' | sub=INSTALASI FARMASI
-- ASUMSI id=209: tetap 'Tiwi' | tidak ada di xlsx; sub diinfer dari address lama 'STIFAR' | sub=STIFAR
-- ASUMSI id=215: tetap 'Mas Adhi' | tidak ada di xlsx; sub diinfer dari address lama '-' | sub=None
-- ASUMSI id=216: DB 'Bagus M' -> 'Bagus Maulana Irsyad' | Bagus M = BAGUS MAULANA IRSYAD

-- Nama di xlsx yang belum terpasang ke baris DB (perlu INSERT baru / cek):
--   SUGIYONO | RS Other | SUBBAGIAN HUKUM DAN HUMAS
--   YURIKA LUSI ARIYANINGTYAS, SKM | RS Other | SUBBAGIAN PENDIDIKAN DAN PENELITIAN
--   REZA HARDIANA NOVITASARI | STIFAR | ALUMNI STIFAR
--   ALVI RAHMA PUTRI | SMP | ALUMNI SMPN 3 PATI
--   BERINO IKHWANANTA N. | SD | ALUMNI SDN PATI KIDUL 04 PATI
--   IKHA SRI UTAMI | SD | ALUMNI SDN PATI KIDUL 04 PATI
--   INDRA YUSUF RAHMAN | SD | ALUMNI SDN PATI KIDUL 04 PATI
--   ANTONIA NOVIKA SISWATI | Perum | PERUMAHAN SUKOHARJO INDAH
--   AYU WULANDARI | Perum | PANJUNAN
--   FITRI TEPOZ | Perum | JUWANA
--   YUTI YANI | Perum | JUWANA
--   SETYO EDYATMO, SE | EX RS | EX RSUD SOEWONDO PATI

DELETE FROM `invitations`;

INSERT INTO `invitations` VALUES (3, 'Pak Hadi', 'faleh', NULL, '081125519997', NULL, '2026-12-08 15:35:00.000000', '2026-12-08 15:35:00.000000');
INSERT INTO `invitations` VALUES (4, 'Pak Warji', 'faleh', NULL, '08122927342', NULL, '2026-12-08 15:35:00.000000', '2026-12-08 15:35:00.000000');
INSERT INTO `invitations` VALUES (5, 'Pak Koes', 'faleh', NULL, '082135772536', NULL, '2026-12-08 15:35:00.000000', '2026-12-08 15:35:00.000000');
INSERT INTO `invitations` VALUES (6, 'Mas Freddy', 'faleh', NULL, '081225993033', NULL, '2026-12-08 15:35:00.000000', '2026-12-08 15:35:00.000000');
INSERT INTO `invitations` VALUES (7, 'Mas Verry', 'faleh', NULL, '081329031391', NULL, '2026-12-08 15:35:00.000000', '2026-12-08 15:35:00.000000');
INSERT INTO `invitations` VALUES (8, 'Yu Puji', 'faleh', NULL, '081325405042', NULL, '2026-12-08 15:35:00.000000', '2026-12-08 15:35:00.000000');
INSERT INTO `invitations` VALUES (9, 'Yu Atik', 'faleh', NULL, '085328190058', NULL, '2026-12-08 15:35:00.000000', '2026-12-08 15:35:00.000000');
INSERT INTO `invitations` VALUES (10, 'Faiz & Indah', 'faleh', NULL, '082213933187', 'Perum Kutoharjo Pati', '2026-12-08 15:35:00.000000', '2026-12-11 13:18:48.757906');
INSERT INTO `invitations` VALUES (11, 'Faris', 'faleh', NULL, '08982382323', NULL, '2026-12-08 15:35:00.000000', '2026-12-08 15:35:00.000000');
INSERT INTO `invitations` VALUES (12, 'Nova', 'faleh', NULL, '0895361034833', NULL, '2026-12-08 15:35:00.000000', '2026-12-08 15:35:00.000000');
INSERT INTO `invitations` VALUES (13, 'Riyan', 'faleh', NULL, '089679884144', NULL, '2026-12-08 15:35:00.000000', '2026-12-08 15:35:00.000000');
INSERT INTO `invitations` VALUES (15, 'Dinar', 'faleh', NULL, '082231364053', NULL, '2026-12-08 15:35:00.000000', '2026-12-08 15:35:00.000000');
INSERT INTO `invitations` VALUES (16, 'Ayu', 'faleh', NULL, '082183997932', NULL, '2026-12-08 15:35:00.000000', '2026-12-08 15:35:00.000000');
INSERT INTO `invitations` VALUES (17, 'Kintan', 'faleh', NULL, '082142480773', NULL, '2026-12-08 15:35:00.000000', '2026-12-08 15:35:00.000000');
INSERT INTO `invitations` VALUES (18, 'Budi', 'faleh', NULL, '081326892417', NULL, '2026-12-08 15:35:00.000000', '2026-12-08 15:35:00.000000');
INSERT INTO `invitations` VALUES (19, 'Eko', 'faleh', NULL, '081329592018', NULL, '2026-12-08 15:35:00.000000', '2026-12-08 15:35:00.000000');
INSERT INTO `invitations` VALUES (20, 'Herry', 'faleh', NULL, '082335730198', NULL, '2026-12-08 15:35:00.000000', '2026-12-08 15:35:00.000000');
INSERT INTO `invitations` VALUES (21, 'Angky', 'faleh', NULL, '081359747891', NULL, '2026-12-08 15:35:00.000000', '2026-12-08 15:35:00.000000');
INSERT INTO `invitations` VALUES (22, 'Puji Utami', 'faleh', NULL, '085600154080', NULL, '2026-12-08 15:35:00.000000', '2026-12-08 15:35:00.000000');
INSERT INTO `invitations` VALUES (23, 'Riswoyo', 'faleh', NULL, '08895373348', NULL, '2026-12-08 15:35:00.000000', '2026-12-08 15:35:00.000000');
INSERT INTO `invitations` VALUES (24, 'Pak Ikhwan', 'faleh', NULL, '081212056693', NULL, '2026-12-08 15:35:00.000000', '2026-12-08 15:35:00.000000');
INSERT INTO `invitations` VALUES (25, 'Mbak Siti', 'faleh', NULL, '081219228095', NULL, '2026-12-08 15:35:00.000000', '2026-12-08 15:35:00.000000');
INSERT INTO `invitations` VALUES (26, 'Mas Edo', 'faleh', NULL, '085692644855', NULL, '2026-12-08 15:35:00.000000', '2026-12-08 15:35:00.000000');
INSERT INTO `invitations` VALUES (27, 'Mas Jundi', 'faleh', NULL, '08154193668', NULL, '2026-12-08 15:35:00.000000', '2026-12-08 15:35:00.000000');
INSERT INTO `invitations` VALUES (28, 'Mas Setyo', 'faleh', NULL, '085226940802', 'PARENGGAN, KEC PATI, KAB PATI', '2026-12-08 15:35:00.000000', '2026-12-11 11:40:21.876088');
INSERT INTO `invitations` VALUES (29, 'Om Bambang', 'faleh', NULL, '082135835183', NULL, '2026-12-08 15:35:00.000000', '2026-12-08 15:35:00.000000');
INSERT INTO `invitations` VALUES (30, 'Bu Menik', 'faleh', NULL, NULL, NULL, '2026-12-08 15:35:00.000000', '2026-12-08 15:35:00.000000');
INSERT INTO `invitations` VALUES (31, 'Mbak Hanis', 'faleh', NULL, '08563693889', NULL, '2026-12-08 15:35:00.000000', '2026-12-08 15:35:00.000000');
INSERT INTO `invitations` VALUES (32, 'Mbak Marta', 'faleh', NULL, '081326045775', NULL, '2026-12-08 15:35:00.000000', '2026-12-08 15:35:00.000000');
INSERT INTO `invitations` VALUES (33, 'Mbak Yani', 'faleh', NULL, '081390391424', NULL, '2026-12-08 15:35:00.000000', '2026-12-08 15:35:00.000000');
INSERT INTO `invitations` VALUES (34, 'Pak Budi', 'faleh', NULL, '082324430742', NULL, '2026-12-08 15:35:00.000000', '2026-12-08 15:35:00.000000');
INSERT INTO `invitations` VALUES (35, 'Mak Mie', 'faleh', NULL, '082146634626', NULL, '2026-12-08 15:35:00.000000', '2026-12-08 15:35:00.000000');
INSERT INTO `invitations` VALUES (36, 'Nuvi', 'faleh', NULL, '088225248965', NULL, '2026-12-08 15:35:00.000000', '2026-12-08 15:35:00.000000');
INSERT INTO `invitations` VALUES (37, 'Sahara', 'faleh', NULL, '087733627052', NULL, '2026-12-08 15:35:00.000000', '2026-12-08 15:35:00.000000');
INSERT INTO `invitations` VALUES (38, 'Nita', 'faleh', NULL, '085182316900', NULL, '2026-12-08 15:35:00.000000', '2026-12-08 15:35:00.000000');
INSERT INTO `invitations` VALUES (39, 'Zuhdi', 'faleh', NULL, '082225533776', NULL, '2026-12-08 15:35:00.000000', '2026-12-08 15:35:00.000000');
INSERT INTO `invitations` VALUES (40, 'Yudha', 'faleh', NULL, '082311959167', NULL, '2026-12-08 15:35:00.000000', '2026-12-08 15:35:00.000000');
INSERT INTO `invitations` VALUES (41, 'Yusril', 'faleh', NULL, '085659634342', NULL, '2026-12-08 15:35:00.000000', '2026-12-08 15:35:00.000000');
INSERT INTO `invitations` VALUES (42, 'Mujtahidin', 'faleh', NULL, '087812488371', NULL, '2026-12-08 15:35:00.000000', '2026-12-08 15:35:00.000000');
INSERT INTO `invitations` VALUES (43, 'Ilham Musyafak', 'faleh', NULL, '081334827107', NULL, '2026-12-08 15:35:00.000000', '2026-12-08 15:35:00.000000');
INSERT INTO `invitations` VALUES (44, 'Edo Qiuqiu', 'faleh', NULL, '087700326213', NULL, '2026-12-08 15:35:00.000000', '2026-12-08 15:35:00.000000');
INSERT INTO `invitations` VALUES (45, 'Irkhamul Umam', 'faleh', NULL, '089678152703', NULL, '2026-12-08 15:35:00.000000', '2026-12-08 15:35:00.000000');
INSERT INTO `invitations` VALUES (46, 'Fawaiq YukCoding', 'faleh', NULL, '081225764094', NULL, '2026-12-08 15:35:00.000000', '2026-12-08 15:35:00.000000');
INSERT INTO `invitations` VALUES (47, 'Abidin Ote', 'faleh', NULL, '081215416084', NULL, '2026-12-08 15:35:00.000000', '2026-12-08 15:35:00.000000');
INSERT INTO `invitations` VALUES (48, 'Muzaki', 'faleh', NULL, '087717495260', NULL, '2026-12-08 15:35:00.000000', '2026-12-08 15:35:00.000000');
INSERT INTO `invitations` VALUES (49, 'Faris Tegal', 'faleh', NULL, '089649758324', NULL, '2026-12-08 15:35:00.000000', '2026-12-08 15:35:00.000000');
INSERT INTO `invitations` VALUES (50, 'Habibur Rohman', 'faleh', NULL, '082314068422', NULL, '2026-12-08 15:35:00.000000', '2026-12-08 15:35:00.000000');
INSERT INTO `invitations` VALUES (51, 'Anwar Bongo Sumber', 'faleh', NULL, '085878534608', NULL, '2026-12-08 15:35:00.000000', '2026-12-08 15:35:00.000000');
INSERT INTO `invitations` VALUES (52, 'Fastabiqul Khoirot', 'faleh', NULL, '089673402509', NULL, '2026-12-08 15:35:00.000000', '2026-12-08 15:35:00.000000');
INSERT INTO `invitations` VALUES (53, 'Muha Tuban', 'faleh', NULL, '0895327507450', NULL, '2026-12-08 15:35:00.000000', '2026-12-08 15:35:00.000000');
INSERT INTO `invitations` VALUES (54, 'Anur rohim', 'faleh', NULL, '081939048569', NULL, '2026-12-08 15:35:00.000000', '2026-12-08 15:35:00.000000');
INSERT INTO `invitations` VALUES (55, 'Zaenal Asyiqin', 'faleh', NULL, '085335264638', NULL, '2026-12-08 15:35:00.000000', '2026-12-08 15:35:00.000000');
INSERT INTO `invitations` VALUES (56, 'Mufid Lasem', 'faleh', NULL, '085385008984', NULL, '2026-12-08 15:35:00.000000', '2026-12-08 15:35:00.000000');
INSERT INTO `invitations` VALUES (57, 'Alpin Pondok', 'faleh', NULL, '082136602864', NULL, '2026-12-08 15:35:00.000000', '2026-12-08 15:35:00.000000');
INSERT INTO `invitations` VALUES (58, 'Alip Pondok', 'faleh', NULL, NULL, NULL, '2026-12-08 15:35:00.000000', '2026-12-08 15:35:00.000000');
INSERT INTO `invitations` VALUES (59, 'Bagas JK', 'faleh', NULL, '081547139737', NULL, '2026-12-08 15:35:00.000000', '2026-12-08 15:35:00.000000');
INSERT INTO `invitations` VALUES (60, 'Anifan JK', 'faleh', NULL, '081337761980', NULL, '2026-12-08 15:35:00.000000', '2026-12-08 15:35:00.000000');
INSERT INTO `invitations` VALUES (61, 'Mariska', 'faleh', NULL, '083843231204', NULL, '2026-12-08 15:35:00.000000', '2026-12-08 15:35:00.000000');
INSERT INTO `invitations` VALUES (62, 'Utami', 'faleh', NULL, '085601059573', NULL, '2026-12-08 15:35:00.000000', '2026-12-08 15:35:00.000000');
INSERT INTO `invitations` VALUES (64, 'Ratna Puspitasari', 'merdika', 'STIFAR', '+6285641668099', 'ALUMNI STIFAR', '2026-12-08 16:07:55.000000', '2026-12-11 03:08:38.938528');
INSERT INTO `invitations` VALUES (65, 'Rina Prabawanti', 'merdika', 'STIFAR', '+6289621591394', 'ALUMNI STIFAR', '2026-12-08 16:07:55.000000', '2026-12-11 03:09:05.889940');
INSERT INTO `invitations` VALUES (66, 'Indah Sri Rejeki', 'merdika', 'STIFAR', '+6289667961917', 'ALUMNI STIFAR', '2026-12-08 16:07:55.000000', '2026-12-11 02:54:01.169457');
INSERT INTO `invitations` VALUES (67, 'Lia Ni\'Matul Maula', 'merdika', 'STIFAR', NULL, 'ALUMNI STIFAR', '2026-12-08 16:07:55.000000', '2026-12-08 16:07:55.000000');
INSERT INTO `invitations` VALUES (68, 'Luthfi Sesanti', 'merdika', 'STIFAR', '+6285741417227', 'ALUMNI STIFAR', '2026-12-08 16:07:55.000000', '2026-12-11 03:11:45.731051');
INSERT INTO `invitations` VALUES (69, 'Bonita', 'merdika', 'STIFAR', '+6285728270149', 'ALUMNI STIFAR', '2026-12-08 16:07:55.000000', '2026-12-11 03:12:14.921967');
INSERT INTO `invitations` VALUES (70, 'Aprilia Halis Marjaman', 'merdika', 'STIFAR', '+6282226296759', 'ALUMNI STIFAR', '2026-12-08 16:07:55.000000', '2026-12-11 03:12:47.505032');
INSERT INTO `invitations` VALUES (71, 'Fithria Nur Annisa', 'merdika', 'STIFAR', '+6282141667310', 'ALUMNI SMF', '2026-12-08 16:07:55.000000', '2026-12-11 02:57:14.733121');
INSERT INTO `invitations` VALUES (72, 'Nabila', 'merdika', 'STIFAR', NULL, 'ALUMNI SMF', '2026-12-08 16:07:55.000000', '2026-12-08 16:07:55.000000');
INSERT INTO `invitations` VALUES (73, 'Nesya', 'merdika', 'STIFAR', NULL, 'ALUMNI SMF', '2026-12-08 16:07:55.000000', '2026-12-08 16:07:55.000000');
INSERT INTO `invitations` VALUES (74, 'Bayu Setyo', 'merdika', 'STIFAR', '+6281392111570', 'ALUMNI STIFAR', '2026-12-08 16:07:55.000000', '2026-12-11 03:14:19.046140');
INSERT INTO `invitations` VALUES (75, 'Silviana Grinandariesya G.P', 'merdika', 'STIFAR', '+6281578989216', 'ALUMNI STIFAR', '2026-12-08 16:07:55.000000', '2026-12-11 03:14:53.511526');
INSERT INTO `invitations` VALUES (76, 'Ida Anggi Anggraeni', 'merdika', 'STIFAR', '+62895377233438', 'ALUMNI STIFAR', '2026-12-08 16:07:55.000000', '2026-12-11 03:15:23.742002');
INSERT INTO `invitations` VALUES (77, 'Munashikah', 'merdika', 'STIFAR', '+6289668019517', 'ALUMNI STIFAR', '2026-12-08 16:07:55.000000', '2026-12-11 03:15:47.197301');
INSERT INTO `invitations` VALUES (78, 'Cahya Buana', 'merdika', 'STIFAR', '+6289675099500', 'ALUMNI STIFAR', '2026-12-08 16:07:55.000000', '2026-12-11 02:55:47.038115');
INSERT INTO `invitations` VALUES (79, 'Denilla Estieka', 'merdika', 'STIFAR', NULL, 'ALUMNI STIFAR', '2026-12-08 16:07:55.000000', '2026-12-08 16:07:55.000000'); -- ASUMSI: ejaan Estika -> Estieka (xlsx)
INSERT INTO `invitations` VALUES (80, 'Nur Aliya Fitriana', 'merdika', 'STIFAR', '+6281329254841', 'ALUMNI STIFAR', '2026-12-08 16:07:55.000000', '2026-12-11 02:56:45.957609');
INSERT INTO `invitations` VALUES (81, 'Christenti Retnalia Putri', 'merdika', 'STIFAR', '+6285740733989', 'ALUMNI STIFAR', '2026-12-08 16:07:55.000000', '2026-12-11 03:16:43.464346');
INSERT INTO `invitations` VALUES (82, 'Eka Vera Kusyantiningsih', 'merdika', 'STIFAR', '+6282167501236', 'ALUMNI STIFAR', '2026-12-08 16:07:55.000000', '2026-12-11 03:17:10.038537');
INSERT INTO `invitations` VALUES (83, 'Latifatun Nasiroh', 'merdika', 'STIFAR', '+6285740707451', 'ALUMNI STIFAR', '2026-12-08 16:07:55.000000', '2026-12-11 03:17:35.395193');
INSERT INTO `invitations` VALUES (85, 'Rahmadona Khoirun Nisa', 'merdika', 'STIFAR', '+6281252434343', 'ALUMNI STIFAR', '2026-12-08 16:07:55.000000', '2026-12-11 03:18:09.777700');
INSERT INTO `invitations` VALUES (86, 'Agatha Dyah Ayuning P.', 'merdika', 'SD', '+6281298123210', 'ALUMNI SDN PATI KIDUL 04 PATI', '2026-12-08 16:07:55.000000', '2026-12-11 03:24:16.326719');
INSERT INTO `invitations` VALUES (87, 'Zenica', 'merdika', 'SD', '+6281222505121', 'ALUMNI SDN PATI KIDUL 04 PATI', '2026-12-08 16:07:55.000000', '2026-12-11 03:24:40.474891');
INSERT INTO `invitations` VALUES (88, 'Ingti Binova A. & Anjasmara Aji G.', 'merdika', 'SD', '+62895359494819', 'ALUMNI SDN PATI KIDUL 04 PATI', '2026-12-08 16:07:55.000000', '2026-12-11 03:25:03.332045'); -- ASUMSI: Ingti & Ajik = INGTI BINOVA A. & ANJASMARA AJI G.
INSERT INTO `invitations` VALUES (89, 'Nofianita', 'merdika', 'SD', '+6285718248894', 'ALUMNI SDN PATI KIDUL 04 PATI', '2026-12-08 16:07:55.000000', '2026-12-11 03:26:15.055244');
INSERT INTO `invitations` VALUES (90, 'Arief Setyawan', 'merdika', 'SD', '+6285727816688', 'ALUMNI SDN PATI KIDUL 04 PATI', '2026-12-08 16:07:55.000000', '2026-12-11 03:26:50.712933');
INSERT INTO `invitations` VALUES (91, 'Aprilia Wipa', 'merdika', 'SD', '+6282145400905', 'ALUMNI SDN PATI KIDUL 04 PATI', '2026-12-08 16:07:55.000000', '2026-12-11 03:27:43.089408');
INSERT INTO `invitations` VALUES (92, 'Dea Zhafarina E.P.', 'merdika', 'SD', NULL, 'ALUMNI SDN PATI KIDUL 04 PATI', '2026-12-08 16:07:55.000000', '2026-12-08 16:07:55.000000');
INSERT INTO `invitations` VALUES (93, 'Nur Cahyani P.', 'merdika', 'SD', '+6285740931196', 'ALUMNI SDN PATI KIDUL 04 PATI', '2026-12-08 16:07:55.000000', '2026-12-11 02:56:21.763359');
INSERT INTO `invitations` VALUES (94, 'Yovan Dwi Pamungkas', 'merdika', 'SD', '+6281378174422', 'ALUMNI SDN PATI KIDUL 04 PATI', '2026-12-08 16:07:55.000000', '2026-12-11 03:51:13.606218');
INSERT INTO `invitations` VALUES (95, 'Dian Kusuma W.', 'merdika', 'SD', '+6282338973118', 'ALUMNI SDN PATI KIDUL 04 PATI', '2026-12-08 16:07:55.000000', '2026-12-11 02:54:38.706806');
INSERT INTO `invitations` VALUES (96, 'Galih Pamungkas', 'merdika', 'SMP', '+6289699992077', 'ALUMNI SMPN 3 PATI', '2026-12-08 16:07:55.000000', '2026-12-11 03:47:24.575793');
INSERT INTO `invitations` VALUES (97, 'Yohan Ezka', 'merdika', 'SMP', '+6281227593614', 'ALUMNI SMPN 3 PATI', '2026-12-08 16:07:55.000000', '2026-12-11 03:47:02.827949');
INSERT INTO `invitations` VALUES (98, 'Reza Octavio Childaddy', 'merdika', 'SMP', '+6285803886338', 'ALUMNI SMPN 3 PATI', '2026-12-08 16:07:55.000000', '2026-12-11 03:47:47.724977');
INSERT INTO `invitations` VALUES (99, 'Hesti Lia', 'merdika', 'SMP', '+6285713373863', 'ALUMNI SMPN 3 PATI', '2026-12-08 16:07:55.000000', '2026-12-11 03:48:25.746845');
INSERT INTO `invitations` VALUES (100, 'Tiara Ismi Ridarini', 'merdika', 'SMP', '+6281226971033', 'ALUMNI SMPN 3 PATI', '2026-12-08 16:07:55.000000', '2026-12-11 03:48:12.759023');
INSERT INTO `invitations` VALUES (101, 'Dwi Margirizki ( SMK )', 'merdika', NULL, NULL, NULL, '2026-12-08 16:07:55.000000', '2026-12-08 16:07:55.000000'); -- ASUMSI: tidak ada di xlsx; sub diinfer dari address lama '-'
INSERT INTO `invitations` VALUES (104, 'Ayuk Jembluk ( PMI )', 'merdika', NULL, NULL, NULL, '2026-12-08 16:07:55.000000', '2026-12-08 16:07:55.000000'); -- ASUMSI: tidak ada di xlsx; sub diinfer dari address lama '-'
INSERT INTO `invitations` VALUES (105, 'Nitya Debora', 'merdika', 'Perum', '+6289687881909', 'JUWANA', '2026-12-08 16:07:55.000000', '2026-12-11 03:21:36.225854');
INSERT INTO `invitations` VALUES (106, 'Dek Nia ( PSI )', 'merdika', 'Perum', '+6281215228462', 'PSI', '2026-12-08 16:07:55.000000', '2026-12-11 03:22:06.058322'); -- ASUMSI: tidak ada di xlsx; sub diinfer dari address lama 'PSI'
INSERT INTO `invitations` VALUES (107, 'Riandalis', 'merdika', 'Perum', NULL, 'PERUMAHAN SUKOHARJO INDAH', '2026-12-08 16:07:55.000000', '2026-12-08 16:07:55.000000');
INSERT INTO `invitations` VALUES (108, 'Mas Bagas ( PSI )', 'merdika', NULL, NULL, NULL, '2026-12-08 16:07:55.000000', '2026-12-08 16:07:55.000000'); -- ASUMSI: tidak ada di xlsx; sub diinfer dari address lama '-'
INSERT INTO `invitations` VALUES (109, 'Mba Nira', 'merdika', 'Perum', NULL, 'PERUMAHAN SUKOHARJO INDAH', '2026-12-08 16:07:55.000000', '2026-12-08 16:07:55.000000');
INSERT INTO `invitations` VALUES (110, 'Tri Wibawan', 'merdika', 'Perum', '+6285156897244', 'PERUMAHAN SUKOHARJO INDAH', '2026-12-08 16:07:55.000000', '2026-12-11 03:20:01.697119'); -- ASUMSI: Wawan TW = TRI WIBAWAN
INSERT INTO `invitations` VALUES (111, 'Mahfud Riskiawan', 'merdika', 'Perum', '+628157945497', 'PERUMAHAN SUKOHARJO INDAH', '2026-12-08 16:07:55.000000', '2026-12-11 03:20:24.872447'); -- ASUMSI: Mafud = MAHFUD RISKIAWAN
INSERT INTO `invitations` VALUES (112, 'Mba Echa', 'merdika', NULL, NULL, NULL, '2026-12-08 16:07:55.000000', '2026-12-08 16:07:55.000000'); -- ASUMSI: tidak ada di xlsx; sub diinfer dari address lama '-'
INSERT INTO `invitations` VALUES (113, 'Ririn Prasuminingrum, S.Si,Apt', 'merdika', 'INSTALASI FARMASI', '+6281329944999', 'INSTALASI FARMASI', '2026-12-08 16:44:29.000000', '2026-12-11 02:49:18.469807');
INSERT INTO `invitations` VALUES (114, 'Dewi Sulistyorini, S.Farm, Apt.', 'merdika', 'INSTALASI FARMASI', '+6285769172153', 'INSTALASI FARMASI', '2026-12-08 16:44:29.000000', '2026-12-11 02:49:48.098282');
INSERT INTO `invitations` VALUES (115, 'Nur Rivia Melyana, S.Farm., Apt.', 'merdika', 'INSTALASI FARMASI', '+6282247637218', 'INSTALASI FARMASI', '2026-12-08 16:44:29.000000', '2026-12-11 02:50:24.327364');
INSERT INTO `invitations` VALUES (116, 'Yulis Trinovitawati , S.Farm. Apt, M.Clin.Pharm', 'merdika', 'INSTALASI FARMASI', '+6285226453963', 'INSTALASI FARMASI', '2026-12-08 16:44:29.000000', '2026-12-11 02:50:52.717630');
INSERT INTO `invitations` VALUES (117, 'Sumarni, S.Farm,Apt', 'merdika', 'INSTALASI FARMASI', '+62895325826017', 'INSTALASI FARMASI', '2026-12-08 16:44:29.000000', '2026-12-11 02:51:21.204821');
INSERT INTO `invitations` VALUES (118, 'Joned Savigny, S.Farm, Apt', 'merdika', 'INSTALASI FARMASI', '+6282143562767', 'INSTALASI FARMASI', '2026-12-08 16:44:29.000000', '2026-12-11 02:51:44.064238');
INSERT INTO `invitations` VALUES (119, 'Septin Putri Abriyanti, S.Farm., Apt.', 'merdika', 'INSTALASI FARMASI', '+6285799886364', 'INSTALASI FARMASI', '2026-12-08 16:44:29.000000', '2026-12-11 02:52:13.355262');
INSERT INTO `invitations` VALUES (120, 'Liana Kartika Sari, S.Farm., Apt', 'merdika', 'INSTALASI FARMASI', '+6281567823505', 'INSTALASI FARMASI', '2026-12-08 16:44:29.000000', '2026-12-11 02:53:12.953440');
INSERT INTO `invitations` VALUES (121, 'Ninik Risa Widyawati, S.Farm., Apt', 'merdika', 'INSTALASI FARMASI', '+6289630905118', 'INSTALASI FARMASI', '2026-12-08 16:44:29.000000', '2026-12-08 18:00:53.738796');
INSERT INTO `invitations` VALUES (122, 'Kartika, S.Farm., Apt.', 'merdika', 'INSTALASI FARMASI', '+6285786925181', 'INSTALASI FARMASI', '2026-12-08 16:44:29.000000', '2026-12-08 18:01:19.095528');
INSERT INTO `invitations` VALUES (123, 'Purwanti Krisharyuni, A.Md.Farm', 'merdika', 'INSTALASI FARMASI', '+628122913135', 'INSTALASI FARMASI', '2026-12-08 16:44:29.000000', '2026-12-08 18:00:01.516724');
INSERT INTO `invitations` VALUES (124, 'Joeli Pantjawati, A.Md.Farm', 'merdika', 'INSTALASI FARMASI', '+6281228151012', 'INSTALASI FARMASI', '2026-12-08 16:44:29.000000', '2026-12-08 18:00:19.836421');
INSERT INTO `invitations` VALUES (125, 'Indah Kunarti, A.Md.Farm', 'merdika', 'INSTALASI FARMASI', '+6281326110871', 'INSTALASI FARMASI', '2026-12-08 16:44:29.000000', '2026-12-08 17:59:03.477678');
INSERT INTO `invitations` VALUES (126, 'Suwarti, A.Md.Farm', 'merdika', 'INSTALASI FARMASI', '+6288238081902', 'INSTALASI FARMASI', '2026-12-08 16:44:29.000000', '2026-12-08 17:59:19.173261');
INSERT INTO `invitations` VALUES (127, 'Dyan Sulistyaningrum, A.Md.Farm', 'merdika', 'INSTALASI FARMASI', '+628156525171', 'INSTALASI FARMASI', '2026-12-08 16:44:29.000000', '2026-12-08 17:57:55.702960'); -- ASUMSI: Mba Dian = DYAN SULISTYANINGRUM
INSERT INTO `invitations` VALUES (128, 'Erna Styaningsih Hastuti, A.Md.Farm', 'merdika', 'INSTALASI FARMASI', '+6281225579625', 'INSTALASI FARMASI', '2026-12-08 16:44:29.000000', '2026-12-08 17:58:14.455499');
INSERT INTO `invitations` VALUES (129, 'Reknowati, A.Md.F', 'merdika', 'INSTALASI FARMASI', '+6282138206501', 'INSTALASI FARMASI', '2026-12-08 16:44:29.000000', '2026-12-08 17:57:11.038105');
INSERT INTO `invitations` VALUES (130, 'Ana Yulianingsih, A.Md.Farm', 'merdika', 'INSTALASI FARMASI', '+6282133762417', 'INSTALASI FARMASI', '2026-12-08 16:44:29.000000', '2026-12-08 17:56:58.610026');
INSERT INTO `invitations` VALUES (131, 'Nelly Fitriana, A.Md.Farm', 'merdika', 'INSTALASI FARMASI', '+6281325012300', 'INSTALASI FARMASI', '2026-12-08 16:44:29.000000', '2026-12-08 17:55:57.485280');
INSERT INTO `invitations` VALUES (132, 'Sri Anita, A.Md.Farm', 'merdika', 'INSTALASI FARMASI', '+6285334446756', 'INSTALASI FARMASI', '2026-12-08 16:44:29.000000', '2026-12-08 17:56:13.495696');
INSERT INTO `invitations` VALUES (133, 'Sri Wahyuningtyas, A.Md.Farm.', 'merdika', 'INSTALASI FARMASI', '+6285727525018', 'INSTALASI FARMASI', '2026-12-08 16:44:29.000000', '2026-12-08 17:55:03.147450');
INSERT INTO `invitations` VALUES (134, 'Kiki Yuni Rahmawati, A.Md.Farm', 'merdika', 'INSTALASI FARMASI', '+62895414989151', 'INSTALASI FARMASI', '2026-12-08 16:44:29.000000', '2026-12-08 17:55:16.094643');
INSERT INTO `invitations` VALUES (135, 'Lilis Wahyuni, A.Md.F', 'merdika', 'INSTALASI FARMASI', NULL, 'INSTALASI FARMASI', '2026-12-08 16:44:29.000000', '2026-12-08 16:44:29.000000');
INSERT INTO `invitations` VALUES (136, 'Wahyu Sulistyo', 'merdika', 'SD', '+6287775750366', 'ALUMNI SDN PATI KIDUL 04 PATI', '2026-12-08 16:44:29.000000', '2026-12-11 03:50:35.360567'); -- ASUMSI: Wahyu (Sd 4) = WAHYU SULISTYO
INSERT INTO `invitations` VALUES (137, 'Daniel Nugroho, A.Md.Farm', 'merdika', 'INSTALASI FARMASI', '+628998547674', 'INSTALASI FARMASI', '2026-12-08 16:44:29.000000', '2026-12-08 17:53:24.146411');
INSERT INTO `invitations` VALUES (138, 'Zaenal Musthofa, A.Md.Farm.', 'merdika', 'INSTALASI FARMASI', '+6281330942755', 'INSTALASI FARMASI', '2026-12-08 16:44:29.000000', '2026-12-08 17:53:51.126562');
INSERT INTO `invitations` VALUES (139, 'Ladzatul In\'Am, A.Md.Farm', 'merdika', 'INSTALASI FARMASI', '+62895374204191', 'INSTALASI FARMASI', '2026-12-08 16:44:29.000000', '2026-12-08 17:52:31.243993');
INSERT INTO `invitations` VALUES (140, 'Dinda Maharani Putri Bahktyana, A.Md.Farm.', 'merdika', 'INSTALASI FARMASI', '+6285767408824', 'INSTALASI FARMASI', '2026-12-08 16:44:29.000000', '2026-12-08 17:52:51.802969');
INSERT INTO `invitations` VALUES (141, 'Fenny Sumarni, A.Md.Farm', 'merdika', 'INSTALASI FARMASI', '+6285290547728', 'INSTALASI FARMASI', '2026-12-08 16:44:29.000000', '2026-12-08 17:51:26.819007');
INSERT INTO `invitations` VALUES (142, 'Risky Budi Widyowati, A.Md.Farm.', 'merdika', 'INSTALASI FARMASI', '+6289667845450', 'INSTALASI FARMASI', '2026-12-08 16:44:29.000000', '2026-12-08 17:51:40.947501'); -- ASUMSI: Riski (Farmasi) = RISKY BUDI WIDYOWATI
INSERT INTO `invitations` VALUES (143, 'Kuslikah', 'merdika', 'INSTALASI FARMASI', '+628985856298', 'INSTALASI FARMASI', '2026-12-08 16:44:29.000000', '2026-12-08 17:50:32.694145');
INSERT INTO `invitations` VALUES (144, 'Teguh Arief Riyadi, S.Farm', 'merdika', 'INSTALASI FARMASI', '+6287833588003', 'INSTALASI FARMASI', '2026-12-08 16:44:29.000000', '2026-12-08 17:50:49.230023'); -- ASUMSI: Mas Teguh (Om T) = TEGUH ARIEF RIYADI
INSERT INTO `invitations` VALUES (145, 'Wening Wijayanti, SE', 'merdika', 'INSTALASI FARMASI', '+6289657548648', 'INSTALASI FARMASI', '2026-12-08 16:44:29.000000', '2026-12-08 17:49:44.849760');
INSERT INTO `invitations` VALUES (146, 'Ita Rahayu Adiansari', 'merdika', 'INSTALASI FARMASI', '+6288216408622', 'INSTALASI FARMASI', '2026-12-08 16:44:29.000000', '2026-12-08 17:50:01.333264'); -- ASUMSI: Mba Ita = ITA RAHAYU ADIANSARI
INSERT INTO `invitations` VALUES (147, 'Ultha Anis Pratiwi, A.Md.Kes.', 'merdika', 'INSTALASI FARMASI', '+6285180942903', 'INSTALASI FARMASI', '2026-12-08 16:44:29.000000', '2026-12-11 03:40:27.905192'); -- ASUMSI: Anis = ULTHA ANIS PRATIWI
INSERT INTO `invitations` VALUES (148, 'Dwi Putri Handayani, SE', 'merdika', 'INSTALASI FARMASI', '+62882006241402', 'INSTALASI FARMASI', '2026-12-08 16:44:29.000000', '2026-12-08 17:48:35.301690'); -- ASUMSI: Putri = DWI PUTRI HANDAYANI, SE
INSERT INTO `invitations` VALUES (149, 'Indi Amanda Putri', 'merdika', 'INSTALASI FARMASI', '+6287700299787', 'INSTALASI FARMASI', '2026-12-08 16:44:29.000000', '2026-12-08 17:48:50.559107'); -- ASUMSI: Indi = INDI AMANDA PUTRI
INSERT INTO `invitations` VALUES (150, 'Endang Sri Wahyuni', 'merdika', 'INSTALASI FARMASI', '+6282220334663', 'INSTALASI FARMASI', '2026-12-08 16:44:29.000000', '2026-12-11 03:41:37.784871'); -- ASUMSI: Mba Endang = ENDANG SRI WAHYUNI
INSERT INTO `invitations` VALUES (151, 'Sueb', 'merdika', 'INSTALASI FARMASI', '+6282241262754', 'INSTALASI FARMASI', '2026-12-08 16:44:29.000000', '2026-12-08 17:47:37.635422');
INSERT INTO `invitations` VALUES (152, 'Murwati, S.M.', 'merdika', 'INSTALASI FARMASI', '+6281327359031', 'INSTALASI FARMASI', '2026-12-08 16:44:29.000000', '2026-12-08 17:47:54.701703');
INSERT INTO `invitations` VALUES (153, 'Sriyono', 'merdika', 'INSTALASI FARMASI', '+6282311820004', 'INSTALASI FARMASI', '2026-12-08 16:44:29.000000', '2026-12-08 17:46:36.742737');
INSERT INTO `invitations` VALUES (154, 'Eny Supriati', 'merdika', 'INSTALASI FARMASI', '+6285200366318', 'INSTALASI FARMASI', '2026-12-08 16:44:29.000000', '2026-12-08 17:46:54.386561');
INSERT INTO `invitations` VALUES (155, 'Teguh Dwi Purwanto', 'merdika', 'INSTALASI FARMASI', '+6281325103656', 'INSTALASI FARMASI', '2026-12-08 16:44:29.000000', '2026-12-08 17:45:22.289667'); -- ASUMSI: Mas Teguh (capcin) = TEGUH DWI PURWANTO
INSERT INTO `invitations` VALUES (156, 'Roni Mustofa', 'merdika', 'INSTALASI FARMASI', '+6285230098079', 'INSTALASI FARMASI', '2026-12-08 16:44:29.000000', '2026-12-08 17:45:45.981896');
INSERT INTO `invitations` VALUES (161, 'Anang Fuad, S.Farm, Apt.', 'merdika', 'EX RS', '+6285326803936', 'EX RSUD SOEWONDO PATI', '2026-12-08 16:52:03.000000', '2026-12-08 17:41:36.438356');
INSERT INTO `invitations` VALUES (162, 'Ari Sadewo', 'merdika', 'EX RS', '+6289513372934', 'EX RSUD SOEWONDO PATI', '2026-12-08 16:52:03.000000', '2026-12-08 17:42:01.268658');
INSERT INTO `invitations` VALUES (163, 'Wahyu Adi Pratitis, SH', 'merdika', 'EX RS', '+6285326485211', 'EX RSUD SOEWONDO PATI', '2026-12-08 16:52:03.000000', '2026-12-08 17:39:41.575658');
INSERT INTO `invitations` VALUES (165, 'Tyas Kusuma Wardani, A.Md.Farm', 'merdika', 'INSTALASI FARMASI', '+6282242196611', 'INSTALASI FARMASI', '2026-12-08 16:52:03.000000', '2026-12-08 17:40:14.302860'); -- ASUMSI: Mba Tyas RM = TYAS KUSUMA WARDANI
INSERT INTO `invitations` VALUES (166, 'Mas Iyon', 'merdika', 'EX RS', '+6285640990605', 'Gunungwungkal', '2026-12-08 16:52:03.000000', '2026-12-08 17:38:32.283657'); -- ASUMSI: tidak ada di xlsx; sub diinfer dari address lama 'Gunungwungkal'
INSERT INTO `invitations` VALUES (167, 'Alex Kusnadi', 'merdika', 'EX RS', '+628122867414', 'EX RSUD SOEWONDO PATI', '2026-12-08 16:52:03.000000', '2026-12-11 03:32:42.280941');
INSERT INTO `invitations` VALUES (168, 'Indri Sri Wahyuliani, A.Md.Keb', 'merdika', 'RS Other', '+6285640990605', 'MELATI', '2026-12-08 16:52:03.000000', '2026-12-08 17:38:14.476627');
INSERT INTO `invitations` VALUES (169, 'Mba Gik (ex Ppa)', 'merdika', NULL, '+62895403046405', NULL, '2026-12-08 16:52:03.000000', '2026-12-08 17:36:55.972335'); -- ASUMSI: tidak ada di xlsx; sub diinfer dari address lama '-'
INSERT INTO `invitations` VALUES (170, 'Mas Wahyu (Sakura)', 'merdika', NULL, '+628988323002', NULL, '2026-12-08 16:52:03.000000', '2026-12-08 17:37:09.654921'); -- ASUMSI: tidak ada di xlsx; sub diinfer dari address lama '-'
INSERT INTO `invitations` VALUES (171, 'Mustikowati, S.Tr.A.K', 'merdika', 'RS Other', '+628135680080', 'INSTALASI LABORATORIUM', '2026-12-08 16:52:03.000000', '2026-12-08 17:35:35.295501'); -- ASUMSI: Bu Tiko (Lab) = MUSTIKOWATI
INSERT INTO `invitations` VALUES (173, 'Heni Tri Afrilia, SE', 'merdika', 'RS Other', '+6285740578300', 'BIDANG PELAYANAN', '2026-12-08 16:52:03.000000', '2026-12-08 17:35:50.545199');
INSERT INTO `invitations` VALUES (175, 'Mas Thoriq Pembayaran', 'merdika', 'RS Other', '+6281325002015', 'RSU', '2026-12-08 16:52:03.000000', '2026-12-08 17:34:53.743755'); -- ASUMSI: tidak ada di xlsx; sub diinfer dari address lama 'RSU'
INSERT INTO `invitations` VALUES (176, 'Mba Cindy Pendaftaran', 'merdika', 'RS Other', '+6281227560120', 'RSU', '2026-12-08 16:52:03.000000', '2026-12-08 17:34:15.059879'); -- ASUMSI: tidak ada di xlsx; sub diinfer dari address lama 'RSU'
INSERT INTO `invitations` VALUES (177, 'David Aprilianto Saputra, SM', 'merdika', 'RS Other', '+6285226389889', 'SUBBAGIAN KEPEGAWAIAN', '2026-12-08 16:52:03.000000', '2026-12-08 17:33:48.081047');
INSERT INTO `invitations` VALUES (178, 'Abdul Azis', 'merdika', 'RS Other', '+62895395673500', 'SUBBAGIAN KEPEGAWAIAN', '2026-12-08 16:52:03.000000', '2026-12-08 17:33:17.121408'); -- ASUMSI: Mas Aziz UP = ABDUL AZIS
INSERT INTO `invitations` VALUES (179, 'Sulistyawati, S.E.', 'merdika', 'RS Other', '+6281286241812', 'SUBBAGIAN KEPEGAWAIAN', '2026-12-08 16:52:03.000000', '2026-12-08 17:32:30.600034'); -- ASUMSI: Mba Lis UP = SULISTYAWATI
INSERT INTO `invitations` VALUES (181, 'Mas Eko (ex Apotek)', 'merdika', NULL, NULL, NULL, '2026-12-08 16:52:03.000000', '2026-12-08 16:52:03.000000'); -- ASUMSI: tidak ada di xlsx; sub diinfer dari address lama '-'
INSERT INTO `invitations` VALUES (182, 'Mas Dwi Cs', 'merdika', 'INSTALASI FARMASI', NULL, 'INSTALASI FARMASI', '2026-12-08 16:52:03.000000', '2026-12-08 16:52:03.000000');
INSERT INTO `invitations` VALUES (185, 'Maryati, S.Farm, Apt.', 'merdika', 'EX RS', NULL, 'EX RSUD SOEWONDO PATI', '2026-12-08 16:52:03.000000', '2026-12-08 16:52:03.000000');
INSERT INTO `invitations` VALUES (187, 'Leli Dini R, A.Md.Farm', 'merdika', 'EX RS', '+6285877032168', 'EX RSUD SOEWONDO PATI', '2026-12-08 16:52:03.000000', '2026-12-08 17:29:06.918695');
INSERT INTO `invitations` VALUES (189, 'Fevi Fitrian Ningsih, A.Md.Farm', 'merdika', 'EX RS', '+6285877155667', 'EX RSUD SOEWONDO PATI', '2026-12-08 16:55:01.000000', '2026-12-08 17:27:58.648905');
INSERT INTO `invitations` VALUES (190, 'Aisha Ratna N, A.Md.Farm', 'merdika', 'EX RS', '+6281319233574', 'EX RSUD SOEWONDO PATI', '2026-12-08 16:55:01.000000', '2026-12-08 17:20:26.333640');
INSERT INTO `invitations` VALUES (191, 'Diola Mahesa Oktavian Pratama, A.Md.Farm', 'merdika', 'EX RS', '+62895361417422', 'EX RSUD SOEWONDO PATI', '2026-12-08 16:55:01.000000', '2026-12-14 05:20:06.336256');
INSERT INTO `invitations` VALUES (192, 'Anggun Cahya Mertyana, S.Farm, Apt.', 'merdika', 'EX RS', '+628112928504', 'EX RSUD SOEWONDO PATI', '2026-12-08 16:55:01.000000', '2026-12-08 17:27:32.572394');
INSERT INTO `invitations` VALUES (193, 'Roviq Prasetyo, S.Farm, Apt.', 'merdika', 'EX RS', '+6285229475120', 'EX RSUD SOEWONDO PATI', '2026-12-08 16:55:01.000000', '2026-12-08 17:27:05.206621'); -- ASUMSI: Mas Rofiq = ROVIQ PRASETYO
INSERT INTO `invitations` VALUES (194, 'Ifa Kayana, A.Md.Farm', 'merdika', 'EX RS', '+6282242746831', 'EX RSUD SOEWONDO PATI', '2026-12-08 16:55:01.000000', '2026-12-08 17:26:36.818079');
INSERT INTO `invitations` VALUES (196, 'Umi Thohiroh, A.Md.Farm', 'merdika', 'EX RS', '+6285228471917', 'EX RSUD SOEWONDO PATI', '2026-12-08 16:55:01.000000', '2026-12-08 17:25:27.540269');
INSERT INTO `invitations` VALUES (197, 'Saptriana, S.Farm, Apt.', 'merdika', 'EX RS', '+6282323386333', 'EX RSUD SOEWONDO PATI', '2026-12-08 16:55:01.000000', '2026-12-08 17:22:43.434073'); -- ASUMSI: Mba Nana Saptriana = SAPTRIANA
INSERT INTO `invitations` VALUES (198, 'Febrina Indah Setyani', 'merdika', 'RS Other', '+6285602102486', 'SIRM (TPPRJ)', '2026-12-08 16:55:01.000000', '2026-12-08 17:22:18.690450'); -- ASUMSI: Dek Febri (Admin) = FEBRINA INDAH SETYANI
INSERT INTO `invitations` VALUES (200, 'Dwita Syafiraningtyas', 'merdika', 'EX RS', '+628978309864', 'EX RSUD SOEWONDO PATI', '2026-12-08 16:55:01.000000', '2026-12-08 17:21:49.951017');
INSERT INTO `invitations` VALUES (202, 'Fitria, S.Farm, Apt.', 'merdika', 'EX RS', '+6287733712929', 'EX RSUD SOEWONDO PATI', '2026-12-08 16:55:01.000000', '2026-12-08 17:21:04.015675'); -- ASUMSI: Mba Fitri (ex Apotek) = FITRIA S.Farm Apt (bukan Fitri Tepoz)
INSERT INTO `invitations` VALUES (203, 'Mba Selly', 'merdika', 'RS Other', '+6282236666464', 'RSU', '2026-12-08 18:02:32.788585', '2026-12-08 18:02:32.788585'); -- ASUMSI: tidak ada di xlsx; sub diinfer dari address lama 'RSU'
INSERT INTO `invitations` VALUES (204, 'Choirin Sofi\'i (Tink)', 'faleh', NULL, '082336963983', 'Jukung', '2026-12-10 03:33:13.358816', '2026-12-10 11:19:09.346471');
INSERT INTO `invitations` VALUES (205, 'Ulin Nuha (Jeck)', 'faleh', NULL, '087835126669', 'Kaliori', '2026-12-10 03:34:22.721629', '2026-12-10 03:34:22.721629');
INSERT INTO `invitations` VALUES (206, 'Fariz', 'merdika', 'Perum', '+6285395521480', 'PERUMAHAN SUKOHARJO INDAH', '2026-12-11 03:20:55.577742', '2026-12-11 03:21:01.043563');
INSERT INTO `invitations` VALUES (207, 'Mba Ucik GF', 'merdika', 'INSTALASI FARMASI', '+628156665379', 'Gudang Farmasi', '2026-12-11 03:23:13.192205', '2026-12-11 03:23:13.192205'); -- ASUMSI: tidak ada di xlsx; sub diinfer dari address lama 'Gudang Farmasi'
INSERT INTO `invitations` VALUES (208, 'Abibah Dzurotun Nafi\'Ah, A.Md.Keb', 'merdika', 'RS Other', '+6282136790889', 'CATTLEYA', '2026-12-11 03:33:21.719426', '2026-12-11 03:33:21.719426');
INSERT INTO `invitations` VALUES (209, 'Tiwi', 'merdika', 'STIFAR', '+6281229543904', 'STIFAR', '2026-12-11 03:37:56.969080', '2026-12-11 03:37:56.969080'); -- ASUMSI: tidak ada di xlsx; sub diinfer dari address lama 'STIFAR'
INSERT INTO `invitations` VALUES (210, 'Erika Martha Winona', 'merdika', 'SD', '+6282331753847', 'ALUMNI SDN PATI KIDUL 04 PATI', '2026-12-11 03:49:05.805620', '2026-12-11 03:49:05.805620');
INSERT INTO `invitations` VALUES (211, 'Deka Dasa A.U.', 'merdika', 'SD', '+6281228914429', 'ALUMNI SDN PATI KIDUL 04 PATI', '2026-12-11 03:49:55.557916', '2026-12-11 03:49:55.557916');
INSERT INTO `invitations` VALUES (212, 'Zaenal Ardi Winata', 'merdika', 'SD', '+6282138217600', 'ALUMNI SDN PATI KIDUL 04 PATI', '2026-12-11 03:51:47.395466', '2026-12-11 03:51:47.395466');
INSERT INTO `invitations` VALUES (213, 'Kristyan Rizki Putri', 'merdika', 'SD', '+6281393551896', 'ALUMNI SDN PATI KIDUL 04 PATI', '2026-12-11 03:52:25.676838', '2026-12-11 03:52:25.676838');
INSERT INTO `invitations` VALUES (214, 'Arya Kusuma', 'merdika', 'SD', '+6281391133375', 'ALUMNI SDN PATI KIDUL 04 PATI', '2026-12-11 03:53:10.778454', '2026-12-11 03:53:10.778454');
INSERT INTO `invitations` VALUES (215, 'Mas Adhi', 'merdika', NULL, '+628118139666', NULL, '2026-12-11 03:53:57.306661', '2026-12-11 03:53:57.306661'); -- ASUMSI: tidak ada di xlsx; sub diinfer dari address lama '-'
INSERT INTO `invitations` VALUES (216, 'Bagus Maulana Irsyad', 'merdika', 'SD', '+6285934404686', 'ALUMNI SDN PATI KIDUL 04 PATI', '2026-12-11 03:54:52.545646', '2026-12-11 03:54:52.545646'); -- ASUMSI: Bagus M = BAGUS MAULANA IRSYAD
INSERT INTO `invitations` VALUES (217, 'Vanda Kusuma Putri', 'merdika', 'SD', '+6287716945050', 'ALUMNI SDN PATI KIDUL 04 PATI', '2026-12-11 03:55:27.755072', '2026-12-11 03:55:27.755072');
