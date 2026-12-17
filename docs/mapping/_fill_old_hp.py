"""Isi kolom No HP + Nama_old_undangan di undangan-mapping.xlsx dari SQL lama."""

from __future__ import annotations

import re
import sys
from pathlib import Path

import openpyxl

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "docs" / "sql"))
from _map_merdika import MANUAL  # noqa: E402

XLSX = ROOT / "docs/mapping/undangan-mapping.xlsx"

# Snapshot undangan merdika sebelum remap (id, name, phone)
RAW_OLD = r"""
INSERT INTO `invitations` VALUES (64, 'Ratna Puspitasari', 'merdika', '+6285641668099', 'STIFAR', '2026-12-08 16:07:55.000000', '2026-12-11 03:08:38.938528');
INSERT INTO `invitations` VALUES (65, 'Rina Prabawanti', 'merdika', '+6289621591394', 'STIFAR', '2026-12-08 16:07:55.000000', '2026-12-11 03:09:05.889940');
INSERT INTO `invitations` VALUES (66, 'Indah Sri Rejeki', 'merdika', '+6289667961917', 'STIFAR', '2026-12-08 16:07:55.000000', '2026-12-11 02:54:01.169457');
INSERT INTO `invitations` VALUES (67, 'Mb Lia Ni\'matul Maula', 'merdika', NULL, NULL, '2026-12-08 16:07:55.000000', '2026-12-08 16:07:55.000000');
INSERT INTO `invitations` VALUES (68, 'Luthfi Sesanti', 'merdika', '+6285741417227', 'STIFAR', '2026-12-08 16:07:55.000000', '2026-12-11 03:11:45.731051');
INSERT INTO `invitations` VALUES (69, 'Bonita', 'merdika', '+6285728270149', 'STIFAR', '2026-12-08 16:07:55.000000', '2026-12-11 03:12:14.921967');
INSERT INTO `invitations` VALUES (70, 'Aprilia Halis Marjaman', 'merdika', '+6282226296759', 'STIFAR', '2026-12-08 16:07:55.000000', '2026-12-11 03:12:47.505032');
INSERT INTO `invitations` VALUES (71, 'Fithria Nur Annisa ( SMF )', 'merdika', '+6282141667310', 'SMK Farmasi', '2026-12-08 16:07:55.000000', '2026-12-11 02:57:14.733121');
INSERT INTO `invitations` VALUES (72, 'Nabila ( SMF )', 'merdika', NULL, NULL, '2026-12-08 16:07:55.000000', '2026-12-08 16:07:55.000000');
INSERT INTO `invitations` VALUES (73, 'Nesya ( SMF )', 'merdika', NULL, NULL, '2026-12-08 16:07:55.000000', '2026-12-08 16:07:55.000000');
INSERT INTO `invitations` VALUES (74, 'Mas Bayu', 'merdika', '+6281392111570', 'STIFAR', '2026-12-08 16:07:55.000000', '2026-12-11 03:14:19.046140');
INSERT INTO `invitations` VALUES (75, 'Silviana Grinandariesya G.P', 'merdika', '+6281578989216', 'STIFAR', '2026-12-08 16:07:55.000000', '2026-12-11 03:14:53.511526');
INSERT INTO `invitations` VALUES (76, 'Ida Anggi', 'merdika', '+62895377233438', 'STIFAR', '2026-12-08 16:07:55.000000', '2026-12-11 03:15:23.742002');
INSERT INTO `invitations` VALUES (77, 'Munashikah', 'merdika', '+6289668019517', 'STIFAR', '2026-12-08 16:07:55.000000', '2026-12-11 03:15:47.197301');
INSERT INTO `invitations` VALUES (78, 'Cahya Buana', 'merdika', '+6289675099500', 'STIFAR', '2026-12-08 16:07:55.000000', '2026-12-11 02:55:47.038115');
INSERT INTO `invitations` VALUES (79, 'Denilla Estika', 'merdika', NULL, NULL, '2026-12-08 16:07:55.000000', '2026-12-08 16:07:55.000000');
INSERT INTO `invitations` VALUES (80, 'Nur Aliya Fitriana', 'merdika', '+6281329254841', 'STIFAR', '2026-12-08 16:07:55.000000', '2026-12-11 02:56:45.957609');
INSERT INTO `invitations` VALUES (81, 'Christenti Retnalia Putri', 'merdika', '+6285740733989', 'STIFAR', '2026-12-08 16:07:55.000000', '2026-12-11 03:16:43.464346');
INSERT INTO `invitations` VALUES (82, 'Eka Vera', 'merdika', '+6282167501236', 'STIFAR', '2026-12-08 16:07:55.000000', '2026-12-11 03:17:10.038537');
INSERT INTO `invitations` VALUES (83, 'Latifatun Nasiroh', 'merdika', '+6285740707451', 'STIFAR', '2026-12-08 16:07:55.000000', '2026-12-11 03:17:35.395193');
INSERT INTO `invitations` VALUES (85, 'Rahmadona', 'merdika', '+6281252434343', 'STIFAR', '2026-12-08 16:07:55.000000', '2026-12-11 03:18:09.777700');
INSERT INTO `invitations` VALUES (86, 'Agatha Dyah Ayuning P.', 'merdika', '+6281298123210', 'Sd 4', '2026-12-08 16:07:55.000000', '2026-12-11 03:24:16.326719');
INSERT INTO `invitations` VALUES (87, 'Zenica', 'merdika', '+6281222505121', 'Sd 4', '2026-12-08 16:07:55.000000', '2026-12-11 03:24:40.474891');
INSERT INTO `invitations` VALUES (88, 'Ingti & Ajik', 'merdika', '+62895359494819', 'Sd 4', '2026-12-08 16:07:55.000000', '2026-12-11 03:25:03.332045');
INSERT INTO `invitations` VALUES (89, 'Nofianita', 'merdika', '+6285718248894', 'Sd 4', '2026-12-08 16:07:55.000000', '2026-12-11 03:26:15.055244');
INSERT INTO `invitations` VALUES (90, 'Arief Setyawan', 'merdika', '+6285727816688', 'Sd 4', '2026-12-08 16:07:55.000000', '2026-12-11 03:26:50.712933');
INSERT INTO `invitations` VALUES (91, 'Aprilia Wipa', 'merdika', '+6282145400905', 'Sd 4', '2026-12-08 16:07:55.000000', '2026-12-11 03:27:43.089408');
INSERT INTO `invitations` VALUES (92, 'Dea Zhafarina', 'merdika', NULL, NULL, '2026-12-08 16:07:55.000000', '2026-12-08 16:07:55.000000');
INSERT INTO `invitations` VALUES (93, 'Nur Cahyani P', 'merdika', '+6285740931196', 'Sd 4', '2026-12-08 16:07:55.000000', '2026-12-11 02:56:21.763359');
INSERT INTO `invitations` VALUES (94, 'Yovan Dwi Pamungkas', 'merdika', '+6281378174422', 'Sd 4', '2026-12-08 16:07:55.000000', '2026-12-11 03:51:13.606218');
INSERT INTO `invitations` VALUES (95, 'Dian Kusuma W.', 'merdika', '+6282338973118', 'Sd 4', '2026-12-08 16:07:55.000000', '2026-12-11 02:54:38.706806');
INSERT INTO `invitations` VALUES (96, 'Galih Pamungkas', 'merdika', '+6289699992077', 'SMP 3', '2026-12-08 16:07:55.000000', '2026-12-11 03:47:24.575793');
INSERT INTO `invitations` VALUES (97, 'Yohan Ezka', 'merdika', '+6281227593614', 'SMP 3', '2026-12-08 16:07:55.000000', '2026-12-11 03:47:02.827949');
INSERT INTO `invitations` VALUES (98, 'Reza Octavio Chlidaddy', 'merdika', '+6285803886338', 'SMP 3', '2026-12-08 16:07:55.000000', '2026-12-11 03:47:47.724977');
INSERT INTO `invitations` VALUES (99, 'Mb Hesti Liya', 'merdika', '+6285713373863', 'SMP 3', '2026-12-08 16:07:55.000000', '2026-12-11 03:48:25.746845');
INSERT INTO `invitations` VALUES (100, 'Tiara Ismi Ridarini', 'merdika', '+6281226971033', 'SMP 3', '2026-12-08 16:07:55.000000', '2026-12-11 03:48:12.759023');
INSERT INTO `invitations` VALUES (105, 'Nitya Debora ( Jwna )', 'merdika', '+6289687881909', 'Juwana', '2026-12-08 16:07:55.000000', '2026-12-11 03:21:36.225854');
INSERT INTO `invitations` VALUES (107, 'Riandalis ( PSI )', 'merdika', NULL, NULL, '2026-12-08 16:07:55.000000', '2026-12-08 16:07:55.000000');
INSERT INTO `invitations` VALUES (109, 'Mb Nira ( PSI )', 'merdika', NULL, NULL, '2026-12-08 16:07:55.000000', '2026-12-08 16:07:55.000000');
INSERT INTO `invitations` VALUES (110, 'Wawan TW (PSI)', 'merdika', '+6285156897244', 'PSI', '2026-12-08 16:07:55.000000', '2026-12-11 03:20:01.697119');
INSERT INTO `invitations` VALUES (111, 'Mafud (PSI)', 'merdika', '+628157945497', 'PSI', '2026-12-08 16:07:55.000000', '2026-12-11 03:20:24.872447');
INSERT INTO `invitations` VALUES (113, 'Bu Ririn P, S., Si. Apt', 'merdika', '+6281329944999', 'Farmasi', '2026-12-08 16:44:29.000000', '2026-12-11 02:49:18.469807');
INSERT INTO `invitations` VALUES (114, 'Bu Dewi S, S., Farm. Apt', 'merdika', '+6285769172153', 'Farmasi', '2026-12-08 16:44:29.000000', '2026-12-11 02:49:48.098282');
INSERT INTO `invitations` VALUES (115, 'Mba Nur Rivia, S.Farm. Apt', 'merdika', '+6282247637218', 'Farmasi', '2026-12-08 16:44:29.000000', '2026-12-11 02:50:24.327364');
INSERT INTO `invitations` VALUES (116, 'apt.Yulis T, M.Clin., Pharm', 'merdika', '+6285226453963', 'Farmasi', '2026-12-08 16:44:29.000000', '2026-12-11 02:50:52.717630');
INSERT INTO `invitations` VALUES (117, 'Bu Sumarni, S.Farm. Apt', 'merdika', '+62895325826017', 'Farmasi', '2026-12-08 16:44:29.000000', '2026-12-11 02:51:21.204821');
INSERT INTO `invitations` VALUES (118, 'Pak Joned S, S.Farm. Apt', 'merdika', '+6282143562767', 'Farmasi', '2026-12-08 16:44:29.000000', '2026-12-11 02:51:44.064238');
INSERT INTO `invitations` VALUES (119, 'Mba Septin P.A, S.Farm. Apt', 'merdika', '+6285799886364', 'Farmasi', '2026-12-08 16:44:29.000000', '2026-12-11 02:52:13.355262');
INSERT INTO `invitations` VALUES (120, 'Mba Liana Kartika Sari, S.Farm. Apt', 'merdika', '+6281567823505', 'Farmasi', '2026-12-08 16:44:29.000000', '2026-12-11 02:53:12.953440');
INSERT INTO `invitations` VALUES (121, 'Mba Ninik Risa W, S.Farm. Apt', 'merdika', '+6289630905118', 'Farmasi', '2026-12-08 16:44:29.000000', '2026-12-08 18:00:53.738796');
INSERT INTO `invitations` VALUES (122, 'Mba Kartika, S.Farm. APT', 'merdika', '+6285786925181', 'Farmasi', '2026-12-08 16:44:29.000000', '2026-12-08 18:01:19.095528');
INSERT INTO `invitations` VALUES (123, 'Mba Purwanti Krisharyuni', 'merdika', '+628122913135', 'Farmasi', '2026-12-08 16:44:29.000000', '2026-12-08 18:00:01.516724');
INSERT INTO `invitations` VALUES (124, 'Mba Joeli P.', 'merdika', '+6281228151012', 'Farmasi', '2026-12-08 16:44:29.000000', '2026-12-08 18:00:19.836421');
INSERT INTO `invitations` VALUES (125, 'Mba Indah Kunarti', 'merdika', '+6281326110871', 'Farmasi', '2026-12-08 16:44:29.000000', '2026-12-08 17:59:03.477678');
INSERT INTO `invitations` VALUES (126, 'Mba Suwarti', 'merdika', '+6288238081902', 'Farmasi', '2026-12-08 16:44:29.000000', '2026-12-08 17:59:19.173261');
INSERT INTO `invitations` VALUES (127, 'Mba Dian', 'merdika', '+628156525171', 'Farmasi', '2026-12-08 16:44:29.000000', '2026-12-08 17:57:55.702960');
INSERT INTO `invitations` VALUES (128, 'Mba Erna', 'merdika', '+6281225579625', 'Farmasi', '2026-12-08 16:44:29.000000', '2026-12-08 17:58:14.455499');
INSERT INTO `invitations` VALUES (129, 'Mba Reknowati', 'merdika', '+6282138206501', 'Farmasi', '2026-12-08 16:44:29.000000', '2026-12-08 17:57:11.038105');
INSERT INTO `invitations` VALUES (130, 'Mba Ana Yulia', 'merdika', '+6282133762417', 'Farmasi', '2026-12-08 16:44:29.000000', '2026-12-08 17:56:58.610026');
INSERT INTO `invitations` VALUES (131, 'Mba Nelly', 'merdika', '+6281325012300', 'Farmasi', '2026-12-08 16:44:29.000000', '2026-12-08 17:55:57.485280');
INSERT INTO `invitations` VALUES (132, 'Mba Anita', 'merdika', '+6285334446756', 'Farmasi', '2026-12-08 16:44:29.000000', '2026-12-08 17:56:13.495696');
INSERT INTO `invitations` VALUES (133, 'Mba Tyas', 'merdika', '+6285727525018', 'Farmasi', '2026-12-08 16:44:29.000000', '2026-12-08 17:55:03.147450');
INSERT INTO `invitations` VALUES (134, 'Kiki Yuni', 'merdika', '+62895414989151', 'Farmasi', '2026-12-08 16:44:29.000000', '2026-12-08 17:55:16.094643');
INSERT INTO `invitations` VALUES (135, 'Mba Lilis', 'merdika', NULL, NULL, '2026-12-08 16:44:29.000000', '2026-12-08 16:44:29.000000');
INSERT INTO `invitations` VALUES (136, 'Wahyu', 'merdika', '+6287775750366', 'Sd 4', '2026-12-08 16:44:29.000000', '2026-12-11 03:50:35.360567');
INSERT INTO `invitations` VALUES (137, 'Daniel', 'merdika', '+628998547674', 'Farmasi', '2026-12-08 16:44:29.000000', '2026-12-08 17:53:24.146411');
INSERT INTO `invitations` VALUES (138, 'Zaenal Musthofa', 'merdika', '+6281330942755', 'Farmasi', '2026-12-08 16:44:29.000000', '2026-12-08 17:53:51.126562');
INSERT INTO `invitations` VALUES (139, 'Mba Ladzatul', 'merdika', '+62895374204191', 'Farmasi', '2026-12-08 16:44:29.000000', '2026-12-08 17:52:31.243993');
INSERT INTO `invitations` VALUES (140, 'Dinda', 'merdika', '+6285767408824', 'Farmasi', '2026-12-08 16:44:29.000000', '2026-12-08 17:52:51.802969');
INSERT INTO `invitations` VALUES (141, 'Mba Fenny', 'merdika', '+6285290547728', 'Farmasi', '2026-12-08 16:44:29.000000', '2026-12-08 17:51:26.819007');
INSERT INTO `invitations` VALUES (142, 'Riski', 'merdika', '+6289667845450', 'Farmasi', '2026-12-08 16:44:29.000000', '2026-12-08 17:51:40.947501');
INSERT INTO `invitations` VALUES (143, 'Mba Kuslikah', 'merdika', '+628985856298', 'Farmasi', '2026-12-08 16:44:29.000000', '2026-12-08 17:50:32.694145');
INSERT INTO `invitations` VALUES (144, 'Mas Teguh (Om T)', 'merdika', '+6287833588003', 'Farmasi', '2026-12-08 16:44:29.000000', '2026-12-08 17:50:49.230023');
INSERT INTO `invitations` VALUES (145, 'Mba Wening', 'merdika', '+6289657548648', 'Farmasi', '2026-12-08 16:44:29.000000', '2026-12-08 17:49:44.849760');
INSERT INTO `invitations` VALUES (146, 'Mba Ita', 'merdika', '+6288216408622', 'Farmasi', '2026-12-08 16:44:29.000000', '2026-12-08 17:50:01.333264');
INSERT INTO `invitations` VALUES (147, 'Anis', 'merdika', '+6285180942903', 'Farmasi', '2026-12-08 16:44:29.000000', '2026-12-11 03:40:27.905192');
INSERT INTO `invitations` VALUES (148, 'Putri', 'merdika', '+62882006241402', 'Farmasi', '2026-12-08 16:44:29.000000', '2026-12-08 17:48:35.301690');
INSERT INTO `invitations` VALUES (149, 'Indi', 'merdika', '+6287700299787', 'Farmasi', '2026-12-08 16:44:29.000000', '2026-12-08 17:48:50.559107');
INSERT INTO `invitations` VALUES (150, 'Mba Endang', 'merdika', '+6282220334663', 'Farmasi', '2026-12-08 16:44:29.000000', '2026-12-11 03:41:37.784871');
INSERT INTO `invitations` VALUES (151, 'Sueb', 'merdika', '+6282241262754', 'Farmasi', '2026-12-08 16:44:29.000000', '2026-12-08 17:47:37.635422');
INSERT INTO `invitations` VALUES (152, 'Bu Murwati', 'merdika', '+6281327359031', 'Farmasi', '2026-12-08 16:44:29.000000', '2026-12-08 17:47:54.701703');
INSERT INTO `invitations` VALUES (153, 'Mas Sriyono', 'merdika', '+6282311820004', 'Farmasi', '2026-12-08 16:44:29.000000', '2026-12-08 17:46:36.742737');
INSERT INTO `invitations` VALUES (154, 'Mba Eny', 'merdika', '+6285200366318', 'Farmasi', '2026-12-08 16:44:29.000000', '2026-12-08 17:46:54.386561');
INSERT INTO `invitations` VALUES (155, 'Mas Teguh (capcin)', 'merdika', '+6281325103656', 'Farmasi', '2026-12-08 16:44:29.000000', '2026-12-08 17:45:22.289667');
INSERT INTO `invitations` VALUES (156, 'Mas Roni', 'merdika', '+6285230098079', 'Farmasi', '2026-12-08 16:44:29.000000', '2026-12-08 17:45:45.981896');
INSERT INTO `invitations` VALUES (161, 'Pak Anang', 'merdika', '+6285326803936', 'Trangkil', '2026-12-08 16:52:03.000000', '2026-12-08 17:41:36.438356');
INSERT INTO `invitations` VALUES (162, 'Ari Sadewo', 'merdika', '+6289513372934', 'Kutoharjo', '2026-12-08 16:52:03.000000', '2026-12-08 17:42:01.268658');
INSERT INTO `invitations` VALUES (163, 'Mas Wahyu Adi', 'merdika', '+6285326485211', NULL, '2026-12-08 16:52:03.000000', '2026-12-08 17:39:41.575658');
INSERT INTO `invitations` VALUES (165, 'Mba Tyas RM', 'merdika', '+6282242196611', NULL, '2026-12-08 16:52:03.000000', '2026-12-08 17:40:14.302860');
INSERT INTO `invitations` VALUES (167, 'Mas Alex', 'merdika', '+628122867414', 'RSU', '2026-12-08 16:52:03.000000', '2026-12-11 03:32:42.280941');
INSERT INTO `invitations` VALUES (168, 'Mba Indri Bidan', 'merdika', '+6285640990605', 'Sidokerto', '2026-12-08 16:52:03.000000', '2026-12-08 17:38:14.476627');
INSERT INTO `invitations` VALUES (171, 'Bu Tiko (Lab)', 'merdika', '+628135680080', 'Sidokerto', '2026-12-08 16:52:03.000000', '2026-12-08 17:35:35.295501');
INSERT INTO `invitations` VALUES (173, 'Mb Heni (VCT)', 'merdika', '+6285740578300', 'Winong', '2026-12-08 16:52:03.000000', '2026-12-08 17:35:50.545199');
INSERT INTO `invitations` VALUES (177, 'Mas David UP', 'merdika', '+6285226389889', 'RSU', '2026-12-08 16:52:03.000000', '2026-12-08 17:33:48.081047');
INSERT INTO `invitations` VALUES (178, 'Mas Aziz UP', 'merdika', '+62895395673500', 'RSU', '2026-12-08 16:52:03.000000', '2026-12-08 17:33:17.121408');
INSERT INTO `invitations` VALUES (179, 'Mba Lis UP', 'merdika', '+6281286241812', 'Sidokerto', '2026-12-08 16:52:03.000000', '2026-12-08 17:32:30.600034');
INSERT INTO `invitations` VALUES (182, 'Mas Dwi CS', 'merdika', NULL, NULL, '2026-12-08 16:52:03.000000', '2026-12-08 16:52:03.000000');
INSERT INTO `invitations` VALUES (185, 'Mba Maryati (ex Apotek)', 'merdika', NULL, NULL, '2026-12-08 16:52:03.000000', '2026-12-08 16:52:03.000000');
INSERT INTO `invitations` VALUES (187, 'Leli Dini (ex Apotek)', 'merdika', '+6285877032168', 'Pati', '2026-12-08 16:52:03.000000', '2026-12-08 17:29:06.918695');
INSERT INTO `invitations` VALUES (189, 'Fevi Fitrian Ningsih', 'merdika', '+6285877155667', 'Jakenan', '2026-12-08 16:55:01.000000', '2026-12-08 17:27:58.648905');
INSERT INTO `invitations` VALUES (190, 'Aisha Ratna', 'merdika', '+6281319233574', 'Pati', '2026-12-08 16:55:01.000000', '2026-12-08 17:20:26.333640');
INSERT INTO `invitations` VALUES (191, 'Mas Diola Mahesa', 'merdika', '+62895361417422', 'Pati', '2026-12-08 16:55:01.000000', '2026-12-14 05:20:06.336256');
INSERT INTO `invitations` VALUES (192, 'Mba Anggun', 'merdika', '+628112928504', 'Puri', '2026-12-08 16:55:01.000000', '2026-12-08 17:27:32.572394');
INSERT INTO `invitations` VALUES (193, 'Mas Rofiq', 'merdika', '+6285229475120', 'Batangan', '2026-12-08 16:55:01.000000', '2026-12-08 17:27:05.206621');
INSERT INTO `invitations` VALUES (194, 'Mba Ifa Kayana', 'merdika', '+6282242746831', 'Pucakwangi', '2026-12-08 16:55:01.000000', '2026-12-08 17:26:36.818079');
INSERT INTO `invitations` VALUES (196, 'Umi Thohiroh', 'merdika', '+6285228471917', 'Kayen', '2026-12-08 16:55:01.000000', '2026-12-08 17:25:27.540269');
INSERT INTO `invitations` VALUES (197, 'Mba Nana Saptriana', 'merdika', '+6282323386333', 'Juwana', '2026-12-08 16:55:01.000000', '2026-12-08 17:22:43.434073');
INSERT INTO `invitations` VALUES (198, 'Dek Febri ( Admin )', 'merdika', '+6285602102486', 'Gunungwungkal', '2026-12-08 16:55:01.000000', '2026-12-08 17:22:18.690450');
INSERT INTO `invitations` VALUES (200, 'Dwita ( ex RM RSU )', 'merdika', '+628978309864', 'Pati', '2026-12-08 16:55:01.000000', '2026-12-08 17:21:49.951017');
INSERT INTO `invitations` VALUES (202, 'Mba Fitri (ex Apotek)', 'merdika', '+6287733712929', 'Semarang', '2026-12-08 16:55:01.000000', '2026-12-08 17:21:04.015675');
INSERT INTO `invitations` VALUES (206, 'Fariz Ndut', 'merdika', '+6285395521480', 'PSI', '2026-12-11 03:20:55.577742', '2026-12-11 03:21:01.043563');
INSERT INTO `invitations` VALUES (208, 'Mba Abibah', 'merdika', '+6282136790889', 'RSU', '2026-12-11 03:33:21.719426', '2026-12-11 03:33:21.719426');
INSERT INTO `invitations` VALUES (210, 'Erika Martha Winona', 'merdika', '+6282331753847', 'Sd 4', '2026-12-11 03:49:05.805620', '2026-12-11 03:49:05.805620');
INSERT INTO `invitations` VALUES (211, 'Deka Dasa', 'merdika', '+6281228914429', 'Sd 4', '2026-12-11 03:49:55.557916', '2026-12-11 03:49:55.557916');
INSERT INTO `invitations` VALUES (212, 'Z Ardi Winata', 'merdika', '+6282138217600', 'Sd 4', '2026-12-11 03:51:47.395466', '2026-12-11 03:51:47.395466');
INSERT INTO `invitations` VALUES (213, 'Kristyan Rizki Putri', 'merdika', '+6281393551896', 'Sd 4', '2026-12-11 03:52:25.676838', '2026-12-11 03:52:25.676838');
INSERT INTO `invitations` VALUES (214, 'Arya Kusuma', 'merdika', '+6281391133375', 'Sd 4', '2026-12-11 03:53:10.778454', '2026-12-11 03:53:10.778454');
INSERT INTO `invitations` VALUES (216, 'Bagus M', 'merdika', '+6285934404686', 'Sd 4', '2026-12-11 03:54:52.545646', '2026-12-11 03:54:52.545646');
INSERT INTO `invitations` VALUES (217, 'Vanda Kusuma Putri', 'merdika', '+6287716945050', 'Sd 4', '2026-12-11 03:55:27.755072', '2026-12-11 03:55:27.755072');
"""

