// ===== UNIVERSE CANVAS =====
function initCanvas(){
  const canvas=document.getElementById('universe-canvas');
  const ctx=canvas.getContext('2d');
  let W,H,stars=[],nebulas=[];
  function resize(){W=canvas.width=window.innerWidth;H=canvas.height=window.innerHeight;stars=[];nebulas=[];
    for(let i=0;i<220;i++)stars.push({x:Math.random()*W,y:Math.random()*H,r:Math.random()*1.5+0.3,s:Math.random()*0.3+0.1,o:Math.random()});
    const cols=['rgba(110,231,247,','rgba(167,139,250,','rgba(244,114,182,','rgba(52,211,153,'];
    for(let i=0;i<5;i++)nebulas.push({x:Math.random()*W,y:Math.random()*H,r:Math.random()*200+120,c:cols[Math.floor(Math.random()*cols.length)]});
  }
  resize();window.addEventListener('resize',resize);
  function draw(){
    ctx.clearRect(0,0,W,H);
    nebulas.forEach(n=>{const g=ctx.createRadialGradient(n.x,n.y,0,n.x,n.y,n.r);g.addColorStop(0,n.c+'0.06)');g.addColorStop(1,n.c+'0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(n.x,n.y,n.r,0,Math.PI*2);ctx.fill()});
    stars.forEach(s=>{s.y-=s.s;if(s.y<0){s.y=H;s.x=Math.random()*W}s.o=0.4+Math.sin(Date.now()*0.001+s.x)*0.6;ctx.beginPath();ctx.arc(s.x,s.y,s.r,0,Math.PI*2);ctx.fillStyle=`rgba(255,255,255,${s.o})`;ctx.fill()});
    requestAnimationFrame(draw);
  }
  draw();
}

// ===== CUSTOM CURSOR =====
function initCursor(){
  const dot=document.getElementById('cursor-dot');
  const ring=document.getElementById('cursor-ring');
  if(!dot||!ring)return;
  let mx=0,my=0,rx=0,ry=0;
  document.addEventListener('mousemove',e=>{mx=e.clientX;my=e.clientY;dot.style.left=mx+'px';dot.style.top=my+'px'});
  function lerp(a,b,t){return a+(b-a)*t}
  function animate(){rx=lerp(rx,mx,0.12);ry=lerp(ry,my,0.12);ring.style.left=rx+'px';ring.style.top=ry+'px';requestAnimationFrame(animate)}
  animate();
  document.querySelectorAll('a,button,.edu-card,.hobby-arrow,.hobby-dot,.theme-dot,.btn-gallery,.gallery-img,.comic-card,.like-btn,.contact-card').forEach(el=>{
    el.addEventListener('mouseenter',()=>document.body.classList.add('hovering'));
    el.addEventListener('mouseleave',()=>document.body.classList.remove('hovering'));
  });
}

// ===== LOADER =====
function initLoader(){
  const loader=document.getElementById('loader');
  setTimeout(()=>{loader.classList.add('hide');setTimeout(()=>{loader.style.display='none'},900)},3200);
}

// ===== THEME SWITCHER =====
function initTheme(){
  const themes=[{accent:'#6ee7f7'},{accent:'#a78bfa'},{accent:'#f472b6'},{accent:'#34d399'}];
  const dots=document.querySelectorAll('.theme-dot');
  dots.forEach((dot,i)=>{
    dot.addEventListener('click',()=>{
      document.documentElement.style.setProperty('--accent',themes[i].accent);
      document.documentElement.style.setProperty('--border',`rgba(${hexToRgb(themes[i].accent)},0.15)`);
      dots.forEach(d=>d.classList.remove('active'));
      dot.classList.add('active');
    });
  });
}
function hexToRgb(hex){const r=parseInt(hex.slice(1,3),16),g=parseInt(hex.slice(3,5),16),b=parseInt(hex.slice(5,7),16);return `${r},${g},${b}`}

// ===== NAV =====
function initNav(){
  const ham=document.getElementById('nav-ham');
  const links=document.getElementById('nav-links');
  if(ham)ham.addEventListener('click',()=>links.classList.toggle('open'));
  links.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>links.classList.remove('open')));
}

// ===== REVEAL =====
function initReveal(){
  const obs=new IntersectionObserver(entries=>{entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('visible');obs.unobserve(e.target)}})},{threshold:0.12});
  document.querySelectorAll('.reveal').forEach(el=>obs.observe(el));
}

