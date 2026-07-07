/* -------------------------------------------------------------
   RAJ MEMORIAL ENGLISH SCHOOL - INTERACTIVE CORE JS
   ------------------------------------------------------------- */

document.addEventListener('DOMContentLoaded', () => {

    /* =========================================================
       1. CUSTOM CURSOR
       ========================================================= */
    const cursorDot = document.getElementById('cursor-dot');
    const cursorOutline = document.getElementById('cursor-outline');

    if (cursorDot && cursorOutline && window.innerWidth > 768) {
        let mouseX = 0, mouseY = 0;
        let outlineX = 0, outlineY = 0;
        let cursorVisible = false;

        // Hide custom cursor until first movement
        cursorDot.style.opacity = '0';
        cursorOutline.style.opacity = '0';

        window.addEventListener('mousemove', (e) => {
            mouseX = e.clientX;
            mouseY = e.clientY;

            if (!cursorVisible) {
                cursorDot.style.opacity = '1';
                cursorOutline.style.opacity = '1';
                cursorVisible = true;
            }

            // GPU Accelerated translate3d for instant center dot positioning
            cursorDot.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0) translate(-50%, -50%)`;
        });

        const updateCursorOutline = () => {
            if (cursorVisible) {
                // High-performance physics LERP (Linear Interpolation)
                outlineX += (mouseX - outlineX) * 0.16;
                outlineY += (mouseY - outlineY) * 0.16;

                // GPU Accelerated translate3d for outline following (zero layout reflows)
                cursorOutline.style.transform = `translate3d(${outlineX}px, ${outlineY}px, 0) translate(-50%, -50%)`;
            }
            requestAnimationFrame(updateCursorOutline);
        };
        requestAnimationFrame(updateCursorOutline);
    }

        const interactiveElements = document.querySelectorAll('a, button, select, input, .cursor-pointer, .wheel-node');
        interactiveElements.forEach(el => {
            el.addEventListener('mouseenter', () => {
                cursorDot.style.width = '12px';
                cursorDot.style.height = '12px';
                cursorOutline.style.width = '55px';
                cursorOutline.style.height = '55px';
                cursorOutline.style.borderColor = 'var(--gold-bright)';
            });

            el.addEventListener('mouseleave', () => {
                cursorDot.style.width = '8px';
                cursorDot.style.height = '8px';
                cursorOutline.style.width = '40px';
                cursorOutline.style.height = '40px';
                cursorOutline.style.borderColor = 'var(--purple-royal)';
            });
        });
    }

    /* =========================================================
       2. SCROLL PROGRESS, STICKY HEADER & ASYMMETRIC SCROLL SPY
       ========================================================= */
    const progressBar = document.getElementById('scroll-progress');
    const header = document.getElementById('main-header');
    const rightPane = document.getElementById('split-right-pane');

    // Left pane indicators
    const bgLayers = document.querySelectorAll('.bg-layer');
    const timelineDots = document.querySelectorAll('.timeline-nav-dot');

    let lastScrollTop = 0;

    const handleScroll = (scrollTop, scrollHeight, clientHeight) => {
        // Scroll progress bar update
        const docHeight = scrollHeight - clientHeight;
        const scrollPercent = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
        if (progressBar) {
            progressBar.style.width = `${scrollPercent}%`;
        }

        // Header sticky & auto-hide on scroll
        if (header) {
            if (scrollTop > 50) {
                header.classList.add('scrolled');
            } else {
                header.classList.remove('scrolled');
            }

            // Smart Auto-Hide Header on mobile/tablet (max-width: 1024px)
            if (window.innerWidth <= 1024) {
                const navToggleEl = document.getElementById('mobile-nav-toggle');
                const isMenuOpen = navToggleEl && navToggleEl.classList.contains('active');
                
                if (scrollTop > lastScrollTop && scrollTop > 120 && !isMenuOpen) {
                    // Scrolling down: hide header
                    header.classList.add('header-hidden');
                } else if (scrollTop < lastScrollTop) {
                    // Scrolling up: show header
                    header.classList.remove('header-hidden');
                }
            } else {
                // Ensure header is always visible on desktop
                header.classList.remove('header-hidden');
            }
        }
        
        lastScrollTop = scrollTop <= 0 ? 0 : scrollTop; // Prevent negative scroll values on mobile elastic bounce
    };

    /* =========================================================
       2B. LENIS SMOOTH SCROLL (144FPS BUTTERY SMOOTH INITIALIZATION)
       ========================================================= */
    let lenis = null;

    function setupSmoothScroll() {
        if (lenis) {
            lenis.destroy();
            lenis = null;
        }

        const isDesktop = window.innerWidth > 1024;

        if (isDesktop && rightPane) {
            lenis = new Lenis({
                wrapper: rightPane,
                content: rightPane,
                duration: 1.2,
                easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), // premium exponential easing
                orientation: 'vertical',
                gestureOrientation: 'vertical',
                smoothWheel: true,
                wheelMultiplier: 1.1, // optimized response for high-refresh screens (144Hz+)
                lerp: 0.08, // softer interpolation for liquid smoothness
                autoRaf: true
            });
        } else {
            lenis = new Lenis({
                duration: 1.2,
                easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
                orientation: 'vertical',
                gestureOrientation: 'vertical',
                smoothWheel: true,
                wheelMultiplier: 1.1,
                lerp: 0.08,
                autoRaf: true
            });
        }

        // Connect scroll observer
        lenis.on('scroll', () => {
            if (window.innerWidth > 1024 && rightPane) {
                handleScroll(rightPane.scrollTop, rightPane.scrollHeight, rightPane.clientHeight);
            } else {
                handleScroll(window.scrollY, document.documentElement.scrollHeight, window.innerHeight);
            }
        });
    }

    setupSmoothScroll();

    let resizeTimeout;
    window.addEventListener('resize', () => {
        clearTimeout(resizeTimeout);
        resizeTimeout = setTimeout(() => {
            setupSmoothScroll();
        }, 250);
    });

    /* =========================================================
       3. MOBILE NAVIGATION DRAWER
       ========================================================= */
    const navToggle = document.getElementById('mobile-nav-toggle');
    const navMenu = document.getElementById('nav-menu');

    if (navToggle && navMenu) {
        navToggle.addEventListener('click', () => {
            navToggle.classList.toggle('active');
            navMenu.classList.toggle('active');
        });

        const navLinks = document.querySelectorAll('.nav-link');
        navLinks.forEach(link => {
            link.addEventListener('click', () => {
                navToggle.classList.remove('active');
                navMenu.classList.remove('active');
            });
        });
    }

    /* =========================================================
       4. PILLARS ACCORDION
       ========================================================= */
    const pillarItems = document.querySelectorAll('.pillar-item');

    pillarItems.forEach(item => {
        const header = item.querySelector('.pillar-header');
        if (header) {
            header.addEventListener('click', () => {
                const isActive = item.classList.contains('active');
                pillarItems.forEach(pi => pi.classList.remove('active'));
                if (!isActive) {
                    item.classList.add('active');
                }
            });
        }
    });

    /* =========================================================
       5. INTERACTIVE CURRICULUM WHEEL ROTATOR
       ========================================================= */
    const wheelDial = document.getElementById('wheel-dial');
    const wheelNodes = document.querySelectorAll('.wheel-node');
    const wheelDetailsCards = document.querySelectorAll('.wheel-details-card');

    if (wheelDial && wheelNodes.length > 0) {
        wheelNodes.forEach(node => {
            node.addEventListener('click', () => {
                const index = parseInt(node.getAttribute('data-index'));
                const targetCardId = node.getAttribute('aria-controls');

                // 1. Deactivate all nodes
                wheelNodes.forEach(n => {
                    n.classList.remove('active');
                    n.setAttribute('aria-selected', 'false');
                });

                // 2. Activate current node
                node.classList.add('active');
                node.setAttribute('aria-selected', 'true');

                // 3. Rotate dial dial and counter-rotate child nodes to keep labels upright
                const targetAngle = -index * 90; // Rotate dial
                wheelDial.style.transform = `rotate(${targetAngle}deg)`;

                wheelNodes.forEach(n => {
                    const nodeIndex = parseInt(n.getAttribute('data-index'));
                    // Counter-rotate text label
                    const scale = n.classList.contains('active') ? 1.1 : 1.0;
                    n.style.transform = `rotate(${index * 90}deg) scale(${scale})`;
                });

                // 4. Update details panel card
                wheelDetailsCards.forEach(card => {
                    card.classList.remove('active');
                });
                const targetCard = document.getElementById(targetCardId);
                if (targetCard) {
                    targetCard.classList.add('active');
                }
            });
        });
    }

    /* =========================================================
       6. CAMPUS GALLERY LIGHTBOX MODAL
       ========================================================= */
    const galleryItems = document.querySelectorAll('.gallery-item');
    const lightbox = document.getElementById('lightbox-modal');
    const lightboxImg = document.getElementById('lightbox-img');
    const lightboxTitle = document.getElementById('lightbox-title');
    const lightboxDesc = document.getElementById('lightbox-desc');
    const lightboxClose = document.getElementById('lightbox-close');

    galleryItems.forEach(item => {
        item.addEventListener('click', () => {
            const imgSrc = item.getAttribute('data-img');
            const title = item.getAttribute('data-title');
            const desc = item.getAttribute('data-desc');

            if (lightbox && lightboxImg && lightboxTitle && lightboxDesc) {
                lightboxImg.src = imgSrc;
                lightboxTitle.textContent = title;
                lightboxDesc.textContent = desc;
                lightbox.classList.add('active');
                lightbox.setAttribute('aria-hidden', 'false');
                document.body.style.overflow = 'hidden';
            }
        });
    });

    const closeLightbox = () => {
        if (lightbox) {
            lightbox.classList.remove('active');
            lightbox.setAttribute('aria-hidden', 'true');
            document.body.style.overflow = '';
        }
    };

    if (lightboxClose) {
        lightboxClose.addEventListener('click', closeLightbox);
    }

    if (lightbox) {
        lightbox.addEventListener('click', (e) => {
            if (e.target === lightbox) {
                closeLightbox();
            }
        });
    }

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            closeLightbox();
            closeSuccessModal();
        }
    });

    /* =========================================================
       7. TUITION & FEE CALCULATOR DYNAMICS
       ========================================================= */
    const tuitionForm = document.getElementById('tuition-calculator-form');
    const bdTuition = document.getElementById('breakdown-tuition');
    const bdResidence = document.getElementById('breakdown-residence');
    const bdTech = document.getElementById('breakdown-tech');
    const bdTotal = document.getElementById('breakdown-total');

    const feeStructure = {
        early: { tuition: 28000, tech: 1500 },
        primary: { tuition: 32000, tech: 2000 },
        middle: { tuition: 38000, tech: 2800 },
        senior: { tuition: 45000, tech: 3500 }
    };

    const residencyStructure = {
        day: 0,
        weekday: 12000,
        full: 18500
    };

    const calculateFees = () => {
        if (!tuitionForm) return;

        const tierEl = tuitionForm.querySelector('input[name="calc-tier"]:checked');
        const residencyEl = document.getElementById('calc-residency');

        if (!tierEl || !residencyEl) return;

        const tier = tierEl.value;
        const residency = residencyEl.value;

        const tuitionVal = feeStructure[tier].tuition;
        const techVal = feeStructure[tier].tech;
        const residenceVal = residencyStructure[residency];
        const totalVal = tuitionVal + techVal + residenceVal;

        animateValue(bdTuition, tuitionVal);
        animateValue(bdResidence, residenceVal);
        animateValue(bdTech, techVal);
        animateTotal(bdTotal, totalVal);
    };

    const formatCurrency = (val) => {
        return '$' + val.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    };

    const animateValue = (element, targetValue) => {
        if (!element) return;
        element.textContent = formatCurrency(targetValue);
    };

    const animateTotal = (element, targetValue) => {
        if (!element) return;

        let startValue = parseInt(element.textContent.replace(/[$,]/g, '')) || 0;
        let duration = 500;
        let startTimestamp = null;

        const step = (timestamp) => {
            if (!startTimestamp) startTimestamp = timestamp;
            const progress = Math.min((timestamp - startTimestamp) / duration, 1);
            const currentValue = Math.floor(progress * (targetValue - startValue) + startValue);
            element.textContent = formatCurrency(currentValue);
            if (progress < 1) {
                window.requestAnimationFrame(step);
            }
        };

        window.requestAnimationFrame(step);
    };

    if (tuitionForm) {
        tuitionForm.addEventListener('change', calculateFees);
        calculateFees();
    }

    /* =========================================================
       8. TESTIMONIALS SLIDER / CAROUSEL
       ========================================================= */
    const testimonialCards = document.querySelectorAll('.testimonial-card');
    const prevBtn = document.getElementById('testimonial-prev');
    const nextBtn = document.getElementById('testimonial-next');
    let activeIndex = 0;
    let autoPlayInterval;

    const showTestimonial = (index) => {
        testimonialCards.forEach((card, i) => {
            card.classList.remove('active');
            if (i === index) {
                card.classList.add('active');
            }
        });
    };

    const nextTestimonial = () => {
        activeIndex = (activeIndex + 1) % testimonialCards.length;
        showTestimonial(activeIndex);
    };

    const prevTestimonial = () => {
        activeIndex = (activeIndex - 1 + testimonialCards.length) % testimonialCards.length;
        showTestimonial(activeIndex);
    };

    if (prevBtn && nextBtn && testimonialCards.length > 0) {
        nextBtn.addEventListener('click', () => {
            nextTestimonial();
            resetAutoPlay();
        });

        prevBtn.addEventListener('click', () => {
            prevTestimonial();
            resetAutoPlay();
        });

        const startAutoPlay = () => {
            autoPlayInterval = setInterval(nextTestimonial, 8000);
        };

        const resetAutoPlay = () => {
            clearInterval(autoPlayInterval);
            startAutoPlay();
        };

        startAutoPlay();
    }

    /* =========================================================
       9. INQUIRY FORM SUBMISSION & MODALS
       ========================================================= */
    const inquiryForm = document.getElementById('main-inquiry-form');
    const successModal = document.getElementById('success-modal');
    const successCandidate = document.getElementById('success-candidate-name');
    const successEmail = document.getElementById('success-email');
    const successClose = document.getElementById('success-close-btn');

    if (inquiryForm) {
        inquiryForm.addEventListener('submit', (e) => {
            e.preventDefault();

            const sName = document.getElementById('student-name').value;
            const pEmail = document.getElementById('parent-email').value;

            if (successCandidate) successCandidate.textContent = sName;
            if (successEmail) successEmail.textContent = pEmail;

            const submitBtn = document.getElementById('btn-submit-inquiry');
            if (submitBtn) {
                submitBtn.innerHTML = 'Refining Credentials...';
                submitBtn.disabled = true;
            }

            setTimeout(() => {
                if (successModal) {
                    successModal.classList.add('active');
                    successModal.setAttribute('aria-hidden', 'false');
                }

                inquiryForm.reset();

                if (submitBtn) {
                    submitBtn.innerHTML = 'Submit Formal Inquiry <span class="btn-shine"></span>';
                    submitBtn.disabled = false;
                }
            }, 1200);
        });
    }

    const closeSuccessModal = () => {
        if (successModal) {
            successModal.classList.remove('active');
            successModal.setAttribute('aria-hidden', 'true');
        }
    };

    if (successClose) {
        successClose.addEventListener('click', closeSuccessModal);
    }

    /* =========================================================
       10. SCROLL SPY & REVEALS (INTERSECTION OBSERVER)
       ========================================================= */
    const revealElements = document.querySelectorAll('.reveal-scroll');
    const sectionElements = document.querySelectorAll('section');

    const observerOptions = {
        root: window.innerWidth > 1024 ? rightPane : null,
        rootMargin: '0px',
        threshold: 0.18
    };

    // Scroll reveal observer
    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
            }
        });
    }, observerOptions);

    revealElements.forEach(el => revealObserver.observe(el));

    // Section Scroll spy (Left backgrounds & indicators update)
    const sectionObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const activeSectionId = entry.target.getAttribute('id');

                // 1. Update left canvas background layer
                bgLayers.forEach(layer => {
                    layer.classList.remove('active');
                    if (layer.getAttribute('id') === `bg-layer-${activeSectionId}`) {
                        layer.classList.add('active');
                    }
                });

                // 2. Update vertical dot indicators
                timelineDots.forEach(dot => {
                    dot.classList.remove('active');
                    if (dot.getAttribute('data-section') === activeSectionId) {
                        dot.classList.add('active');
                    }
                });
            }
        });
    }, {
        root: window.innerWidth > 1024 ? rightPane : null,
        rootMargin: '-5% 0px -75% 0px', // Trigger when section is in the top zone of pane
        threshold: 0
    });

    sectionElements.forEach(sec => sectionObserver.observe(sec));

    // Smooth scroll triggers for navigation menu items and left panel timeline dots (integrated with Lenis)
    const scrollLinks = document.querySelectorAll('.nav-link, .timeline-nav-dot');
    scrollLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const targetId = link.getAttribute('href');
            if (targetId === '#' || !targetId) return;
            const targetSection = document.querySelector(targetId);
            if (targetSection) {
                if (lenis) {
                    const offset = window.innerWidth > 1024 ? 0 : -70; // header clearance on mobile
                    lenis.scrollTo(targetSection, {
                        offset: offset,
                        duration: 1.2
                    });
                } else {
                    // Fallback scroll if Lenis is not active
                    if (window.innerWidth > 1024 && rightPane) {
                        rightPane.scrollTo({
                            top: targetSection.offsetTop,
                            behavior: 'smooth'
                        });
                    } else {
                        window.scrollTo({
                            top: targetSection.offsetTop - 70,
                            behavior: 'smooth'
                        });
                    }
                }
            }
        });
    });

    // 3D Card Tilt Parallax Effect
    const tiltCards = document.querySelectorAll('.tilt-hover');
    tiltCards.forEach(card => {
        card.addEventListener('mousemove', (e) => {
            if (window.innerWidth <= 1024) return; // Disable on tablet/mobile for performance
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            
            const xc = rect.width / 2;
            const yc = rect.height / 2;
            
            const angleX = -(y - yc) / 15;
            const angleY = (x - xc) / 15;
            
            card.style.transition = 'none'; // Clear transition during manual coordinate updates
            card.style.transform = `perspective(1000px) rotateX(${angleX}deg) rotateY(${angleY}deg) scale3d(1.03, 1.03, 1.03)`;
        });
        
        card.addEventListener('mouseleave', () => {
            card.style.transition = 'transform 0.5s cubic-bezier(0.25, 1, 0.5, 1)'; // Restore smooth return animation
            card.style.transform = `perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)`;
        });
    });

    // Magnetic Hover Effect on CTA Buttons
    const magneticButtons = document.querySelectorAll('.btn-magnetic');
    magneticButtons.forEach(btn => {
        btn.addEventListener('mousemove', (e) => {
            if (window.innerWidth <= 768) return;
            const rect = btn.getBoundingClientRect();
            const x = e.clientX - rect.left - (rect.width / 2);
            const y = e.clientY - rect.top - (rect.height / 2);
            
            btn.style.transition = 'transform 0.05s linear'; // Minimal transition for cushioned tracking
            btn.style.transform = `translate(${x * 0.35}px, ${y * 0.35}px) scale(1.03)`;
        });
        
        btn.addEventListener('mouseleave', () => {
            btn.style.transition = 'transform 0.3s cubic-bezier(0.25, 1, 0.5, 1)';
            btn.style.transform = `translate(0px, 0px) scale(1)`;
        });
    });

    // Floating Gold Sparks Canvas Animation
    const sparksCanvas = document.getElementById('left-pane-sparks');
    if (sparksCanvas) {
        const ctx = sparksCanvas.getContext('2d');
        let width = sparksCanvas.width = sparksCanvas.offsetWidth;
        let height = sparksCanvas.height = sparksCanvas.offsetHeight;
        
        window.addEventListener('resize', () => {
            if (sparksCanvas) {
                width = sparksCanvas.width = sparksCanvas.offsetWidth;
                height = sparksCanvas.height = sparksCanvas.offsetHeight;
            }
        });
        
        const particles = [];
        const maxParticles = 60;
        
        class Particle {
            constructor() {
                this.reset();
            }
            reset() {
                this.x = Math.random() * width;
                this.y = height + Math.random() * 50;
                this.vx = (Math.random() - 0.5) * 0.6;
                this.vy = -(Math.random() * 0.8 + 0.3);
                this.radius = Math.random() * 1.5 + 0.5;
                this.alpha = Math.random() * 0.5 + 0.3;
                this.decay = Math.random() * 0.003 + 0.001;
            }
            update() {
                this.x += this.vx;
                this.y += this.vy;
                this.alpha -= this.decay;
                if (this.alpha <= 0 || this.y < -10 || this.x < -10 || this.x > width + 10) {
                    this.reset();
                }
            }
            draw() {
                ctx.beginPath();
                ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
                ctx.fillStyle = `rgba(212, 175, 55, ${this.alpha})`;
                ctx.shadowBlur = this.radius * 4;
                ctx.shadowColor = 'rgba(212, 175, 55, 0.6)';
                ctx.fill();
            }
        }
        
        for (let i = 0; i < maxParticles; i++) {
            particles.push(new Particle());
        }
        
        const animateSparks = () => {
            ctx.clearRect(0, 0, width, height);
            particles.forEach(p => {
                p.update();
                p.draw();
            });
            requestAnimationFrame(animateSparks);
        };
        
        animateSparks();
    }

    /* =========================================================
       11. INTERACTIVE BULLETIN BOARD / WHITEBOARD
       ========================================================= */
    const whiteboardForm = document.getElementById('whiteboard-form');
    const whiteboardCanvas = document.getElementById('whiteboard-canvas');

    const defaultNotes = [
        {
            id: 'demo-1',
            title: 'Grand Annual Soirée',
            category: 'event',
            color: 'gold',
            content: 'The flagship event of our calendar. Date: October 12th. Formal dress code applies. VIP invitations have been dispatched to patrons.',
            date: 'Jul 7, 2026',
            rotation: -1.5
        },
        {
            id: 'demo-2',
            title: 'Inter-House Debate League',
            category: 'academic',
            color: 'purple',
            content: 'Register for Round 1 of the Senior Division. Motion: "Autonomous AI systems should hold legal personhood." Registrations close Friday.',
            date: 'Jul 6, 2026',
            rotation: 1.2
        },
        {
            id: 'demo-3',
            title: 'Robotics Club Launch',
            category: 'note',
            color: 'teal',
            content: 'Student Council suggestion: Setting up a new makerspace/robotics room next semester. We have 14 parent mentors signed up so far!',
            date: 'Jul 5, 2026',
            rotation: -0.8
        },
        {
            id: 'demo-4',
            title: 'Summer Science Fair',
            category: 'notice',
            color: 'crimson',
            content: 'All science project proposals must be submitted to the academic office by August 15th for lab safety validation.',
            date: 'Jul 4, 2026',
            rotation: 1.8
        }
    ];

    let notes = [];

    // Load notes from LocalStorage or use defaults
    const loadNotes = () => {
        const storedNotes = localStorage.getItem('raj_school_bulletin_notes');
        if (storedNotes) {
            notes = JSON.parse(storedNotes);
        } else {
            notes = [...defaultNotes];
            saveNotes();
        }
        renderNotes();
    };

    // Save notes to LocalStorage
    const saveNotes = () => {
        localStorage.setItem('raj_school_bulletin_notes', JSON.stringify(notes));
    };

    // Helper to format date
    const formatDate = (dateObj) => {
        const options = { month: 'short', day: 'numeric', year: 'numeric' };
        return dateObj.toLocaleDateString('en-US', options);
    };

    // Render notes to the canvas
    const renderNotes = () => {
        if (!whiteboardCanvas) return;
        
        whiteboardCanvas.innerHTML = '';
        
        if (notes.length === 0) {
            whiteboardCanvas.innerHTML = `
                <div style="grid-column: 1 / -1; text-align: center; padding: 4rem 2rem; color: var(--purple-royal); opacity: 0.7;">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" style="width: 48px; height: 48px; margin-bottom: 1rem; opacity: 0.5; display: block; margin-left: auto; margin-right: auto;">
                        <path d="M12 9V14M12 17.01L12.01 16.9989M21 12C21 16.9706 16.9706 21 12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3C16.9706 3 21 7.02944 21 12Z" stroke-linecap="round" stroke-linejoin="round"/>
                    </svg>
                    <p style="font-family: var(--font-heading); font-size: 1.1rem; font-weight: 600;">No notes pinned currently</p>
                    <p style="font-size: 0.85rem; margin-top: 0.25rem;">Use the form to pin the first notice to the board.</p>
                </div>
            `;
            return;
        }

        notes.forEach(note => {
            const noteEl = document.createElement('div');
            noteEl.className = `board-note note-${note.color}`;
            noteEl.style.setProperty('--note-rotation', `${note.rotation}deg`);
            
            let categoryText = 'Note';
            if (note.category === 'notice') categoryText = '📌 Notice';
            else if (note.category === 'event') categoryText = '📅 Event';
            else if (note.category === 'academic') categoryText = '📚 Academic';
            else if (note.category === 'note') categoryText = '📝 Note';

            noteEl.innerHTML = `
                <div>
                    <div class="board-note-header">
                        <span class="board-note-badge">${categoryText}</span>
                        <button class="board-note-delete" data-id="${note.id}" aria-label="Delete note">&times;</button>
                    </div>
                    <h4 class="board-note-title">${escapeHTML(note.title)}</h4>
                    <p class="board-note-body">${escapeHTML(note.content)}</p>
                </div>
                <div class="board-note-footer">
                    <span class="board-note-date">${note.date}</span>
                </div>
            `;

            // Delete action
            const deleteBtn = noteEl.querySelector('.board-note-delete');
            deleteBtn.addEventListener('click', (e) => {
                const idToDelete = e.target.getAttribute('data-id');
                deleteNote(idToDelete);
            });

            whiteboardCanvas.appendChild(noteEl);
        });
    };

    // Escape HTML helper to prevent XSS
    function escapeHTML(str) {
        return str
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#039;');
    }

    // Delete note
    const deleteNote = (id) => {
        notes = notes.filter(n => n.id !== id);
        saveNotes();
        renderNotes();
    };

    // Form Submission
    if (whiteboardForm) {
        whiteboardForm.addEventListener('submit', (e) => {
            e.preventDefault();
            
            const titleInput = document.getElementById('board-note-title');
            const categoryInput = document.getElementById('board-note-category');
            const contentInput = document.getElementById('board-note-content');
            
            const title = titleInput.value.trim();
            const category = categoryInput.value;
            const content = contentInput.value.trim();
            
            const colorEl = document.querySelector('input[name="note-color"]:checked');
            const color = colorEl ? colorEl.value : 'gold';

            // Generate a random rotation between -2 and 2 degrees
            const rotation = (Math.random() * 4 - 2).toFixed(1);
            
            const newNote = {
                id: 'note-' + Date.now(),
                title,
                category,
                color,
                content,
                date: formatDate(new Date()),
                rotation: parseFloat(rotation)
            };

            notes.unshift(newNote); // Add to the front
            saveNotes();
            renderNotes();
            
            whiteboardForm.reset();
        });
    }

    // Initialize board
    if (whiteboardCanvas) {
        loadNotes();
    }
});
