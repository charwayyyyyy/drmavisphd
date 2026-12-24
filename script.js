'use strict';
const root = document.documentElement;
const motionQuery = matchMedia('(prefers-reduced-motion: reduce)');
let paused = motionQuery.matches;
try { paused = paused || sessionStorage.getItem('mavis-motion') === 'paused'; } catch {}
const motionButton = document.querySelector('.motion-toggle');
const header = document.querySelector('.site-header');
const navigation = document.querySelector('#navigation');
const menu = document.querySelector('.menu-toggle');
function closeMenu(returnFocus = false) {
  menu.setAttribute('aria-expanded', 'false');
  navigation.classList.remove('open');
  header.classList.remove('menu-open');
  menu.querySelector('span').textContent = 'Menu';
  if (returnFocus) menu.focus();
}
menu.addEventListener('click', () => {
  const open = menu.getAttribute('aria-expanded') !== 'true';
  menu.setAttribute('aria-expanded', String(open));
  navigation.classList.toggle('open', open);
  header.classList.toggle('menu-open', open);
  menu.querySelector('span').textContent = open ? 'Close' : 'Menu';
});
navigation.querySelectorAll('a').forEach(a => a.addEventListener('click', () => closeMenu()));
document.addEventListener('click', event => {
  if (menu.getAttribute('aria-expanded') === 'true' && !header.contains(event.target)) closeMenu();
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') closeMenu(true);
});
function applyMotion() {
  root.classList.toggle('motion-paused', paused);
  motionButton.setAttribute('aria-pressed', String(paused));
  motionButton.setAttribute('aria-label', paused ? 'Resume animations' : 'Pause animations');
  motionButton.querySelector('span').textContent = paused ? '▷' : 'Ⅱ';
  updateScroll();
}
motionButton.addEventListener('click', () => {
  paused = !paused;
  try { sessionStorage.setItem('mavis-motion', paused ? 'paused' : 'playing'); } catch {}
  applyMotion();
});
motionQuery.addEventListener('change', event => { paused = event.matches; applyMotion(); });
const statement = document.querySelector('[data-word-reveal]');
if (statement) {
const statementText = statement.textContent;
statement.setAttribute('aria-label', statementText);
statement.replaceChildren(...statementText.split(' ').flatMap(word => {
  const span = document.createElement('span');
  span.className = 'word'; span.textContent = word; span.setAttribute('aria-hidden', 'true');
  return [span, document.createTextNode(' ')];
}));
}
const words = statement ? [...statement.querySelectorAll('.word')] : [];
const progressBar = document.querySelector('.read-progress');
const parallax = document.querySelector('[data-parallax]');
let scheduled = false;
function updateScroll() {
  scheduled = false;
  const y = window.scrollY;
  header.classList.toggle('scrolled', y > 100);
  const total = document.documentElement.scrollHeight - innerHeight;
  progressBar.style.transform = `scaleX(${total > 0 ? y / total : 0})`;
  if (statement) {
  const rect = statement.getBoundingClientRect();
  const amount = Math.max(0, Math.min(1, (innerHeight * .87 - rect.top) / (rect.height + innerHeight * .22)));
  words.forEach((word, i) => word.classList.toggle('lit', paused || i / words.length < amount));
  }
  if (parallax) {
  if (paused) parallax.style.transform = '';
  else {
    const r = parallax.parentElement.getBoundingClientRect();
    if (r.bottom > 0 && r.top < innerHeight) {
      const shift = (r.top + r.height / 2 - innerHeight / 2) * -.11;
      parallax.style.transform = `translate3d(0,${shift}px,0)`;
    }
  }
}
}
function scheduleScroll() { if (!scheduled) { scheduled = true; requestAnimationFrame(updateScroll); } }
window.addEventListener('scroll', scheduleScroll, { passive: true });
window.addEventListener('resize', () => { if (innerWidth > 760) closeMenu(); scheduleScroll(); });
const revealObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) { entry.target.classList.add('visible'); revealObserver.unobserve(entry.target); }
  });
}, { threshold: .08 });
document.querySelectorAll('.reveal,.photo-reveal').forEach(el => revealObserver.observe(el));
const countObserver = new IntersectionObserver(entries => entries.forEach(entry => {
  if (!entry.isIntersecting) return;
  countObserver.unobserve(entry.target);
  const end = Number(entry.target.dataset.count);
  if (paused) return;
  const start = performance.now();
  function tick(now) {
    const progress = Math.min(1, (now - start) / 1100);
    entry.target.textContent = String(Math.round(end * (1 - (1 - progress) ** 3)));
    if (progress < 1 && !paused) requestAnimationFrame(tick);
    else entry.target.textContent = String(end);
  }
  requestAnimationFrame(tick);
}), { threshold: .8 });
document.querySelectorAll('[data-count]').forEach(el => countObserver.observe(el));
const photos = [
  {file:'portrait-01.jpg',width:896,height:1152,title:'The woman behind the doctorate',category:'life',label:'Portrait',alt:'Portrait of Dr. Mavis Boamah in a dark blazer',position:'50% 24%'},
  {file:'portrait-05.jpg',width:1304,height:1600,title:'A moment of achievement',category:'scholarship',label:'Academic life',alt:'Dr. Mavis Boamah holding a certificate at an academic event',position:'50% 18%'},
  {file:'panel.jpg',width:1600,height:1066,title:'A place in the conversation',category:'scholarship',label:'Conversation',alt:'Dr. Mavis Boamah seated with participants at a panel discussion',position:'80% 28%'},
  {file:'portrait-02.jpg',width:1600,height:1200,title:'The work behind the milestones',category:'scholarship',label:'Research',alt:'Dr. Mavis Boamah at her research desk',position:'35% 30%'},
  {file:'portrait-03.jpg',width:1600,height:1200,title:'Life beyond the title',category:'life',label:'Motherhood',alt:'Dr. Mavis Boamah with her child at her desk',position:'45% 28%'},
  {file:'portrait-06.jpg',width:1600,height:1200,title:'Celebrating together',category:'scholarship',label:'Academic life',alt:'Dr. Mavis Boamah with fellow attendees at an academic event',position:'52% 24%'},
  {file:'adelaide.jpg',width:1200,height:1600,title:'From Ghana to Australia',category:'scholarship',label:'The journey',alt:'Dr. Mavis Boamah beside The University of Adelaide sign',position:'50% 62%'},
  {file:'portrait-07.jpg',width:1600,height:1066,title:'Connection and conversation',category:'scholarship',label:'Community',alt:'Dr. Mavis Boamah speaking with fellow event attendees',position:'56% 26%'},
  {file:'portrait-09.jpg',width:1214,height:1600,title:'Grace, grit and greatness',category:'scholarship',label:'Academic life',alt:'Dr. Mavis Boamah at an academic event',position:'50% 18%'},
  {file:'portrait-08.jpg',width:1600,height:1142,title:'The moments that matter',category:'life',label:'Family',alt:'A personal family photograph of Dr. Mavis Boamah with her baby',position:'50% 34%'},
  {file:'portrait-04.jpg',width:1129,height:1393,title:'Navigating the Housing-Education Nexus',category:'scholarship',label:'Scholarship',alt:'Thesis cover by Mavis Boamah',position:'50% 45%'},
  {file:'graduation-01.jpg',width:1600,height:1200,title:'Shared triumph on graduation day',category:'life',label:'Celebration',alt:'Dr. Mavis Boamah in doctoral regalia holding her PhD certificate with her son and academic mentors',position:'50% 24%'},
  {file:'graduation-02.jpg',width:1200,height:1600,title:'Sharing the milestone with family',category:'life',label:'Motherhood',alt:'Dr. Mavis Boamah smiling with her certificate as her young son greets a colleague',position:'50% 38%'},
  {file:'graduation-03.jpg',width:1200,height:1600,title:'Doctoral robes at Swinburne',category:'scholarship',label:'Graduation',alt:'Dr. Mavis Boamah holding her PhD certificate and bouquet alongside a colleague in regalia',position:'50% 48%'},
  {file:'graduation-04.jpg',width:1600,height:1200,title:'Surrounded by mentors and joy',category:'life',label:'Family',alt:'Dr. Mavis Boamah and her son smiling alongside academic mentors in regalia',position:'50% 24%'},
  {file:'graduation-05.jpg',width:1200,height:1600,title:'Doctor of Philosophy',category:'scholarship',label:'Graduation',alt:'Close-up portrait of Dr. Mavis Boamah smiling in her doctoral bonnet and regalia',position:'50% 18%'},
  {file:'graduation-06.jpg',width:1200,height:1600,title:'Honoured on commencement day',category:'scholarship',label:'Graduation',alt:'Dr. Mavis Boamah holding bouquets beside university leaders in academic dress',position:'50% 22%'},
  {file:'graduation-07.jpg',width:1600,height:1200,title:'A circle of scholarship',category:'scholarship',label:'Graduation',alt:'Dr. Mavis Boamah with colleagues and university leaders on graduation day',position:'50% 22%'},
  {file:'graduation-08.jpg',width:1200,height:1600,title:'Laughter after the conferral',category:'scholarship',label:'Graduation',alt:'Dr. Mavis Boamah laughing with graduation bouquets beside a university official',position:'50% 22%'},
  {file:'graduation-09.jpg',width:1200,height:1600,title:'Toasting the doctorate',category:'life',label:'Celebration',alt:'Dr. Mavis Boamah celebrating with a graduation cap cake',position:'50% 42%'},
  {file:'graduation-10.jpg',width:1271,height:1600,title:'Pride, warmth and gratitude',category:'scholarship',label:'Graduation',alt:'Dr. Mavis Boamah holding her PhD certificate and flowers with a colleague in regalia',position:'50% 22%'},
  {file:'graduation-11.jpg',width:1600,height:1200,title:'Blooms and doctoral regalia',category:'scholarship',label:'Graduation',alt:'Dr. Mavis Boamah smiling with bouquets between two colleagues in doctoral robes',position:'50% 24%'},
  {file:'graduation-12.jpg',width:1178,height:883,title:'Dr. Mavis Boamah with her supervisors and the Vice-Chancellor.',category:'life',label:'Celebration',alt:'Dr. Mavis Boamah with her supervisors, her young son, and the Vice-Chancellor in doctoral regalia',position:'50% 24%'},
  {file:'graduation-13.jpg',width:676,height:849,title:'She carried him through her PhD journey, and she carried him across the finish line.',category:'life',label:'Motherhood',alt:'Dr. Mavis Boamah in doctoral regalia carrying her young son after her PhD conferral',position:'50% 22%'}
];
const gallery = document.querySelector('#gallery');
let visiblePhotos = [...photos];
function renderGallery(filter = 'all') {
  visiblePhotos = photos.filter(photo => filter === 'all' || photo.category === filter);
  gallery.replaceChildren(...visiblePhotos.map((photo, i) => {
    const button = document.createElement('button'); button.className = 'gallery-card';
    button.setAttribute('aria-label', 'View photograph: ' + photo.title);
    button.style.animationDelay = `${Math.min(i, 5) * 45}ms`;
    const imageWrap = document.createElement('span'); imageWrap.className = 'gallery-image';
    const img = document.createElement('img'); img.src = 'assets/' + photo.file; img.alt = photo.alt; img.loading = 'lazy'; img.width = photo.width; img.height = photo.height; img.style.objectPosition = photo.position || '50% 50%';
    const expand = document.createElement('span'); expand.className = 'gallery-expand'; expand.textContent = '+'; expand.setAttribute('aria-hidden','true');
    imageWrap.append(img, expand);
    const caption = document.createElement('span'); caption.className = 'gallery-caption';
    const title = document.createElement('span'); title.textContent = photo.title;
    const category = document.createElement('span'); category.className = 'gallery-category'; category.textContent = photo.label;
    caption.append(title, category); button.append(imageWrap, caption);
    button.addEventListener('click', () => openPhoto(photo.file, visiblePhotos));
    return button;
  }));
  document.querySelector('.gallery-count').textContent = `${visiblePhotos.length} photographs`;
}
document.querySelectorAll('[data-filter]').forEach(button => button.addEventListener('click', () => {
  document.querySelectorAll('[data-filter]').forEach(b => { b.classList.toggle('active', b === button); b.setAttribute('aria-pressed', String(b === button)); });
  renderGallery(button.dataset.filter);
}));
const lightbox = document.querySelector('.lightbox');
let activePhotos = photos, activeIndex = 0, opener = null;
function updatePhoto() {
  const photo = activePhotos[activeIndex];
  const image = document.querySelector('.lightbox-image'); image.src = 'assets/' + photo.file; image.alt = photo.alt; image.width = photo.width; image.height = photo.height;
  document.querySelector('.lightbox-caption').textContent = photo.title;
  document.querySelector('.lightbox-count').textContent = `${activeIndex + 1} / ${activePhotos.length}`;
}
function openPhoto(file, collection = photos) {
  opener = document.activeElement; activePhotos = collection;
  activeIndex = Math.max(0, activePhotos.findIndex(photo => photo.file === file));
  updatePhoto(); lightbox.showModal(); document.body.classList.add('modal-open');
}
function stepPhoto(step) { activeIndex = (activeIndex + step + activePhotos.length) % activePhotos.length; updatePhoto(); }
document.querySelector('.lightbox-close').addEventListener('click', () => lightbox.close());
document.querySelector('.lightbox-prev').addEventListener('click', () => stepPhoto(-1));
document.querySelector('.lightbox-next').addEventListener('click', () => stepPhoto(1));
lightbox.addEventListener('close', () => { document.body.classList.remove('modal-open'); if (opener) opener.focus({preventScroll:true}); });
lightbox.addEventListener('keydown', event => {
  if (event.key === 'ArrowLeft') { event.preventDefault(); stepPhoto(-1); }
  if (event.key === 'ArrowRight') { event.preventDefault(); stepPhoto(1); }
});
let touchStartX = 0, touchStartY = 0;
lightbox.addEventListener('touchstart', event => {
  if (event.changedTouches.length !== 1) return;
  touchStartX = event.changedTouches[0].clientX;
  touchStartY = event.changedTouches[0].clientY;
}, { passive: true });
lightbox.addEventListener('touchend', event => {
  if (event.changedTouches.length !== 1) return;
  const dx = event.changedTouches[0].clientX - touchStartX;
  const dy = event.changedTouches[0].clientY - touchStartY;
  if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.2) stepPhoto(dx < 0 ? 1 : -1);
}, { passive: true });
document.querySelectorAll('[data-photo]').forEach(button => button.addEventListener('click', () => openPhoto(button.dataset.photo)));
if (gallery) renderGallery();
applyMotion();
root.classList.add('js');

// Preserve links into the previous single-page website.
const previousSections = {story:'her-story.html',journey:'academic-journey.html',honours:'honours.html',scholarship:'research.html',life:'personal-life.html',moments:'gallery.html'};
if (document.body.dataset.page === 'index.html' && previousSections[location.hash.slice(1)]) {
  location.replace(previousSections[location.hash.slice(1)]);
}
