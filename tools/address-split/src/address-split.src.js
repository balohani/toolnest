/*!
 * ToolNest Address Split v1.0.0 - MIT License
 * https://github.com/balohani/toolnest/tree/main/tools/address-split
 *
 * Splits addresses in an Excel/CSV column (or pasted text) into separate columns:
 *   - Korea:  시도 / 시군구 / 읍면동 / 도로명 / 번지·건물번호 / 상세주소 (+ 우편번호)
 *   - Japan:  都道府県 / 市区町村 / 町域 / 番地 / 建物名 (+ 郵便番号)
 *   - US:     Street / Line 2 / City / State / ZIP
 * Fills in a missing 시도 / 都道府県 when the city name belongs to only one of them.
 * The new columns are added at the right end of the sheet; everything else in the file stays as it was.
 * Runs entirely in the browser: files are never uploaded.
 *
 * Japanese municipality names: 「国土数値情報（行政区域データ）」（国土交通省）を加工して作成.
 *
 * Embed:
 *   <div id="toolnest-address-split" data-lang="ko"></div>   (data-hide-title="1" hides the built-in title)
 *   <script src="https://cdn.jsdelivr.net/gh/balohani/toolnest@<SHA>/tools/address-split/address-split.js"></script>
 * ExcelJS is loaded from the same folder (vendor/exceljs.min.js) when a file is opened or saved.
 */
