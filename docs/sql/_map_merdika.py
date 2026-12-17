"""Map undangan merdika ke undangan-mapping.xlsx; generate INSERT dengan sub_category."""

from __future__ import annotations

import re
from pathlib import Path

import openpyxl

ROOT = Path(__file__).resolve().parents[2]
SQL_PATH = ROOT / "docs/sql/rabi.sql"
XLSX_PATH = ROOT / "docs/mapping/undangan-mapping.xlsx"
OUT_PATH = ROOT / "docs/sql/invitations_merdika_remapped.sql"

# db_id -> nama exact di xlsx
MANUAL: dict[int, str] = {
    64: "RATNA PUSPITASARI",
    65: "RINA PRABAWANTI",
    66: "INDAH SRI REJEKI",
    67: "LIA NI'MATUL MAULA",
    68: "LUTHFI SESANTI",
    69: "BONITA",
    70: "APRILIA HALIS MARJAMAN",
    71: "FITHRIA NUR ANNISA",
    72: "NABILA",
    73: "NESYA",
    74: "BAYU SETYO",
    75: "SILVIANA GRINANDARIESYA G.P",
    76: "IDA ANGGI ANGGRAENI",
    77: "MUNASHIKAH",
    78: "CAHYA BUANA",
    79: "DENILLA ESTIEKA",
    80: "NUR ALIYA FITRIANA",
    81: "CHRISTENTI RETNALIA PUTRI",
    82: "EKA VERA KUSYANTININGSIH",
    83: "LATIFATUN NASIROH",
    85: "RAHMADONA KHOIRUN NISA",
    86: "AGATHA DYAH AYUNING P.",
    87: "ZENICA",
    88: "INGTI BINOVA A. & ANJASMARA AJI G.",
    89: "NOFIANITA",
    90: "ARIEF SETYAWAN",
    91: "APRILIA WIPA",
    92: "DEA ZHAFARINA E.P.",
    93: "NUR CAHYANI P.",
    94: "YOVAN DWI PAMUNGKAS",
    95: "DIAN KUSUMA W.",
    96: "GALIH PAMUNGKAS",
    97: "YOHAN EZKA",
    98: "REZA OCTAVIO CHILDADDY",
    99: "HESTI LIA",
    100: "TIARA ISMI RIDARINI",
    105: "NITYA DEBORA",
    107: "RIANDALIS",
    109: "MBA NIRA",
    110: "TRI WIBAWAN",
    111: "MAHFUD RISKIAWAN",
    113: "RIRIN PRASUMININGRUM, S.Si,Apt",
    114: "DEWI SULISTYORINI, S.Farm, Apt.",
    115: "NUR RIVIA MELYANA, S.Farm., Apt.",
    116: "YULIS TRINOVITAWATI , S.Farm. Apt, M.Clin.Pharm",
    117: "SUMARNI, S.Farm,Apt",
    118: "JONED SAVIGNY, S.Farm, Apt",
    119: "SEPTIN PUTRI ABRIYANTI, S.Farm., Apt.",
    120: "LIANA KARTIKA SARI, S.Farm., Apt",
    121: "NINIK RISA WIDYAWATI, S.Farm., Apt",
    122: "KARTIKA, S.Farm., Apt.",
    123: "PURWANTI KRISHARYUNI, A.Md.Farm",
    124: "JOELI PANTJAWATI, A.Md.Farm",
    125: "INDAH KUNARTI, A.Md.Farm",
    126: "SUWARTI, A.Md.Farm",
    127: "DYAN SULISTYANINGRUM, A.Md.Farm",
    128: "ERNA STYANINGSIH HASTUTI, A.Md.Farm",
    129: "REKNOWATI, A.Md.F",
    130: "ANA YULIANINGSIH, A.Md.Farm",
    131: "NELLY FITRIANA, A.Md.Farm",
    132: "SRI ANITA, A.Md.Farm",
    133: "SRI WAHYUNINGTYAS, A.Md.Farm.",
    134: "KIKI YUNI RAHMAWATI, A.Md.Farm",
    135: "LILIS WAHYUNI, A.Md.F",
    136: "WAHYU SULISTYO",
    137: "DANIEL NUGROHO, A.Md.Farm",
    138: "ZAENAL MUSTHOFA, A.Md.Farm.",
    139: "LADZATUL IN'AM, A.Md.Farm",
    140: "DINDA MAHARANI PUTRI BAHKTYANA, A.Md.Farm.",
    141: "FENNY SUMARNI,  A.Md.Farm",
    142: "RISKY BUDI WIDYOWATI, A.Md.Farm.",
    143: "KUSLIKAH",
    144: "TEGUH ARIEF RIYADI, S.Farm",
    145: "WENING WIJAYANTI, SE",
    146: "ITA RAHAYU ADIANSARI",
    147: "ULTHA  ANIS PRATIWI, A.Md.Kes.",
    148: "DWI PUTRI HANDAYANI, SE",
    149: "INDI AMANDA PUTRI",
    150: "ENDANG SRI WAHYUNI",
    151: "SUEB",
    152: "MURWATI, S.M.",
    153: "SRIYONO",
    154: "ENY SUPRIATI",
    155: "TEGUH DWI PURWANTO",
    156: "RONI MUSTOFA",
    161: "ANANG FUAD, S.Farm, Apt.",
    162: "ARI SADEWO",
    163: "WAHYU ADI PRATITIS, SH",
    165: "TYAS KUSUMA WARDANI, A.Md.Farm",
    167: "ALEX KUSNADI",
    168: "Indri Sri Wahyuliani, A.Md.Keb",
    171: "MUSTIKOWATI, S.Tr.A.K",
    173: "HENI TRI AFRILIA, SE",
    177: "DAVID APRILIANTO SAPUTRA, SM",
    178: "ABDUL AZIS",
    179: "SULISTYAWATI, S.E.",
    182: "MAS DWI CS",
    185: "MARYATI, S.Farm, Apt.",
    187: "LELI DINI R, A.Md.Farm",
    189: "FEVI FITRIAN NINGSIH, A.Md.Farm",
    190: "AISHA RATNA N, A.Md.Farm",
    191: "DIOLA MAHESA OKTAVIAN PRATAMA, A.Md.Farm",
    192: "ANGGUN CAHYA MERTYANA, S.Farm, Apt.",
    193: "ROVIQ PRASETYO, S.Farm, Apt.",
    194: "IFA KAYANA, A.Md.Farm",
    196: "UMI THOHIROH, A.Md.Farm",
    197: "SAPTRIANA, S.Farm, Apt.",
    198: "FEBRINA INDAH SETYANI",
    200: "DWITA SYAFIRANINGTYAS",
    202: "FITRIA, S.Farm, Apt.",
    206: "FARIZ",
    208: "Abibah Dzurotun Nafi'Ah, A.Md.Keb",
    210: "ERIKA MARTHA WINONA",
    211: "DEKA DASA A.U.",
    212: "ZAENAL ARDI WINATA",
    213: "KRISTYAN RIZKI PUTRI",
    214: "ARYA KUSUMA",
    216: "BAGUS MAULANA IRSYAD",
    217: "VANDA KUSUMA PUTRI",
}

