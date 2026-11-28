
// ✅ 이천 오투무인텔 스폰서를 띄울 트리거 여행지 이름 목록(현재는 사용 안 하지만 예비로 유지)
window.O2_SPONSOR_TRIGGER_PLACES = [
  "광주 화담숲",
  "이천 도자기마을",
  "이천 산수유마을",
  "곤지암리조트 스키월드",
  "여주 신륵사",
  "여주 영녕릉"
];
// __bvO2SponsorShown 는 더 이상 사용하지 않음





// ================== 이천 오투무인텔 스폰서 카드 삽입 + 트리거 판단 공용 함수 ==================

// widgetNo: 2 또는 3 (어느 위젯에서 뽑혔는지)
function injectO2SponsorCard(widgetNo){
  var detailId = (widgetNo === 3 ? 'detail_3' : 'detail_2');
  var detailEl = document.getElementById(detailId);
  if (!detailEl) return;

  // 이미 붙어 있으면 다시 만들지 않고 show만
  var next = detailEl.nextElementSibling;
  if (next && next.classList.contains('bv-sponsor-o2')) {
    next.style.display = 'block';
    return;
  }

  var section = document.createElement('section');
  section.className = 'bv-sponsor-card bv-sponsor-o2';
section.innerHTML = `
<div class="bv-sponsor-tag">광고 · 
  <a href="https://o2hotel.qshop.ai/" 
     target="_blank" 
     rel="noopener"
     class="bv-sponsor-link">
    이천 오투무인텔
  </a>
</div>

<h4 class="bv-sponsor-title">
  <span class="bv-place-name"></span>  이천·광주·여주 근교 휴식 스팟
</h4>


  <p class="bv-sponsor-text">
    이천·광주·여주 인근 드라이브 여행 후 조용하게 쉬기 좋은 합리적인 무인텔입니다.
    넉넉한 주차 공간과 비대면 체크인으로 부담 없이 이용할 수 있어요.
  </p>
  <div class="bv-sponsor-cta-row">
    <a href="https://naver.me/xHgcGW0K"
       class="bv-pill-cta bv-pill-cta--map"
       target="_self">
      🚗 네이버 길안내
    </a>
    <a href="https://booking.naver.com/booking/3/bizes/1049857"
       class="bv-pill-cta bv-pill-cta--book"
       target="_self">
      🏨 대실·숙박 예약하기
    </a>
    <a href="tel:0316311717"
       class="bv-pill-cta bv-pill-cta--tel"
       target="_self">
      ☎ 간편 전화 예약
    </a>
  </div>
`;


  detailEl.insertAdjacentElement('afterend', section);
}






// placeName: 관광지 이름 문자열, widgetNo: 2 또는 3
function maybeShowO2SponsorCard(placeName, widgetNo) {
  var detailId = (widgetNo === 3 ? 'detail_3' : 'detail_2');
  var detailEl = document.getElementById(detailId);
  if (!detailEl) return;

  var name = (placeName || '').trim();

  // ✨ 정확히 6개 관광지 이름일 때만 트리거
  var triggers = window.O2_SPONSOR_TRIGGER_PLACES || [];
  var isTrigger = triggers.indexOf(name) !== -1;

  // 현재 detail_x 바로 아래에 붙어 있는 스폰서 카드 찾기
  var card = detailEl.nextElementSibling;
  if (!card || !card.classList.contains('bv-sponsor-o2')) {
    card = null;
  }

  if (isTrigger) {
    // 6개 중 하나면 카드 show (없으면 생성)
    injectO2SponsorCard(widgetNo);
  } else if (card) {
    // 다른 여행지면 해당 위젯 카드만 숨기기
    card.style.display = 'none';
  }
}



(function(){
  var SCROLL_KEY = 'krp_v5_scroll_y';
  var ANCHOR_KEY = 'krp_v5_anchor_id';

  function remember(anchorId){
    try{
      var y =
        window.pageYOffset ||
        document.documentElement.scrollTop ||
        document.body.scrollTop ||
        0;
      sessionStorage.setItem(SCROLL_KEY, String(y));
      if(anchorId){
        sessionStorage.setItem(ANCHOR_KEY, anchorId);
      }
    }catch(e){
      // 세션스토리지 차단 환경은 무시
    }
  }

  function restore(){
    try{
      var savedY = sessionStorage.getItem(SCROLL_KEY);
      var anchorId = sessionStorage.getItem(ANCHOR_KEY);
      if(savedY !== null){
        sessionStorage.removeItem(SCROLL_KEY);
        sessionStorage.removeItem(ANCHOR_KEY);
        var y = parseInt(savedY, 10);
        if(!isNaN(y) && y >= 0){
          setTimeout(function(){
            window.scrollTo(0, y);
          }, 0);
          return;
        }
      }
      if(anchorId){
        sessionStorage.removeItem(ANCHOR_KEY);
        var el = document.getElementById(anchorId);
        if(el){
          setTimeout(function(){
            el.scrollIntoView({behavior:'auto',block:'center'});
          },0);
        }
      }
    }catch(e){}
  }

  window.__krpRememberScroll = remember;

  if(document.readyState === 'complete' || document.readyState === 'interactive'){
    restore();
  }else{
    document.addEventListener('DOMContentLoaded', restore);
  }
})();


