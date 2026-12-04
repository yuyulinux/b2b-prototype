/* 現行 B2B 訂單列表光箱重刻：注入光箱 HTML，並把列表入口接上 */
(function(){
  /* 2026/11/10 統一成「旅客名單」光箱的規則：標題列 40、關閉鈕 40×40、內容區 16、按鈕在底部固定區置中
     寬度統一 792（設計稿 790）；高度依內容，超過可視高度時內容區捲動 */
  var HTML = [
    '<div class="lbx-mask" id="lb-order"><div class="mdl" role="dialog" aria-modal="true">' +
      '<div class="mdl-h"><span class="lbx-t">訂單明細</span></div><button class="mdl-x" type="button" data-close aria-label="關閉"><img src="assets/figma/ds/close-bold.svg" width="24" height="24" alt=""></button>' +
      '<div class="mdl-b">' +
        '<div class="ord-head"><div><b>親愛的<span class="red">許*仁</span>先生/小姐：</b><br><b>感謝您~我們已經收到您的訂單需求，請於上班時間24小時內繳交訂金/作業金…</b><br>訂單編號：2026-142061 <span class="red">候補單</span>　下單時間：2026/10/19 11:38</div><div>服務人員：簡圈圈<br>聯絡電話：09XX-XXX-XXX<br>E-MAIL：（業務信箱）</div></div>' +
        '<p>產品代碼：24JHD07AC-T</p>' +
        '<h4>北海道旅遊｜省最大北海道.保證入住星野度假村.微笑海灘.水之教堂.旭山動物園.浪漫小樽運河五日</h4>' +
        '<div class="lbx-sec"><span class="bar"></span>航班參考</div>' +
        '<div class="flight"><span>去程</span><span>2026/12/07 (一) <b>06:55</b> 桃園機場 → 2026/12/07 (一) <b>11:55</b> 札幌新千歲機場　長榮航空 BR166</span><span>回程</span><span>2026/12/11 (五) <b>13:00</b> 札幌新千歲機場 → 2026/12/11 (五) <b>16:20</b> 桃園機場　長榮航空 BR165</span></div>' +
        '<div class="lbx-sec"><span class="bar"></span>人數</div>' +
        '<p class="dim">（以下為人數、旅客、費用明細…）</p>' +
      '</div>' +
    '</div></div>',
    '<div class="lbx-mask" id="lb-price"><div class="mdl" role="dialog" aria-modal="true">' +
      '<div class="mdl-h"><span class="lbx-t">價格說明（以 TWD 計價）</span></div><button class="mdl-x" type="button" data-close aria-label="關閉"><img src="assets/figma/ds/close-bold.svg" width="24" height="24" alt=""></button>' +
      '<div class="mdl-b">' +
        '<h4>北海道旅遊｜省最大北海道.保證入住星野度假村.微笑海灘.水之教堂.旭山動物園.浪漫小樽運河五日</h4>' +
        '<p>產品代碼：24JHD07AC-T<br>出發日期：2026/12/07(一) ~ 2025/06/19(四)<br>應付訂金：<span class="red">TWD 20,000</span><br>身分說明：【大人】滿12歲以上；【小孩】滿2歲-未滿12歲；【嬰兒】未滿2歲之旅客。<br>本售價按該行程所有出發日期中最低價格的費用，您最後的價格會依出發日期、出行人數、所選飯店或艙房而有所不同。</p>' +
        '<div class="pr"><div class="lbx-k">行程費用</div>' +
        '<div class="col"><span>大人</span><span></span><span>同業</span><span>49,188起</span><span>同業 Join</span><span>--</span><span>直客</span><span>50,089起</span><span>直客 Join</span><span>--</span></div>' +
        '<div class="col dim"><span>小孩佔床</span><span></span><span>同業</span><span>--</span><span>同業 Join</span><span>--</span><span>直客</span><span>--</span><span>直客 Join</span><span>--</span></div>' +
        '<div class="col dim"><span>小孩不佔床</span><span></span><span>同業</span><span>--</span><span>同業 Join</span><span>--</span><span>直客</span><span>--</span><span>直客 Join</span><span>--</span></div>' +
        '<div class="col dim"><span>小孩加床</span><span></span><span>同業</span><span>--</span><span>同業 Join</span><span>--</span><span>直客</span><span>--</span><span>直客 Join</span><span>--</span></div>' +
        '<div class="col dim"><span>嬰兒</span><span></span><span>同業</span><span>--</span><span>同業 Join</span><span>--</span><span>直客</span><span>--</span><span>直客 Join</span><span>--</span></div>' +
        '</div>' +
      '</div>' +
    '</div></div>',
    '<div class="lbx-mask" id="lb-affidavit"><div class="mdl" role="dialog" aria-modal="true">' +
      '<div class="mdl-h"><span class="lbx-t">證照自理、自帶切結書</span></div><button class="mdl-x" type="button" data-close aria-label="關閉"><img src="assets/figma/ds/close-bold.svg" width="24" height="24" alt=""></button>' +
      '<div class="mdl-b">' +
        '<div id="affForm">' +
        '<table class="tb"><tr><th>訂單編號</th><th>團號</th><th>產品名稱</th></tr><tr><td>2026-142061</td><td>24JHD07AC</td><td>每月一物北海道戲雪函千5日</td></tr></table>' +
        '<div class="fld"><span class="lbx-lbl">證照名稱<i>*</i></span><input class="inp" id="affName" placeholder="請輸入證照名稱"></div>' +
        '<div class="fld"><span class="lbx-lbl">證照狀態<i>*</i></span><div class="opts"><label class="chk"><input type="checkbox" name="affSt"><i></i>自理</label><label class="chk"><input type="checkbox" name="affSt"><i></i>自帶</label></div></div>' +
        '<div class="fld"><span class="lbx-lbl">旅客名單<i>*</i></span><div class="opts"><label class="chk"><input type="checkbox" id="affAll"><i></i>全選</label><label class="chk"><input type="checkbox" name="affPax"><i></i>旅客1</label><label class="chk"><input type="checkbox" name="affPax"><i></i>旅客2</label></div></div>' +
        '</div>' +
      '</div><div class="mdl-f"><button class="lbx-btn red" type="button" id="affPrint" disabled>列印切結書</button></div>' +
    '</div></div>',
    '<div class="lbx-mask" id="lb-msg"><div class="mdl" role="dialog" aria-modal="true">' +
      '<div class="mdl-h"><span class="lbx-t">新增留言</span></div><button class="mdl-x" type="button" data-close aria-label="關閉"><img src="assets/figma/ds/close-bold.svg" width="24" height="24" alt=""></button>' +
      '<div class="mdl-b">' +
        '<div class="lbx-ord">訂單編號：2026-142061</div>' +
        '<div class="fld"><span class="lbx-lbl">留言對象<i>*</i></span><div class="opts"><label class="chk"><input type="checkbox" checked><i></i>雄獅業務：簡圈圈</label></div></div>' +
        '<div class="fld"><span class="lbx-lbl">留言內容<i>*</i></span><textarea class="inp" placeholder="請輸入留言內容"></textarea></div>' +
      '</div><div class="mdl-f"><button class="lbx-btn red" type="button">留言</button></div>' +
    '</div></div>',
    '<div class="lbx-mask" id="lb-seminar"><div class="mdl" role="dialog" aria-modal="true">' +
      '<div class="mdl-h"><span class="lbx-t">說明會資訊</span></div><button class="mdl-x" type="button" data-close aria-label="關閉"><img src="assets/figma/ds/close-bold.svg" width="24" height="24" alt=""></button>' +
      '<div class="mdl-b">' +
        '<table class="tb"><tr><th>說明會時間</th><th>說明會地點</th><th>備註＆視訊連結</th></tr><tr><td>2025/12/31 11:30</td><td>視訊說明會(台北)</td><td>（備註文字）</td></tr></table>' +
      '</div>' +
    '</div></div>',
    '<div class="lbx-mask" id="lb-gold"><div class="mdl" role="dialog" aria-modal="true">' +
      '<div class="mdl-h"><span class="lbx-t">使用旺來金</span></div><button class="mdl-x" type="button" data-close aria-label="關閉"><img src="assets/figma/ds/close-bold.svg" width="24" height="24" alt=""></button>' +
      '<div class="mdl-b">' +
        '<div class="lbx-box"><dl><dt>旺來金尚餘金額</dt><dd>TWD 0</dd><dt>現行適用專案</dt><dd>—</dd><dt>本單可用旺來金</dt><dd class="red">TWD 0</dd></dl></div>' +
        '<div class="row-in"><label class="chk"><input type="checkbox"><i></i>確認使用旺來金</label><input class="inp" placeholder="TWD 請輸入"><span>抵扣本單尾款</span></div>' +
      '</div><div class="mdl-f"><button class="lbx-btn red" type="button" disabled>送出</button></div>' +
    '</div></div>',
    '<div class="lbx-mask" id="lb-contact"><div class="mdl" role="dialog" aria-modal="true">' +
      '<div class="mdl-h"><span class="lbx-t">聯絡人資訊</span></div><button class="mdl-x" type="button" data-close aria-label="關閉"><img src="assets/figma/ds/close-bold.svg" width="24" height="24" alt=""></button>' +
      '<div class="mdl-b">' +
        '<div class="tbw"><table class="tb"><tr><th>客人姓名</th><th>身分證字號</th><th>電子信箱</th><th>聯絡電話</th><th>行動電話</th><th>傳真電話</th></tr><tr><td>王○○</td><td>-</td><td>example@mail.com</td><td>-</td><td>09XX-XXX-XXX</td><td>-</td></tr></table></div>' +
      '</div>' +
    '</div></div>'
  ].join('\n');
  var wrap = document.createElement('div'); wrap.className = 'lbx'; wrap.innerHTML = HTML;
  document.body.appendChild(wrap);

  /* 自帶切結書：證照名稱有填、證照狀態至少勾一個、旅客至少勾一位，「列印切結書」才可按（同現行） */
  var aff = wrap.querySelector('#affForm');
  function affSync(){
    var pax = aff.querySelectorAll('[name=affPax]'), paxOn = aff.querySelectorAll('[name=affPax]:checked').length;
    aff.querySelector('#affAll').checked = paxOn === pax.length;
    wrap.querySelector('#affPrint').disabled = !(aff.querySelector('#affName').value.trim()
      && aff.querySelector('[name=affSt]:checked') && paxOn);
  }
  aff.addEventListener('input', function(e){
    if (e.target.id === 'affAll'){ var on = e.target.checked; aff.querySelectorAll('[name=affPax]').forEach(function(c){ c.checked = on; }); }
    affSync();
  });
  function open(id){ var m = document.getElementById(id); if (m) m.classList.add('lbx-on'); }
  window.lbxOpen = open;
  wrap.addEventListener('click', function(e){
    var m = e.target.closest('.lbx-mask');
    if (m && (e.target === m || e.target.closest('[data-close]'))) m.classList.remove('lbx-on');
  });
  document.addEventListener('keydown', function(e){
    if (e.key === 'Escape') wrap.querySelectorAll('.lbx-mask.lbx-on').forEach(function(m){ m.classList.remove('lbx-on'); });
  });
  /* 列表入口 → 光箱（依現行網站的對應） */
  var MAP = [
    ['.cur-tr:not(.head) > div:first-child a.lk', 'lb-order'],
    ['.cur-price', 'lb-price'],
    ['.cur-wl:not(.off)', 'lb-gold'],
    ['.js-contact', 'lb-contact'],
    ['.dash', 'lb-affidavit', '自帶切結書'],
    ['.dash', 'lb-msg', '留言'],
    ['.dash', 'lb-seminar', '行前說明會']
  ];
  document.addEventListener('click', function(e){
    for (var i = 0; i < MAP.length; i++){
      var el = e.target.closest(MAP[i][0]);
      if (el && (!MAP[i][2] || el.textContent.trim() === MAP[i][2])){ e.preventDefault(); open(MAP[i][1]); return; }
    }
  });
})();