ASSUME: dict[int, str] = {
    79: "ejaan Estika -> Estieka (xlsx)",
    88: "Ingti & Ajik = INGTI BINOVA A. & ANJASMARA AJI G.",
    110: "Wawan TW = TRI WIBAWAN",
    111: "Mafud = MAHFUD RISKIAWAN",
    127: "Mba Dian = DYAN SULISTYANINGRUM",
    136: "Wahyu (Sd 4) = WAHYU SULISTYO",
    142: "Riski (Farmasi) = RISKY BUDI WIDYOWATI",
    144: "Mas Teguh (Om T) = TEGUH ARIEF RIYADI",
    146: "Mba Ita = ITA RAHAYU ADIANSARI",
    147: "Anis = ULTHA ANIS PRATIWI",
    148: "Putri = DWI PUTRI HANDAYANI, SE",
    149: "Indi = INDI AMANDA PUTRI",
    150: "Mba Endang = ENDANG SRI WAHYUNI",
    155: "Mas Teguh (capcin) = TEGUH DWI PURWANTO",
    165: "Mba Tyas RM = TYAS KUSUMA WARDANI",
    171: "Bu Tiko (Lab) = MUSTIKOWATI",
    178: "Mas Aziz UP = ABDUL AZIS",
    179: "Mba Lis UP = SULISTYAWATI",
    193: "Mas Rofiq = ROVIQ PRASETYO",
    197: "Mba Nana Saptriana = SAPTRIANA",
    198: "Dek Febri (Admin) = FEBRINA INDAH SETYANI",
    202: "Mba Fitri (ex Apotek) = FITRIA S.Farm Apt (bukan Fitri Tepoz)",
    216: "Bagus M = BAGUS MAULANA IRSYAD",
}

INFER_SUB = {
    "STIFAR": "STIFAR",
    "SMK Farmasi": "STIFAR",
    "Farmasi": "INSTALASI FARMASI",
    "Sd 4": "SD",
    "SMP 3": "SMP",
    "PSI": "Perum",
    "Juwana": "Perum",
    "RSU": "RS Other",
    "Gudang Farmasi": "INSTALASI FARMASI",
    "Trangkil": "EX RS",
    "Kutoharjo": "EX RS",
    "Pati": "EX RS",
    "Puri": "EX RS",
    "Batangan": "EX RS",
    "Pucakwangi": "EX RS",
    "Kayen": "EX RS",
    "Semarang": "EX RS",
    "Gunungwungkal": "EX RS",
    "Sidokerto": "RS Other",
    "Winong": "RS Other",
    "Jakenan": "EX RS",
}

