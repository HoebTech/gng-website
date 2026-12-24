(()=>{
  const root=document.documentElement;
  const nav=document.querySelector('.nav');
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
  const onScroll=()=>nav.classList.toggle('scrolled',window.scrollY>50);
  window.addEventListener('scroll',onScroll,{passive:true});
  onScroll();

  // Mobile menu
  const tog=document.querySelector('.nav-toggle'),links=document.querySelector('.nav-links');
  if(tog&&links){
    // Everything the open menu covers is made inert so focus can't land behind it
    const covered=[...document.body.children].filter(el=>el!==nav&&el.tagName!=='SCRIPT').concat(...document.querySelectorAll('.nav-logo,.nav-book'));
    const isOpen=()=>links.classList.contains('open');
    const setMenu=open=>{
      const hadFocus=links.contains(document.activeElement);
      tog.classList.toggle('active',open);
      tog.setAttribute('aria-expanded',String(open));
      links.classList.toggle('open',open);
      document.body.classList.toggle('menu-open',open);
      covered.forEach(el=>{el.inert=open});
      if(!open&&hadFocus)tog.focus({preventScroll:true});
    };
    tog.addEventListener('click',()=>setMenu(!isOpen()));
    links.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{if(isOpen())setMenu(false)}));
    document.addEventListener('keydown',e=>{if(e.key==='Escape'&&isOpen()){setMenu(false);tog.focus({preventScroll:true})}});
    // Release the scroll lock if the window grows to the full nav while the menu is open
    window.matchMedia('(min-width: 1120px)').addEventListener('change',e=>{if(e.matches&&isOpen())setMenu(false)});
  }

  // Scroll reveals: content is only hidden once this is running
  if('IntersectionObserver' in window&&!reduced.matches){
    const obs=new IntersectionObserver(e=>{e.forEach(x=>{if(x.isIntersecting){x.target.classList.add('vis');obs.unobserve(x.target)}})},{threshold:.1,rootMargin:'0px 0px -30px 0px'});
    document.querySelectorAll('.reveal').forEach(el=>obs.observe(el));
    root.classList.add('reveal-on');
  }

  // In-page links: scroll below the fixed header and move keyboard focus to the section
  document.querySelectorAll('a[href^="#"]').forEach(a=>{
    a.addEventListener('click',e=>{
      const id=a.getAttribute('href').slice(1);
      const behavior=reduced.matches?'auto':'smooth';
      if(!id){e.preventDefault();window.scrollTo({top:0,behavior});return}
      const t=document.getElementById(id);
      if(!t)return;
      e.preventDefault();
      window.scrollTo({top:t.getBoundingClientRect().top+window.scrollY-nav.offsetHeight-16,behavior});
      t.setAttribute('tabindex','-1');
      t.focus({preventScroll:true});
    });
  });

  document.querySelectorAll('[data-arcade]').forEach(a=>a.addEventListener('click',()=>{if(window.posthog&&posthog.capture)posthog.capture('arcade_link_clicked',{location:a.dataset.arcade})}));
  const yr=document.getElementById('yr');if(yr)yr.textContent=new Date().getFullYear();
  window.gngReady=true;
})();
