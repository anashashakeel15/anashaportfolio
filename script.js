/* =====================================================
   Smart loader: finds your pictures/videos automatically
   in the folders images/, photos/, videos/ (or main folder)
   with many common names + jpg/jpeg/png/webp.
   Easiest naming (works for sure):
     images/video-1.jpg ... video-6.jpg   (cover of each video)
     videos/video-1.mp4 ... video-6.mp4
     photos/1.jpg ... 6.jpg               (Behind the lens)
     images/review-1.jpg ... review-3.jpg (chat screenshots)
   ===================================================== */
const $ = id => document.getElementById(id);
const IMG_EXT = ['jpg','jpeg','png','webp'], VID_EXT = ['mp4','mov','webm'];
const build = (folders, names, exts) => { const o = []; for(const f of folders) for(const n of names) for(const e of exts) o.push(`${f}${n}.${e}`); return o; };

const probeImg = list => new Promise(res => {
  let k = 0;
  (function next(){
    if(k >= list.length) return res(null);
    const im = new Image();
    im.onload = () => res(list[k]);
    im.onerror = () => { k++; next(); };
    im.src = list[k];
  })();
});
const probeVid = list => new Promise(res => {
  let k = 0;
  (function next(){
    if(k >= list.length) return res(null);
    const v = document.createElement('video'); v.preload = 'metadata'; v.muted = true;
    v.onloadedmetadata = () => res(list[k]);
    v.onerror = () => { k++; next(); };
    v.src = list[k];
  })();
});

/* ---- lightbox ---- */
const lb = $('lb'), lbImg = lb.querySelector('img'), lbVid = lb.querySelector('video');
function openLB(src, type){
  lb.classList.remove('tall');
  lbImg.style.display = 'none'; lbVid.style.display = 'none';
  if(type === 'video'){ lbVid.src = src; lbVid.style.display = 'block'; lbVid.play().catch(()=>{}); }
  else { lbImg.src = src; lbImg.style.display = 'block'; if(type === 'tall') lb.classList.add('tall'); }
  lb.classList.add('on');
}
function closeLB(){ lb.classList.remove('on','tall'); lbVid.pause(); lbVid.removeAttribute('src'); lbVid.load(); }
lb.addEventListener('click', e => { if(e.target !== lbVid) closeLB(); });
document.addEventListener('keydown', e => e.key === 'Escape' && closeLB());

/* ---- videos (6 boxes) ---- */
const vgrid = $('vgrid');
for(let i = 1; i <= 6; i++){
  const fig = document.createElement('figure'); fig.className = 'vid';
  fig.innerHTML = `<div class="ph"><b>▶</b><small>video ${i}</small></div><i class="play">▶</i>`;
  vgrid.append(fig);
  const names = [`video-${i}`,`video${i}`,`video_${i}`,`${i}`,`v${i}`,`reel-${i}`,`reel${i}`];
  const coverNames = names.filter(n => n !== `${i}`).concat([`cover-${i}`,`cover${i}`,`thumb-${i}`,`thumbnail-${i}`,`video-cover-${i}`]);
  const coverCandidates = build(['videos/covers/','covers/'], [`${i}`, ...coverNames], IMG_EXT)
    .concat(build(['images/','videos/',''], coverNames, IMG_EXT));
  Promise.all([
    probeImg(coverCandidates),
    probeVid(build(['videos/','video/','images/',''], names, VID_EXT))
  ]).then(([cover, vid]) => {
    if(cover){ const im = document.createElement('img'); im.src = cover; im.alt = ''; fig.prepend(im); }
    else if(vid){ const v = document.createElement('video'); v.src = vid + '#t=0.5'; v.muted = true; v.preload = 'metadata'; v.playsInline = true; fig.prepend(v); }
    if(vid) fig.dataset.video = vid;
  });
}
vgrid.addEventListener('click', e => {
  const f = e.target.closest('.vid'); if(!f || !f.dataset.video) return;
  openLB(f.dataset.video, 'video');
});

/* ---- photos (Behind the lens) ---- */
const gallery = $('gallery');
Promise.all(Array.from({length:9}, (_, k) => {
  const i = k + 1;
  const names = [`${i}`,`photo-${i}`,`photo${i}`,`photo_${i}`,`img-${i}`,`image-${i}`,`pic-${i}`];
  return probeImg(build(['photos/','images/','photo/',''], names, IMG_EXT));
})).then(list => {
  const found = list.filter(Boolean).slice(0, 6);
  gallery.innerHTML = found.map(p => `<figure><img src="${p}" alt=""></figure>`).join('');
});
gallery.addEventListener('click', e => {
  const i = e.target.closest('figure')?.querySelector('img'); if(!i) return;
  openLB(i.src, 'photo');
});