// ===== EDUCATION OVERLAYS =====
function initEduOverlays(){
  document.querySelectorAll('[data-overlay]').forEach(el=>{
    el.addEventListener('click',()=>{
      const id=el.dataset.overlay;
      document.getElementById(id).classList.add('active');
    });
  });
  document.querySelectorAll('.overlay').forEach(ov=>{
    ov.querySelector('.overlay-close').addEventListener('click',()=>ov.classList.remove('active'));
    ov.addEventListener('click',e=>{if(e.target===ov)ov.classList.remove('active')});
  });
}

// ===== HOBBIES — ARC WHEEL =====
function initHobbies(){
  const cards=Array.from(document.querySelectorAll('.hobby-card'));
  const infos=Array.from(document.querySelectorAll('.hobby-info'));
  const dots=document.querySelectorAll('.hobby-dot');
  const counter=document.getElementById('hobbies-counter');
  const scene=document.getElementById('hobby-wheel-scene');
  let cur=0,total=cards.length;

  // Arc wheel positions keyed by distance from active (0=active, ±1=neighbours, ±2=far)
  const pos={
    0: {tx:0,    ty:0,   tz:0,   rz:0,   ry:0,   sc:1,    op:1,   br:1   },
    1: {tx:370,  ty:30,  tz:-80, rz:14,  ry:-18, sc:0.78, op:0.72,br:0.55},
   '-1':{tx:-370,ty:30,  tz:-80, rz:-14, ry:18,  sc:0.78, op:0.72,br:0.55},
    2: {tx:640,  ty:80,  tz:-200,rz:26,  ry:-30, sc:0.56, op:0,   br:0.3 },
   '-2':{tx:-640,ty:80,  tz:-200,rz:-26, ry:30,  sc:0.56, op:0,   br:0.3 },
  };

  function getPos(diff){
    if(diff>2) diff=2; if(diff<-2) diff=-2;
    return pos[diff]||pos[2];
  }

  let lastGoTime=0;

  function go(n){
    lastGoTime=Date.now();
    cur=((n%total)+total)%total;
    cards.forEach((card,i)=>{
      let d=i-cur;
      if(d>total/2) d-=total;
      if(d<-total/2) d+=total;
      const p=getPos(d);
      card.style.transform=`translateX(${p.tx}px) translateY(${p.ty}px) translateZ(${p.tz}px) rotateZ(${p.rz}deg) rotateY(${p.ry}deg) scale(${p.sc})`;
      card.style.opacity=p.op;
      card.style.filter=`brightness(${p.br})`;
      card.style.zIndex=100-Math.abs(d)*10;
      card.classList.toggle('is-active',d===0);
      card.style.pointerEvents=Math.abs(d)<=1?'all':'none';
    });
    infos.forEach((inf,i)=>inf.classList.toggle('active',i===cur));
    dots.forEach((d,i)=>d.classList.toggle('active',i===cur));
    counter.textContent=`${String(cur+1).padStart(2,'0')} / ${String(total).padStart(2,'0')}`;
  }

  // Active card → open gallery (only if not freshly navigated); side cards → navigate
  cards.forEach((card,i)=>{
    card.addEventListener('click',()=>{
      if(i===cur && Date.now()-lastGoTime>700){
        const galleryId=card.dataset.cardGallery;
        if(galleryId) document.getElementById(galleryId).classList.add('active');
      } else if(i!==cur){
        go(i);
      }
    });
  });

  document.getElementById('hobby-prev').addEventListener('click',()=>go(cur-1));
  document.getElementById('hobby-next').addEventListener('click',()=>go(cur+1));
  dots.forEach((d,i)=>d.addEventListener('click',()=>go(i)));
  document.addEventListener('keydown',e=>{if(e.key==='ArrowLeft')go(cur-1);if(e.key==='ArrowRight')go(cur+1)});

  // Touch swipe on scene
  let startX=0;
  scene.addEventListener('touchstart',e=>{startX=e.touches[0].clientX},{passive:true});
  scene.addEventListener('touchend',e=>{const dx=startX-e.changedTouches[0].clientX;if(Math.abs(dx)>50)go(cur+(dx>0?1:-1))});

  // Split hobby titles into word spans for pop effect
  document.querySelectorAll('.hobby-big-title').forEach(el=>{
    el.innerHTML=el.textContent.trim().split(/\s+/).map((w,i)=>`<span class="pw" style="transition-delay:${(i*0.06).toFixed(2)}s">${w}</span>`).join(' ');
  });

  go(0);
}