(function () {
  "use strict";
  var VERSION = "1.0.0";
  var PREVIEW_ROWS = 8;

  // ------------------------------------------------------------------ i18n
  var T = {
    ko: {
      title: "주소 나누기 (시도 · 시군구 · 상세주소 분리)",
      tab_file: "엑셀·CSV 파일",
      tab_paste: "주소 붙여넣기",
      drop: "주소가 들어 있는 엑셀 또는 CSV 파일을 끌어다 놓거나",
      pick: "파일 선택",
      loading: "파일을 읽는 중…",
      loaded: "{name} · 시트 {sheets}개",
      encoding: "인코딩 ",
      sheet: "시트",
      header_row: "머리글(제목 줄) 행 번호 (없으면 0)",
      column: "주소가 있는 열",
      paste_ph: "주소를 한 줄에 하나씩 붙여 넣으세요.\n예) 서울특별시 강남구 테헤란로 152, 10층\n예) 경기 수원시 영통구 매탄동 123-4",
      country: "주소 형식",
      c_auto: "자동 판단",
      c_kr: "한국 주소",
      c_jp: "일본 주소",
      c_us: "미국 주소",
      style: "시도 표기 방식",
      s_full: "정식 이름 (서울특별시, 경기도)",
      s_short: "짧게 (서울, 경기)",
      s_orig: "적힌 그대로",
      cols: "추가할 열",
      out: "파일 형식",
      o_xlsx: "엑셀 (.xlsx, 원래 시트 끝에 열 추가)",
      o_csv: "CSV (UTF-8, 엑셀에서 한글 안 깨짐)",
      run: "주소 나누기",
      running: "나누는 중…",
      download: "결과 파일 다운로드",
      copy: "결과 복사 (엑셀에 붙여넣기용)",
      copied: "복사했습니다. 엑셀에서 Ctrl+V로 붙여 넣으세요.",
      save_xlsx: "엑셀 파일로 저장",
      summary: "전체 {n}건 · 바로 인식 {ok}건 · 시도 추정 {inf}건 · 확인 필요 {bad}건",
      by_region: "지역별 개수(상위 10): ",
      preview: "미리보기 (앞 {n}건)",
      need_file: "먼저 파일을 선택해 주세요. (.xlsx .xlsm .csv .tsv)",
      need_text: "나눌 주소를 붙여 넣어 주세요.",
      xls: "옛날 .xls 파일은 엑셀에서 .xlsx로 다시 저장한 뒤 넣어 주세요.",
      unsupported: "지원하지 않는 형식입니다: ",
      no_rows: "선택한 열에 주소가 없습니다. 열과 머리글 행 번호를 확인해 주세요.",
      note: "새 열은 시트 맨 오른쪽에 붙습니다. 원래 데이터와 서식은 그대로 둡니다. 결과의 '확인' 열에 표시가 있는 줄은 직접 한번 봐 주세요. 주소를 규칙으로 나누는 것이라 틀릴 수 있습니다.",
      privacy: "파일과 주소는 이 브라우저 안에서만 처리합니다. 서버로 보내지 않습니다.",
      error: "오류가 났습니다: ",
      st_inf: "시도 추정",
      st_part: "일부만 인식",
      st_fail: "인식 못함",
      original: "원래 주소",
      suffix: "_주소분리"
    },
    en: {
      title: "Address Splitter (Street · City · State · ZIP)",
      tab_file: "Excel / CSV file",
      tab_paste: "Paste addresses",
      drop: "Drop an Excel or CSV file with addresses here, or",
      pick: "Choose file",
      loading: "Reading the file…",
      loaded: "{name} · {sheets} sheet(s)",
      encoding: "encoding ",
      sheet: "Sheet",
      header_row: "Header row number (0 if none)",
      column: "Address column",
      paste_ph: "Paste one address per line.\ne.g. 350 5th Ave, Suite 3000, New York, NY 10118\ne.g. 1600 Amphitheatre Pkwy Mountain View CA 94043",
      country: "Address format",
      c_auto: "Detect automatically",
      c_kr: "Korea",
      c_jp: "Japan",
      c_us: "United States",
      style: "State / region names",
      s_full: "Full name (California)",
      s_short: "Short (CA)",
      s_orig: "As written",
      cols: "Columns to add",
      out: "File type",
      o_xlsx: "Excel (.xlsx, columns added to the end of your sheet)",
      o_csv: "CSV (UTF-8)",
      run: "Split addresses",
      running: "Splitting…",
      download: "Download result",
      copy: "Copy result (paste into Excel or Sheets)",
      copied: "Copied. Paste it into Excel or Google Sheets with Ctrl+V.",
      save_xlsx: "Save as Excel file",
      summary: "{n} addresses · {ok} split cleanly · {inf} with a guessed region · {bad} to check",
      by_region: "Count by state/region (top 10): ",
      preview: "Preview (first {n})",
      need_file: "Choose a file first (.xlsx .xlsm .csv .tsv).",
      need_text: "Paste some addresses first.",
      xls: "Old .xls files: open them in Excel and save as .xlsx first.",
      unsupported: "This file type is not supported: ",
      no_rows: "No addresses found in that column. Check the column and the header row number.",
      note: "The new columns go to the right end of the sheet, and your original data and formatting stay as they are. Rows marked in the Check column are worth a quick look: the split follows rules, so odd addresses can come out wrong.",
      privacy: "Your file and addresses are processed only in this browser. Nothing is uploaded.",
      error: "Something went wrong: ",
      st_inf: "Region guessed",
      st_part: "Partly split",
      st_fail: "Not recognized",
      original: "Original address",
      suffix: "_split"
    },
    ja: {
      title: "住所分割ツール(都道府県・市区町村・番地・建物名)",
      tab_file: "Excel・CSVファイル",
      tab_paste: "住所を貼り付け",
      drop: "住所が入ったExcelまたはCSVファイルをドラッグするか",
      pick: "ファイルを選択",
      loading: "ファイルを読み込み中…",
      loaded: "{name} ・ シート{sheets}枚",
      encoding: "文字コード ",
      sheet: "シート",
      header_row: "見出し行の番号(見出しがなければ0)",
      column: "住所の列",
      paste_ph: "住所を1行に1件ずつ貼り付けてください。\n例)〒100-0005 東京都千代田区丸の内1-9-1 グラントウキョウノースタワー5F\n例)大阪市北区梅田3丁目1番1号",
      country: "住所の形式",
      c_auto: "自動判定",
      c_kr: "韓国の住所",
      c_jp: "日本の住所",
      c_us: "アメリカの住所",
      style: "都道府県の表記",
      s_full: "正式名(東京都、大阪府)",
      s_short: "短く(東京、大阪)",
      s_orig: "書かれたまま",
      cols: "追加する列",
      out: "ファイル形式",
      o_xlsx: "Excel(.xlsx、元のシートの右端に列を追加)",
      o_csv: "CSV(UTF-8 BOM付き、Excelで文字化けしない)",
      run: "住所を分割する",
      running: "分割中…",
      download: "結果をダウンロード",
      copy: "結果をコピー(Excelに貼り付け用)",
      copied: "コピーしました。ExcelでCtrl+Vで貼り付けてください。",
      save_xlsx: "Excelファイルで保存",
      summary: "全{n}件 ・ そのまま分割 {ok}件 ・ 都道府県を補完 {inf}件 ・ 要確認 {bad}件",
      by_region: "都道府県別の件数(上位10): ",
      preview: "プレビュー(先頭{n}件)",
      need_file: "先にファイルを選んでください。(.xlsx .xlsm .csv .tsv)",
      need_text: "分割する住所を貼り付けてください。",
      xls: "古い.xls形式は、Excelで.xlsxとして保存し直してから入れてください。",
      unsupported: "対応していない形式です: ",
      no_rows: "選んだ列に住所がありません。列と見出し行の番号を確かめてください。",
      note: "新しい列はシートの右端に追加し、元のデータや書式には手を加えません。「確認」列に印が付いた行は目で確かめてください。決まったルールで分けているため、変わった書き方の住所は正しく分かれないことがあります。",
      privacy: "ファイルと住所はこのブラウザの中だけで処理します。サーバーには送りません。",
      error: "エラーが発生しました: ",
      st_inf: "都道府県を補完",
      st_part: "一部のみ分割",
      st_fail: "分割できず",
      original: "元の住所",
      suffix: "_住所分割"
    }
  };

  // Column headers per address format, in each UI language.
  var COLS = {
    kr: ["postal", "region", "city", "town", "road", "number", "detail", "check"],
    jp: ["postal", "region", "city", "town", "number", "building", "check"],
    us: ["street", "line2", "city", "region", "postal", "check"]
  };
  var COL_LABEL = {
    ko: {
      kr: { postal: "우편번호", region: "시도", city: "시군구", town: "읍면동", road: "도로명", number: "번지·건물번호", detail: "상세주소", check: "확인" },
      jp: { postal: "우편번호", region: "도도부현", city: "시구정촌", town: "동네(町域)", number: "번지", building: "건물명", check: "확인" },
      us: { street: "도로 주소", line2: "호수(Apt·Suite)", city: "도시", region: "주(State)", postal: "ZIP", check: "확인" }
    },
    en: {
      kr: { postal: "Postal code", region: "Province/City (si-do)", city: "District (si-gun-gu)", town: "Town (eup-myeon-dong)", road: "Road name", number: "Number", detail: "Detail", check: "Check" },
      jp: { postal: "Postal code", region: "Prefecture", city: "Municipality", town: "Town", number: "Block number", building: "Building", check: "Check" },
      us: { street: "Street", line2: "Line 2 (Apt/Suite)", city: "City", region: "State", postal: "ZIP", check: "Check" }
    },
    ja: {
      kr: { postal: "郵便番号", region: "市道(시도)", city: "市郡区(시군구)", town: "邑面洞(읍면동)", road: "道路名", number: "番地・建物番号", detail: "詳細住所", check: "確認" },
      jp: { postal: "郵便番号", region: "都道府県", city: "市区町村", town: "町域", number: "番地", building: "建物名", check: "確認" },
      us: { street: "番地・通り", line2: "部屋番号(Apt・Suite)", city: "市", region: "州", postal: "ZIP", check: "確認" }
    }
  };

  // ------------------------------------------------------------------ helpers
  function isBlank(v) { return v === null || v === undefined || (typeof v === "string" && v.trim() === ""); }
  function userError(m) { var e = new Error(m); e.user = true; return e; }
  function pad(n, w) { var s = String(n); while (s.length < w) s = "0" + s; return s; }
  function colLetter(n) {
    var s = "";
    while (n > 0) { var m = (n - 1) % 26; s = String.fromCharCode(65 + m) + s; n = Math.floor((n - 1) / 26); }
    return s;
  }
  function clean(s) { return String(s).normalize("NFC").replace(/[\r\n\t ]+/g, " ").replace(/ {2,}/g, " ").trim(); }

  // ================================================================== KOREA
  // [official name, short name, accepted spellings...]
  var KR_SIDO = [
    ["서울특별시", "서울", "서울", "서울시", "서울특별시"],
    ["부산광역시", "부산", "부산", "부산시", "부산광역시"],
    ["대구광역시", "대구", "대구", "대구시", "대구광역시"],
    ["인천광역시", "인천", "인천", "인천시", "인천광역시"],
    ["광주광역시", "광주", "광주", "광주광역시"],
    ["대전광역시", "대전", "대전", "대전시", "대전광역시"],
    ["울산광역시", "울산", "울산", "울산시", "울산광역시"],
    ["세종특별자치시", "세종", "세종", "세종시", "세종특별시", "세종특별자치시"],
    ["경기도", "경기", "경기", "경기도"],
    ["강원특별자치도", "강원", "강원", "강원도", "강원특별자치도"],
    ["충청북도", "충북", "충북", "충청북도"],
    ["충청남도", "충남", "충남", "충청남도"],
    ["전북특별자치도", "전북", "전북", "전라북도", "전북특별자치도"],
    ["전라남도", "전남", "전남", "전라남도"],
    ["경상북도", "경북", "경북", "경상북도"],
    ["경상남도", "경남", "경남", "경상남도"],
    ["제주특별자치도", "제주", "제주", "제주도", "제주특별자치도"]
  ];
  // si-gun-gu of each si-do (current names plus a few recent renames), used to fill in a missing si-do
  var KR_SGG = {
    "서울특별시": "종로구 중구 용산구 성동구 광진구 동대문구 중랑구 성북구 강북구 도봉구 노원구 은평구 서대문구 마포구 양천구 강서구 구로구 금천구 영등포구 동작구 관악구 서초구 강남구 송파구 강동구",
    "부산광역시": "중구 서구 동구 영도구 부산진구 동래구 남구 북구 해운대구 사하구 금정구 강서구 연제구 수영구 사상구 기장군",
    "대구광역시": "중구 동구 서구 남구 북구 수성구 달서구 달성군 군위군",
    "인천광역시": "중구 동구 미추홀구 연수구 남동구 부평구 계양구 서구 강화군 옹진군 제물포구 영종구 검단구",
    "광주광역시": "동구 서구 남구 북구 광산구",
    "대전광역시": "동구 중구 서구 유성구 대덕구",
    "울산광역시": "중구 남구 동구 북구 울주군",
    "세종특별자치시": "",
    "경기도": "수원시 성남시 의정부시 안양시 부천시 광명시 평택시 동두천시 안산시 고양시 과천시 구리시 남양주시 오산시 시흥시 군포시 의왕시 하남시 용인시 파주시 이천시 안성시 김포시 화성시 광주시 양주시 포천시 여주시 연천군 가평군 양평군",
    "강원특별자치도": "춘천시 원주시 강릉시 동해시 태백시 속초시 삼척시 홍천군 횡성군 영월군 평창군 정선군 철원군 화천군 양구군 인제군 고성군 양양군",
    "충청북도": "청주시 충주시 제천시 보은군 옥천군 영동군 증평군 진천군 괴산군 음성군 단양군",
    "충청남도": "천안시 공주시 보령시 아산시 서산시 논산시 계룡시 당진시 금산군 부여군 서천군 청양군 홍성군 예산군 태안군",
    "전북특별자치도": "전주시 군산시 익산시 정읍시 남원시 김제시 완주군 진안군 무주군 장수군 임실군 순창군 고창군 부안군",
    "전라남도": "목포시 여수시 순천시 나주시 광양시 담양군 곡성군 구례군 고흥군 보성군 화순군 장흥군 강진군 해남군 영암군 무안군 함평군 영광군 장성군 완도군 진도군 신안군",
    "경상북도": "포항시 경주시 김천시 안동시 구미시 영주시 영천시 상주시 문경시 경산시 의성군 청송군 영양군 영덕군 청도군 고령군 성주군 칠곡군 예천군 봉화군 울진군 울릉군",
    "경상남도": "창원시 진주시 통영시 사천시 김해시 밀양시 거제시 양산시 의령군 함안군 창녕군 고성군 남해군 하동군 산청군 함양군 거창군 합천군",
    "제주특별자치도": "제주시 서귀포시"
  };
  var KR_ALIAS = {}, KR_INFO = {}, KR_OWNER = {};
  KR_SIDO.forEach(function (r) {
    KR_INFO[r[0]] = { full: r[0], short: r[1] };
    for (var i = 2; i < r.length; i++) KR_ALIAS[r[i]] = r[0];
  });
  Object.keys(KR_SGG).forEach(function (sido) {
    KR_SGG[sido].split(" ").forEach(function (n) {
      if (!n) return;
      if (KR_OWNER[n] === undefined) KR_OWNER[n] = sido;
      else if (KR_OWNER[n] !== sido) KR_OWNER[n] = null; // same name in two si-do: cannot guess
    });
  });
  var KR_ALIAS_KEYS = Object.keys(KR_ALIAS).sort(function (a, b) { return b.length - a.length; });
  var HANGUL = /[가-힣]/;
  var RE_SGG = /^[가-힣][가-힣0-9]*[시군구]$/;
  var RE_GU = /^[가-힣][가-힣0-9]*구$/;
  var RE_EUPMYEON = /^[가-힣][가-힣0-9.·]*[읍면]$/;
  var RE_RI = /^[가-힣][가-힣0-9]*리$/;
  var RE_DONG = /^[가-힣][가-힣0-9.·]*[동가]$/;
  var RE_ROAD = /^[가-힣0-9.·]*[가-힣][가-힣0-9.·]*(로|길)$/;
  var RE_BEONGIL = /^\d+번?길$/;
  var RE_NUM = /^(산\s?)?\d+(-\d+)?(번지)?,?$/;

  function parseKR(raw) {
    var s = clean(raw), out = { postal: "", region: "", city: "", town: "", road: "", number: "", detail: "" };
    var regionRaw = "", status = "ok";
    var m = s.match(/^[\[(]?\s*(\d{5}|\d{3}-\d{3})\s*[\])]?[\s,]*/);
    if (m && m[0].length < s.length) { out.postal = m[1]; s = s.slice(m[0].length); }
    s = s.replace(/^(대한민국|한국)\s+/, "");
    var tok = s.split(" "), i = 0;
    // a si-do glued to the next word: "서울시강남구"
    if (tok[0] && !KR_ALIAS[tok[0]]) {
      for (var k = 0; k < KR_ALIAS_KEYS.length; k++) {
        var a = KR_ALIAS_KEYS[k], rest = tok[0].slice(a.length);
        if (tok[0].indexOf(a) === 0 && rest && Object.prototype.hasOwnProperty.call(KR_OWNER, rest)) {
          tok.splice(0, 1, a, rest); break;
        }
      }
    }
    var sido = KR_ALIAS[tok[0]];
    if (!sido && tok[0] === "광주시" && tok[1] && /^(동구|서구|남구|북구|광산구)$/.test(tok[1])) sido = "광주광역시";
    if (sido) { regionRaw = tok[0]; i = 1; }
    if (sido !== "세종특별자치시" && tok[i] && RE_SGG.test(tok[i])) {
      out.city = tok[i]; i++;
      if (/시$/.test(out.city) && tok[i] && RE_GU.test(tok[i])) { out.city += " " + tok[i]; i++; }
      if (!sido) {
        var first = out.city.split(" ")[0], owner = KR_OWNER[first];
        if (owner) { sido = owner; status = "inf"; }
      }
    }
    if (tok[i] && RE_EUPMYEON.test(tok[i])) {
      out.town = tok[i]; i++;
      if (tok[i] && RE_RI.test(tok[i]) && !RE_ROAD.test(tok[i])) { out.town += " " + tok[i]; i++; }
    } else if (tok[i] && RE_DONG.test(tok[i]) && !RE_ROAD.test(tok[i])) {
      out.town = tok[i]; i++;
    }
    var glued = tok[i] && tok[i].match(/^([\uAC00-\uD7A3][\uAC00-\uD7A30-9.·]*(?:로|길))(\d+(?:-\d+)?,?)$/);
    if (glued) tok.splice(i, 1, glued[1], glued[2]); // "테헤란로152"
    if (tok[i] && RE_ROAD.test(tok[i]) && HANGUL.test(tok[i])) {
      out.road = tok[i]; i++;
      if (tok[i] && RE_BEONGIL.test(tok[i])) { out.road += " " + tok[i]; i++; }
    }
    if (tok[i] === "산" && tok[i + 1] && /^\d/.test(tok[i + 1])) { tok.splice(i, 2, "산" + tok[i + 1]); }
    if ((out.town || out.road) && tok[i] && RE_NUM.test(tok[i])) { out.number = tok[i].replace(/,$/, ""); i++; }
    out.detail = tok.slice(i).join(" ").replace(/^[,\s]+/, "");
    if (sido) out.region = sido;
    if (!sido && !out.city) status = "fail";
    else if (!sido || (!out.city && sido !== "세종특별자치시")) status = "part";
    return { f: out, status: status, regionKey: sido || "", regionRaw: regionRaw };
  }
  function krRegionText(r, style) {
    if (!r.regionKey) return "";
    if (style === "short") return KR_INFO[r.regionKey].short;
    if (style === "orig") return r.regionRaw || KR_INFO[r.regionKey].full;
    return KR_INFO[r.regionKey].full;
  }

  // ================================================================== JAPAN
  var JP_DATA = "@@JPDATA@@";
  var JP = null; // built on first use
  function jpBuild() {
    if (JP) return JP;
    JP = { prefs: [], byName: {} };
    JP_DATA.split("\n").forEach(function (line) {
      var eq = line.indexOf("="), pref = line.slice(0, eq), names = [];
      line.slice(eq + 1).split(";").forEach(function (g) {
        var b = g.indexOf("[");
        if (b < 0) { names.push({ n: g, full: g }); return; }
        var head = g.slice(0, b), kids = g.slice(b + 1, -1).split(",");
        var isGun = /郡$/.test(head);
        if (!isGun) names.push({ n: head, full: head });              // 政令市 without its ward
        kids.forEach(function (k) {
          names.push({ n: head + k, full: head + k });               // 横浜市中区 / 上川郡美瑛町
          if (isGun) names.push({ n: k, full: k, noGun: true });     // 郡 left out: 北海道美瑛町
        });
      });
      names.sort(function (a, b) { return b.n.length - a.n.length; });
      var short = /^(東京都|北海道)$/.test(pref) ? pref.slice(0, pref === "北海道" ? 3 : 2) : pref.replace(/[府県]$/, "");
      var p = { name: pref, short: short, names: names };
      JP.prefs.push(p); JP.byName[pref] = p;
    });
    return JP;
  }
  // Does `str` start with `name` at `pos`, ignoring spaces in `str`? Returns the end position or -1.
  function matchAt(str, pos, name) {
    var j = 0;
    while (pos < str.length && j < name.length) {
      var c = str.charAt(pos);
      if (c === " " || c === "　") { pos++; continue; }
      if (c !== name.charAt(j)) return -1;
      pos++; j++;
    }
    return j === name.length ? pos : -1;
  }
  function jpCity(s, pos, pref) {
    var list = pref.names;
    for (var i = 0; i < list.length; i++) {
      var e = matchAt(s, pos, list[i].n);
      if (e > 0) return { end: e, name: list[i].n, len: list[i].n.length };
    }
    return null;
  }
  var JP_NUM = "0-9０-９";
  var RE_JP_POSTAL = new RegExp("^[〒\\s]*([" + JP_NUM + "]{3})[-－‐−ー―]?([" + JP_NUM + "]{4})(?![" + JP_NUM + "])[\\s,、]*");
  var KANJI_NUM = "一二三四五六七八九十百千〇";
  var RE_SEP = /^(丁目|番地の|番地|番|号|地割|の|[-－‐−ー―‒–—])/;
  function jpTail(rest, out) {
    // 町域 = text before the first block number; 番地 = the run of numbers and separators; 建物名 = the rest
    var s = rest.replace(/^[\s　,、]+/, ""), i = 0, start = -1;
    var reNum = new RegExp("^[" + JP_NUM + "]+"), reKan = new RegExp("^[" + KANJI_NUM + "]+(?=丁目|番(?![町館街])|号)");
    while (i < s.length) {
      var sub = s.slice(i), m = sub.match(reNum) || sub.match(reKan);
      if (m) {
        var after = sub.slice(m[0].length);
        if (/^(条|線|地割|丁(?!目)|区(?!画))/.test(after)) { i += m[0].length + 1; continue; } // 北1条西 / 東3線 / 第10地割: part of the town name
        start = i; break;
      }
      i++;
    }
    if (start < 0) { out.town = s.trim(); return; }
    var j = start;
    for (;;) {
      var t = s.slice(j), mm = t.match(reNum) || t.match(new RegExp("^[" + KANJI_NUM + "]+(?=丁目|番(?![町館街])|号|の|[-－‐−ー])"));
      if (!mm) break;
      j += mm[0].length;
      var sp = s.slice(j).match(RE_SEP);
      if (!sp) break;
      // a dash right before a non-number is not part of the block number ("1-2-3ーメゾン" is rare; keep it simple)
      var nxt = s.slice(j + sp[0].length);
      if (/^[-－‐−ー―]/.test(sp[0]) && !nxt.match(reNum) && !new RegExp("^[" + KANJI_NUM + "]").test(nxt)) break;
      j += sp[0].length;
    }
    out.town = s.slice(0, start).replace(/[\s　]+$/, "");
    out.number = s.slice(start, j).replace(/[\s　]+$/, "");
    out.building = s.slice(j).replace(/^[\s　,、]+/, "");
  }
  function parseJP(raw) {
    var db = jpBuild(), s = clean(raw), out = { postal: "", region: "", city: "", town: "", number: "", building: "" };
    var status = "ok", pref = null, regionRaw = "";
    var m = s.match(RE_JP_POSTAL);
    if (m && m[0].length < s.length) {
      out.postal = (m[1] + "-" + m[2]).normalize("NFKC");
      s = s.slice(m[0].length);
    }
    s = s.replace(/^日本(国)?[\s　,、]*/, "");
    var pos = 0, i, e, c = null;
    for (i = 0; i < db.prefs.length && !pref; i++) {
      e = matchAt(s, 0, db.prefs[i].name);
      if (e > 0) { pref = db.prefs[i]; pos = e; regionRaw = pref.name; }
    }
    if (pref) c = jpCity(s, pos, pref);
    if (!pref) {
      // short form "東京 港区": accept only when a municipality of that prefecture follows
      for (i = 0; i < db.prefs.length && !pref; i++) {
        var p = db.prefs[i];
        if (p.short === p.name) continue;
        e = matchAt(s, 0, p.short);
        if (e > 0) { var cc = jpCity(s, e, p); if (cc) { pref = p; pos = e; c = cc; regionRaw = p.short; } }
      }
    }
    if (!pref) {
      // no prefecture: look the municipality up everywhere and keep it only if one prefecture has it
      var best = null, owners = {};
      db.prefs.forEach(function (p) {
        var cc = jpCity(s, 0, p);
        if (!cc) return;
        if (!best || cc.len > best.len) { best = cc; owners = {}; owners[p.name] = p; }
        else if (cc.len === best.len) owners[p.name] = p;
      });
      var keys = Object.keys(owners);
      if (best && keys.length === 1) { pref = owners[keys[0]]; c = best; pos = 0; status = "inf"; }
      else if (best) { c = best; pos = 0; status = "part"; }
    }
    if (c) {
      out.city = s.slice(pos, c.end).replace(/[\s　]/g, "");
      pos = c.end;
    } else if (pref) {
      var g = s.slice(pos).replace(/^[\s　]+/, "").match(/^([^\s　\d０-９]{1,5}?郡)?[^\s　\d０-９]{1,6}?[市区町村]/);
      if (g) { out.city = g[0]; pos = s.length - s.slice(pos).replace(/^[\s　]+/, "").length + g[0].length; }
      status = "part";
    }
    if (!pref && !c) {
      out.town = ""; status = "fail";
      return { f: out, status: status, regionKey: "", regionRaw: "", rest: s };
    }
    jpTail(s.slice(pos), out);
    out.region = pref ? pref.name : "";
    return { f: out, status: status, regionKey: pref ? pref.name : "", regionRaw: regionRaw };
  }
  function jpRegionText(r, style) {
    if (!r.regionKey) return "";
    var p = jpBuild().byName[r.regionKey];
    if (style === "short") return p.short;
    if (style === "orig") return r.regionRaw || p.name;
    return p.name;
  }

  // ================================================================== US
  var US_STATES = [
    ["AL", "Alabama"], ["AK", "Alaska"], ["AZ", "Arizona"], ["AR", "Arkansas"], ["CA", "California"], ["CO", "Colorado"],
    ["CT", "Connecticut"], ["DE", "Delaware"], ["DC", "District of Columbia"], ["FL", "Florida"], ["GA", "Georgia"],
    ["HI", "Hawaii"], ["ID", "Idaho"], ["IL", "Illinois"], ["IN", "Indiana"], ["IA", "Iowa"], ["KS", "Kansas"],
    ["KY", "Kentucky"], ["LA", "Louisiana"], ["ME", "Maine"], ["MD", "Maryland"], ["MA", "Massachusetts"],
    ["MI", "Michigan"], ["MN", "Minnesota"], ["MS", "Mississippi"], ["MO", "Missouri"], ["MT", "Montana"],
    ["NE", "Nebraska"], ["NV", "Nevada"], ["NH", "New Hampshire"], ["NJ", "New Jersey"], ["NM", "New Mexico"],
    ["NY", "New York"], ["NC", "North Carolina"], ["ND", "North Dakota"], ["OH", "Ohio"], ["OK", "Oklahoma"],
    ["OR", "Oregon"], ["PA", "Pennsylvania"], ["RI", "Rhode Island"], ["SC", "South Carolina"], ["SD", "South Dakota"],
    ["TN", "Tennessee"], ["TX", "Texas"], ["UT", "Utah"], ["VT", "Vermont"], ["VA", "Virginia"], ["WA", "Washington"],
    ["WV", "West Virginia"], ["WI", "Wisconsin"], ["WY", "Wyoming"], ["PR", "Puerto Rico"], ["GU", "Guam"],
    ["VI", "U.S. Virgin Islands"], ["AS", "American Samoa"], ["MP", "Northern Mariana Islands"],
    ["AA", "Armed Forces Americas"], ["AE", "Armed Forces Europe"], ["AP", "Armed Forces Pacific"]
  ];
  var US_CODE = {}, US_NAME = {};
  US_STATES.forEach(function (s) { US_CODE[s[0]] = s; US_NAME[s[1].toLowerCase()] = s; });
  US_NAME["washington dc"] = US_CODE.DC; US_NAME["washington d.c."] = US_CODE.DC; US_NAME["virgin islands"] = US_CODE.VI;
  var US_NAME_KEYS = Object.keys(US_NAME).sort(function (a, b) { return b.length - a.length; });
  var US_SUFFIX = ("st street ave avenue av rd road blvd boulevard dr drive ln lane ct court way pl place pkwy parkway hwy highway " +
    "cir circle ter terrace trl trail sq square loop pike row run path walk aly alley xing crossing plz plaza expy expressway " +
    "fwy freeway tpke turnpike ctr center cv cove pt point bnd bend crk creek grv grove hts heights holw hollow mnr manor " +
    "pass rdg ridge vw view vis vista byp bypass").split(" ");
  var US_SUFFIX_SET = {};
  US_SUFFIX.forEach(function (x) { US_SUFFIX_SET[x] = true; });
  var US_DIR = { n: 1, s: 1, e: 1, w: 1, ne: 1, nw: 1, se: 1, sw: 1, north: 1, south: 1, east: 1, west: 1 };
  var RE_US_UNIT = /(?:^|[\s,]+)((?:#\s*[\w-]+)|(?:(?:apt|apartment|suite|ste|unit|fl|floor|rm|room|bldg|building|dept|lot|spc|space|trlr)\.?\s*#?\s*[\w-]+))\s*$/i;

  function parseUS(raw) {
    var s = clean(raw).replace(/[,\s]*(u\.?s\.?a\.?|united states( of america)?|us)\s*$/i, "");
    var out = { street: "", line2: "", city: "", region: "", postal: "" }, status = "ok", st = null, regionRaw = "";
    var m = s.match(/[\s,]*\b(\d{5})(?:[-\s](\d{4}))?\s*$/);
    if (m && m.index > 0) { out.postal = m[1] + (m[2] ? "-" + m[2] : ""); s = s.slice(0, m.index); }
    var low = s.toLowerCase();
    for (var k = 0; k < US_NAME_KEYS.length && !st; k++) {
      var nm = US_NAME_KEYS[k];
      if (low.length > nm.length && low.slice(-nm.length) === nm && /[\s,]/.test(low.charAt(low.length - nm.length - 1))) {
        st = US_NAME[nm]; regionRaw = s.slice(-nm.length); s = s.slice(0, -nm.length);
      }
    }
    if (!st) {
      var c = s.match(/[\s,]+([A-Za-z]{2})\.?\s*$/);
      if (c && US_CODE[c[1].toUpperCase()] && (c[1] === c[1].toUpperCase() || /,\s*[A-Za-z]{2}\.?\s*$/.test(s))) {
        st = US_CODE[c[1].toUpperCase()]; regionRaw = c[1]; s = s.slice(0, c.index);
      }
    }
    s = s.replace(/[\s,]+$/, "");
    var parts = s.split(/\s*,\s*/).filter(function (p) { return p !== ""; });
    var street;
    if (parts.length >= 2 && (st || out.postal)) {
      out.city = parts.pop();
      street = parts.join(", ");
    } else {
      // no commas: the city starts after the last street-type word ("Ave", "St", ...) and any unit
      var w = s.split(" "), cut = -1;
      if (st || out.postal) {
        for (var i = w.length - 2; i >= 1; i--) {
          var x = w[i].toLowerCase().replace(/[.,]$/, "");
          if (US_SUFFIX_SET[x]) { cut = i; break; }
        }
      }
      if (cut >= 0) {
        var j = cut + 1;
        if (w[j] && US_DIR[w[j].toLowerCase().replace(/\.$/, "")] && j < w.length - 1) j++;
        var u = w.slice(j).join(" ").match(/^((?:#\s*[\w-]+)|(?:(?:apt|apartment|suite|ste|unit|fl|floor|rm|room|bldg|dept|lot)\.?\s*#?\s*[\w-]+))\s+/i);
        if (u) { j += u[1].split(/\s+/).length; }
        street = w.slice(0, j).join(" ");
        out.city = w.slice(j).join(" ");
      } else {
        street = s;
      }
    }
    var um = street.match(RE_US_UNIT);
    if (um && um.index > 0) { out.line2 = um[1]; street = street.slice(0, um.index); }
    out.street = street.replace(/[\s,]+$/, "");
    if (st) out.region = st[0];
    if (!st && !out.postal) status = "fail";
    else if (!st || !out.city) status = "part";
    return { f: out, status: status, regionKey: st ? st[0] : "", regionRaw: regionRaw };
  }
  function usRegionText(r, style) {
    if (!r.regionKey) return "";
    if (style === "full") return US_CODE[r.regionKey][1];
    if (style === "orig") return r.regionRaw || r.regionKey;
    return r.regionKey;
  }

  // ================================================================== common
  function detectCountry(texts) {
    var kr = 0, jp = 0, other = 0;
    texts.forEach(function (t) {
      if (/[가-힣]/.test(t)) kr++;
      else if (/[぀-ヿ一-鿿]/.test(t)) jp++;
      else if (/[A-Za-z]/.test(t)) other++;
    });
    if (kr >= jp && kr >= other && kr > 0) return "kr";
    if (jp >= other && jp > 0) return "jp";
    return "us";
  }
  // style: "full" | "short" | "orig". For US the default "short" means two-letter codes.
  function parseOne(text, country, style) {
    var r = country === "kr" ? parseKR(text) : country === "jp" ? parseJP(text) : parseUS(text);
    var region = country === "kr" ? krRegionText(r, style) : country === "jp" ? jpRegionText(r, style) : usRegionText(r, style);
    r.f.region = region;
    return r;
  }
  function splitMany(texts, opt) {
    var country = opt.country && opt.country !== "auto" ? opt.country : detectCountry(texts.filter(function (t) { return t; }).slice(0, 200));
    var style = opt.style || (country === "us" ? "short" : "full");
    var rows = [], hasPostal = false, counts = { ok: 0, inf: 0, part: 0, fail: 0, n: 0 }, regions = {};
    texts.forEach(function (t) {
      if (isBlank(t)) { rows.push(null); return; }
      var r = parseOne(String(t), country, style);
      if (r.f.postal && country !== "us") hasPostal = true;
      counts[r.status]++; counts.n++;
      if (r.f.region) regions[r.f.region] = (regions[r.f.region] || 0) + 1;
      rows.push(r);
    });
    var cols = COLS[country].filter(function (k) {
      if (k === "postal" && country !== "us" && !hasPostal) return false;
      return !opt.columns || opt.columns.indexOf(k) >= 0 || k === "check";
    });
    return { country: country, style: style, cols: cols, rows: rows, counts: counts, regions: regions };
  }
  function statusText(t, st) { return st === "inf" ? t.st_inf : st === "part" ? t.st_part : st === "fail" ? t.st_fail : ""; }
  function cellsOf(res, r, t) {
    return res.cols.map(function (k) { return k === "check" ? (r ? statusText(t, r.status) : "") : (r ? r.f[k] || "" : ""); });
  }

  // ------------------------------------------------------------------ files (ExcelJS)
  function plainValue(v) {
    if (v === null || v === undefined) return null;
    if (v instanceof Date) return v;
    if (typeof v === "object") {
      if (v.formula !== undefined || v.sharedFormula !== undefined || "result" in v) {
        var r = v.result;
        return r === undefined || r === null ? null : plainValue(r);
      }
      return v;
    }
    return v;
  }
  function textOf(v) {
    v = plainValue(v);
    if (v === null || v === undefined) return "";
    if (v instanceof Date) return v.toISOString().slice(0, 10);
    if (typeof v === "object") {
      if (v.richText) return v.richText.map(function (x) { return x.text; }).join("");
      if (v.text !== undefined) return textOf(v.text);
      return "";
    }
    return String(v);
  }
  var COMMON_HANGUL = null;
  function commonHangul() {
    if (COMMON_HANGUL) return COMMON_HANGUL;
    COMMON_HANGUL = new Set();
    var dec = new TextDecoder("euc-kr"), buf = new Uint8Array(2);
    for (var lead = 0xB0; lead <= 0xC8; lead++) for (var tr = 0xA1; tr <= 0xFE; tr++) {
      buf[0] = lead; buf[1] = tr;
      var ch = dec.decode(buf);
      if (ch.length === 1) COMMON_HANGUL.add(ch);
    }
    return COMMON_HANGUL;
  }
  function plausibility(text) {
    var set = commonHangul(), score = 0;
    for (var i = 0; i < text.length; i++) {
      var ch = text.charAt(i), o = text.charCodeAt(i);
      if (o >= 0xAC00 && o <= 0xD7A3) score += set.has(ch) ? 1 : -2;
      else if (o >= 0x3040 && o <= 0x30FF) score += 1.5;
      else if (o >= 0xFF61 && o <= 0xFF9F) score -= 1;
      else if (o >= 0x4E00 && o <= 0x9FFF) score += 0.3;
      else if (o === 0xFFFD || (o >= 0x80 && o <= 0x9F)) score -= 3;
    }
    return score;
  }
  function decodeBytes(bytes) {
    if (bytes[0] === 0xEF && bytes[1] === 0xBB && bytes[2] === 0xBF)
      return { text: new TextDecoder("utf-8").decode(bytes.subarray(3)), enc: "UTF-8 (BOM)" };
    if ((bytes[0] === 0xFF && bytes[1] === 0xFE) || (bytes[0] === 0xFE && bytes[1] === 0xFF))
      return { text: new TextDecoder(bytes[0] === 0xFF ? "utf-16le" : "utf-16be").decode(bytes.subarray(2)), enc: "UTF-16" };
    try { return { text: new TextDecoder("utf-8", { fatal: true }).decode(bytes), enc: "UTF-8" }; } catch (e) { /* not utf-8 */ }
    var best = null;
    [["euc-kr", "CP949"], ["shift_jis", "Shift_JIS"]].forEach(function (p) {
      var txt;
      try { txt = new TextDecoder(p[0], { fatal: true }).decode(bytes); } catch (e) { return; }
      var sc = plausibility(txt);
      if (!best || sc > best.s) best = { s: sc, text: txt, enc: p[1] };
    });
    if (best) return { text: best.text, enc: best.enc };
    return { text: new TextDecoder("windows-1252").decode(bytes), enc: "Latin-1" };
  }
  function sniffDelimiter(text, fileName) {
    var first = text.split(/\r?\n/).slice(0, 5).join("\n"), best = ",", bestCount = 0;
    [",", "\t", ";", "|"].forEach(function (d) {
      var c = first.split(d).length - 1;
      if (c > bestCount) { best = d; bestCount = c; }
    });
    if (bestCount === 0 && /\.tsv$/i.test(fileName)) return "\t";
    return best;
  }
  function parseCsv(text, delim) {
    var rows = [], row = [], field = "", inQ = false, i = 0, c;
    while (i < text.length) {
      c = text.charAt(i);
      if (inQ) {
        if (c === '"') {
          if (text.charAt(i + 1) === '"') { field += '"'; i += 2; continue; }
          inQ = false; i++; continue;
        }
        field += c; i++; continue;
      }
      if (c === '"') { inQ = true; i++; continue; }
      if (c === delim) { row.push(field); field = ""; i++; continue; }
      if (c === "\r") { i++; continue; }
      if (c === "\n") { row.push(field); rows.push(row); row = []; field = ""; i++; continue; }
      field += c; i++;
    }
    if (field !== "" || row.length) { row.push(field); rows.push(row); }
    return rows;
  }
  function safeSheetName(s) {
    s = String(s).replace(/[\\\/\?\*\[\]:]/g, "_").replace(/^'+|'+$/g, "").trim();
    return (s || "Sheet1").slice(0, 31);
  }
  function openFile(ExcelJS, name, buf) {
    var wb = new ExcelJS.Workbook();
    if (/\.(xlsx|xlsm)$/i.test(name)) {
      return wb.xlsx.load(buf).then(function () { return { wb: wb, encoding: null, csv: false }; });
    }
    if (/\.(csv|tsv|txt)$/i.test(name)) {
      var d = decodeBytes(new Uint8Array(buf));
      var rows = parseCsv(d.text, sniffDelimiter(d.text, name));
      var ws = wb.addWorksheet(safeSheetName(name.replace(/\.[^.]+$/, "")));
      rows.forEach(function (r) { ws.addRow(r.map(function (v) { return v === "" ? null : v; })); });
      return Promise.resolve({ wb: wb, encoding: d.enc, csv: true });
    }
    return Promise.reject(new Error("unsupported"));
  }
  function sheetSize(ws) { return { rows: ws.rowCount || 0, cols: Math.max(ws.columnCount || 0, 1) }; }
  function guessHeaderRow(ws) {
    var sz = sheetSize(ws), widths = [], maxW = 0, r, c;
    var last = Math.min(sz.rows, 60);
    for (r = 1; r <= last; r++) {
      var w = 0, txt = 0, row = ws.findRow(r);
      if (row) for (c = 1; c <= sz.cols; c++) {
        var v = plainValue(row.getCell(c).value);
        if (!isBlank(textOf(v))) { w++; if (typeof v === "string" || (v && v.richText)) txt++; }
      }
      widths.push([w, txt]);
      if (w > maxW) maxW = w;
    }
    if (!maxW) return 1;
    for (r = 0; r < Math.min(widths.length, 20); r++) {
      var f = widths[r][0], tt = widths[r][1];
      if (f >= Math.max(maxW >= 2 ? 2 : 1, Math.floor(maxW * 0.6)) && tt >= Math.max(1, Math.floor(f * 0.7))) {
        // a row that itself looks like an address is data, not a header
        var row1 = ws.findRow(r + 1), looks = false;
        if (row1) for (c = 1; c <= sz.cols; c++) if (looksLikeAddress(textOf(row1.getCell(c).value))) looks = true;
        return looks ? r : r + 1;
      }
    }
    return 1;
  }
  function looksLikeAddress(s) {
    if (!s || s.length < 6) return false;
    if (/^(서울|부산|대구|인천|광주|대전|울산|세종|경기|강원|충청|충북|충남|전라|전북|전남|경상|경북|경남|제주)\S*\s+\S+[시군구]/.test(s)) return true;
    if (/^(〒?\s*\d{3}-?\d{4}\s*)?(東京都|北海道|(大阪|京都)府|.{2,3}県)/.test(s)) return true;
    if (/\b[A-Z]{2}\s+\d{5}(-\d{4})?\s*$/.test(s)) return true;
    return false;
  }
  function headerLabels(ws, headerRow) {
    var sz = sheetSize(ws), out = [], row = headerRow > 0 ? ws.findRow(headerRow) : null;
    for (var c = 1; c <= sz.cols; c++) {
      var name = row ? textOf(row.getCell(c).value).trim() : "";
      out.push({ col: c, name: name, label: colLetter(c) + (name ? ": " + name : "") });
    }
    return out;
  }
  function columnTexts(ws, headerRow, col) {
    var sz = sheetSize(ws), out = [];
    for (var r = headerRow + 1; r <= sz.rows; r++) {
      var row = ws.findRow(r);
      out.push({ r: r, text: row ? textOf(row.getCell(col).value) : "" });
    }
    return out;
  }
  function guessAddressColumn(ws, headerRow) {
    var labels = headerLabels(ws, headerRow), i;
    for (i = 0; i < labels.length; i++) if (/주소|住所|所在地|address|addr/i.test(labels[i].name) && !/메일|mail|e-mail|ip/i.test(labels[i].name)) return labels[i].col;
    var best = 1, bestN = -1;
    labels.forEach(function (l) {
      var n = 0;
      columnTexts(ws, headerRow, l.col).slice(0, 50).forEach(function (x) { if (looksLikeAddress(x.text)) n++; });
      if (n > bestN) { bestN = n; best = l.col; }
    });
    return best;
  }

  // Add the result columns to the right end of the sheet.
  function writeColumns(ws, headerRow, list, res, t, labels) {
    var start = sheetSize(ws).cols + 1;
    if (headerRow > 0) {
      var hr = ws.getRow(headerRow);
      res.cols.forEach(function (k, i) {
        var cell = hr.getCell(start + i);
        cell.value = labels[k];
        cell.font = { bold: true };
      });
    }
    list.forEach(function (x, idx) {
      var r = res.rows[idx];
      if (!r) return;
      var row = ws.getRow(x.r), vals = cellsOf(res, r, t);
      vals.forEach(function (v, i) { if (v !== "") row.getCell(start + i).value = v; });
    });
    res.cols.forEach(function (k, i) {
      var col = ws.getColumn(start + i);
      col.width = k === "check" ? 12 : k === "postal" ? 11 : k === "detail" || k === "building" || k === "street" ? 28 : 16;
    });
    return start;
  }
  function csvField(v) { v = v === null || v === undefined ? "" : String(v); return /[",\r\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }
  function sheetToCsv(ws, ncol) {
    var sz = sheetSize(ws), lines = [], n = Math.max(sz.cols, ncol || 0);
    for (var r = 1; r <= sz.rows; r++) {
      var row = ws.findRow(r), vals = [];
      for (var c = 1; c <= n; c++) vals.push(csvField(row ? textOf(row.getCell(c).value) : ""));
      lines.push(vals.join(","));
    }
    return "﻿" + lines.join("\r\n") + "\r\n";
  }
  function processSheet(ws, headerRow, col, opt, t) {
    var list = columnTexts(ws, headerRow, col);
    var res = splitMany(list.map(function (x) { return x.text; }), opt);
    if (!res.counts.n) throw userError(t.no_rows);
    var lab = COL_LABEL[opt.lang || "en"][res.country];
    var start = writeColumns(ws, headerRow, list, res, t, lab);
    res.lastCol = start + res.cols.length - 1;
    return res;
  }

  // ------------------------------------------------------------------ loader
  var scriptBase = (function () {
    var s = typeof document !== "undefined" && document.currentScript;
    return s && s.src ? s.src.replace(/[^/]*$/, "") : "";
  })();
  var excelPromise = null;
  function loadExcelJS() {
    if (window.ExcelJS) return Promise.resolve(window.ExcelJS);
    if (excelPromise) return excelPromise;
    excelPromise = new Promise(function (resolve, reject) {
      var s = document.createElement("script");
      s.src = scriptBase + "vendor/exceljs.min.js";
      s.onload = function () { resolve(window.ExcelJS); };
      s.onerror = function () { excelPromise = null; reject(new Error("ExcelJS load failed")); };
      document.head.appendChild(s);
    });
    return excelPromise;
  }

  // ------------------------------------------------------------------ UI
  var P = "tn-address-split-";
  var CSS =
    "." + P + "box{max-width:720px;margin:0 auto;border:1px solid #e5e7eb;border-radius:14px;padding:18px;background:#fff;font-size:15px;line-height:1.6;color:#1f2937;box-sizing:border-box;text-align:left}" +
    "." + P + "box *{box-sizing:border-box}" +
    "." + P + "t{font-weight:700;font-size:18px;margin:0 0 12px}" +
    "." + P + "tabs{display:flex;gap:6px;margin:0 0 12px}" +
    "." + P + "tab{flex:1;padding:10px 8px;border:1px solid #cbd5e1;border-radius:10px;background:#f8fafc;color:#374151;font-size:14px;font-weight:600;cursor:pointer}" +
    "." + P + "tab.on{background:#2563eb;border-color:#2563eb;color:#fff}" +
    "." + P + "drop{border:2px dashed #cbd5e1;border-radius:12px;padding:22px 12px;text-align:center;background:#f8fafc}" +
    "." + P + "drop.on{background:#eef2ff;border-color:#2563eb}" +
    "." + P + "drop p{margin:0 0 10px;color:#6b7280}" +
    "." + P + "btn2{display:inline-block;margin:4px;padding:9px 14px;border:1px solid #cbd5e1;border-radius:8px;background:#fff;color:#1f2937;font-size:14px;cursor:pointer}" +
    "." + P + "file{margin:10px 0 0;font-size:14px;color:#111827;font-weight:600;word-break:break-all}" +
    "." + P + "ta{width:100%;min-height:150px;padding:10px;border:1px solid #cbd5e1;border-radius:10px;font-size:14px;line-height:1.5;font-family:inherit;color:#111827;resize:vertical}" +
    "." + P + "sec{margin:14px 0 0}" +
    "." + P + "h{font-weight:700;font-size:14px;margin:0 0 6px;color:#111827}" +
    "." + P + "field{display:block;margin:8px 0}" +
    "." + P + "field span{display:block;font-size:13px;color:#4b5563;margin-bottom:3px}" +
    "." + P + "field select,." + P + "field input{width:100%;max-width:420px;padding:9px 10px;border:1px solid #cbd5e1;border-radius:8px;font-size:15px;background:#fff;color:#111827}" +
    "." + P + "chk{display:inline-block;margin:3px 12px 3px 0;font-size:14px;cursor:pointer;white-space:nowrap}" +
    "." + P + "chk input{margin-right:5px;vertical-align:middle}" +
    "." + P + "rad{display:block;margin:5px 0;cursor:pointer;font-size:14px}" +
    "." + P + "rad input{margin-right:8px;vertical-align:middle}" +
    "." + P + "run{display:block;width:100%;max-width:340px;margin:18px auto 0;padding:14px;border:0;border-radius:10px;background:#2563eb;color:#fff;font-size:17px;font-weight:700;cursor:pointer}" +
    "." + P + "run:disabled{background:#93c5fd;cursor:default}" +
    "." + P + "dl{display:none;width:100%;max-width:340px;margin:12px auto 0;padding:13px;border:0;border-radius:10px;background:#16a34a;color:#fff !important;text-align:center;font-weight:700;font-size:16px;text-decoration:none !important;cursor:pointer}" +
    "." + P + "log{margin:12px 0 0;font-size:14px;color:#374151;white-space:pre-wrap}" +
    "." + P + "pv{margin:10px 0 0;overflow-x:auto;-webkit-overflow-scrolling:touch;border:1px solid #e5e7eb;border-radius:8px}" +
    "." + P + "pv table{border-collapse:collapse;font-size:12px;min-width:100%}" +
    "." + P + "pv th,." + P + "pv td{border-bottom:1px solid #e5e7eb;padding:5px 7px;text-align:left;white-space:nowrap;vertical-align:top}" +
    "." + P + "pv th{background:#f1f5f9;font-weight:700}" +
    "." + P + "pv td:first-child{white-space:normal;min-width:150px;max-width:190px;color:#6b7280}" +
    "." + P + "pv td.w{color:#b45309;font-weight:600}" +
    "." + P + "note{margin:12px 0 0;font-size:12px;color:#6b7280}" +
    "." + P + "priv{margin:8px 0 0;font-size:12px;color:#6b7280;text-align:center}";

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = P + cls;
    if (text !== undefined) e.textContent = text;
    return e;
  }
  function option(sel, value, label) { var o = document.createElement("option"); o.value = value; o.textContent = label; sel.appendChild(o); return o; }
  function fmt(s, o) { return s.replace(/\{(\w+)\}/g, function (m, k) { return o[k] !== undefined ? o[k] : m; }); }

  var uid = 0;
  function mount(root) {
    if (root.__tnAddr) return;
    root.__tnAddr = true;
    var lang = (root.getAttribute("data-lang") || (navigator.language || "en")).slice(0, 2);
    if (!T[lang]) lang = "en";
    var t = T[lang], id = "tnas" + (++uid);
    var state = { mode: "file", wb: null, name: "", csv: false, lastUrl: null, pasteRes: null, pasteTexts: null };

    if (!document.getElementById(P + "style")) {
      var st = document.createElement("style");
      st.id = P + "style"; st.textContent = CSS;
      document.head.appendChild(st);
    }
    var box = el("div", "box");
    if (root.getAttribute("data-hide-title") !== "1") box.appendChild(el("p", "t", t.title));

    var tabs = el("div", "tabs");
    var tabFile = el("button", "tab on", t.tab_file), tabPaste = el("button", "tab", t.tab_paste);
    tabFile.type = tabPaste.type = "button";
    tabs.appendChild(tabFile); tabs.appendChild(tabPaste); box.appendChild(tabs);

    // file pane
    var paneFile = el("div");
    var drop = el("div", "drop");
    drop.appendChild(el("p", null, t.drop));
    var inFile = document.createElement("input");
    inFile.type = "file"; inFile.accept = ".xlsx,.xlsm,.csv,.tsv,.txt,.xls"; inFile.style.display = "none";
    var bPick = el("button", "btn2", t.pick); bPick.type = "button";
    var fileInfo = el("div", "file");
    drop.appendChild(bPick); drop.appendChild(inFile); drop.appendChild(fileInfo);
    paneFile.appendChild(drop);
    var fileSet = el("div", "sec"); fileSet.style.display = "none";
    function field(parent, label, input) {
      var f = el("label", "field"); f.appendChild(el("span", null, label)); f.appendChild(input); parent.appendChild(f); return f;
    }
    var selSheet = document.createElement("select");
    var inHeader = document.createElement("input"); inHeader.type = "number"; inHeader.min = "0"; inHeader.value = "1";
    var selCol = document.createElement("select");
    var fSheet = field(fileSet, t.sheet, selSheet);
    field(fileSet, t.header_row, inHeader);
    field(fileSet, t.column, selCol);
    paneFile.appendChild(fileSet);
    box.appendChild(paneFile);

    // paste pane
    var panePaste = el("div"); panePaste.style.display = "none";
    var ta = el("textarea", "ta"); ta.placeholder = t.paste_ph; ta.setAttribute("aria-label", t.tab_paste);
    panePaste.appendChild(ta);
    box.appendChild(panePaste);

    // options
    var opts = el("div", "sec");
    var selCountry = document.createElement("select");
    option(selCountry, "auto", t.c_auto); option(selCountry, "kr", t.c_kr); option(selCountry, "jp", t.c_jp); option(selCountry, "us", t.c_us);
    field(opts, t.country, selCountry);
    var selStyle = document.createElement("select");
    option(selStyle, "full", t.s_full); option(selStyle, "short", t.s_short); option(selStyle, "orig", t.s_orig);
    var styleTouched = false;
    selStyle.addEventListener("change", function () { styleTouched = true; });
    field(opts, t.style, selStyle);
    var colBox = el("div", "sec"); colBox.appendChild(el("p", "h", t.cols));
    var colWrap = el("div"); colBox.appendChild(colWrap); opts.appendChild(colBox);
    var outBox = el("div", "sec"); outBox.appendChild(el("p", "h", t.out));
    function radio(parent, name, value, label, checked) {
      var l = el("label", "rad"), r = document.createElement("input");
      r.type = "radio"; r.name = id + name; r.value = value; r.checked = !!checked;
      l.appendChild(r); l.appendChild(document.createTextNode(label)); parent.appendChild(l); return r;
    }
    var rX = radio(outBox, "o", "xlsx", t.o_xlsx, true);
    var rC = radio(outBox, "o", "csv", t.o_csv, false);
    opts.appendChild(outBox);
    box.appendChild(opts);

    var run = el("button", "run", t.run); run.type = "button";
    var dl = el("a", "dl", t.download);
    var bCopy = el("button", "dl", t.copy); bCopy.type = "button";
    var bSave = el("button", "dl", t.save_xlsx); bSave.type = "button"; bSave.style.background = "#0f766e";
    var log = el("div", "log");
    var pv = el("div", "pv"); pv.style.display = "none";
    box.appendChild(run); box.appendChild(dl); box.appendChild(bCopy); box.appendChild(bSave); box.appendChild(log); box.appendChild(pv);
    box.appendChild(el("p", "note", t.note));
    box.appendChild(el("p", "priv", t.privacy));
    root.appendChild(box);

    function currentCountry() {
      if (selCountry.value !== "auto") return selCountry.value;
      var sample = [];
      if (state.mode === "paste") sample = ta.value.split(/\r?\n/).slice(0, 200);
      else if (state.wb && curSheet()) sample = columnTexts(curSheet(), headerRow(), parseInt(selCol.value, 10) || 1).slice(0, 200).map(function (x) { return x.text; });
      sample = sample.filter(function (x) { return x && x.trim(); });
      return sample.length ? detectCountry(sample) : (lang === "ko" ? "kr" : lang === "ja" ? "jp" : "us");
    }
    var colChecks = {};
    function buildColumnChecks() {
      var c = currentCountry(), labels = COL_LABEL[lang][c], prev = colChecks;
      if (!styleTouched) selStyle.value = c === "us" ? "short" : "full";
      colWrap.innerHTML = ""; colChecks = {};
      COLS[c].forEach(function (k) {
        if (k === "check") return;
        var l = el("label", "chk"), cb = document.createElement("input");
        cb.type = "checkbox"; cb.checked = prev[k] ? prev[k].checked : true; cb.value = k;
        l.appendChild(cb); l.appendChild(document.createTextNode(labels[k])); colWrap.appendChild(l);
        colChecks[k] = cb;
        cb.addEventListener("change", resetOut);
      });
      // the region style choice only matters when the region column is added
      selStyle.parentNode.style.display = colChecks.region && colChecks.region.checked ? "block" : "none";
    }
    function chosenColumns() { return Object.keys(colChecks).filter(function (k) { return colChecks[k].checked; }); }
    function resetOut() {
      dl.style.display = "none"; bCopy.style.display = "none"; bSave.style.display = "none";
      log.textContent = ""; pv.style.display = "none";
      if (colChecks.region) selStyle.parentNode.style.display = colChecks.region.checked ? "block" : "none";
    }
    function setMode(m) {
      state.mode = m;
      tabFile.className = P + "tab" + (m === "file" ? " on" : "");
      tabPaste.className = P + "tab" + (m === "paste" ? " on" : "");
      paneFile.style.display = m === "file" ? "block" : "none";
      panePaste.style.display = m === "paste" ? "block" : "none";
      outBox.style.display = m === "file" ? "block" : "none";
      buildColumnChecks(); resetOut();
    }
    tabFile.onclick = function () { setMode("file"); };
    tabPaste.onclick = function () { setMode("paste"); };
    selCountry.addEventListener("change", function () { buildColumnChecks(); resetOut(); });
    selStyle.addEventListener("change", resetOut);
    [rX, rC].forEach(function (r) { r.addEventListener("change", resetOut); });
    var taTimer = null;
    ta.addEventListener("input", function () {
      resetOut();
      clearTimeout(taTimer); taTimer = setTimeout(buildColumnChecks, 400);
    });

    function curSheet() { return state.wb && (state.wb.getWorksheet(selSheet.value) || state.wb.worksheets[0]); }
    function headerRow() { var n = parseInt(inHeader.value, 10); return isNaN(n) || n < 0 ? 0 : n; }
    function fillColumns(guess) {
      var ws = curSheet();
      var keep = selCol.value;
      selCol.innerHTML = "";
      if (!ws) return;
      headerLabels(ws, headerRow()).forEach(function (h) { option(selCol, h.col, h.label); });
      selCol.value = guess ? String(guessAddressColumn(ws, headerRow())) : keep;
      if (!selCol.value && selCol.options.length) selCol.selectedIndex = 0;
    }
    selSheet.addEventListener("change", function () {
      var ws = curSheet(); if (ws) inHeader.value = guessHeaderRow(ws);
      fillColumns(true); buildColumnChecks(); resetOut();
    });
    inHeader.addEventListener("change", function () { fillColumns(false); buildColumnChecks(); resetOut(); });
    selCol.addEventListener("change", function () { buildColumnChecks(); resetOut(); });

    function loadFile(f) {
      resetOut(); fileSet.style.display = "none"; state.wb = null;
      if (!f) return;
      if (/\.xls$/i.test(f.name)) { fileInfo.textContent = ""; log.textContent = t.xls; return; }
      if (!/\.(xlsx|xlsm|csv|tsv|txt)$/i.test(f.name)) { fileInfo.textContent = ""; log.textContent = t.unsupported + f.name; return; }
      fileInfo.textContent = t.loading;
      Promise.all([loadExcelJS(), f.arrayBuffer()]).then(function (r) {
        return openFile(r[0], f.name, r[1]);
      }).then(function (o) {
        state.wb = o.wb; state.name = f.name; state.csv = o.csv;
        var visible = o.wb.worksheets.filter(function (ws) { return ws.state !== "veryHidden"; });
        fileInfo.textContent = fmt(t.loaded, { name: f.name, sheets: visible.length }) + (o.encoding ? " · " + t.encoding + o.encoding : "");
        selSheet.innerHTML = "";
        visible.forEach(function (ws) { option(selSheet, ws.name, ws.name); });
        fSheet.style.display = visible.length > 1 ? "block" : "none";
        if (o.csv) rC.checked = true; else rX.checked = true;
        inHeader.value = guessHeaderRow(curSheet());
        fillColumns(true); buildColumnChecks();
        fileSet.style.display = "block";
      }).catch(function (e) {
        fileInfo.textContent = "";
        log.textContent = t.error + (e && e.message ? e.message : e);
      });
    }
    bPick.onclick = function () { inFile.click(); };
    inFile.onchange = function () { loadFile(inFile.files[0]); inFile.value = ""; };
    ["dragenter", "dragover"].forEach(function (ev) {
      drop.addEventListener(ev, function (e) { e.preventDefault(); drop.classList.add("on"); });
    });
    ["dragleave", "drop"].forEach(function (ev) {
      drop.addEventListener(ev, function (e) { e.preventDefault(); drop.classList.remove("on"); });
    });
    drop.addEventListener("drop", function (e) { var fs = e.dataTransfer.files; loadFile(fs && fs[0]); });

    function showSummary(res, texts) {
      var c = res.counts, lines = [fmt(t.summary, { n: c.n, ok: c.ok, inf: c.inf, bad: c.part + c.fail })];
      var reg = Object.keys(res.regions).sort(function (a, b) { return res.regions[b] - res.regions[a]; }).slice(0, 10);
      if (reg.length) lines.push(t.by_region + reg.map(function (k) { return k + " " + res.regions[k]; }).join(", "));
      log.textContent = lines.join("\n");
      // preview
      var labels = COL_LABEL[lang][res.country], tbl = document.createElement("table"), tr = document.createElement("tr");
      [t.original].concat(res.cols.map(function (k) { return labels[k]; })).forEach(function (h) { var th = document.createElement("th"); th.textContent = h; tr.appendChild(th); });
      tbl.appendChild(tr);
      var shown = 0;
      for (var i = 0; i < res.rows.length && shown < PREVIEW_ROWS; i++) {
        var r = res.rows[i]; if (!r) continue;
        shown++;
        tr = document.createElement("tr");
        [texts[i]].concat(cellsOf(res, r, t)).forEach(function (v, j) {
          var td = document.createElement("td"); td.textContent = v;
          if (j === res.cols.length && v) td.className = P + "w";
          tr.appendChild(td);
        });
        tbl.appendChild(tr);
      }
      pv.innerHTML = "";
      var cap = el("div", null, fmt(t.preview, { n: shown })); cap.style.cssText = "font-size:12px;color:#6b7280;padding:6px 7px 0";
      pv.appendChild(cap); pv.appendChild(tbl); pv.style.display = "block";
    }
    function baseName() { return (state.name || "address").replace(/\.[^.]+$/, ""); }
    function offer(data, name, mime) {
      if (state.lastUrl) URL.revokeObjectURL(state.lastUrl);
      state.lastUrl = URL.createObjectURL(new Blob([data], { type: mime }));
      dl.href = state.lastUrl; dl.download = name; dl.style.display = "block";
    }

    run.onclick = function () {
      resetOut();
      var opt = { country: selCountry.value, style: selStyle.value, columns: chosenColumns(), lang: lang };
      if (state.mode === "paste") {
        var texts = ta.value.split(/\r?\n/);
        while (texts.length && !texts[texts.length - 1].trim()) texts.pop();
        if (!texts.some(function (x) { return x.trim(); })) { log.textContent = t.need_text; return; }
        var res = splitMany(texts, opt);
        state.pasteRes = res; state.pasteTexts = texts;
        showSummary(res, texts);
        bCopy.style.display = "block"; bSave.style.display = "block";
        return;
      }
      if (!state.wb) { log.textContent = t.need_file; return; }
      run.disabled = true; run.textContent = t.running;
      var ws = curSheet(), hr = headerRow(), col = parseInt(selCol.value, 10) || 1;
      // work on a fresh copy so running twice does not add the columns twice
      loadExcelJS().then(function (ExcelJS) {
        return state.wb.xlsx.writeBuffer().then(function (buf) {
          var wb2 = new ExcelJS.Workbook();
          return wb2.xlsx.load(buf).then(function () { return wb2; });
        });
      }).then(function (wb2) {
        var ws2 = wb2.getWorksheet(ws.name) || wb2.worksheets[0];
        var texts = columnTexts(ws2, hr, col).map(function (x) { return x.text; });
        var res = processSheet(ws2, hr, col, opt, t);
        showSummary(res, texts);
        if (rC.checked) {
          offer(sheetToCsv(ws2, res.lastCol), baseName() + t.suffix + ".csv", "text/csv;charset=utf-8");
          return null;
        }
        return wb2.xlsx.writeBuffer().then(function (out) {
          offer(out, baseName() + t.suffix + ".xlsx", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
        });
      }).catch(function (e) {
        log.textContent = (e && e.user ? "" : t.error) + (e && e.message ? e.message : e);
      }).then(function () { run.disabled = false; run.textContent = t.run; });
    };

    function pasteTable() {
      var res = state.pasteRes, labels = COL_LABEL[lang][res.country];
      var head = [t.original].concat(res.cols.map(function (k) { return labels[k]; }));
      var rows = [head];
      state.pasteTexts.forEach(function (tx, i) { rows.push([tx.trim()].concat(cellsOf(res, res.rows[i], t))); });
      return rows;
    }
    bCopy.onclick = function () {
      if (!state.pasteRes) return;
      var tsv = pasteTable().map(function (r) { return r.map(function (v) { return String(v).replace(/[\t\r\n]+/g, " "); }).join("\t"); }).join("\n");
      var done = function () { log.textContent = log.textContent.split("\n" + t.copied)[0] + "\n" + t.copied; };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(tsv).then(done, function () { fallbackCopy(tsv); done(); });
      else { fallbackCopy(tsv); done(); }
    };
    function fallbackCopy(text) {
      var x = document.createElement("textarea"); x.value = text; x.style.position = "fixed"; x.style.opacity = "0";
      document.body.appendChild(x); x.select();
      try { document.execCommand("copy"); } catch (e) { /* ignore */ }
      document.body.removeChild(x);
    }
    bSave.onclick = function () {
      if (!state.pasteRes) return;
      loadExcelJS().then(function (ExcelJS) {
        var wb = new ExcelJS.Workbook(), ws = wb.addWorksheet("Addresses");
        pasteTable().forEach(function (r) { ws.addRow(r); });
        ws.getRow(1).font = { bold: true };
        ws.columns.forEach(function (c, i) { c.width = i === 0 ? 40 : 16; });
        return wb.xlsx.writeBuffer();
      }).then(function (out) {
        state.name = "address";
        offer(out, "address" + t.suffix + ".xlsx", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
        dl.click();
      }).catch(function (e) { log.textContent = t.error + (e && e.message ? e.message : e); });
    };

    buildColumnChecks(); resetOut();
  }

  var api = {
    version: VERSION, mount: mount, parseKR: parseKR, parseJP: parseJP, parseUS: parseUS, parseOne: parseOne,
    splitMany: splitMany, detectCountry: detectCountry, openFile: openFile, processSheet: processSheet,
    sheetToCsv: sheetToCsv, guessHeaderRow: guessHeaderRow, guessAddressColumn: guessAddressColumn,
    _decodeBytes: decodeBytes, _T: T, _COL_LABEL: COL_LABEL
  };
  window.ToolNestAddressSplit = api;
  function init() {
    var nodes = document.querySelectorAll("#toolnest-address-split, .toolnest-address-split");
    for (var i = 0; i < nodes.length; i++) mount(nodes[i]);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
