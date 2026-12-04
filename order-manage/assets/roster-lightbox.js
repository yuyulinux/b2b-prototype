/* ============================================================
   旅客名單光箱：訂單列表「需求相關 → 入名單需求」開啟（依《b2b 2026需求html》前台 02–05）
   - 入口只在 KK 顯示；KK 已鎖名單→全部唯讀，提示洽業務
   - 02 旅客名單：開啟即依訂單人數列出全部旅客，不可新增、刪除；訂單轉 KK 時後台已輸入全部旅客中文姓名，不會有未填姓名
        欄位 NO／姓名／稱呼／護照英文姓/名／分房；稱呼由訂單帶入
   - 03 填寫旅客資料：PC 點姓名、M 點卡片的「編輯」，在光箱內切到下一個畫面；含護照、個資、分房；訂單 1 人時加「配房差價處理方式」
   - 鎖名單由後台整張訂單一起鎖，沒有個別旅客入名單／待後台入名單狀態
   - 04 新增特殊需求：一次最多 3 筆，旅客只能選資料必填已填寫並儲存的
   - 05 修改特殊需求：業務未處理（無需求狀態）的需求，說明為藍字，點了在光箱內切到修改畫面，可修改或刪除
   ============================================================ */
(function(){
  /* 原型假資料：已被批售業務鎖定名單的訂單 */
  var LOCKED = { '3-74414': true };
  /* 原型假資料：訂單帶入的稱呼（未列＝全部大人） */
  var TITLES = { '3-74426':['大人','大人','小孩','小孩'], '3-74413':['大人','大人','小孩','大人','大人','小孩'], '3-74414':['大人','大人','小孩'] };
  /* 原型假資料：已填寫並儲存資料的旅客（依序對應 NO 1、2…，其餘尚未填寫）與既有特殊需求
     需求狀態 st 空白＝業務未處理（可修改、刪除） */
  function bk(cn, last, first, g, birth, idno, ppno, room){
    return { cn:cn, last:last, first:first, gender:g, birth:birth, nat:'台灣-TAIWAN(TW)', idno:idno, ppno:ppno, ppplace:'台北', ppstart:'2021/03/03', ppend:'2031/03/02', mobile:'', room:room };
  }
  /* 原型假資料：訂單轉 KK 時後台已輸入的中文姓名（依 NO 順序；未列的訂單用 NAME_POOL） */
  var NAMES = { '3-74413':['黃俊傑','黃怡君','黃子晴','黃承恩','黃志偉','黃子安'], '3-74426':['張家豪','張雅婷','張宇翔','張宇彤'] };
  var NAME_POOL = ['陳建宏','陳淑芬','陳冠宇','陳品妤','李宗翰','李佳穎','吳俊賢','吳欣怡'];
  function nameAt(no, k){ return (NAMES[no] || NAME_POOL)[k] || ''; }
  var BACKEND = {
    '3-74418': { pax:[ bk('林美玲','LIN','MEILING','女','1980/02/14','A223456789','312345678','1'), bk('陳志豪','CHEN','CHIHHAO','男','1978/11/05','A123987654','312345679','1') ],
                 reqs:[ { t:0, item:'卡單人', text:'先配房，未配成再補差價，若未配成補單人房型價差', st:'ing', note:'待飯店回覆' },
                        { t:0, item:'機上餐食', text:'忌牛', st:'', note:'' },
                        { t:1, item:'機上餐食', text:'忌豬', st:'ok', note:'' },
                        { t:1, item:'機上服務', text:'嬰兒搖籃需求', st:'no', note:'' } ] },
    '3-74426': { pax:[ bk('張家豪','CHANG','CHIAHAO','男','1982/07/20','F125678901','318765432','1'), bk('張雅婷','CHANG','YATING','女','1984/09/18','F226789012','318765433','1') ],
                 reqs:[ { t:1, item:'行程餐食', text:'素食', st:'ok', note:'' } ] },
    '3-74413': { pax:[ bk('黃俊傑','HUANG','CHUNCHIEH','男','1979/01/01','B121234567','320112233','1'), bk('黃怡君','HUANG','YICHUN','女','1981/03/03','B222345678','320112234','1'), bk('黃子晴','HUANG','TZUCHING','女','2012/06/12','B223456781','320112235','2') ], reqs:[] },
    '3-74414': { pax:[ bk('王杰軍','WANG','J.J','男','1985/03/12','A120000001','300000001','1'), bk('蔡佳佳','TSAI','CHIACHIA','女','1987/05/05','A220000002','300000002','1'), bk('王小傑','WANG','HSIAOCHIEH','男','2015/01/01','A120000003','300000003','2') ],
                 reqs:[ { t:0, item:'卡單人', text:'先配房，未配成再補差價，若未配成補單人房型價差', st:'ing', note:'待飯店回覆' },
                        { t:0, item:'機上餐食', text:'忌牛', st:'', note:'' },
                        { t:1, item:'機上餐食', text:'忌豬', st:'ok', note:'' } ] }
  };

  var FIELDS = [ /* key, 標籤, 必填（依 03 填寫旅客資料） */
    ['cn','中文姓名',1],['last','英文姓氏',1],['first','英文名字',1],['gender','性別',1],
    ['birth','出生年月日',1],['nat','國籍',1],['idno','身分證字號',1],['ppno','護照號碼',1],
    ['ppplace','發照地',1],['ppstart','護照效期起日',1],['ppend','護照效期迄日',1],
    ['mobile','手機號碼',0],['room','分房',1]
  ];
  var REQUIRED = FIELDS.filter(function(f){ return f[2]; }).map(function(f){ return f[0]; });
  var NATS = ['台灣-TAIWAN(TW)','日本-JAPAN(JP)','香港-HONG KONG(HK)','美國-UNITED STATES(US)','其他'];
  /* 需求項目、帶入常用快選（依 04／05） */
  /* 需求項目：常用需求內容（帶入常用快選）＋各狀態顯示文字
     狀態分三類 ing＝處理中／ok＝完成-OK／no＝完成-不ok（文字配設計系統語意色）；空白＝業務未處理
     no 有多種時由業務選一種，記在 stl */
  var REQ_DEF = {
    '訂大床':   { quick:[], ing:'需求中', ok:'已需求但現場回覆為主' },
    '卡單人':   { quick:['先配房，未配成再補差價，若未配成補單人房型價差','先配房，未配成再補差價，若未配成補雙人房型價差','直接補單人房型價差','直接補雙人房型價差'], ing:'配房中', ok:'可配房', no:['補房單人房型房差','補房2人房型房差'] },
    '機上餐食': { quick:['忌牛','忌豬','忌海鮮','素食','水果餐','低醣餐'], ing:'預定中', ok:'預訂完成', no:['無提供此餐食'] },
    '機上服務': { quick:['嬰兒搖籃需求','特殊座位需求：'], ing:'預定中', ok:'預訂完成', no:['無此服務'] },
    '需求票根': { quick:['電代','票號'], ing:'未開票', ok:'已出票' },
    '行程餐食': { quick:['忌牛','忌豬','忌海鮮','素食','食物過敏：'], ing:'需求中', ok:'已備註' },
    '電話說明會': { quick:['電話(簡訊)行前說明','線上行程說明會'], ing:'需求中', ok:'已需求' }
  };
  var REQ_ITEMS = Object.keys(REQ_DEF);
  /* 需求狀態文字：依三類配設計系統語意色（處理中＝warning、完成-OK＝success、完成-不ok＝destructive），不用底色 */
  function stText(r){ var t = stLabel(r); return t ? '<span class="rst-st ' + r.st + '">' + esc(t) + '</span>' : ''; }
  function stLabel(r){ var d = REQ_DEF[r.item] || {}; return r.stl || (r.st === 'no' ? (d.no || [])[0] : d[r.st]) || ''; }
  /* 1 人訂單「配房差價處理方式」：第 1 項固定；後 2 項依該團產品部設定顯示（可能只有其中 1 項或都沒有，所以選項可能只有 1–3 項） */
  var ROOM_BASE = '未配成再補差價';
  var ROOM_EXTRA_ALL = ['直接補單人房型價差','直接補雙人房型價差'];
  var ROOM_EXTRA = { '3-74412':['直接補單人房型價差'] };   /* 原型假資料：產品部只開「直接補單人房型價差」；未列＝兩項都開 */
  function roomOpts(){ return [ROOM_BASE].concat(ROOM_EXTRA[S.o.no] || ROOM_EXTRA_ALL); }
  var REQ_ROWS = 3;          /* 一次最多新增 3 筆 */
  var MAXLEN = 100;

  var store = {};           /* 依訂單編號保存旅客與需求（原型記憶體，重新整理即清空） */
  var S = null;             /* 目前編輯中的狀態 */

  function esc(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
  function blankF(){ var f = {}; FIELDS.forEach(function(x){ f[x[0]] = ''; }); f.nat = NATS[0]; return f; }
  function blankPax(){ return { f:blankF(), title:'大人', exp:false, saved:null, base:'', tried:false }; }
  function baseF(no, k){ var f = blankF(); f.cn = nameAt(no, k); return f; }   /* 還沒填：只有後台預帶的中文姓名 */
  function snap(p, room){ return JSON.stringify({ f:p.f, room:room || '' }); }
  function paxSnap(i){ return snap(S.travelers[i], i === 0 && S.o.pax === 1 ? S.room : ''); }
  function missing(p){ return REQUIRED.filter(function(k){ return !String(p.f[k]).trim(); }); }
  function dirty(p){ var i = S.travelers.indexOf(p), s = paxSnap(i); return s !== (p.saved || p.base); }   /* base：開啟時的資料（含後台預帶姓名） */
  /* 可儲存：有變更、必填齊全；1 人訂單還要選配房差價處理方式 */
  function blockers(p){
    var b = [], m = missing(p).length;
    if (m) b.push('必填尚缺 ' + m + ' 項');
    if (S.o.pax === 1 && !S.room) b.push('未選配房差價處理方式');
    return b;
  }
  function canSave(p){ return dirty(p) && !blockers(p).length; }
  function dirtyList(){ var a = []; S.travelers.forEach(function(p, i){ if (dirty(p)) a.push(i); }); return a; }
  function rowOn(r){ return r.t !== '' || r.item || r.text.trim(); }
  function draftOn(){
    if (S.form && S.form.rows.some(rowOn)) return true;
    if (S.edit){ var r = S.reqs[S.edit.i]; return S.edit.item !== r.item || S.edit.text !== r.text; }
    return false;
  }
  function nameOf(i){ return S.travelers[i].f.cn || 'NO ' + (i + 1); }
  /* 可提需求：資料必填已填寫並儲存（儲存時已檢查必填，所以有儲存＝必填完成） */
  function ready(p){ return !!p.saved; }
  function anyReady(){ return S.travelers.some(ready); }

  /* ── 光箱骨架 ── */
  var wrap = document.createElement('div');
  wrap.className = 'rst';
  wrap.innerHTML =
    '<div class="rst-mask" id="rstMask" role="dialog" aria-modal="true" aria-labelledby="rstTitle"><div class="rst-mdl">' +
      '<div class="rst-h"><span class="t" id="rstTitle">旅客名單</span></div>' +
      '<button class="rst-x" type="button" data-act="close" aria-label="關閉"><img src="assets/figma/ds/close-bold.svg" width="24" height="24" alt=""></button>' +
      '<div class="rst-b" id="rstBody"></div>' +
      '<div class="rst-f" id="rstFoot"></div>' +
    '</div></div><div class="rst-toast" id="rstToast" role="status"></div>';
  document.body.appendChild(wrap);
  var mask = wrap.querySelector('#rstMask'), body = wrap.querySelector('#rstBody'), foot = wrap.querySelector('#rstFoot');


  /* 光箱高度：量測可視高度（手機不含網址列／工具列），視窗縮放、轉向、工具列收合時即時重算 */
  function fitHeight(){
    var h = window.visualViewport ? window.visualViewport.height : window.innerHeight;
    wrap.style.setProperty('--rst-vh', Math.round(h) + 'px');
    body.classList.toggle('has-more', body.scrollHeight - body.scrollTop - body.clientHeight > 1);
  }
  window.addEventListener('resize', fitHeight);
  window.addEventListener('orientationchange', fitHeight);
  if (window.visualViewport) window.visualViewport.addEventListener('resize', fitHeight);
  body.addEventListener('scroll', function(){ body.classList.toggle('has-more', body.scrollHeight - body.scrollTop - body.clientHeight > 1); });
  fitHeight();

  function toast(msg){
    var t = wrap.querySelector('#rstToast'); t.textContent = msg; t.classList.add('is-on');
    clearTimeout(t._t); t._t = setTimeout(function(){ t.classList.remove('is-on'); }, 2600);
  }

  /* ── 開啟：從列表那一列讀訂單資料 ── */
  function open(row){
    var c = row.children;
    var no = c[0].lastElementChild.textContent.trim();
    var o = {
      no: no,
      product: c[5].lastElementChild.textContent.trim(),
      pax: parseInt(c[6].lastElementChild.textContent, 10) || 1,
      status: c[7].lastElementChild.textContent.trim(),
      locked: !!LOCKED[no]
    };
    o.editable = o.status === 'KK' && !o.locked;
    var be = BACKEND[no] || { pax:[], reqs:[] }, titles = TITLES[no] || [];
    var saved = store[no] || { room:'', travelers:[], reqs:be.reqs };
    S = { o:o, room:saved.room || '', confirmClose:false, travelers:[], reqs:JSON.parse(JSON.stringify(saved.reqs)), form:null, edit:null, view:null };
    /* 依訂單人數列出全部旅客：本次已存 → 原型假資料（已填寫） → 只有後台預帶姓名 */
    for (var k = 0; k < o.pax; k++){
      var t = saved.travelers[k] || (be.pax[k] ? { f:be.pax[k] } : null), p = blankPax();
      p.title = titles[k] || '大人';
      p.f = baseF(no, k); p.base = snap(p);
      if (t) p.f = JSON.parse(JSON.stringify(t.f));
      S.travelers.push(p);
      if (t) p.saved = paxSnap(k);
    }
    render();
    if (guide.hidden){ var orr = ORDER_RULE[no]; ruleShow(orr && orr[0], orr && orr[1]); }   /* 原型：特定訂單在光箱上方顯示規則 */
    mask.classList.add('is-on');
    body.scrollTop = 0; fitHeight();
    document.body.style.overflow = 'hidden';
  }
  function close(force){
    if (!force && S && S.o.editable && (dirtyList().length || draftOn())){ S.confirmClose = true; renderFoot(); return; }
    ddClose(); calClose(); mask.classList.remove('is-on'); document.body.style.overflow = ''; S = null;
    guide.hidden = true; ruleShow();
  }

  /* ── 欄位產生器 ── */
  function fdis(i){ return S.o.editable ? '' : ' disabled'; }
  function errCls(p, k){ return p.tried && REQUIRED.indexOf(k) >= 0 && !String(p.f[k]).trim() ? ' is-err' : ''; }
  /* 錯誤提示字：「*請輸入／請選擇＋欄位」，放在輸入框下方；只在輸入框有 .is-err 時顯示（CSS 控制，補填後馬上消失） */
  function emsg(t){ return '<span class="rst-errmsg"><i>*</i>' + t + '</span>'; }
  var PICK = ['gender','nat','birth','ppstart','ppend'];   /* 用選的欄位 */
  function femsg(k){
    if (REQUIRED.indexOf(k) < 0) return '';
    var f = FIELDS.filter(function(x){ return x[0] === k; })[0];
    return emsg((PICK.indexOf(k) >= 0 ? '請選擇' : '請輸入') + f[1]);
  }
  function inp(i, k, ph, extra, attrs){
    var p = S.travelers[i];
    return '<input class="rst-inp' + (extra || '') + errCls(p, k) + '" data-t="' + i + '" data-f="' + k + '" value="' + esc(p.f[k]) + '" placeholder="' + esc(ph) + '"' + (attrs || '') + fdis(i) + '>' + femsg(k);
  }
  function sel(i, k, opts, ph){
    var p = S.travelers[i], v = p.f[k];
    var h = '<select class="rst-inp' + (v ? '' : ' ph') + errCls(p, k) + '" data-t="' + i + '" data-f="' + k + '"' + fdis(i) + '>';
    if (ph) h += '<option value="">' + ph + '</option>';
    opts.forEach(function(o){ h += '<option' + (o === v ? ' selected' : '') + '>' + esc(o) + '</option>'; });
    return h + '</select>' + femsg(k);
  }
  function lbl(t, req, extra){ return '<label class="rst-lbl">' + t + (req ? '<i>*</i>' : '') + (extra || '') + '</label>'; }


  /* ── 02 旅客名單：NO／姓名／稱呼／護照英文姓/名／分房 ── */
  function cell(v){ return v ? esc(v) : '<span class="nil">—</span>'; }
  function paxRow(i){
    var p = S.travelers[i], f = p.f, ed = S.o.editable, en = f.last || f.first ? esc(f.last || '—') + ' / ' + esc(f.first || '—') : '';
    return '<tr data-card="' + i + '">' +
      '<td class="no">' + (i + 1) + '</td>' +
      '<td class="nm">' + (S.o.editable ? '<button class="rst-nm" type="button" data-act="exp" data-t="' + i + '">' + esc(f.cn) + '</button>' : esc(f.cn)) + '</td>' +
      '<td>' + esc(p.title) + '</td>' +
      '<td class="en">' + (en || '<span class="nil">—</span>') + '</td>' +
      '<td class="rm">' + cell(f.room) + '</td>' +
      '</tr>';
  }

  /* M 卡片的按鈕：一律「編輯」（不分還沒填／已儲存；PC 點姓名進入）；鎖名單整張唯讀，不顯示 */
  function paxOp(i){
    return '<button class="rst-op rst-edit" type="button" data-act="exp" data-t="' + i + '"><i class="ds-ico ds-pen"></i>編輯</button>';
  }


  /* ── M 版卡片（≤980 顯示，取代表格；欄位、按鈕、權限都跟表格相同） ── */
  function mrow(k, v){ return '<div class="r"><span class="k">' + k + '</span><span class="v">' + (v || '<span class="nil">—</span>') + '</span></div>'; }
  function paxCard(i){
    var p = S.travelers[i], f = p.f, en = f.last || f.first ? esc(f.last || '—') + ' / ' + esc(f.first || '—') : '';
    return '<div class="rst-mc" data-card="' + i + '">' +
      '<div class="r1"><span class="no">' + (i + 1) + '</span><span class="nm">' + esc(f.cn) + '</span>' + (S.o.editable ? paxOp(i) : '') + '</div>' +
      mrow('護照英文姓/名', en) +
      '<div class="r2">' + mrow('稱呼', esc(p.title)) + mrow('分房', f.room ? esc(f.room) : '') + '</div></div>';
  }
  function reqCard(r, j){
    var canEd = S.o.editable && !r.st;   /* 同表格：業務未處理才可修改 */
    return '<div class="rst-mc">' +
      '<div class="r1"><span class="nm">' + esc(r.item) + '</span>' + (canEd ? '<button class="rst-op rst-edit" type="button" data-act="editReq" data-r="' + j + '"><i class="ds-ico ds-pen"></i>編輯</button>' : '') + '</div>' +
      mrow('旅客姓名', esc(nameOf(r.t))) + mrow('需求說明', esc(r.text)) +
      mrow('需求狀態', stText(r)) +
      mrow('處理說明', esc(r.note || '')) + '</div>';
  }

  /* ── 03 填寫旅客資料 ── */
  function paxForm(i){
    var p = S.travelers[i], ed = S.o.editable, lock = !ed, h = '';
    h += '<div class="rst-grid">';
    h += '<div class="c2">' + lbl('中文姓名', 1) + inp(i, 'cn', '請輸入姓名') + '</div>';
    h += '<div class="pp">' + (lock ? '' : '<button class="rst-pp" type="button" data-act="pp" data-t="' + i + '"><i class="ds-ico ds-download"></i>護照上傳及辨識</button>') + '</div>';
    h += '<div class="c2">' + lbl('英文姓名(同護照)', 1, '<span class="eg"><i class="ds-ico ds-info"></i><u>範例</u></span>') + '<div class="rst-pair"><div>' + inp(i, 'last', '姓 (LastName)') + '</div><div>' + inp(i, 'first', '名 (FirstName)') + '</div></div></div>';
    h += '<div class="c2"></div>';
    h += '<div>' + lbl('性別', 1) + sel(i, 'gender', ['男','女'], '請選擇') + '</div>';
    h += '<div>' + lbl('出生年月日', 1) + inp(i, 'birth', 'YYYY/MM/DD', ' date') + '</div>';
    h += '<div class="nat">' + lbl('國籍', 1) + sel(i, 'nat', NATS) + '</div>';
    h += '<div></div>';
    h += '<div class="c2">' + lbl('身分證字號', 1) + inp(i, 'idno', '請輸入身分證字號') + '</div>';
    h += '<div class="c2"></div>';
    h += '<div>' + lbl('護照號碼', 1) + inp(i, 'ppno', '請輸入護照號碼') + '</div>';
    h += '<div>' + lbl('發照地', 1) + inp(i, 'ppplace', '請輸入發照地') + '</div>';
    h += '<div>' + lbl('護照效期起日', 1) + inp(i, 'ppstart', 'YYYY/MM/DD', ' date') + '</div>';
    h += '<div>' + lbl('護照效期迄日', 1) + inp(i, 'ppend', 'YYYY/MM/DD', ' date') + '</div>';
    h += '<div>' + lbl('手機號碼') + inp(i, 'mobile', '請輸入手機號碼', '', ' maxlength="15" inputmode="tel"') + '</div>';
    h += '<div>' + lbl('分房', 1) + inp(i, 'room', '房號', '', ' inputmode="numeric" pattern="[0-9]*"') + '</div>';
    if (S.o.pax === 1 && i === 0){
      var rErr = p.tried && !S.room ? ' is-err' : '';
      h += '<div class="c2">' + lbl('配房差價處理方式', 1) + '<select class="rst-inp' + (S.room ? '' : ' ph') + rErr + '" data-room="1"' + (lock ? ' disabled' : '') + '><option value="">請選擇處理方式</option>' +
        roomOpts().map(function(t){ return '<option' + (S.room === t ? ' selected' : '') + '>' + t + '</option>'; }).join('') + '</select>' + emsg('請選擇配房差價處理方式') + '</div>';
    }
    h += '</div>';
    if (lock) return h;
    h += '<ul class="rst-notes">' +
      '<li>請務必輸入<b>旅客護照上正確名單</b>，若因輸入錯誤導致作業損失，<em>需由貴司負責</em>。</li>' +
      '<li>旅客手機號碼，本公司僅於緊急事件連絡或簽證辦理時使用，不會做其他營業用途。</li>' +
      '<li>分房輸入數字：例：1、1、2、2，表示<b>同房</b>。</li></ul>';
    return h;
  }
  /* 03 的按鈕：放在光箱底部固定區（內容捲動時不跟著跑） */
  function paxBtns(i){
    var p = S.travelers[i];
    if (!S.o.editable) return '<button class="rst-btn line" type="button" data-act="cancelPax" data-t="' + i + '">返回</button>';
    var h = '';
    var bl = dirty(p) ? blockers(p) : [];
    return h + '<button class="rst-btn line" type="button" data-act="cancelPax" data-t="' + i + '">取消返回</button>' +
      '<button class="rst-btn red" type="button" data-act="savePax" data-t="' + i + '" data-save-btn="' + i + '"' + (dirty(p) ? '' : ' disabled') + '>儲存修改</button>';
  }

  /* ── 需求表單共用：需求項目、帶入常用快選、需求說明 ── */
  function itemSel(attr, v, err){
    return '<select class="rst-inp' + (v ? '' : ' ph') + (err ? ' is-err' : '') + '" ' + attr + '><option value="">請選擇項目</option>' +
      REQ_ITEMS.map(function(k){ return '<option' + (k === v ? ' selected' : '') + '>' + k + '</option>'; }).join('') + '</select>' + emsg('請選擇需求項目');
  }
  /* 常用快選依需求項目變動；沒選項目或該項目沒有常用內容時不能選 */
  function quickSel(attr, item){
    var q = (REQ_DEF[item] || {}).quick || [];
    return '<select class="rst-inp ph" ' + attr + (q.length ? '' : ' disabled') + '><option value="">帶入常用快選' + (item && !q.length ? '（此項目無）' : '') + '</option>' +
      q.map(function(t){ return '<option value="' + esc(t) + '">' + esc(t) + '</option>'; }).join('') + '</select>';
  }
  /* 帶入常用快選：說明是空的就帶入，已有內容就用「、」接在後面 */
  function addQuick(text, v){ return (text.trim() ? text.replace(/[、，；\s]+$/, '') + '、' + v : v).slice(0, MAXLEN); }
  function textArea(attr, v, err, cntId){
    return '<textarea class="rst-inp' + (err ? ' is-err' : '') + '" maxlength="' + MAXLEN + '" ' + attr + ' placeholder="請輸入具體需求說明細節…">' + esc(v) + '</textarea>' +
      '<div class="rst-ta-ft">' + emsg('請輸入需求說明') + '<span class="cnt" id="' + cntId + '">' + v.length + ' / ' + MAXLEN + '</span></div>';   /* 錯誤提示（左）與字數（右）同一排 */
  }

  /* ── 04 新增特殊需求：一次最多 3 筆，旅客選單只列資料必填已填寫並儲存的（其他人不出現） ── */
  function reqForm(){
    var F = S.form, h = '<div class="rst-rqf">' +
      '<div class="rst-rqf-r th"><span class="no">No</span><span>旅客姓名</span><span>需求項目</span><span>需求說明（內容可直接打字輸入）</span></div>';
    F.rows.forEach(function(r, j){
      var on = F.tried && rowOn(r);
      h += '<div class="rst-rqf-r"><span class="no">' + (j + 1) + '</span>' +
        '<div><select class="rst-inp' + (r.t === '' ? ' ph' : '') + (on && r.t === '' ? ' is-err' : '') + '" data-q="t" data-r="' + j + '"><option value="">請選擇旅客</option>' +
          S.travelers.map(function(p, i){ return ready(p) ? '<option value="' + i + '"' + (String(i) === String(r.t) ? ' selected' : '') + '>' + esc(nameOf(i)) + '</option>' : ''; }).join('') + '</select>' + emsg('請選擇旅客') + '</div>' +
        '<div>' + itemSel('data-q="item" data-r="' + j + '"', r.item, on && !r.item) + '</div>' +
        '<div class="tx">' + quickSel('data-q="quick" data-r="' + j + '"', r.item) + textArea('data-q="text" data-r="' + j + '"', r.text, on && !r.text.trim(), 'rstQCnt' + j) + '</div></div>';
    });
    h += '<div class="rst-rqf-f"><span class="note"><i class="ds-ico ds-info"></i>備註：旅客資料<b>必填都已填寫並儲存</b>，才可以提出需求。</span></div>';
    return h + '</div>';
  }

  /* ── 05 修改特殊需求：業務未處理前可修改或刪除 ── */
  function editForm(){
    var E = S.edit, r = S.reqs[E.i], h = '<div class="rst-edg">';
    h += '<div>' + lbl('需求項目', 1) + itemSel('data-e="item"', E.item, E.tried && !E.item) + '</div>';
    h += '<div>' + lbl('帶入常用快選') + quickSel('data-e="quick"', E.item) + '</div>';
    h += '<div class="txt">' + lbl('需求說明', 1) + textArea('data-e="text"', E.text, E.tried && !E.text.trim(), 'rstECnt') + '</div>';
    return h + '</div>';
  }
  /* 05 的按鈕：光箱底部固定區；刪除前先在同一區確認（不用瀏覽器 confirm） */
  function editBtns(){
    if (S.edit.confirmDel){
      foot.className = 'rst-f warn';
      foot.innerHTML = '<span class="info">確定刪除這筆特殊需求？刪除後無法復原。</span>' +
        '<button class="rst-btn line" type="button" data-act="keepReq">取消</button><button class="rst-btn red" type="button" data-act="delReqOk">確定刪除</button>';
      return;
    }
    foot.className = 'rst-f pax';
    foot.innerHTML = '<button class="rst-btn del" type="button" data-act="delReq">刪除需求</button>' +
      '<button class="rst-btn line" type="button" data-act="cancelEdit">取消返回</button><button class="rst-btn red" type="button" data-act="saveEdit">確認送出</button>';
  }

  /* ── 整體渲染 ── */
  function render(){
    if (typeof ddClose === 'function') ddClose();
    if (typeof calClose === 'function') calClose();
    var o = S.o, h = '', inOk = anyReady();
    /* 04 新增特殊需求：光箱內的下一個畫面，按鈕在底部固定區 */
    if (S.form){
      wrap.querySelector('#rstTitle').textContent = '新增特殊需求';
      body.innerHTML = '<div class="rst-ord">訂單編號：' + esc(o.no) + '</div>' + reqForm();
      renderFoot(); fitHeight();
      return;
    }
    /* 05 修改特殊需求：光箱內的下一個畫面 */
    if (S.edit){
      wrap.querySelector('#rstTitle').textContent = '修改特殊需求';
      /* 旅客姓名是唯讀，跟訂單編號放同一行；表單只留可編輯的欄位 */
      body.innerHTML = '<div class="rst-ord ed"><span>訂單編號：' + esc(o.no) + '</span><span>旅客姓名：' + esc(nameOf(S.reqs[S.edit.i].t)) + '</span></div><div class="rst-pxf">' + editForm() + '</div>';
      renderFoot(); fitHeight();
      return;
    }
    /* 03 填寫旅客資料：光箱內的下一個畫面 */
    if (S.view != null){
      var vp = S.travelers[S.view];
      wrap.querySelector('#rstTitle').textContent = '填寫旅客資料';
      body.innerHTML = '<div class="rst-ord">訂單編號：' + esc(o.no) + '</div>' +
        '<div class="rst-pxh"><span class="t">旅客 ' + (S.view + 1) + '</span><span class="rst-pxtag">' + esc(vp.title) + '</span>' + (S.o.editable ? '<button class="rst-pp in-h" type="button" data-act="pp" data-t="' + S.view + '"><i class="ds-ico ds-download"></i>護照上傳及辨識</button>' : '') + '</div>' +   /* M：放在「旅客 N 大人」同一列右邊；PC 用表單內那顆 */
        '<div class="rst-pxf">' + paxForm(S.view) + '</div>';
      renderFoot(); fitHeight(); refresh();
      return;
    }
    wrap.querySelector('#rstTitle').textContent = '旅客名單';

    h += '<div class="rst-ord">訂單編號：' + esc(o.no);
    if (o.locked) h += '<span class="rst-locktag">鎖名單</span><span class="rst-lockmsg">如需修改旅客名單、分房或新增特殊需求，請洽業務。</span>';
    h += '</div>';

    h += '<table class="rst-t paxl"><thead><tr><th class="no">NO</th><th>姓名</th><th>稱呼</th><th>護照英文姓/名</th><th class="rm">分房</th></tr></thead><tbody>';
    S.travelers.forEach(function(_, i){ h += paxRow(i); });
    h += '</tbody></table>';
    /* M 版（≤980）：旅客卡片，PC 隱藏 */
    h += '<div class="rst-mlist pax">';   /* 光箱標題已是「旅客名單」，區塊不再重複標題 */
    S.travelers.forEach(function(_, i){ h += paxCard(i); });
    h += '</div>';

    /* 新增特殊需求：至少一位旅客資料必填已填寫並儲存才可新增 */
    h += '<div class="rst-rq-bar">';
    if (o.editable && !inOk) h += '<span class="hint">旅客資料必填填寫並儲存後，才可新增特殊需求</span>';
    h += '<button class="rst-btn red-line" type="button" data-act="addReq"' + (o.editable && inOk && !S.form && !S.edit ? '' : ' disabled') + '>新增特殊需求</button></div>';

    /* 需求表：有特殊需求才顯示 */
    if (S.reqs.length) h += '<div class="rst-tw"><table class="rst-t req"><thead><tr><th>旅客姓名</th><th>需求項目</th><th class="tx">需求說明</th><th>需求狀態</th><th>處理說明</th></tr></thead><tbody>';
    S.reqs.forEach(function(r, j){
      /* 業務未處理（無狀態）：說明為藍字，點開修改 */
      var canEd = o.editable && !r.st;
      h += '<tr><td>' + esc(nameOf(r.t)) + '</td><td>' + esc(r.item) + '</td>' +
        '<td class="tx">' + (canEd ? '<button class="rst-rqlink" type="button" data-act="editReq" data-r="' + j + '">' + esc(r.text) + '</button>' : esc(r.text)) + '</td>' +
        '<td>' + stText(r) + '</td><td>' + esc(r.note || '') + '</td></tr>';
    });
    if (S.reqs.length) h += '</tbody></table></div>';

    /* M 版（≤980）：特殊需求區塊標題＋新增按鈕＋需求卡片，PC 隱藏 */
    h += '<div class="rst-mlist req"><div class="rst-msec"><span class="t">特殊需求</span>' +
      '<button class="rst-btn sm red-line" type="button" data-act="addReq"' + (o.editable && inOk && !S.form && !S.edit ? '' : ' disabled') + '>新增特殊需求</button></div>';
    if (o.editable && !inOk) h += '<p class="rst-mhint">旅客資料必填填寫並儲存後，才可新增特殊需求</p>';
    S.reqs.forEach(function(r, j){ h += reqCard(r, j); });
    h += '</div>';

    body.innerHTML = h;
    renderFoot();
    fitHeight();
    refresh();
  }

  /* footer 平常不顯示；關閉時有未儲存資料才出現確認列 */
  function renderFoot(){
    var d = S.o.editable ? dirtyList() : [];
    if (S.confirmClose && (d.length || draftOn())){
      var who = d.map(function(i){ return nameOf(i); });
      if (draftOn()) who.push('特殊需求');
      foot.className = 'rst-f warn';
      foot.innerHTML = '<span class="info">' + esc(who.join('、')) + ' 尚未送出，關閉後將不會保留。</span>' +
        '<button class="rst-btn line" type="button" data-act="discard">放棄並關閉</button><button class="rst-btn red" type="button" data-act="keep">繼續編輯</button>';
      return;
    }
    S.confirmClose = false;
    if (S.form){ foot.className = 'rst-f pax';
      foot.innerHTML = '<button class="rst-btn line" type="button" data-act="cancelReq">取消返回</button><button class="rst-btn red" type="button" data-act="sendReq">確認送出</button>'; return; }
    if (S.edit) return editBtns();
    if (S.view != null){ foot.className = 'rst-f pax'; foot.innerHTML = paxBtns(S.view); return; }
    foot.className = 'rst-f'; foot.innerHTML = '';
  }

  /* 打字時不重繪：只更新狀態、儲存鈕 */
  function refresh(){
    if (!S) return;
    S.travelers.forEach(function(p, i){
      wrap.querySelectorAll('[data-save-btn="' + i + '"]').forEach(function(b){ b.disabled = !dirty(p); });
    });
  }

  /* ── 互動 ── */
  function onField(e){
    var el = e.target, t = el.dataset.t;
    if (el.dataset.room){ if (e.type !== 'change') return; S.room = el.value; el.classList.toggle('ph', !el.value); if (el.value) el.classList.remove('is-err'); refresh(); return; }
    if (el.dataset.q){
      var r = S.form.rows[+el.dataset.r], q = el.dataset.q;
      if (q === 'text'){ r.text = el.value; if (el.value.trim()) el.classList.remove('is-err'); var c = body.querySelector('#rstQCnt' + el.dataset.r); if (c) c.textContent = el.value.length + ' / ' + MAXLEN; return; }
      if (e.type !== 'change') return;
      if (q === 't'){ r.t = el.value; el.classList.toggle('ph', !el.value); if (el.value) el.classList.remove('is-err'); return; }
      if (q === 'item'){ r.item = el.value; return render(); }   /* 重畫：常用快選跟著項目換 */
      if (q === 'quick' && el.value){ r.text = addQuick(r.text, el.value); return render(); }
      return;
    }
    if (el.dataset.e){
      var E = S.edit, k = el.dataset.e;
      if (k === 'text'){ E.text = el.value; if (el.value.trim()) el.classList.remove('is-err'); var ec = body.querySelector('#rstECnt'); if (ec) ec.textContent = el.value.length + ' / ' + MAXLEN; return; }
      if (e.type !== 'change') return;
      if (k === 'item'){ E.item = el.value; return render(); }
      if (k === 'quick' && el.value){ E.text = addQuick(E.text, el.value); return render(); }
      return;
    }
    if (t == null || !el.dataset.f) return;
    var p = S.travelers[+t];
    if (el.dataset.f === 'room' && /\D/.test(el.value)) el.value = el.value.replace(/\D/g, '');   /* 分房只能輸入數字（打字、貼上都過濾） */
    p.f[el.dataset.f] = el.value;
    el.classList.toggle('is-err', p.tried && REQUIRED.indexOf(el.dataset.f) >= 0 && !el.value.trim());
    if (el.tagName === 'SELECT') el.classList.toggle('ph', !el.value);
    refresh();
  }
  body.addEventListener('input', onField);
  body.addEventListener('change', onField);

  function toReqs(){ var t = body.querySelector('.rst-t.req'); if (t) t.scrollIntoView({ block:'start' }); }
  function scrollToCard(i){
    var el = [].filter.call(body.querySelectorAll('[data-card="' + i + '"]'), function(x){ return x.offsetParent; })[0];   /* PC 表格列或 M 卡片，取顯示中的 */
    if (el) el.scrollIntoView({ behavior:'smooth', block:'start' });
  }

  /* 寫回 store：旅客只保留已儲存的資料（未儲存的變更不寫入）＋需求 */
  function commit(){
    store[S.o.no] = {
      room: S.room,
      travelers: S.travelers.map(function(p){ return p.saved ? { f:JSON.parse(p.saved).f } : null; }),
      reqs: S.reqs.map(function(r){ return { t:r.t, item:r.item, text:r.text, st:r.st, stl:r.stl, note:r.note }; })
    };
  }

  function savePax(i){
    var p = S.travelers[i];
    if (!dirty(p)) return;
    if (blockers(p).length){   /* 必填未完成：不在標題列提示，直接把沒填的輸入框標紅，捲到第一個 */
      render(); var e1 = body.querySelector('.is-err'); if (e1) e1.scrollIntoView({ behavior:'smooth', block:'center' });
      return toast('請完成標示紅框的必填欄位');
    }
    p.saved = paxSnap(i); p.tried = false;
    commit();
    S.view = null; render(); scrollToCard(i);
    toast(nameOf(i) + ' 已儲存');
  }
  /* 取消返回：還原為上次儲存的資料並收合 */
  function cancelPax(i){
    var p = S.travelers[i];
    if (p.saved){ var s = JSON.parse(p.saved); p.f = s.f; if (i === 0 && S.o.pax === 1) S.room = s.room; }
    else { p.f = JSON.parse(p.base).f; if (i === 0 && S.o.pax === 1) S.room = ''; }
    p.tried = false; S.view = null; render(); scrollToCard(i);
  }

  function sendReq(){
    var F = S.form, rows = F.rows.filter(rowOn); F.tried = true;
    var bad = rows.filter(function(r){ return r.t === '' || !r.item || !r.text.trim(); });
    if (!rows.length){ render(); toast('請至少填寫一筆特殊需求'); return; }
    if (bad.length){ render(); toast('請完成旅客姓名、需求項目與需求說明'); return; }
    rows.forEach(function(r){ S.reqs.push({ t:+r.t, item:r.item, text:r.text.trim(), st:'', note:'' }); });
    S.form = null; commit(); render();
    var last = body.querySelector('.rst-t.req tbody tr:last-child'); if (last) last.scrollIntoView({ behavior:'smooth', block:'center' });
    toast('已送出 ' + rows.length + ' 筆特殊需求，並留言通知批售業務');
  }
  function saveEdit(){
    var E = S.edit; E.tried = true;
    if (!E.item || !E.text.trim()){ render(); toast('請完成需求項目與需求說明'); return; }
    var r = S.reqs[E.i]; r.item = E.item; r.text = E.text.trim();
    S.edit = null; commit(); render(); toReqs(); toast('已修改特殊需求');
  }

  wrap.addEventListener('click', function(e){
    var b = e.target.closest('[data-act]'); if (!b || !S) return;
    var t = b.dataset.t != null ? +b.dataset.t : null, act = b.dataset.act;
    if (act === 'close') return close();
    if (act === 'discard') return close(true);
    if (act === 'keep'){ S.confirmClose = false; renderFoot(); var d = dirtyList(); if (d.length && S.view !== d[0]){ S.view = d[0]; render(); body.scrollTop = 0; } return; }
    if (act === 'exp'){ if (S.form || S.edit) return toast('請先送出或取消特殊需求'); S.view = t; render(); body.scrollTop = 0; return; }
    if (act === 'cancelPax') return cancelPax(t);
    if (act === 'savePax'){ S.travelers[t].tried = true; return savePax(t); }
    if (act === 'addReq'){
      if (!anyReady() || S.edit) return;
      var ins = S.travelers.map(function(p, i){ return ready(p) ? i : -1; }).filter(function(i){ return i >= 0; });
      S.form = { rows:[], tried:false };
      for (var k = 0; k < REQ_ROWS; k++) S.form.rows.push({ t: k === 0 && ins.length === 1 ? String(ins[0]) : '', item:'', text:'' });
      render(); body.scrollTop = 0; return;
    }
    if (act === 'cancelReq'){ S.form = null; render(); return toReqs(); }
    if (act === 'sendReq') return sendReq();
    if (act === 'editReq'){
      if (S.form) return toast('請先送出或取消新增中的需求');
      var r = S.reqs[+b.dataset.r]; S.edit = { i:+b.dataset.r, item:r.item, text:r.text, tried:false };
      render(); body.scrollTop = 0; return;
    }
    if (act === 'cancelEdit'){ S.edit = null; render(); return toReqs(); }
    if (act === 'saveEdit') return saveEdit();
    if (act === 'delReq'){ S.edit.confirmDel = true; return renderFoot(); }
    if (act === 'keepReq'){ S.edit.confirmDel = false; return renderFoot(); }
    if (act === 'delReqOk'){ S.reqs.splice(S.edit.i, 1); S.edit = null; commit(); render(); toReqs(); toast('已刪除特殊需求'); return; }
    if (act === 'pp'){
      /* 原型：模擬護照辨識回填（未串接 OCR），只補空白欄位 */
      var f = S.travelers[t].f;
      f.cn = f.cn || '王杰軍'; f.birth = f.birth || '1985/03/12';
      f.gender = f.gender || '男'; f.nat = f.nat || NATS[0];   /* 護照機讀區（MRZ）有性別、國籍 */
      f.idno = f.idno || 'A123456789';   /* 台灣護照資料頁的身分證統一編號（待確認辨識服務是否讀得到） */
      f.last = f.last || 'WANG'; f.first = f.first || 'JIEJUN';
      f.ppno = f.ppno || String(300000000 + Math.floor(Math.random() * 99999999));
      f.ppplace = f.ppplace || '台北'; f.ppstart = f.ppstart || '2022/05/10'; f.ppend = f.ppend || '2032/05/09';
      render(); toast('護照辨識完成，已帶入中文姓名、英文姓名、性別、出生年月日、國籍、身分證字號與護照欄位（示意資料），請核對');
      return;
    }
  });

  /* ── 下拉選單面板（取代原生 select 彈出清單；樣式依 Lion DS Select / Menu） ──
     原生 <select> 保留作為資料來源與事件，只攔截它的展開，改開自訂面板 */
  var dd = document.createElement('div');
  dd.className = 'rst-dd'; dd.setAttribute('role', 'listbox'); dd.hidden = true;
  wrap.appendChild(dd);
  var ddSel = null, ddIdx = -1;
  function ddItems(){ return [].slice.call(dd.querySelectorAll('.rst-dd-item:not(.is-disabled)')); }
  function ddActive(i){
    var it = ddItems(); if (!it.length) return;
    ddIdx = (i + it.length) % it.length;
    it.forEach(function(x, k){ x.classList.toggle('is-active', k === ddIdx); });
    it[ddIdx].scrollIntoView({ block:'nearest' });
  }
  function ddPlace(){
    var r = ddSel.getBoundingClientRect(), h = dd.offsetHeight, below = window.innerHeight - r.bottom;
    dd.style.minWidth = r.width + 'px';
    dd.style.left = Math.min(r.left, window.innerWidth - dd.offsetWidth - 8) + 'px';
    dd.style.top = (below < h + 8 && r.top > h + 8 ? r.top - h - 4 : r.bottom + 4) + 'px';
  }
  function ddOpen(sel){
    ddClose();
    ddSel = sel; sel.classList.add('is-open');
    var h = '';
    [].forEach.call(sel.options, function(o){
      if (o.value === '') return;                      /* placeholder 不列入面板 */
      h += '<div class="rst-dd-item' + (o.value === sel.value ? ' is-selected' : '') + (o.disabled ? ' is-disabled' : '') +
           '" role="option" aria-selected="' + (o.value === sel.value) + '" data-v="' + esc(o.value) + '"><span>' + esc(o.textContent) + '</span>' +
           (o.value === sel.value ? '<span class="ck"><i class="ds-ico ds-check"></i></span>' : '') + '</div>';
    });
    dd.innerHTML = h || '<div class="rst-dd-empty">無選項</div>';
    dd.hidden = false;
    ddPlace();
    var it = ddItems(), cur = it.findIndex(function(x){ return x.classList.contains('is-selected'); });
    ddActive(cur >= 0 ? cur : 0);
  }
  function ddClose(){
    if (ddSel) ddSel.classList.remove('is-open');
    dd.hidden = true; ddSel = null; ddIdx = -1;
  }
  function ddPick(v){
    var sel = ddSel; ddClose();
    if (!sel || sel.value === v) { if (sel) sel.focus(); return; }
    sel.value = v;
    sel.dispatchEvent(new Event('input', { bubbles:true }));
    sel.dispatchEvent(new Event('change', { bubbles:true }));
    if (document.body.contains(sel)) sel.focus();
  }
  wrap.addEventListener('mousedown', function(e){
    var sel = e.target.closest('select.rst-inp');
    if (sel){ e.preventDefault(); if (sel.disabled) return; sel.focus(); if (ddSel === sel) ddClose(); else ddOpen(sel); return; }
    if (!e.target.closest('.rst-dd')) ddClose();
  });
  dd.addEventListener('mousedown', function(e){ e.preventDefault(); });
  dd.addEventListener('click', function(e){
    var it = e.target.closest('.rst-dd-item'); if (!it || it.classList.contains('is-disabled')) return;
    ddPick(it.dataset.v);
  });
  dd.addEventListener('mousemove', function(e){
    var it = e.target.closest('.rst-dd-item:not(.is-disabled)'); if (!it) return;
    var k = ddItems().indexOf(it); if (k !== ddIdx){ ddIdx = k; ddItems().forEach(function(x, j){ x.classList.toggle('is-active', j === k); }); }
  });
  wrap.addEventListener('keydown', function(e){
    var sel = e.target.closest && e.target.closest('select.rst-inp'); if (!sel || sel.disabled) return;
    var k = e.key;
    if (ddSel !== sel){
      if (k === 'Enter' || k === ' ' || k === 'ArrowDown' || k === 'ArrowUp'){ e.preventDefault(); ddOpen(sel); }
      return;
    }
    if (k === 'ArrowDown'){ e.preventDefault(); ddActive(ddIdx + 1); }
    else if (k === 'ArrowUp'){ e.preventDefault(); ddActive(ddIdx - 1); }
    else if (k === 'Enter' || k === ' '){ e.preventDefault(); var it = ddItems()[ddIdx]; if (it) ddPick(it.dataset.v); }
    else if (k === 'Escape'){ e.preventDefault(); e.stopPropagation(); ddClose(); }
    else if (k === 'Tab'){ ddClose(); }
  });
  /* 捲動（光箱、列表橫向捲動）或視窗變動時關閉，避免面板與欄位錯位 */
  document.addEventListener('scroll', function(e){ if (ddSel && !dd.contains(e.target)) ddClose(); }, true);
  window.addEventListener('resize', ddClose);

  /* ── 月曆（日期欄位：出生年月日、護照效期起訖日） ──
     輸入框仍可直接打字；點擊或聚焦時開月曆。出生年月日不可選未來日期 */
  var cal = document.createElement('div');
  cal.className = 'rst-cal'; cal.hidden = true; cal.setAttribute('role', 'dialog'); cal.setAttribute('aria-label', '選擇日期');
  wrap.appendChild(cal);
  var calInp = null, calY = 0, calM = 0;
  var WEEK = ['日','一','二','三','四','五','六'];
  function pad(n){ return (n < 10 ? '0' : '') + n; }
  function today(){ var d = new Date(); return new Date(d.getFullYear(), d.getMonth(), d.getDate()); }
  function calFmt(inp){ return 'YYYY/MM/DD'; }   /* 依 03：出生年月日也用 YYYY/MM/DD */
  function calParse(v){
    var m = String(v || '').replace(/\D/g, '').match(/^(\d{4})(\d{2})(\d{2})$/);
    if (!m) return null;
    var d = new Date(+m[1], +m[2] - 1, +m[3]);
    return d.getMonth() === +m[2] - 1 ? d : null;
  }
  function calOut(inp, d){
    var s = d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate());
    return calFmt(inp) === 'YYYYMMDD' ? s : s.slice(0,4) + '/' + s.slice(4,6) + '/' + s.slice(6);
  }
  function calRange(inp){
    var y = today().getFullYear();
    return inp.dataset.f === 'birth' ? { min:1920, max:y, maxDate:today() } : { min:y - 15, max:y + 15, maxDate:null };
  }
  /* 日期月曆（出生年月日、護照效期起日／迄日共用）：單月份月曆（標頭「‹ 年份▾ 月份▾ ›」可直接選年月；前後月份日期灰字；起日／迄日紅圓、中間淡紅區間）
     起日不可晚於迄日、迄日不可早於起日；仍可直接打字 */
  function isPP(inp){ return !!inp && (inp.dataset.f === 'ppstart' || inp.dataset.f === 'ppend'); }
  function ppRender(){
    var rg = calRange(calInp), pp = isPP(calInp), isS = calInp.dataset.f === 'ppstart';
    var si = body.querySelector('[data-f="ppstart"]'), ei = body.querySelector('[data-f="ppend"]');
    /* 護照效期：起日、迄日都標出並顯示區間；出生年月日：只標選取日、不可選未來 */
    var s = pp ? calParse(si && si.value) : calParse(calInp.value), e = pp ? calParse(ei && ei.value) : null;
    /* 標頭：‹ 年份▾ 月份▾ ›（年份在前） */
    var h = '<div class="rst-pcal-h"><button type="button" class="nav prev" data-cal="prev" aria-label="上個月"><i class="ds-ico ds-left-b"></i></button><span class="ym">' +
      '<select class="rst-inp rst-pcal-sel" data-cal="y" aria-label="年">';
    for (var y = rg.max; y >= rg.min; y--) h += '<option value="' + y + '"' + (y === calY ? ' selected' : '') + '>' + y + '年</option>';
    h += '</select><select class="rst-inp rst-pcal-sel" data-cal="m" aria-label="月">';
    for (var m = 0; m < 12; m++) h += '<option value="' + m + '"' + (m === calM ? ' selected' : '') + '>' + (m + 1) + '月</option>';
    h += '</select></span><button type="button" class="nav next" data-cal="next" aria-label="下個月"><i class="ds-ico ds-right-b"></i></button></div>' +
      '<div class="rst-pcal-w">' + WEEK.map(function(w){ return '<span>' + w + '</span>'; }).join('') + '</div><div class="rst-pcal-g">';
    /* 補齊前後月份的日期（灰字，可選），排滿整週 */
    var f1 = new Date(calY, calM, 1), last = new Date(calY, calM + 1, 0), n = f1.getDay() + last.getDate();
    n += (7 - n % 7) % 7;
    for (var i = 0; i < n; i++){
      var d = new Date(calY, calM, 1 - f1.getDay() + i), cls = 'd';
      if (d.getMonth() !== calM) cls += ' out';
      else if (s && e && d > s && d < e) cls += ' in';   /* 前後月份的灰字日期不上區間底色 */
      if (s && +d === +s) cls += ' st' + (e && e > s ? ' has-r' : '');
      if (e && +d === +e) cls += ' ed' + (s && s < e ? ' has-l' : '');
      var off = d.getFullYear() < rg.min || d.getFullYear() > rg.max || (rg.maxDate && d > rg.maxDate) || (pp && ((isS && e && d > e) || (!isS && s && d < s)));
      h += '<button type="button" class="' + cls + '" data-cal="d" data-d="' + calOut(calInp, d) + '"' + (off ? ' disabled' : '') + '><span>' + d.getDate() + '</span></button>';
    }
    cal.innerHTML = '<div class="rst-pcal">' + h + '</div></div>';
  }
  function calRender(){ ppRender(); }   /* 出生年月日、護照效期都用同一種月曆（2026/11/12） */
  function calPlace(){
    var r = calInp.getBoundingClientRect(), h = cal.offsetHeight, below = window.innerHeight - r.bottom;
    cal.style.left = Math.max(8, Math.min(r.left, window.innerWidth - cal.offsetWidth - 8)) + 'px';
    cal.style.top = (below < h + 8 && r.top > h + 8 ? r.top - h - 4 : r.bottom + 4) + 'px';
  }
  function calOpen(inp){
    if (calInp === inp) return;
    calClose();
    calInp = inp; inp.classList.add('is-open'); cal.classList.add('pp');
    var rg = calRange(inp), d = calParse(inp.value) || (inp.dataset.f === 'birth' ? new Date(rg.max - 30, 0, 1) : today());
    calY = Math.min(rg.max, Math.max(rg.min, d.getFullYear())); calM = d.getMonth();
    calRender(); cal.hidden = false; calPlace();
  }
  function calClose(){ if (calInp) calInp.classList.remove('is-open'); cal.hidden = true; calInp = null; }
  function calSet(v){
    var inp = calInp; calClose();
    inp.value = v;
    inp.dispatchEvent(new Event('input', { bubbles:true }));
    inp.dispatchEvent(new Event('change', { bubbles:true }));
  }
  function calShift(n){
    var rg = calRange(calInp), d = new Date(calY, calM + n, 1);
    if (d.getFullYear() < rg.min || d.getFullYear() > rg.max) return;
    calY = d.getFullYear(); calM = d.getMonth(); calRender();
  }
  cal.addEventListener('mousedown', function(e){ if (!e.target.closest('select')) e.preventDefault(); });
  cal.addEventListener('click', function(e){
    var b = e.target.closest('[data-cal]'); if (!b || b.disabled || !calInp) return;
    var a = b.dataset.cal;
    if (a === 'prev') calShift(-1);
    else if (a === 'next') calShift(1);
    else if (a === 'd') calSet(b.dataset.d);
  });
  cal.addEventListener('change', function(e){
    var s = e.target; if (!s.dataset || !calInp) return;
    if (s.dataset.cal === 'y') calY = +s.value;
    if (s.dataset.cal === 'm') calM = +s.value;
    calRender();
  });
  /* 開啟：點擊或聚焦日期欄位；點到月曆與其下拉面板以外的地方就關閉 */
  wrap.addEventListener('focusin', function(e){ var i = e.target.closest && e.target.closest('input.rst-inp.date'); if (i && !i.disabled) calOpen(i); });
  wrap.addEventListener('mousedown', function(e){
    var i = e.target.closest('input.rst-inp.date');
    if (i && !i.disabled){ calOpen(i); return; }
    if (calInp && !e.target.closest('.rst-cal') && !e.target.closest('.rst-dd') && !e.target.closest('.rst-guide')){ gKeepCal = false; calClose(); }
  }, true);
  /* 打字時月曆跟著跳到該月份 */
  wrap.addEventListener('input', function(e){
    if (e.target !== calInp) return;
    var d = calParse(calInp.value); if (!d) return;
    calY = d.getFullYear(); calM = d.getMonth(); calRender();
  });
  wrap.addEventListener('keydown', function(e){
    if (!calInp) return;
    if (e.key === 'Escape' && !ddSel){ e.preventDefault(); calClose(); }
    if (e.key === 'Tab' && e.target === calInp) calClose();
  });
  document.addEventListener('scroll', function(e){ if (calInp && !cal.contains(e.target) && !dd.contains(e.target)) calClose(); }, true);
  window.addEventListener('resize', function(){ if (!calInp) return; var k = calInp; calClose(); if (gKeepCal && document.contains(k)) calOpen(k); });   /* 情境導覽的月曆情境：視窗變動後重開 */


  /* ════════ 情境導覽（原型專用，正式開發移除）：3-74413 的「入名單需求」依講解順序切換所有情境 ════════ */
  var GUIDE_NO = '3-74413';
  var GUIDE = [
    ['總覽｜旅客狀態＋所有需求狀態', '中文姓名在訂單轉 KK 時已由後台輸入，不會有空白姓名。|旅客資料沒有入名單狀態，鎖名單前都能改：PC 點姓名（藍字）進入；M 卡片按「編輯」。|需求：業務未處理＝藍字，可修改、刪除；業務處理後依項目顯示狀態文字（橘＝處理中、綠＝完成-OK、紅＝完成-不ok），不可修改。|旅客資料必填都填寫並儲存，才能替這位旅客新增特殊需求。', { pax:'mix', reqs:true }],
    ['尚無旅客完成資料｜不可新增特殊需求', '還沒有任何旅客把必填資料填寫並儲存時，「新增特殊需求」不能按，旁邊顯示原因。|稱呼（大人／小孩）由訂單帶入，旅客不能新增或刪除。', { pax:'none' }],
    ['填寫旅客資料', 'PC 點姓名（藍字）、M 按卡片的「編輯」，在光箱內切到下一個畫面填寫。|中文姓名已由後台帶入；必填：中文姓名、英文姓名（姓、名）、性別、出生年月日、國籍、身分證字號、護照號碼、發照地、護照效期起日、護照效期迄日、分房。|「護照上傳及辨識」會帶入姓名、性別、出生年月日、國籍、身分證字號與護照欄位，只填空白欄位。', { pax:'none', view:0 }],
    ['填寫旅客資料｜1 人訂單（多「配房差價處理方式」）', '訂單只有 1 位旅客時，「填寫旅客資料」最後多一欄「配房差價處理方式」（必填）。|選項：「未配成再補差價」固定顯示；「直接補單人房型價差」「直接補雙人房型價差」依該團產品部設定顯示，可能只有 1–2 項。|沒選就不能儲存，按儲存後這欄直接標紅框。', { pax:'none', view:0, one:true }],
    ['填寫旅客資料｜日期月曆', '日期欄點擊或聚焦時打開月曆，也可以直接打字。|出生年月日：1920 年到今天，不能選未來；護照效期：今年前後 15 年。|下方空間不夠時月曆往上開。', { pax:'part', view:0, after:'cal' }],
    ['填寫旅客資料｜必填未完成（按儲存後標紅框）', '有修改就能按「儲存修改」；必填沒填齊時不會儲存，沒填的必填輸入框直接標紅框，並捲到第一個紅框。|不在「旅客 N」標題列提示缺幾項；補填後紅框立即消失。', { pax:'part', view:0, tried:true }],
    ['關閉確認｜有未送出資料', '有未送出的資料時按 ×，底部改成橘底確認：列出誰尚未送出，選「放棄並關閉」或「繼續編輯」。|按「取消返回」是使用者主動放棄，直接還原、不再詢問。', { pax:'part', view:0, confirm:true }],
    ['儲存後｜可新增特殊需求', '儲存後回到名單，上方出現提示訊息。|有一位旅客必填完成並儲存，「新增特殊需求」就能按。|沒有任何特殊需求時，不顯示需求表。', { pax:'pending', toast:'黃俊傑 已儲存' }],
    ['編輯旅客資料', '已儲存的旅客點姓名（M 按「編輯」）修改，鎖名單前都能改。|改完一樣要必填齊全才能儲存；按「取消返回」還原成上次儲存的資料。', { pax:'mix', reqs:true, view:0 }],
    ['新增特殊需求', '在光箱內切到下一個畫面，一次最多 3 筆。|旅客選單只列必填已填寫並儲存的旅客，資料未填寫的不會出現。|「帶入常用快選」依需求項目列出常用內容，可連續帶入（用「、」接起來）；訂大床沒有常用內容。|需求說明最多 100 字。', { pax:'mix', form:'blank' }],
    ['新增特殊需求｜未填完送出', '有填任何欄位的那一筆，旅客、項目、說明都必填；沒填的標紅框並出現提示訊息。|三筆都空白時提示「請至少填寫一筆特殊需求」。', { pax:'mix', form:'bad', toast:'請完成旅客姓名、需求項目與需求說明' }],
    ['送出後｜特殊需求表（業務未處理為藍字）', '送出後回到名單，並留言通知批售業務。|新送出的需求沒有狀態（業務未處理），說明是藍字，點了可修改或刪除。', { pax:'mix', reqs:true, toast:'已送出 1 筆特殊需求，並留言通知批售業務' }],
    ['修改特殊需求', '只有業務未處理（藍字）的需求能修改；旅客姓名唯讀，跟訂單編號放同一行。|左下「刪除需求」，右邊「取消返回／確認送出」。', { pax:'mix', reqs:true, edit:'ok' }],
    ['修改特殊需求｜未填完送出', '需求項目、需求說明必填；沒填會標紅框並出現提示訊息。', { pax:'mix', reqs:true, edit:'bad', toast:'請完成需求項目與需求說明' }],
    ['刪除需求確認', '按「刪除需求」後，底部改成橘底確認，不跳瀏覽器視窗。|確定刪除後無法復原。', { pax:'mix', reqs:true, edit:'del' }],
    ['鎖名單｜整張唯讀', '批售業務已鎖定名單（整張訂單一起鎖）：整張唯讀，訂單編號旁顯示「鎖名單」與洽業務提示。|姓名是黑字不能點（M 卡片沒有按鈕），不能填寫或編輯旅客資料、分房。|不能新增特殊需求；已送出的需求（包含業務未處理的）也不能修改或刪除。', { pax:'mix', reqs:true, locked:true }]
  ];
  var gIdx = 0, gRow = null, gKeepCal = false;
  /* 光箱上方的原型說明區：情境列＋規則說明（深灰，正式開發移除） */
  var ptop = document.createElement('div'); ptop.className = 'rst-ptop'; ptop.hidden = true;
  var guide = document.createElement('div'); guide.className = 'rst-guide'; guide.hidden = true;
  var rule = document.createElement('div'); rule.className = 'rst-rule';
  ptop.appendChild(guide); ptop.appendChild(rule); wrap.appendChild(ptop);
  var ORDER_RULE = { '3-74412':['1 人訂單', '訂單只有 1 位旅客時，「填寫旅客資料」最後多一欄「配房差價處理方式」（必填）。|選項：「未配成再補差價」固定顯示；「直接補單人房型價差」「直接補雙人房型價差」依該團產品部設定顯示，可能只有 1–2 項；這張示意訂單的產品部只開「直接補單人房型價差」，所以只有 2 個選項。|沒選就不能儲存，按儲存後這欄直接標紅框。|訂單鎖名單後，跟其他欄位一樣不能改。'], '3-74414':['鎖名單', '批售業務已鎖定名單（整張訂單一起鎖）：整張唯讀，訂單編號旁顯示「鎖名單」與洽業務提示。|姓名是黑字不能點（M 卡片沒有按鈕），不能填寫或編輯旅客資料、分房。|不能新增特殊需求；已送出的需求（包含業務未處理的）也不能修改或刪除。'] };
  function ruleShow(title, text){
    if (!text){ ptop.hidden = true; wrap.classList.remove('has-ptop'); return; }
    rule.innerHTML = '<b>規則｜' + esc(title) + '</b><ul>' + text.split('|').map(function(t){ return '<li>' + esc(t) + '</li>'; }).join('') + '</ul>';
    ptop.hidden = false; wrap.classList.add('has-ptop');
    wrap.style.setProperty('--rst-top', ptop.offsetHeight + 'px');
  }
  function gReqs(){ return [ { t:0, item:'卡單人', text:'先配房，未配成再補差價，若未配成補單人房型價差', st:'ing', note:'待飯店回覆' },
    { t:0, item:'機上餐食', text:'忌牛', st:'', note:'' },
    { t:1, item:'機上餐食', text:'忌豬', st:'ok', note:'' },
    { t:2, item:'機上服務', text:'嬰兒搖籃需求', st:'no', note:'' },
    { t:1, item:'訂大床', text:'蜜月行程，希望安排一大床', st:'ok', note:'' } ]; }
  function gScene(k){
    gIdx = (k + GUIDE.length) % GUIDE.length;
    gKeepCal = false;
    var c = GUIDE[gIdx][2], be = BACKEND[GUIDE_NO];
    ddClose(); calClose();
    open(gRow);                                   /* 先照一般流程開，再覆寫成指定情境 */
    S.o.locked = !!c.locked; S.o.editable = !c.locked;
    if (c.one){ S.o.pax = 1; S.travelers = S.travelers.slice(0, 1); S.room = ''; }   /* 人數不夠呈現的情境：改成 1 人訂單 */
    S.travelers.forEach(function(p, i){
      p.f = baseF(GUIDE_NO, i); p.saved = null; p.tried = false; p.base = snap(p);
      var full = be.pax[i];
      if (c.pax === 'mix' && full) p.f = JSON.parse(JSON.stringify(full));        /* NO 1–3 已填寫並儲存 */
      if (c.pax === 'pending' && i === 0) p.f = JSON.parse(JSON.stringify(full));  /* 只有 NO 1 剛儲存 */
      if (c.pax === 'part' && i === 0){ p.f.last = 'HUANG'; p.f.first = 'CHUNCHIEH'; p.f.gender = '男'; }   /* 填寫中（未儲存） */
      else if (snap(p) !== p.base) p.saved = paxSnap(i);
    });
    S.reqs = c.reqs ? gReqs() : [];
    S.view = c.view != null ? c.view : null;
    if (c.tried) S.travelers[0].tried = true;
    if (c.form){
      S.form = { rows:[], tried:c.form === 'bad' };
      for (var j = 0; j < REQ_ROWS; j++) S.form.rows.push({ t:'', item:'', text:'' });
      if (c.form === 'bad'){ S.form.rows[0] = { t:'0', item:'機上餐食', text:'忌牛' }; S.form.rows[1] = { t:'1', item:'', text:'' }; }
    }
    if (c.edit){ var r = S.reqs[1]; S.edit = { i:1, item:r.item, text:c.edit === 'bad' ? '' : r.text, tried:c.edit === 'bad', confirmDel:c.edit === 'del' }; }
    S.confirmClose = !!c.confirm;
    render(); body.scrollTop = 0;
    if (c.after === 'cal'){ gKeepCal = true; setTimeout(function(){ var bi = body.querySelector('[data-f="birth"]'); if (bi) calOpen(bi); }, 300); }
    var tt = wrap.querySelector('#rstToast'); clearTimeout(tt._t); tt.classList.remove('is-on');
    if (c.toast){ toast(c.toast); clearTimeout(tt._t); }   /* 導覽時提示訊息不自動消失，方便講解 */
    gDraw(); ruleShow(GUIDE[gIdx][0], GUIDE[gIdx][1]);
  }
  function gDraw(){
    guide.innerHTML = '<span class="cap">情境</span>' +
      '<button type="button" data-g="prev" aria-label="上一個情境">‹</button>' +
      '<select data-g="sel" aria-label="選擇情境">' + GUIDE.map(function(g, i){ return '<option value="' + i + '"' + (i === gIdx ? ' selected' : '') + '>' + (i + 1) + '. ' + g[0] + '</option>'; }).join('') + '</select>' +
      '<button type="button" data-g="next" aria-label="下一個情境">›</button>' +
      '<span class="n">' + (gIdx + 1) + ' / ' + GUIDE.length + '</span>';
  }
  guide.addEventListener('click', function(e){
    var b = e.target.closest('[data-g]'); if (!b) return;
    if (b.dataset.g === 'prev') gScene(gIdx - 1);
    if (b.dataset.g === 'next') gScene(gIdx + 1);
  });
  guide.addEventListener('change', function(e){ if (e.target.dataset.g === 'sel') gScene(+e.target.value); });
  function gStart(row){ gRow = row; guide.hidden = false; gScene(0); }

  /* ── 入口：只有 KK（含已鎖名單）才顯示「入名單需求」「加購高鐵」 ── */
  [].forEach.call(document.querySelectorAll('.cur-tr:not(.head)'), function(row){
    var st = row.children[7].lastElementChild.textContent.trim();
    if (st === 'KK') return;
    [].forEach.call(row.querySelectorAll('.dash'), function(a){
      var t = a.textContent.trim(); if (t === '入名單需求' || t === '加購高鐵') a.hidden = true;
    });
  });

  /* ── 入口：需求相關 → 入名單需求 ── */
  document.addEventListener('click', function(e){
    var a = e.target.closest('.cur-tr .dash');
    if (!a || a.textContent.trim() !== '入名單需求') return;
    e.preventDefault();
    var row = a.closest('.cur-tr');
    if (row.children[0].lastElementChild.textContent.trim() === GUIDE_NO) return gStart(row);   /* 情境導覽入口 */
    open(row);
  });
})();