DEGREE_KEEP = {
    "a.md.farm",
    "a.md.farm.",
    "a.md.f",
    "a.md.keb",
    "a.md.kes.",
    "a.md.kes",
    "s.farm",
    "s.farm.",
    "apt",
    "apt.",
    "s.si,apt",
    "s.si",
    "s.e.",
    "se",
    "sm",
    "sh",
    "skm",
    "s.m.",
    "s.tr.a.k",
    "m.clin.pharm",
}


def to_title(name: str) -> str:
    def fix_token(tok: str) -> str:
        if not tok:
            return tok
        low = tok.lower()
        if low in DEGREE_KEEP:
            return tok  # keep source casing for degrees
        if "'" in tok:
            return "'".join(
                (b[:1].upper() + b[1:].lower()) if b else b for b in tok.split("'")
            )
        if tok.isalpha():
            return tok[:1].upper() + tok[1:].lower()
        if re.fullmatch(r"[A-Za-z]\.", tok):
            return tok.upper()
        return tok

    bits: list[str] = []
    for part in re.split(r"(\s+|[,&])", name):
        if part in {"", " ", ",", "&"} or part.isspace():
            bits.append(part)
            continue
        # keep dotted initials like G.P / A.U.
        if re.fullmatch(r"[A-Za-z](?:\.[A-Za-z])+\.?", part):
            bits.append(part.upper())
            continue
        # degree-like token after comma often has dots
        if any(ch.isdigit() for ch in part):
            bits.append(part)
            continue
        if "." in part and len(part) <= 20:
            # likely degree fragment
            bits.append(part)
            continue
        bits.append(fix_token(part))
    return re.sub(r"\s+", " ", "".join(bits)).strip()


def sql_str(value: str | None) -> str:
    if value is None:
        return "NULL"
    escaped = value.replace("\\", "\\\\").replace("'", "\\'")
    return f"'{escaped}'"


def parse_invitations(sql_text: str) -> list[dict]:
    rows: list[dict] = []
    for line in sql_text.splitlines():
        if "INSERT INTO `invitations` VALUES" not in line:
            continue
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

        rows.append(
            {
                "id": int(parts[0]),
                "name": unq(parts[1]),
                "category": unq(parts[2]),
                "phone": unq(parts[3]),
                "address": unq(parts[4]),
                "created": unq(parts[5]),
                "updated": unq(parts[6]),
            }
        )
    return rows


def load_xlsx() -> list[dict]:
    wb = openpyxl.load_workbook(XLSX_PATH, data_only=True)
    ws = wb["Sheet1"]
    out: list[dict] = []
    for row in ws.iter_rows(values_only=True):
        if not isinstance(row[0], (int, float)) or not row[1]:
            continue
        out.append(
            {
                "nama": str(row[1]).strip(),
                "alamat": str(row[2]).strip() if row[2] else None,
                "sub": str(row[3]).strip() if row[3] else None,
            }
        )
    return out


def find_xlsx(rows: list[dict], key: str) -> dict:
    for r in rows:
        if r["nama"] == key:
            return r
        if r["nama"].upper().replace("  ", " ") == key.upper().replace("  ", " "):
            return r
    raise KeyError(key)