# Nama xlsx yang pernah ada di undangan tapi sudah dihapus (dari invitation_deletions)
DELETED_OLD: dict[str, tuple[str, str | None]] = {
    "FITRI TEPOZ": ("Fitri Tepoz ( SMF - Jwna )", None),
    "YUTI YANI": ("Yuti Yani ( SMF - Jwna )", None),
    "SETYO EDYATMO, SE": ("Mas Setyo", None),
}


def norm_key(name: str) -> str:
    return re.sub(r"\s+", " ", name.strip().upper())


def parse_old(raw: str) -> dict[int, dict[str, str | None]]:
    out: dict[int, dict[str, str | None]] = {}
    for line in raw.strip().splitlines():
        m = re.match(r"INSERT INTO `invitations` VALUES \((.+)\);?\s*$", line.strip())
        if not m:
            continue
        rest = m.group(1)
        parts: list[str] = []
        cur = ""
        in_q = False
        i = 0
        while i < len(rest):
            c = rest[i]
            if not in_q:
                if c == "'":
                    in_q = True
                    cur += c
                elif c == ",":
                    parts.append(cur.strip())
                    cur = ""
                else:
                    cur += c
            else:
                if c == "\\" and i + 1 < len(rest):
                    cur += c + rest[i + 1]
                    i += 1
                elif c == "'":
                    in_q = False
                    cur += c
                else:
                    cur += c
            i += 1
        if cur.strip():
            parts.append(cur.strip())

        def unq(s: str) -> str | None:
            if s == "NULL":
                return None
            if s.startswith("'") and s.endswith("'"):
                return s[1:-1].replace("\\'", "'").replace("''", "'")
            return s

        out[int(parts[0])] = {"name": unq(parts[1]), "phone": unq(parts[3])}
    return out