(function(){
  var ORDER = [
    { key:'see',   label:'[볼거리]',      cls:'kw-see'   },
    { key:'eat',   label:'[먹거리]',      cls:'kw-eat'   },
    { key:'do',    label:'[할거리]',      cls:'kw-do'    },
    { key:'photo', label:'[사진 포인트]',  cls:'kw-photo'}
  ];

  // 문자열 정리: 이 안에서 엔티티/불릿/이모지 변형 전부 제거
  function normalizeText(str){
    if (!str) return '';
    var s = String(str);
    try{
      // 1) &amp;#8226; 같이 이중 인코딩된 것 먼저 정리
      s = s.replace(/&amp;#/g, '&#');

      // 2) 숫자 엔티티(예: &#8226;) 통째로 제거
      s = s.replace(/&#\d+;?/g, '');

      // 3) 이름 있는 불릿 엔티티 &bull; 제거
      s = s.replace(/&bull;?/gi, '');

      // 4) 실제 불릿 문자 제거 (우리가 앞에서 '• '를 붙여주므로 원본에 있는 건 다 삭제)
      s = s.replace(/\u2022/g, '');

      // 5) 이모지 variation selector 제거 (FE0F)
      s = s.replace(/\uFE0F/g, '');

      return s;
    }catch(e){
      return s;
    }
  }

  // textContent 전용 안전 출력
  function safeText(el, text){
    el.textContent = normalizeText(text);
  }

  function renderDetailCard(containerId, region, place){
    var box = document.getElementById(containerId);
    if (!box) return;

    var dataMap = window.__KR_DETAIL_DATA__ || {};
    var info = dataMap[place];
    if (!info){
      box.style.display = 'none';
      box.textContent = '';
      return;
    }

    box.style.display = 'block';
    box.textContent = '';

    // 1) 스토리 라인 (● + 문장)
    if (info.story){
      var p = document.createElement('p');
      p.className = 'kr-detail-story';
      safeText(p, '• ' + info.story);
      box.appendChild(p);
    }

    // 2) 여행 타입 알약
    if (Array.isArray(info.type) && info.type.length){
      var row = document.createElement('div');
      row.className = 'kr-detail-type-row';
      info.type.forEach(function(t){
        var pill = document.createElement('span');
        pill.className = 'kr-type-pill';
        safeText(pill, t);
        row.appendChild(pill);
      });
      box.appendChild(row);
    }

    // 3) 부드러운 구분선
    var hr = document.createElement('div');
    hr.className = 'detail-soft-hr';
    box.appendChild(hr);

    // 4) 볼거리/먹거리/할거리/사진 포인트 : 좌측 라벨 + 우측 알약 태그
    ORDER.forEach(function(item){
      var arr = info[item.key];
      if (!Array.isArray(arr) || !arr.length) return;

      // 한 줄(카테고리) 컨테이너
      var row = document.createElement('div');
      row.className = 'kr-detail-row';

      // 좌측 카테고리 라벨
      var head = document.createElement('div');
      head.className = 'kr-detail-head ' + item.cls;
      // 보기에는 대괄호 제거한 텍스트 사용
      safeText(head, item.label.replace(/\[|\]/g, ''));
      row.appendChild(head);

      // 우측 알약들 컨테이너
      var wrap = document.createElement('div');
      wrap.className = 'kr-detail-pill-wrap';

      arr.forEach(function(text){
        var pill = document.createElement('button');
        pill.type = 'button';
        pill.className = 'kr-detail-pill ' + item.cls;

        // 텍스트 정리 후 표시
        var normalized = normalizeText(text || '');
        safeText(pill, normalized);

        var q = region + ' ' + place + ' ' + normalized;
        pill.title = q + ' 구글 검색';

        pill.addEventListener('click', function(){
          try{
            if (window.__krpRememberScroll){
              var anchorId = (containerId === 'detail_2') ? 'krbox2' : 'krbox3';
              window.__krpRememberScroll(anchorId);
            }
          }catch(e){}
          var url = 'https://www.google.com/search?q=' + encodeURIComponent(q);
          window.location.href = url;
        });

        wrap.appendChild(pill);
      });

      row.appendChild(wrap);
      box.appendChild(row);
    });

    // 5) Tip 문단
    if (Array.isArray(info.tips) && info.tips.length){
      var tt = document.createElement('div');
      tt.className = 'kr-detail-tip-title';
      safeText(tt, '여행 Tip');
      box.appendChild(tt);

      var tlist = document.createElement('ul');
      tlist.className = 'kr-detail-tip-list';
      info.tips.forEach(function(t){
        var li = document.createElement('li');
        // 앞에 불릿은 코드에서 직접 붙여줌 → 데이터 안의 &amp;#8226; 등은 normalizeText에서 제거
        safeText(li, '• ' + t);
        tlist.appendChild(li);
      });
      box.appendChild(tlist);
    }
  }

  window.__krRenderDetailCard = renderDetailCard;
})();


function safeText(el, text){
  var s = text || "";

  try {
    s = s
      .replace(/&amp;/g,"&")
      .replace(/&lt;/g,"<")
      .replace(/&gt;/g,">")
      .replace(/&quot;/g,'"')
      .replace(/&#39;/g,"'")
      .replace(/&#\d+;/g,"")   // 엔티티 삭제
      .replace(/\uFE0F/g,"");  // emoji variation selector 제거
  } catch(e){}

  el.textContent = s;
}


  // 결과판에 찍을 텍스트용 정리 함수 (전역)
  function krpNormalizeText(text){
    if (!text) return '';
    var s = String(text);
    try {
      s = s
        .replace(/&amp;#/g, '&#')   // 이중 인코딩 정리 (&amp;#8226; → &#8226;)
        .replace(/&#\d+;?/g, '')   // 숫자 엔티티 제거 (&#183; 등)
        .replace(/&bull;?/gi, '')  // &bull; 제거
        .replace(/\u2022/g, '')    // 실제 불릿 문자(•) 제거
        .replace(/\uFE0F/g, '');   // 이모지 variation selector 제거
    } catch(e){}
    return s;
  }