def main() -> None:
    sql_text = SQL_PATH.read_text(encoding="utf-8")
    invitations = parse_invitations(sql_text)
    xlsx_rows = load_xlsx()
    xlsx_by_name = {r["nama"]: r for r in xlsx_rows}

    remapped: list[dict] = []
    assumptions: list[str] = []
    used_xlsx: set[str] = set()

    for inv in invitations:
        row = dict(inv)
        row["sub_category"] = None
        row["assumption"] = None

        if inv["category"] != "merdika":
            remapped.append(row)
            continue

        if inv["id"] in MANUAL:
            xr = find_xlsx(xlsx_rows, MANUAL[inv["id"]])
            used_xlsx.add(xr["nama"])
            row["name"] = to_title(xr["nama"])
            row["address"] = xr["alamat"]
            row["sub_category"] = xr["sub"]
            if inv["id"] in ASSUME:
                row["assumption"] = ASSUME[inv["id"]]
                assumptions.append(
                    f"-- ASUMSI id={inv['id']}: DB '{inv['name']}' -> '{row['name']}' | {ASSUME[inv['id']]}"
                )
        else:
            addr = (inv["address"] or "").strip()
            row["sub_category"] = INFER_SUB.get(addr)
            note = (
                f"tidak ada di xlsx; sub diinfer dari address lama '{addr or '-'}'"
            )
            row["assumption"] = note
            assumptions.append(
                f"-- ASUMSI id={inv['id']}: tetap '{inv['name']}' | {note} | sub={row['sub_category']}"
            )

        remapped.append(row)

    unused_xlsx = [r for r in xlsx_rows if r["nama"] not in used_xlsx]

    lines: list[str] = []
    lines.append("-- Remap invitations kategori merdika + kolom sub_category")
    lines.append("-- Sumber: docs/mapping/undangan-mapping.xlsx")
    lines.append("-- Baris berlabel ASUMSI perlu dicek manual.")
    lines.append("")
    lines.append("ALTER TABLE `invitations`")
    lines.append(
        "  ADD COLUMN `sub_category` varchar(40) NULL DEFAULT NULL AFTER `category`;"
    )
    lines.append("")
    lines.append("-- Catatan asumsi:")
    lines.extend(assumptions)
    lines.append("")
    if unused_xlsx:
        lines.append("-- Nama di xlsx yang belum terpasang ke baris DB (perlu INSERT baru / cek):")
        for r in unused_xlsx:
            lines.append(f"--   {r['nama']} | {r['sub']} | {r['alamat']}")
        lines.append("")

    lines.append("DELETE FROM `invitations`;")
    lines.append("")

    for row in remapped:
        comment = ""
        if row.get("assumption"):
            comment = f" -- ASUMSI: {row['assumption']}"
        values = ", ".join(
            [
                str(row["id"]),
                sql_str(row["name"]),
                sql_str(row["category"]),
                sql_str(row["sub_category"]),
                sql_str(row["phone"]),
                sql_str(row["address"]),
                sql_str(row["created"]),
                sql_str(row["updated"]),
            ]
        )
        lines.append(f"INSERT INTO `invitations` VALUES ({values});{comment}")

    OUT_PATH.write_text("\n".join(lines) + "\n", encoding="utf-8")

    # Patch rabi.sql: schema + inserts
    patched = sql_text
    old_create = """CREATE TABLE `invitations`  (
  `id` bigint UNSIGNED NOT NULL AUTO_INCREMENT,
  `name` varchar(150) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `category` varchar(16) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `phone` varchar(40) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL,
  `address` text CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL,
  `created_at` datetime(6) NULL DEFAULT NULL,
  `updated_at` datetime(6) NULL DEFAULT NULL,
  PRIMARY KEY (`id`) USING BTREE,
  INDEX `invitations_category_id_index`(`category` ASC, `id` ASC) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 218 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci ROW_FORMAT = Dynamic;"""

    new_create = """CREATE TABLE `invitations`  (
  `id` bigint UNSIGNED NOT NULL AUTO_INCREMENT,
  `name` varchar(150) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `category` varchar(16) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `sub_category` varchar(40) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL,
  `phone` varchar(40) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL,
  `address` text CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL,
  `created_at` datetime(6) NULL DEFAULT NULL,
  `updated_at` datetime(6) NULL DEFAULT NULL,
  PRIMARY KEY (`id`) USING BTREE,
  INDEX `invitations_category_id_index`(`category` ASC, `id` ASC) USING BTREE,
  INDEX `invitations_sub_category_id_index`(`sub_category` ASC, `id` ASC) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 218 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci ROW_FORMAT = Dynamic;"""

    if old_create not in patched:
        raise SystemExit("CREATE TABLE invitations block not found")
    patched = patched.replace(old_create, new_create)

    # Replace records section
    start = patched.index("-- Records of invitations")
    end = patched.index("-- ----------------------------\n-- Table structure for job_batch_jobs")
    insert_lines = [
        "-- Records of invitations",
        "-- ----------------------------",
    ]
    for row in remapped:
        values = ", ".join(
            [
                str(row["id"]),
                sql_str(row["name"]),
                sql_str(row["category"]),
                sql_str(row["sub_category"]),
                sql_str(row["phone"]),
                sql_str(row["address"]),
                sql_str(row["created"]),
                sql_str(row["updated"]),
            ]
        )
        insert_lines.append(f"INSERT INTO `invitations` VALUES ({values});")
    insert_lines.append("")
    patched = patched[:start] + "\n".join(insert_lines) + "\n" + patched[end:]

    SQL_PATH.write_text(patched, encoding="utf-8")

    print(f"Wrote {OUT_PATH}")
    print(f"Patched {SQL_PATH}")
    print(f"xlsx used {len(used_xlsx)}/{len(xlsx_rows)}")
    print(f"assumptions {len(assumptions)}")
    print("unused xlsx:")
    for r in unused_xlsx:
        print(f"  {r['nama']} | {r['sub']}")
    print("unmapped merdika (kept DB name):")
    for row in remapped:
        if row["category"] == "merdika" and row["id"] not in MANUAL:
            print(f"  id={row['id']} {row['name']} sub={row['sub_category']}")


if __name__ == "__main__":
    main()
