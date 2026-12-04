/* EL CLASSCO Purple Galaxy Launcher shell. Existing app IDs and feature logic stay intact. */
(function(){
 function boot(){
  if(document.body.dataset.launcherBuilt==='1')return;
  var main=document.querySelector('main#top'),header=document.querySelector('body > header');
  var hero=main&&main.querySelector('.hero'),showcase=hero&&hero.querySelector('.hero-showcase'),heroMain=hero&&hero.querySelector('.hero-main');
  var games=document.getElementById('games');
  if(!main||!header||!hero||!games)return;
  document.body.dataset.launcherBuilt='1';
  var nav=header.querySelector('.links'),accountButton=document.getElementById('authAccountBtn');
  if(nav)nav.innerHTML='<a href="#ecx-store">MAĞAZA</a><a href="#games">KEŞFET</a><a href="#ecx-library">KÜTÜPHANEM</a><a href="#ecx-universe">OYUNCU</a><a href="#about">TOPLULUK</a><a href="./roblox.html">ROBLOX</a><button class="ecx-settings-trigger" id="ecxSettingsTrigger" type="button" aria-expanded="false">⚙ GÖRÜNÜM</button><a class="discord" href="https://discord.gg/rJBhRxVuY" target="_blank" rel="noopener noreferrer">DISCORD ↗</a>';
  if(nav&&accountButton)nav.appendChild(accountButton);
  var welcome=document.createElement('section');welcome.className='launcher-welcome wrap';
  welcome.innerHTML='<div class="launcher-welcome-copy"><span class="launcher-overline">EL CLASSCO GAME STORE</span><h1>OYUNUNU BUL.<br><em>GALAKSİYİ KEŞFET.</em></h1><p>Yeni dünyalara açıl. Oyunları keşfet, kütüphaneni oluştur ve EL CLASSCO topluluğuna katıl.</p><div class="launcher-cta"><a href="#ecx-store">MAĞAZAYA GİT <b>↗</b></a><a class="secondary" href="#games">TÜM OYUNLAR</a></div><div class="launcher-proof"><span><b id="launcherGameCount">—</b> OYUN</span><span><b>GALAKSİ</b> MODU</span><span><b id="launcherVisitors">—</b> AKTİF OYUNCU</span></div></div><div class="launcher-feature"></div>';
  if(showcase)welcome.querySelector('.launcher-feature').appendChild(showcase);
  var count=heroMain&&heroMain.querySelector('#gameCount'),countMirror=welcome.querySelector('#launcherGameCount');
  if(count){var syncCount=function(){countMirror.textContent=count.textContent;};syncCount();new MutationObserver(syncCount).observe(count,{childList:true,characterData:true,subtree:true});}
  var visitors=heroMain&&heroMain.querySelector('#activeVisitors');
  if(visitors){var syncVisitors=function(){welcome.querySelector('#launcherVisitors').textContent=visitors.textContent;};syncVisitors();new MutationObserver(syncVisitors).observe(visitors,{childList:true,characterData:true,subtree:true});}
  hero.remove();
  var discovery=document.createElement('div');discovery.className='launcher-discovery wrap';
  discovery.innerHTML='<div class="launcher-section-heading"><div><span>START EXPLORING</span><h2>Oyun dünyasını keşfet</h2><p>Yeni oyunlar bul, koleksiyonunu büyüt.</p></div><a href="#games">TÜM KATALOĞU GÖR →</a></div>';
  var announcements=document.getElementById('announcementsSection'),daily=main.querySelector('.featured-wrap'),trending=document.getElementById('trendingSection');
  if(announcements)discovery.appendChild(announcements);if(daily)discovery.appendChild(daily);if(trending)discovery.appendChild(trending);
  main.prepend(welcome);main.insertBefore(discovery,document.getElementById('ecx-store')||games);
  var store=document.getElementById('ecx-store');
  if(store){var storeTitle=store.querySelector('h2');if(storeTitle)storeTitle.textContent='Oyun mağazası';var anchor=document.createElement('span');anchor.id='ecx-library';anchor.style.scrollMarginTop='100px';store.prepend(anchor);}
  var title=games.querySelector('h2'),subtitle=games.querySelector('.subtitle'),kicker=games.querySelector('.kicker');
  if(title)title.textContent='Tüm oyun kataloğu';if(subtitle)subtitle.textContent='Favori oyunlarını keşfet, koleksiyonuna ekle ve toplulukla buluş.';if(kicker)kicker.textContent='DISCOVER YOUR NEXT GAME';
  /* Appearance settings affect only presentation, never account or game data. */
  if(nav&&!document.getElementById('ecxSettingsPanel')){
   var settings=document.createElement('div');settings.className='ecx-settings-panel';settings.id='ecxSettingsPanel';
   settings.innerHTML='<h3>GÖRÜNÜM AYARLARI</h3><div class="ecx-settings-row"><span>Kart görünümü</span><button type="button" id="ecxCompactToggle">Kompakt</button></div><div class="ecx-settings-row"><span>Animasyonlar</span><button type="button" id="ecxMotionToggle">Açık</button></div><div class="ecx-settings-row"><span>Galaksi arka planı</span><button type="button" id="ecxGalaxyToggle">Açık</button></div><p class="ecx-settings-note">Bu ayarlar yalnızca arayüz görünümünü değiştirir.</p>';
   nav.style.position='relative';nav.appendChild(settings);
   var trigger=document.getElementById('ecxSettingsTrigger');
   trigger&&trigger.addEventListener('click',function(){var opened=settings.classList.toggle('open');trigger.setAttribute('aria-expanded',String(opened));});
   document.addEventListener('click',function(e){if(!settings.contains(e.target)&&e.target!==trigger){settings.classList.remove('open');trigger&&trigger.setAttribute('aria-expanded','false');}});
   var compact=document.getElementById('ecxCompactToggle'),motion=document.getElementById('ecxMotionToggle'),galaxy=document.getElementById('ecxGalaxyToggle');
   compact&&compact.addEventListener('click',function(){document.body.classList.toggle('ec-compact');compact.textContent=document.body.classList.contains('ec-compact')?'Rahat':'Kompakt';});
   motion&&motion.addEventListener('click',function(){document.body.classList.toggle('ec-no-motion');motion.textContent=document.body.classList.contains('ec-no-motion')?'Kapalı':'Açık';});
   galaxy&&galaxy.addEventListener('click',function(){document.body.classList.toggle('ec-galaxy-off');galaxy.textContent=document.body.classList.contains('ec-galaxy-off')?'Kapalı':'Açık';});
  }
  var about=document.getElementById('about'),aboutTitle=about&&about.querySelector('h3');if(aboutTitle)aboutTitle.textContent='Oyun topluluğunun yeni merkezi.';
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
})();