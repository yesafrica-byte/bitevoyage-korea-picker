(()=>{'use strict';
const btn=document.getElementById('install'),status=document.getElementById('status'),help=document.getElementById('help'),device=document.getElementById('device'),play=document.getElementById('play');
let prompt=null,confirmed=false,busy=false;
const standalone=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
const ua=navigator.userAgent; if(/FBAN|FBAV|Instagram|Threads|KAKAOTALK|NAVER\s*\(/i.test(ua)){help.open=true;}const ios=/iPhone|iPad|iPod/i.test(ua)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
device.textContent=ios?'Safari 공유 메뉴에서 홈 화면에 추가를 선택하세요.':/Android/i.test(ua)?'Chrome 메뉴에서 앱 설치 또는 홈 화면에 추가를 선택하세요.':'Chrome 또는 Edge의 설치 메뉴를 이용하세요. 지원하지 않으면 북마크를 사용하세요.';
function refresh(){const done=confirmed||standalone();btn.hidden=done;btn.disabled=busy;btn.classList.toggle('primary',!done);play.classList.toggle('primary',done);btn.textContent=prompt?'홈 화면에 아이콘 추가':'홈 화면에 추가 방법';if(done)status.textContent='홈 화면 아이콘에서 여행지 뽑기를 열 수 있습니다.';else if(prompt)status.textContent='이 브라우저에서 설치할 수 있습니다.';else status.textContent='자동 설치 버튼이 지원되지 않으면 아래 설치 방법을 이용하세요.';}
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();prompt=e;refresh();});
window.addEventListener('appinstalled',()=>{confirmed=true;prompt=null;refresh();});
btn.addEventListener('click',async()=>{if(busy)return;if(!prompt){help.open=true;return;}const p=prompt;prompt=null;busy=true;refresh();let message='';try{await p.prompt();const choice=await p.userChoice;message=choice.outcome==='accepted'?'설치 요청을 완료했습니다. 홈 화면을 확인하세요.':'설치하지 않았습니다. 브라우저 메뉴로 다시 시도할 수 있습니다.';}catch(e){message='자동 설치를 열 수 없습니다. 아래 안내를 이용하세요.';help.open=true;}finally{busy=false;refresh();if(!confirmed&&message)status.textContent=message;}});
if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{});refresh();
})();
