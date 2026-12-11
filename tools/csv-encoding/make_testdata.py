"""Writes the sample files in testdata/ used by test.mjs and test_browser.py.
Run: python tools/csv-encoding/make_testdata.py"""
import pathlib

D = pathlib.Path(__file__).resolve().parent / "testdata"
D.mkdir(exist_ok=True)
ko = "이름,부서,금액,메모\r\n홍길동,영업팀,\"1,200,000\",연말정산 서류\r\n김똠햏,총무팀,35000,\"쉼표, 따옴표\"\"\"\r\n"
ja = "氏名,フリガナ,住所,備考\r\n山田太郎,ﾔﾏﾀﾞﾀﾛｳ,東京都港区～1-2-3,①㈱テスト\r\n佐藤花子,サトウハナコ,大阪府,髙橋﨑\r\n"
en = "name,city,note\r\nJosé Álvarez,São Paulo,café “déjà vu” – 5€\r\nZoë Müller,Köln,naïve\r\n"
files = {
    "ko_cp949.csv": ko.encode("cp949"),
    "ko_utf8.csv": ko.encode("utf-8"),
    "ko_utf8bom.csv": b"\xef\xbb\xbf" + ko.encode("utf-8"),
    "ko_utf16le_bom.txt": b"\xff\xfe" + ko.replace(",", "\t").encode("utf-16-le"),
    "ko_utf16le_nobom.txt": ko.replace(",", "\t").encode("utf-16-le"),
    "ja_sjis.csv": ja.encode("cp932"),
    "ja_eucjp.csv": ja.replace("～", "〜").replace("①㈱", "").replace("髙﨑", "").replace("髙橋﨑", "高橋").encode("euc_jp"),
    "ja_utf8.csv": ja.encode("utf-8"),
    "en_cp1252.csv": en.encode("cp1252"),
    "ascii.csv": b"id,name\r\n1,abc\r\n",
    "empty.csv": b"",
    "short_ko_cp949.csv": "가격\n".encode("cp949"),
    "short_ja_sjis.csv": "テスト\n".encode("cp932"),
    "emoji_utf8.csv": "이름,메모\n민수,생일 🎂 축하\n유나,👍\n".encode("utf-8"),
}
for k, v in files.items():
    (D / k).write_bytes(v)
print("wrote", len(files), "files")