def main() -> None:
    old_by_id = parse_old(RAW_OLD)
    xlsx_to_id = {norm_key(nama): iid for iid, nama in MANUAL.items()}

    wb = openpyxl.load_workbook(XLSX)
    ws = wb.active
    ws["F1"] = "No HP"
    ws["G1"] = "Nama_old_undangan"

    filled = 0
    blank = 0
    blanks: list[str] = []

    for row in ws.iter_rows(min_row=2, max_row=ws.max_row):
        no, nama, _alamat, _sub, _kat, hp_cell, old_cell = row[:7]
        if nama.value is None or not isinstance(no.value, (int, float)):
            continue

        key = norm_key(str(nama.value))
        iid = xlsx_to_id.get(key)

        if iid is None:
            deleted = DELETED_OLD.get(key)
            if deleted:
                old_cell.value = deleted[0]
                hp_cell.value = deleted[1]
                filled += 1
            else:
                hp_cell.value = None
                old_cell.value = None
                blank += 1
                blanks.append(str(nama.value))
            continue

        info = old_by_id[iid]
        hp_cell.value = info["phone"]
        old_cell.value = info["name"]
        filled += 1

    wb.save(XLSX)
    print(f"filled={filled} blank={blank}")
    print("blank names:")
    for n in blanks:
        print(f"  {n}")


if __name__ == "__main__":
    main()
