(()=>{
  const root=document.querySelector('#inside.wt-house');
  if(!root || root.dataset.mounted)return;
  root.dataset.mounted='true';
  const qs=selector=>root.querySelector(selector);
  const items=[{"id": 6, "title": "Что стояло на праздничном столе, когда ты был ребёнком?", "story": "Ребёнок слышит «бабушка натирала шоколад на торт» и вдруг понимает, что у его бабушки тоже была бабушка. Так за столом появляется ещё одно поколение."}, {"id": 29, "title": "Что из того, что делал ты, наверняка не доводилось делать больше никому в этой компании?", "story": "Кажется, уж про родного дедушку всё давно известно. И тут выясняется, что однажды он перегонял гусей через футбольное поле прямо посреди матча. У близких людей полно историй, про которые мы никогда не догадались бы спросить. У такой истории наконец появляется повод."}, {"id": 40, "title": "Если бы ты мог делать всё что угодно, чем бы ты занялся на зимних каникулах?", "story": "«Я бы построила в гостиной дом из одеял и жила бы в нём все каникулы». Мама вспоминает, что они уже сто раз строили такой дом. «Да, но мы же его к ужину разбираем. А я хочу утром проснуться, открыть глаза и вспомнить, что я там». Может оказаться, что для самых счастливых каникул у вас дома уже есть и стулья, и одеяла. Осталось узнать, где семья согласна поужинать."}, {"id": 45, "title": "С кем тебе хотелось бы чаще видеться в следующем году?", "story": "«С тобой, пап». — «Так мы же каждый день видимся». — «Я имею в виду, как тогда, когда мы за ёлкой ездили. Помнишь, ты дал мне выбрать и мы потом всю дорогу гадали, влезет она в лифт или нет?» Папа, может быть, давно вспоминает ту поездку как день, когда пришлось пешком тащить ёлку на седьмой этаж. А сын с удовольствием съездил бы ещё раз. Даже за той же самой ёлкой."}, {"id": 48, "title": "Ты писал письма Деду Морозу? Что загадывал?", "story": "«Я однажды попросил волшебную палочку», — скажет папа. «И что бы ты наколдовал?» — «Себе велосипед, Андрюхе коньки, а маме стиральную машину. Я решил, зачем ему всё это тащить, если можно прислать одну палочку». Бабушка, может быть, помнит и велосипед, на который они с дедом откладывали, и ту старую машинку. А вот что сын в восемь лет собирался купить ей новую, услышит впервые."}];
  const labels=['Книга у лампы','Игрушечная лошадка','Самовар','Кот у лампы','Свечи на столе'];
  const windows=qs('.wt-lights'),dialog=qs('dialog'),seen=new Set();
  const track=(name,details)=>{if(typeof recordEvent==='function')recordEvent(name,details)};
  let origin;
  for(const [index,item] of items.entries()){
    const btn=document.createElement('button');
    btn.type='button';
    btn.className='wt-light wt-pos'+index;
    btn.setAttribute('aria-label',labels[index]+'. Открыть вопрос');
    btn.setAttribute('aria-haspopup','dialog');
    btn.style.setProperty('--shift',(-1.3*index)+'s');
    btn.innerHTML='<span class="wt-glow"></span><span class="wt-check" aria-hidden="true"><svg width="17" height="17" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 10l4 4 8-9"/></svg></span>';
    btn.addEventListener('click',()=>{
      origin=btn;
      const repeat=seen.has(item.id);
      seen.add(item.id);
      btn.classList.add('wt-read');
      btn.setAttribute('aria-label',labels[index]+'. Прочитано. Открыть снова');
      qs('.wt-count').textContent='Вопрос '+item.id+' из 50';
      qs('#wt-question').textContent=item.title;
      qs('.wt-story').textContent=item.story;
      qs('details').open=false;
      qs('.wt-note').textContent=seen.size===items.length?'Все пять можно прочитать снова':'Окна с галочкой можно открыть снова';
      dialog.showModal();
      qs('.wt-content').scrollTop=0;
      track('sample_next',{sample:item.id,repeat});
    });
    windows.append(btn);
  }
  for(const btn of dialog.querySelectorAll('button'))btn.onclick=()=>dialog.close();
  dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
  dialog.addEventListener('close',()=>origin?.focus({preventScroll:true}));
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
    for(let i=0;i<32;i++){
      const flake=document.createElement('i');
      flake.style.cssText='left:'+((i*37)%99)+'%;--size:'+(1+i%3)+'px;animation-duration:'+(7+i%6)+'s;animation-delay:-'+((i*7.7)%13)+'s';
      qs('.wt-snow').append(flake);
    }
  }
  if('IntersectionObserver' in window){
    const obs=new IntersectionObserver(entries=>{
      if(entries.some(entry=>entry.isIntersecting)){track('sample_view',{sample:'five-windows'});obs.disconnect()}
    },{threshold:.35});
    obs.observe(windows);
  }
})();