/* ---- before / after (3 side by side) ---- */
const BA = [
  {name:"Mufliha’s Kitchen", handle:"@muflihas_kitchen", before:"grid-before", after:"grid-after"},
  {name:"Students Wings", handle:"@studentswings_", before:"ba-sw-before", after:"ba-sw-after"},
  {name:"Esero", handle:"@esero.pk", before:"ba-esero-before", after:"ba-esero-after"}
];
$('bas').innerHTML = BA.map(c => `
  <figure class="baitem">
    <div class="ba">
      <img class="aft" alt="After">
      <img class="top bef" alt="Before">
      <span class="lab l">Before</span><span class="lab r">After</span>
      <input type="range" min="0" max="100" value="50" aria-label="Before and after slider">
    </div>
    <figcaption><strong>${c.name}</strong><span>${c.handle}</span></figcaption>
  </figure>`).join('');
document.querySelectorAll('.baitem').forEach((el, i) => {
  const c = BA[i], folders = ['images/','photos/',''];
  probeImg(build(folders, [c.after], IMG_EXT)).then(p => { if(p) el.querySelector('.aft').src = p; });
  probeImg(build(folders, [c.before], IMG_EXT)).then(p => { if(p) el.querySelector('.bef').src = p; });
  const r = el.querySelector('input');
  r.addEventListener('input', e => el.querySelector('.ba').style.setProperty('--r', (100 - e.target.value) + '%'));
});

/* ---- kind words (chat screenshots) ---- */
const reviews = $('reviews');
Promise.all(Array.from({length:6}, (_, k) => {
  const i = k + 1;
  const names = [
    ...(i === 1 ? ['review-chat','review_chat','review','chat'] : []),
    `review-chat-${i}`,`review-chat${i}`,`review_chat_${i}`,
    `review-${i}`,`review${i}`,`review_${i}`,`chat-${i}`,`chat${i}`,`proof-${i}`,`feedback-${i}`,`kind-${i}`
  ];
  return probeImg(build(['images/','photos/',''], names, IMG_EXT));
})).then(list => {
  const found = list.filter(Boolean);
  reviews.innerHTML = found.length
    ? found.map(p => `<figure class="proof"><img src="${p}" alt="Client chat"></figure>`).join('')
    : [1,2,3].map(() => `<figure class="proof empty"><div class="ph"><b>💬</b><small>chat screenshot</small></div></figure>`).join('');
});
reviews.addEventListener('click', e => {
  const i = e.target.closest('.proof')?.querySelector('img'); if(!i) return;
  openLB(i.src, 'tall');
});

/* ---- count-up numbers (final numbers are already in the HTML) ---- */
const fmt = n => n >= 1e6 ? (n/1e6).toFixed(1).replace('.0','')+'M' : n >= 1e4 ? Math.round(n/1e3)+'K' : n;
const io = new IntersectionObserver(es => es.forEach(e => {
  if(!e.isIntersecting) return; io.unobserve(e.target);
  const el = e.target, end = +el.dataset.n, s = el.dataset.s || ''; let t0;
  const step = t => { t0 ??= t; const p = Math.min((t-t0)/1400,1);
    el.textContent = fmt(Math.round(end*(1-Math.pow(1-p,3)))) + (p===1?s:''); if(p<1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
}), {threshold:.3});
document.querySelectorAll('[data-n]').forEach(el => io.observe(el));

/* ===== SOFT ANIMATIONS ===== */
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const bar = $('bar'), h1 = document.querySelector('.hero h1');
addEventListener('scroll', () => {
  const max = document.documentElement.scrollHeight - innerHeight;
  bar.style.transform = `scaleX(${max ? scrollY / max : 0})`;
  if(!still && scrollY < innerHeight) h1.style.transform = `translateY(${scrollY * .18}px)`;
}, {passive:true});

document.querySelectorAll('section h2, .tile, .wall span, .services article, .stats div, .sub, footer h2, .cnote, footer .socials')
  .forEach((el, i) => { el.classList.add('rv'); el.style.setProperty('--d', (i % 4) * .08 + 's'); });
const rv = new IntersectionObserver(es => es.forEach(e => {
  if(e.isIntersecting){ e.target.classList.add('in'); rv.unobserve(e.target); }
}), {threshold:.1});
document.querySelectorAll('.rv').forEach(el => rv.observe(el));

const links = [...document.querySelectorAll('.nav a')];
const spy = new IntersectionObserver(es => es.forEach(e => {
  if(e.isIntersecting) links.forEach(a => a.classList.toggle('act', a.getAttribute('href') === '#' + e.target.id));
}), {rootMargin:'-45% 0px -50% 0px'});
document.querySelectorAll('header[id], section[id], footer[id]').forEach(s => spy.observe(s));

const glow = $('glow');
if(!still && matchMedia('(hover:hover)').matches)
  addEventListener('mousemove', e => glow.style.transform = `translate(${e.clientX}px,${e.clientY}px)`, {passive:true});