// ===== GLOBAL TEXT POP EFFECT =====
function initTextPop(){
  // [selector, hoverParent] — null hoverParent means hover on element itself
  const targets=[
    ['.section-title',    null],
    ['.skill-name',       '.skill-card'],
    ['.project-title',    '.project-card'],
    ['.edu-card-title',   '.edu-card'],
    ['.contact-platform', '.contact-card'],
    ['.about-role',       null],
    ['.about-greeting',   null],
    ['.project-badge',    '.project-card'],
  ];
  targets.forEach(([sel,hoverSel])=>{
    document.querySelectorAll(sel).forEach(el=>{
      // Skip if already split
      if(el.querySelector('.pw')) return;
      el.innerHTML=el.textContent.trim().split(/\s+/).map((w,i)=>
        `<span class="pw" style="transition-delay:${(i*0.06).toFixed(2)}s">${w}</span>`
      ).join(' ');
      const hoverEl=hoverSel ? el.closest(hoverSel) : el;
      if(hoverEl) hoverEl.classList.add('pop-text');
    });
  });
}

// ===== GALLERY OVERLAYS =====
function initGallery(){
  document.querySelectorAll('[data-gallery]').forEach(btn=>{
    btn.addEventListener('click',()=>{
      const id=btn.dataset.gallery;
      document.getElementById(id).classList.add('active');
    });
  });
  document.querySelectorAll('.overlay').forEach(ov=>{
    const cl=ov.querySelector('.overlay-close');
    if(cl)cl.addEventListener('click',()=>ov.classList.remove('active'));
    ov.addEventListener('click',e=>{if(e.target===ov)ov.classList.remove('active')});
  });
}

// ===== LIGHTBOX =====
function initLightbox(){
  const lb=document.getElementById('lightbox');
  const lbImg=document.getElementById('lightbox-img');
  const lbTitle=document.getElementById('lightbox-title');
  document.querySelectorAll('[data-lightbox],.gallery-img').forEach(el=>{
    el.addEventListener('click',()=>{
      lbImg.src=el.dataset.src||el.querySelector('img').src;
      lbTitle.textContent=el.dataset.title||el.querySelector('img')?.alt||'';
      lb.classList.add('active');
    });
  });
  document.getElementById('lightbox-close').addEventListener('click',()=>lb.classList.remove('active'));
  lb.addEventListener('click',e=>{if(e.target===lb)lb.classList.remove('active')});
  document.addEventListener('keydown',e=>{if(e.key==='Escape')lb.classList.remove('active')});
}

// ===== LIKE BUTTONS =====
function initLikes(){
  const counts={r1:0,r2:0};
  document.querySelectorAll('.like-btn').forEach(btn=>{
    const id=btn.dataset.id;
    btn.querySelector('.like-count').textContent=counts[id];
    btn.addEventListener('click',e=>{
      e.stopPropagation();
      const heart=btn.querySelector('.heart');
      if(btn.classList.contains('liked')){btn.classList.remove('liked');counts[id]--;heart.style.transform='scale(1)'}
      else{btn.classList.add('liked');counts[id]++;heart.style.transform='scale(1.5)';setTimeout(()=>heart.style.transform='scale(1.25)',300)}
      btn.querySelector('.like-count').textContent=counts[id];
    });
  });
}

// ===== SCROLL PROGRESS BAR =====
function initScrollProgress(){
  const bar=document.getElementById('scroll-progress');
  window.addEventListener('scroll',()=>{
    const max=document.documentElement.scrollHeight-window.innerHeight;
    bar.style.width=(window.scrollY/max*100)+'%';
  },{passive:true});
}

