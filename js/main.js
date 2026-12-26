(()=>{
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
  const header=document.querySelector('.hdr');

  // Foldables: flag flat screens for the stylesheet, and keep keyboard focus off a tabletop hinge
  const tabletop=window.matchMedia('(vertical-viewport-segments: 2)');
  const book=window.matchMedia('(horizontal-viewport-segments: 2)');
  const clearHinge=()=>{
    const el=document.activeElement;
    // Sections focused by an in-page link are positioned by that handler
    if(!tabletop.matches||!el||header.contains(el)||el.getAttribute('tabindex')==='-1'||!el.matches(':focus-visible'))return;
    const css=getComputedStyle(document.documentElement);
    const top=parseFloat(css.getPropertyValue('--fold-top')),end=parseFloat(css.getPropertyValue('--fold-end'));
    const r=el.getBoundingClientRect(),gap=8;
    if(!top||!end||r.bottom<=top-gap/2||r.top>=end+gap/2)return;
    // Scroll distances that would put the control just above or just below the hinge
    const up=r.bottom-(top-gap),down=r.top-(end+gap);
    const max=document.documentElement.scrollHeight-window.innerHeight;
    const moves=[];
    if(window.scrollY+up<=max&&r.top-up>=header.offsetHeight)moves.push(up);
    if(window.scrollY+down>=0&&r.bottom-down<=window.innerHeight)moves.push(down);
    if(moves.length)window.scrollBy({top:moves.sort((a,b)=>Math.abs(a)-Math.abs(b))[0],behavior:'instant'});
  };
  // One frame later, after the browser has done its own scroll to the focused control
  const onFocus=()=>window.requestAnimationFrame(clearHinge);
  document.addEventListener('focusin',onFocus);
  const onPosture=()=>{
    document.documentElement.toggleAttribute('data-flat',!tabletop.matches&&!book.matches);
    onFocus();
  };
  onPosture();
  [tabletop,book].forEach(q=>q.addEventListener('change',onPosture));

  // Mobile / tablet menu
  const burger=document.querySelector('.burger'),menu=document.getElementById('menu');
  if(burger&&menu){
    // The page behind the open menu is made inert so focus and taps can't land on it
    const behind=document.querySelectorAll('.skip,main,.footer');
    const isOpen=()=>menu.classList.contains('open');
    const setMenu=open=>{
      const hadFocus=menu.contains(document.activeElement);
      menu.classList.toggle('open',open);
      burger.setAttribute('aria-expanded',String(open));
      document.body.classList.toggle('menu-open',open);
      behind.forEach(el=>{el.inert=open});
      if(!open&&hadFocus)burger.focus({preventScroll:true});
    };
    // Dismiss a stale drawer on fold or rotation, but ignore toolbar height changes.
    let menuWidth = window.innerWidth;
    window.addEventListener('resize', () => {
      if (window.innerWidth !== menuWidth && menu.classList.contains('open')) setMenu(false);
      menuWidth = window.innerWidth;
    });
    // Folding can change posture without changing the width, and so hide an open drawer.
    ['horizontal', 'vertical'].forEach(axis => window.matchMedia(`(${axis}-viewport-segments: 2)`)
      .addEventListener('change', () => { if (isOpen()) setMenu(false) }));
    burger.addEventListener('click',()=>setMenu(!isOpen()));
    // Capture phase: the page must be live again before the link handler below moves focus into it
    header.addEventListener('click',e=>{if(isOpen()&&e.target.closest('a'))setMenu(false)},true);
    document.addEventListener('click',e=>{if(isOpen()&&!header.contains(e.target))setMenu(false)});
    document.addEventListener('keydown',e=>{if(e.key==='Escape'&&isOpen()){setMenu(false);burger.focus({preventScroll:true})}});
  }

  // In-page links: scroll below the sticky header and move keyboard focus to the section
  document.querySelectorAll('a[href^="#"]').forEach(a=>{
    a.addEventListener('click',e=>{
      const id=a.getAttribute('href').slice(1);
      const behavior=reduced.matches?'auto':'smooth';
      if(!id){e.preventDefault();window.scrollTo({top:0,behavior});return}
      const t=document.getElementById(id);
      if(!t)return;
      e.preventDefault();
      window.scrollTo({top:t.getBoundingClientRect().top+window.scrollY-header.querySelector('.hdr-in').offsetHeight-3,behavior});
      t.setAttribute('tabindex','-1');
      t.focus({preventScroll:true});
    });
  });

  // Marquee bulbs and ticker only run while they are on screen
  if('IntersectionObserver' in window){
    const io=new IntersectionObserver(es=>es.forEach(x=>x.target.classList.toggle('offstage',!x.isIntersecting)));
    document.querySelectorAll('.sign,.ticker-band').forEach(el=>io.observe(el));
  }

  document.querySelectorAll('[data-arcade]').forEach(a=>a.addEventListener('click',()=>{if(window.posthog&&posthog.capture)posthog.capture('arcade_link_clicked',{location:a.dataset.arcade})}));
  const yr=document.getElementById('yr');if(yr)yr.textContent=new Date().getFullYear();
  window.gngReady=true;
})();
