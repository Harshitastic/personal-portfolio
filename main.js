document.addEventListener('DOMContentLoaded', () => {
    // Initialize Lucide Icons
    lucide.createIcons();

    // -------------------------------------------------------------
    // NAVIGATION HEADER SCROLL & MOBILE TOGGLE
    // -------------------------------------------------------------
    const header = document.querySelector('.header');
    const mobileToggle = document.querySelector('.mobile-nav-toggle');
    const navLinks = document.querySelector('.nav-links');
    const navLinksList = document.querySelectorAll('.nav-link');

    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    });

    if (mobileToggle && navLinks) {
        mobileToggle.addEventListener('click', () => {
            navLinks.classList.toggle('active');
            const icon = mobileToggle.querySelector('i');
            if (navLinks.classList.contains('active')) {
                icon.setAttribute('data-lucide', 'x');
            } else {
                icon.setAttribute('data-lucide', 'menu');
            }
            lucide.createIcons();
        });
    }

    navLinksList.forEach(link => {
        link.addEventListener('click', () => {
            if (navLinks.classList.contains('active')) {
                navLinks.classList.remove('active');
                const icon = mobileToggle.querySelector('i');
                icon.setAttribute('data-lucide', 'menu');
                lucide.createIcons();
            }
        });
    });

    // -------------------------------------------------------------
    // CUSTOM CURSOR & AMBIENT GLOW
    // -------------------------------------------------------------
    const cursor = document.getElementById('custom-cursor');
    const cursorDot = document.getElementById('custom-cursor-dot');
    const ambientGlow = document.getElementById('ambient-glow');

    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;
    let cursorX = mouseX;
    let cursorY = mouseY;

    window.addEventListener('mousemove', (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;

        // Update dot position instantly
        if (cursorDot) {
            cursorDot.style.left = `${mouseX}px`;
            cursorDot.style.top = `${mouseY}px`;
        }

        // Update ambient glow position using CSS variables
        if (ambientGlow) {
            document.documentElement.style.setProperty('--mouse-x', `${mouseX}px`);
            document.documentElement.style.setProperty('--mouse-y', `${mouseY}px`);
        }
    });

    // Lag/Smooth cursor follower animation
    function animateCursor() {
        const dx = mouseX - cursorX;
        const dy = mouseY - cursorY;
        
        // 0.15 is the easing factor (lag strength)
        cursorX += dx * 0.15;
        cursorY += dy * 0.15;

        if (cursor) {
            cursor.style.left = `${cursorX}px`;
            cursor.style.top = `${cursorY}px`;
        }

        requestAnimationFrame(animateCursor);
    }
    animateCursor();

    // Hover effect for interactive elements
    const hoverables = document.querySelectorAll('a, button, .card, .contact-method, .filter-btn');
    hoverables.forEach(elem => {
        elem.addEventListener('mouseenter', () => {
            document.body.classList.add('cursor-hover');
        });
        elem.addEventListener('mouseleave', () => {
            document.body.classList.remove('cursor-hover');
        });
    });

    // -------------------------------------------------------------
    // INTERACTIVE CANVAS PARTICLES
    // -------------------------------------------------------------
    const canvas = document.getElementById('particles-canvas');
    if (canvas) {
        const ctx = canvas.getContext('2d');
        let particles = [];
        let animationFrameId;

        // Resize Canvas
        function resizeCanvas() {
            canvas.width = canvas.parentElement.offsetWidth;
            canvas.height = canvas.parentElement.offsetHeight;
            initParticles();
        }

        class Particle {
            constructor() {
                this.x = Math.random() * canvas.width;
                this.y = Math.random() * canvas.height;
                this.size = Math.random() * 2 + 1;
                this.speedX = Math.random() * 0.5 - 0.25;
                this.speedY = Math.random() * 0.5 - 0.25;
                this.density = Math.random() * 30 + 10;
            }

            update() {
                // Movement
                this.x += this.speedX;
                this.y += this.speedY;

                // Screen boundaries bounce
                if (this.x < 0 || this.x > canvas.width) this.speedX = -this.speedX;
                if (this.y < 0 || this.y > canvas.height) this.speedY = -this.speedY;

                // Interactive repulsion/attraction on mouse move
                const dx = mouseX - (this.x + canvas.getBoundingClientRect().left);
                const dy = mouseY - (this.y + canvas.getBoundingClientRect().top);
                const distance = Math.sqrt(dx * dx + dy * dy);
                const forceDirectionX = dx / distance;
                const forceDirectionY = dy / distance;
                const maxDistance = 150;
                const force = (maxDistance - distance) / maxDistance;

                if (distance < maxDistance) {
                    // Push particles away from cursor
                    this.x -= forceDirectionX * force * 1.5;
                    this.y -= forceDirectionY * force * 1.5;
                }
            }

            draw() {
                ctx.fillStyle = 'rgba(255, 255, 255, 0.15)';
                ctx.beginPath();
                ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
                ctx.closePath();
                ctx.fill();
            }
        }

        function initParticles() {
            particles = [];
            // Determine density based on screen size
            const count = Math.floor((canvas.width * canvas.height) / 18000);
            for (let i = 0; i < Math.min(count, 120); i++) {
                particles.push(new Particle());
            }
        }

        function drawLines() {
            const maxDist = 120;
            for (let i = 0; i < particles.length; i++) {
                for (let j = i + 1; j < particles.length; j++) {
                    const dx = particles[i].x - particles[j].x;
                    const dy = particles[i].y - particles[j].y;
                    const dist = Math.sqrt(dx * dx + dy * dy);

                    if (dist < maxDist) {
                        const alpha = (maxDist - dist) / maxDist * 0.08;
                        ctx.strokeStyle = `rgba(255, 255, 255, ${alpha})`;
                        ctx.lineWidth = 1;
                        ctx.beginPath();
                        ctx.moveTo(particles[i].x, particles[i].y);
                        ctx.lineTo(particles[j].x, particles[j].y);
                        ctx.stroke();
                    }
                }
            }
        }

        function animateParticles() {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            particles.forEach(p => {
                p.update();
                p.draw();
            });
            drawLines();
            animationFrameId = requestAnimationFrame(animateParticles);
        }

        window.addEventListener('resize', resizeCanvas);
        resizeCanvas();
        animateParticles();
    }

    // -------------------------------------------------------------
    // 3D CARD TILT EFFECT
    // -------------------------------------------------------------
    const cards = document.querySelectorAll('.card');
    cards.forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;

            const centerX = rect.width / 2;
            const centerY = rect.height / 2;

            // Tilt limit: 8 degrees max to keep it premium and subtle
            const tiltX = ((y - centerY) / centerY) * -6;
            const tiltY = ((x - centerX) / centerX) * 6;

            card.style.transform = `perspective(1000px) rotateX(${tiltX}deg) rotateY(${tiltY}deg) translateY(-4px)`;
            
            // Brighten card borders locally under cursor coordinates
            card.style.borderImage = `radial-gradient(circle 120px at ${x}px ${y}px, rgba(255, 255, 255, 0.2), rgba(255, 255, 255, 0.06)) 1`;
        });

        card.addEventListener('mouseleave', () => {
            card.style.transform = '';
            card.style.borderImage = '';
        });
    });

    // -------------------------------------------------------------
    // CREATIVE GALLERY CATEGORY FILTER & LIGHTBOX
    // -------------------------------------------------------------
    const filterBtns = document.querySelectorAll('.filter-btn');
    const galleryItems = document.querySelectorAll('.gallery-item');
    const modal = document.getElementById('gallery-modal');
    const modalImg = document.getElementById('modal-img');
    const modalCaption = document.getElementById('modal-caption');
    const closeModal = document.querySelector('.close-modal');

    // Filtering logic
    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            // Remove active status
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            const filterVal = btn.getAttribute('data-filter');

            galleryItems.forEach(item => {
                const category = item.getAttribute('data-category');
                if (filterVal === 'all' || category === filterVal) {
                    item.style.display = 'block';
                    // Trigger reflow for fade-in animation
                    item.style.opacity = '0';
                    setTimeout(() => {
                        item.style.opacity = '1';
                        item.style.transform = 'scale(1)';
                    }, 50);
                } else {
                    item.style.display = 'none';
                }
            });
        });
    });

    // Lightbox triggers
    galleryItems.forEach(item => {
        const img = item.querySelector('.gallery-img');
        const overlay = item.querySelector('.gallery-overlay');
        
        item.addEventListener('click', () => {
            if (modal && modalImg && img) {
                modal.style.display = 'block';
                modalImg.src = img.src;
                if (modalCaption && overlay) {
                    const title = overlay.querySelector('h4').innerText;
                    const desc = overlay.querySelector('p').innerText;
                    modalCaption.innerText = `${title} - ${desc}`;
                }
                document.body.style.overflow = 'hidden'; // Lock background scrolling
            }
        });
    });

    if (closeModal && modal) {
        closeModal.addEventListener('click', () => {
            modal.style.display = 'none';
            document.body.style.overflow = '';
        });

        // Close when clicking outside content area
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.style.display = 'none';
                document.body.style.overflow = '';
            }
        });
    }

    // -------------------------------------------------------------
    // COPY TO CLIPBOARD
    // -------------------------------------------------------------
    const copyEmailBtn = document.getElementById('copy-email-btn');
    const emailValue = document.getElementById('email-value');
    if (copyEmailBtn && emailValue) {
        copyEmailBtn.addEventListener('click', () => {
            const email = emailValue.innerText.trim();
            navigator.clipboard.writeText(email).then(() => {
                const badge = copyEmailBtn.querySelector('.copy-badge');
                if (badge) {
                    const originalText = badge.innerText;
                    badge.innerText = 'Copied!';
                    badge.style.borderColor = '#10b981';
                    badge.style.color = '#10b981';

                    setTimeout(() => {
                        badge.innerText = originalText;
                        badge.style.borderColor = '';
                        badge.style.color = '';
                    }, 2000);
                }
            }).catch(err => {
                console.error('Failed to copy email: ', err);
            });
        });
    }

    // -------------------------------------------------------------
    // SCROLL REVEAL ANIMATIONS
    // -------------------------------------------------------------
    const revealElements = document.querySelectorAll('.section-header, .about-grid > div, .skills-category, .stats-card, .project-card, .gallery-item');
    
    // Add initial opacity styling programmatically so it doesn't break if JS is disabled
    revealElements.forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(25px)';
        el.style.transition = 'opacity 0.8s cubic-bezier(0.16, 1, 0.3, 1), transform 0.8s cubic-bezier(0.16, 1, 0.3, 1)';
    });

    const observerOptions = {
        root: null,
        rootMargin: '0px',
        threshold: 0.1
    };

    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const target = entry.target;
                target.style.opacity = '1';
                target.style.transform = 'translateY(0)';
                observer.unobserve(target); // Only trigger once
            }
        });
    }, observerOptions);

    revealElements.forEach(el => {
        revealObserver.observe(el);
    });
});