// ===== CHATBOT =====
function initChat(){
  const btn=document.getElementById('chat-btn');
  const panel=document.getElementById('chat-panel');
  const input=document.getElementById('chat-input');
  const sendBtn=document.getElementById('chat-send');
  const msgs=document.getElementById('chat-messages');
  const apikeyRow=document.getElementById('chat-apikey-row');
  const apikeyInput=document.getElementById('chat-apikey-input');
  const apikeySave=document.getElementById('chat-apikey-save');
  const inputRow=document.getElementById('chat-input-row');
  const statusLabel=document.getElementById('chat-status-label');
  let apiKey='';

  btn.addEventListener('click',()=>panel.classList.toggle('open'));

  // Inline API key save
  function activateChat(){
    const val=apikeyInput.value.trim();
    if(!val||!val.startsWith('sk-ant-')){
      apikeyInput.style.borderColor='var(--accent3)';
      apikeyInput.placeholder='Must start with sk-ant-...';
      return;
    }
    apiKey=val;
    apikeyRow.style.display='none';
    inputRow.style.display='flex';
    statusLabel.textContent='● Ready';
  }
  apikeySave.addEventListener('click',activateChat);
  apikeyInput.addEventListener('keydown',e=>{if(e.key==='Enter')activateChat()});

  function addMsg(text,type){
    const div=document.createElement('div');
    div.className=`msg ${type}`;div.textContent=text;msgs.appendChild(div);msgs.scrollTop=msgs.scrollHeight;
  }
  function showTyping(){
    const el=document.createElement('div');el.className='typing-dots';el.id='typing';
    el.innerHTML='<span></span><span></span><span></span>';msgs.appendChild(el);msgs.scrollTop=msgs.scrollHeight;
    return el;
  }
  async function sendMsg(){
    const text=input.value.trim();if(!text)return;
    addMsg(text,'user');input.value='';
    const typing=showTyping();
    try{
      const res=await fetch('https://api.anthropic.com/v1/messages',{
        method:'POST',
        headers:{'x-api-key':apiKey,'anthropic-version':'2023-06-01','content-type':'application/json','anthropic-dangerous-direct-browser-access':'true'},
        body:JSON.stringify({model:'claude-sonnet-4-20250514',max_tokens:1000,system:"You are VK Assistant — Vikash Kumar's personal AI assistant embedded in his portfolio. Vikash is a B.Tech CSE student at NIST University (2024–2028), software developer and UI/UX designer. Skills: Python, Java, HTML/CSS, C/C++, UI/UX, Figma. 10th CBSE 2021: 547/600. 12th CBSE 2023: CS-93, Painting-96. NIST CGPA: 8.41 (SGPA 8.14 in 2nd sem). Hobbies: drawing/sketching, photography (Canon DSLR), manga/manhwa, fitness/running. Contact: vikash2662005@gmail.com, GitHub: Vikash-Kumar-26, LinkedIn: vikash-kumar-6626b332b. Answer concisely in 2–4 sentences.",messages:[{role:'user',content:text}]})
      });
      const data=await res.json();
      typing.remove();
      addMsg(data.content?.[0]?.text||'Sorry, I could not respond.','bot');
    }catch(err){typing.remove();addMsg('Error connecting to AI. Please check your API key.','bot')}
  }
  sendBtn.addEventListener('click',sendMsg);
  input.addEventListener('keydown',e=>{if(e.key==='Enter')sendMsg()});
}

// ===== INIT =====
document.addEventListener('DOMContentLoaded',()=>{
  initCanvas();
  initCursor();
  initLoader();
  initTheme();
  initNav();
  initReveal();
  initScrollProgress();
  initEduOverlays();
  initHobbies();
  initTextPop();
  initGallery();
  initLightbox();
  initLikes();
  initChat();
  // Re-init cursor hover after dynamic elements
  setTimeout(()=>{
    document.querySelectorAll('a,button,.edu-card,.hobby-arrow,.hobby-dot,.theme-dot,.btn-gallery,.gallery-img,.comic-card,.like-btn,.contact-card').forEach(el=>{
      el.addEventListener('mouseenter',()=>document.body.classList.add('hovering'));
      el.addEventListener('mouseleave',()=>document.body.classList.remove('hovering'));
    });
  },3500);
});
