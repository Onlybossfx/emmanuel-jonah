(function(){
    // ==================== TYPING ANIMATION ====================
    const typedElement = document.getElementById('typed-text');
    if(typedElement) {
        const phrases = [
            "Frontend Developer",
            "UI/UX Designer",
            "Creative Builder",
            "Let us connect"
        ];
        let phraseIndex = 0;
        let charIndex = 0;
        let isDeleting = false;
        let currentText = '';

        function typeEffect() {
            const fullText = phrases[phraseIndex];
            if (isDeleting) {
                currentText = fullText.substring(0, charIndex - 1);
                charIndex--;
            } else {
                currentText = fullText.substring(0, charIndex + 1);
                charIndex++;
            }
            typedElement.textContent = currentText;

            if (!isDeleting && charIndex === fullText.length) {
                isDeleting = true;
                setTimeout(typeEffect, 2000); // pause before deleting
                return;
            }
            if (isDeleting && charIndex === 0) {
                isDeleting = false;
                phraseIndex = (phraseIndex + 1) % phrases.length;
                setTimeout(typeEffect, 200);
                return;
            }
            const speed = isDeleting ? 60 : 100;
            setTimeout(typeEffect, speed);
        }
        typeEffect();
    }

    // Custom cursor (gold)
    const dot = document.querySelector('.cursor-dot');
    const outline = document.querySelector('.cursor-outline');
    if(dot && outline){
        window.addEventListener('mousemove', (e) => {
            dot.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`;
            outline.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`;
        });
        const hoverTargets = document.querySelectorAll('a, button, .btn, .social-link, .slide-links a, .dot, .slider-btn');
        hoverTargets.forEach(el => {
            el.addEventListener('mouseenter', () => {
                outline.style.transform = `translate(-50%, -50%) scale(1.5)`;
                outline.style.borderColor = '#D9B878';
            });
            el.addEventListener('mouseleave', () => {
                outline.style.transform = `translate(-50%, -50%) scale(1)`;
                outline.style.borderColor = '#C5A267';
            });
        });
    }

    // Magnetic buttons
    document.querySelectorAll('.btn').forEach(btn => {
        btn.addEventListener('mousemove', (e) => {
            const rect = btn.getBoundingClientRect();
            const x = e.clientX - rect.left - rect.width/2;
            const y = e.clientY - rect.top - rect.height/2;
            btn.style.transform = `translate(${x*0.2}px, ${y*0.2}px)`;
        });
        btn.addEventListener('mouseleave', () => btn.style.transform = 'translate(0px, 0px)');
    });

    // Golden particles
    const canvas = document.getElementById('particle-canvas');
    const ctx = canvas.getContext('2d');
    let width = window.innerWidth, height = window.innerHeight;
    let particles = [];
    const PARTICLE_COUNT = 80;
    const mouse = { x: null, y: null, radius: 160 };
    function resizeCanvas(){
        width = window.innerWidth;
        height = window.innerHeight;
        canvas.width = width;
        canvas.height = height;
        initParticles();
    }
    class Particle {
        constructor(){
            this.x = Math.random() * width;
            this.y = Math.random() * height;
            this.size = Math.random() * 2.2 + 0.8;
            this.speedX = (Math.random() - 0.5) * 0.4;
            this.speedY = (Math.random() - 0.5) * 0.4;
            this.color = `rgba(197, 162, 103, ${Math.random() * 0.5 + 0.2})`;
        }
        update(){
            this.x += this.speedX;
            this.y += this.speedY;
            if(this.x > width) this.x = 0;
            if(this.x < 0) this.x = width;
            if(this.y > height) this.y = 0;
            if(this.y < 0) this.y = height;
            if(mouse.x && mouse.y){
                const dx = mouse.x - this.x;
                const dy = mouse.y - this.y;
                const dist = Math.hypot(dx,dy);
                if(dist < mouse.radius){
                    const angle = Math.atan2(dy,dx);
                    const force = (mouse.radius - dist)/mouse.radius;
                    this.x -= Math.cos(angle) * force * 4;
                    this.y -= Math.sin(angle) * force * 4;
                }
            }
        }
        draw(){
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI*2);
            ctx.fillStyle = this.color;
            ctx.fill();
        }
    }
    function initParticles(){
        particles = [];
        for(let i=0;i<PARTICLE_COUNT;i++) particles.push(new Particle());
    }
    function animateParticles(){
        if(!ctx) return;
        ctx.clearRect(0,0,width,height);
        particles.forEach(p => { p.update(); p.draw(); });
        for(let i=0;i<particles.length;i++){
            for(let j=i+1;j<particles.length;j++){
                const dx = particles[i].x - particles[j].x;
                const dy = particles[i].y - particles[j].y;
                const dist = Math.hypot(dx,dy);
                if(dist < 110){
                    ctx.beginPath();
                    ctx.strokeStyle = `rgba(197,162,103,${0.12 * (1 - dist/110)})`;
                    ctx.lineWidth = 0.6;
                    ctx.moveTo(particles[i].x, particles[i].y);
                    ctx.lineTo(particles[j].x, particles[j].y);
                    ctx.stroke();
                }
            }
        }
        requestAnimationFrame(animateParticles);
    }
    window.addEventListener('resize', resizeCanvas);
    window.addEventListener('mousemove', (e) => { mouse.x = e.clientX; mouse.y = e.clientY; });
    window.addEventListener('mouseout', () => { mouse.x = null; mouse.y = null; });
    resizeCanvas();
    animateParticles();

    // Slider
    class Slider {
        constructor(containerSel, sliderSel, prevSel, nextSel, dotsSel){
            this.container = document.querySelector(containerSel);
            if(!this.container) return;
            this.slider = this.container.querySelector(sliderSel);
            this.prev = this.container.querySelector(prevSel);
            this.next = this.container.querySelector(nextSel);
            this.dots = this.container.querySelectorAll(dotsSel);
            this.slides = this.slider?.querySelectorAll('.slide') || [];
            this.index = 0;
            this.total = this.slides.length;
            if(this.total) this.init();
        }
        init(){
            this.updateSlider();
            this.prev?.addEventListener('click',()=> this.prevSlide());
            this.next?.addEventListener('click',()=> this.nextSlide());
            this.dots.forEach((dot,i)=> dot.addEventListener('click',()=> this.goToSlide(i)));
            let auto = setInterval(()=> this.nextSlide(), 5500);
            this.container.addEventListener('mouseenter',()=> clearInterval(auto));
            this.container.addEventListener('mouseleave',()=> { auto = setInterval(()=> this.nextSlide(), 5500); });
        }
        updateSlider(){
            this.slider.style.transform = `translateX(-${this.index * 100}%)`;
            this.dots.forEach((d,i)=> d.classList.toggle('active', i===this.index));
        }
        nextSlide(){ this.index = (this.index+1)%this.total; this.updateSlider(); }
        prevSlide(){ this.index = (this.index-1+this.total)%this.total; this.updateSlider(); }
        goToSlide(i){ this.index = i; this.updateSlider(); }
    }
    new Slider('#web-projects .slider-container','.web-slider','.prev-btn','.next-btn','.dot');

    // Form handler
    const form = document.getElementById('contact-form');
    const statusDiv = document.getElementById('form-status');
    if(form){
        form.addEventListener('submit', async(e) => {
            e.preventDefault();
            const btn = form.querySelector('button[type="submit"]');
            const original = btn.innerHTML;
            btn.disabled = true;
            btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending...';
            const data = new FormData(form);
            try{
                const res = await fetch(form.action, { method: 'POST', body: data, headers: { 'Accept': 'application/json' } });
                if(res.ok){
                    statusDiv.className = 'form-status success';
                    statusDiv.innerText = 'Message sent — I’ll reply swiftly.';
                    form.reset();
                    setTimeout(()=>{ statusDiv.className = 'form-status'; }, 5000);
                } else throw new Error();
            } catch(err){
                statusDiv.className = 'form-status error';
                statusDiv.innerText = 'Error sending. Please email me directly.';
            } finally {
                btn.disabled = false;
                btn.innerHTML = original;
            }
        });
    }

    // Mobile menu
    const toggle = document.getElementById('menu-toggle');
    const nav = document.querySelector('.nav-links');
    if(toggle && nav){
        toggle.addEventListener('click',()=> {
            nav.classList.toggle('active');
            toggle.innerHTML = nav.classList.contains('active') ? '<i class="fas fa-times"></i>' : '<i class="fas fa-bars"></i>';
        });
        document.querySelectorAll('.nav-links a').forEach(link => link.addEventListener('click',()=> { nav.classList.remove('active'); toggle.innerHTML = '<i class="fas fa-bars"></i>'; }));
    }
    // Smooth scroll
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e){
            const hash = this.getAttribute('href');
            if(hash==="#") return;
            const target = document.querySelector(hash);
            if(target){
                e.preventDefault();
                const offset = document.querySelector('.glass-nav')?.offsetHeight || 80;
                window.scrollTo({ top: target.offsetTop - offset - 15, behavior: 'smooth' });
            }
        });
    });
    document.getElementById('current-year').innerText = new Date().getFullYear();
    // Intersection Observer for sections
    const observer = new IntersectionObserver((entries)=>{
        entries.forEach(entry => { if(entry.isIntersecting) entry.target.classList.add('animate-in'); });
    }, { threshold: 0.15 });
    document.querySelectorAll('.section').forEach(section => observer.observe(section));
})();