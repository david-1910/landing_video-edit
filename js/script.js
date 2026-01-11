// -Smooth Scroll
document.addEventListener('click', (e)=>{
    const a = e.target.closest('a[href^="#"]');
    if(!a) return;
    const id = a.getAttribute('href');
    if(id.length > 1){
        const target = document.querySelector(id);
        if(target){
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    }
});

const swiper = new Swiper(".mySwiper", {
    loop: true,
    autoplay: {
        delay: 5000, 
        disableOnInteraction: false,
    },
    effect: "fade", 
    fadeEffect: {
        crossFade: true
    },
    navigation: {
        nextEl: ".swiper-button-next",
        prevEl: ".swiper-button-prev",
    },
    pagination: {
        el: ".swiper-pagination",
        clickable: true,
    },
});

// -Статистика
(function(){
    const counters = document.querySelectorAll('.stat__number');
    if(!counters.length) return;

    const easeOutQuad = (t) => t*(2-t);

    const animateCount = (el, to, duration=1400) => {
        const start = 0;
        const startTime = performance.now();

        const tick = (now) => {
        const progress = Math.min((now - startTime) / duration, 1);
        const value = Math.floor(start + (to - start) * easeOutQuad(progress));
        el.textContent = value.toLocaleString('ru-RU');
        if(progress < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
    };

    let done = false;
    const io = new IntersectionObserver((entries)=>{
        entries.forEach(entry=>{
        if(entry.isIntersecting && !done){
            counters.forEach(el=>{
            const target = parseInt(el.dataset.target, 10) || 0;
            animateCount(el, target);
            });
            done = true;
            io.disconnect();
        }
        });
    }, { threshold: 0.25 });

    io.observe(document.querySelector('.section__stats'));
})();


// -Слайдер Гарантии

(function(){
    const section = document.querySelector('.section__guarantees');
    if(!section) return;

    const viewport = section.querySelector('.guar__viewport');
    const track = section.querySelector('.guar__track');
    const slides = Array.from(section.querySelectorAll('.guar__slide'));
    const dotsWrap = section.querySelector('.guar__dots');

    let idx = 0;
    let slideW = viewport.clientWidth;
    let autoplayTimer = null;
    const AUTOPLAY_MS = 4500;
    const THRESHOLD = 40; // пикселей для свайпа

    // Dots
    slides.forEach((_, i)=>{
        const b = document.createElement('button');
        b.className = 'guar__dot' + (i===0 ? ' is-active' : '');
        b.type = 'button';
        b.addEventListener('click', ()=>goTo(i));
        dotsWrap.appendChild(b);
    });

    const dots = Array.from(section.querySelectorAll('.guar__dot'));

    function setTransform(){
        track.style.transform = `translate3d(${-idx * slideW}px,0,0)`;
        dots.forEach((d,i)=>d.classList.toggle('is-active', i===idx));
    }

    function goTo(i){
        idx = (i + slides.length) % slides.length;
        setTransform();
        restartAutoplay();
    }

    function onResize(){
        slideW = viewport.clientWidth;
        setTransform();
    }
    window.addEventListener('resize', onResize);

    // Drag / Swipe
    let startX = 0, deltaX = 0, dragging = false;

    const onStart = (x)=>{
        dragging = true; startX = x; deltaX = 0;
        track.style.transition = 'none';
    };
    const onMove = (x)=>{
        if(!dragging) return;
        deltaX = x - startX;
        track.style.transform = `translate3d(${(-idx * slideW) + deltaX}px,0,0)`;
    };
    const onEnd = ()=>{
        if(!dragging) return;
        track.style.transition = '';
        if (Math.abs(deltaX) > THRESHOLD){
        goTo(idx + (deltaX < 0 ? 1 : -1));
        } else {
        setTransform();
        }
        dragging = false; deltaX = 0;
    };

    // Mouse
    viewport.addEventListener('mousedown', e=>onStart(e.clientX));
    window.addEventListener('mousemove', e=>onMove(e.clientX));
    window.addEventListener('mouseup', onEnd);
    // Touch
    viewport.addEventListener('touchstart', e=>onStart(e.touches[0].clientX), {passive:true});
    viewport.addEventListener('touchmove',  e=>onMove(e.touches[0].clientX),  {passive:true});
    viewport.addEventListener('touchend', onEnd);

    // Autoplay (pause on hover)
    function startAutoplay(){
        stopAutoplay();
        autoplayTimer = setInterval(()=>goTo(idx+1), AUTOPLAY_MS);
    }
    function stopAutoplay(){
        if(autoplayTimer){ clearInterval(autoplayTimer); autoplayTimer=null; }
    }
    function restartAutoplay(){ startAutoplay(); }

    viewport.addEventListener('mouseenter', stopAutoplay);
    viewport.addEventListener('mouseleave', startAutoplay);

    // Init
    setTransform();
    startAutoplay();
})();