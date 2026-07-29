/* ==========================================================================
   Prof. Vignesh L.S. Portfolio - Interactive Application Script
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
    // Initialize components
    initTheme();
    initTypingEffect();
    initCanvasParticles();
    initNavbarScroll();
    initStatsCounter();
    initPublicationFilters();
    initSubjectFiltersAndSearch();
    initModals();
    initContactForm();
    initBackToTop();
    init3DTiltEffects();
});

/* --------------------------------------------------------------------------
   1. THEME SWITCHER (DARK / LIGHT MODE)
   -------------------------------------------------------------------------- */
function initTheme() {
    const themeToggle = document.getElementById('theme-toggle');
    const htmlEl = document.documentElement;
    const icon = themeToggle.querySelector('i');

    // Check saved preference or default to dark (AWSMD Aesthetic)
    const savedTheme = localStorage.getItem('vls-theme') || 'dark';
    htmlEl.setAttribute('data-theme', savedTheme);
    updateThemeIcon(savedTheme, icon);

    themeToggle.addEventListener('click', () => {
        const currentTheme = htmlEl.getAttribute('data-theme');
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        
        htmlEl.setAttribute('data-theme', newTheme);
        localStorage.setItem('vls-theme', newTheme);
        updateThemeIcon(newTheme, icon);
    });
}

function updateThemeIcon(theme, icon) {
    if (theme === 'light') {
        icon.className = 'fa-solid fa-sun';
        icon.style.color = '#f59e0b';
    } else {
        icon.className = 'fa-solid fa-moon';
        icon.style.color = '';
    }
}

/* --------------------------------------------------------------------------
   2. HERO TYPING EFFECT
   -------------------------------------------------------------------------- */
function initTypingEffect() {
    const typingEl = document.getElementById('typing-text');
    if (!typingEl) return;

    const phrases = [
        'Assistant Professor @ NSCET',
        'Founder of iSPIN (Innovative Software Product Industry of NSCET)',
        'Ph.D. Scholar in Computer Science & Engineering',
        '2x Smart India Hackathon Champion Mentor',
        'Patent Holder in AI & Traffic Shaping',
        'Vernacular Technical Educator'
    ];

    let phraseIndex = 0;
    let charIndex = 0;
    let isDeleting = false;
    let typingSpeed = 90;

    function type() {
        const currentPhrase = phrases[phraseIndex];
        
        if (isDeleting) {
            typingEl.textContent = currentPhrase.substring(0, charIndex - 1);
            charIndex--;
            typingSpeed = 40;
        } else {
            typingEl.textContent = currentPhrase.substring(0, charIndex + 1);
            charIndex++;
            typingSpeed = 90;
        }

        if (!isDeleting && charIndex === currentPhrase.length) {
            typingSpeed = 2200; // Pause at full word
            isDeleting = true;
        } else if (isDeleting && charIndex === 0) {
            isDeleting = false;
            phraseIndex = (phraseIndex + 1) % phrases.length;
            typingSpeed = 400; // Pause before typing next
        }

        setTimeout(type, typingSpeed);
    }

    type();
}

/* --------------------------------------------------------------------------
   3. BACKGROUND DEEP NEURAL NETWORK CANVAS MATRIX
   -------------------------------------------------------------------------- */
function initCanvasParticles() {
    const canvas = document.getElementById('bg-canvas');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    let width, height, neurons, pulses;
    let mouse = { x: -1000, y: -1000, active: false };

    function resize() {
        width = canvas.width = window.innerWidth;
        height = canvas.height = window.innerHeight;
    }

    window.addEventListener('mousemove', (e) => {
        mouse.x = e.clientX;
        mouse.y = e.clientY;
        mouse.active = true;
    });

    window.addEventListener('mouseleave', () => {
        mouse.active = false;
    });

    function Neuron(isHub = false) {
        this.x = Math.random() * width;
        this.y = Math.random() * height;
        this.vx = (Math.random() - 0.5) * 0.5;
        this.vy = (Math.random() - 0.5) * 0.5;
        this.radius = isHub ? Math.random() * 2.5 + 3.5 : Math.random() * 1.8 + 1.2;
        this.isHub = isHub;
        this.pulsePhase = Math.random() * Math.PI * 2;
        this.layer = Math.floor(Math.random() * 4);
    }

    Neuron.prototype.update = function() {
        this.x += this.vx;
        this.y += this.vy;
        this.pulsePhase += 0.03;

        if (this.x < 0 || this.x > width) this.vx *= -1;
        if (this.y < 0 || this.y > height) this.vy *= -1;

        if (mouse.active) {
            const dx = mouse.x - this.x;
            const dy = mouse.y - this.y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            if (dist < 150) {
                const angle = Math.atan2(dy, dx);
                this.x += Math.cos(angle) * 0.3;
                this.y += Math.sin(angle) * 0.3;
            }
        }
    };

    Neuron.prototype.draw = function(primaryColor) {
        const pulseGlow = Math.sin(this.pulsePhase) * 0.4 + 0.6;
        
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius * (this.isHub ? pulseGlow : 1), 0, Math.PI * 2);
        ctx.fillStyle = this.isHub ? primaryColor : '#ffffff';
        ctx.shadowColor = primaryColor;
        ctx.shadowBlur = this.isHub ? 15 : 6;
        ctx.fill();
        ctx.shadowBlur = 0;
    };

    function Pulse(from, to, color) {
        this.from = from;
        this.to = to;
        this.progress = 0;
        this.speed = Math.random() * 0.02 + 0.015;
        this.color = color;
    }

    Pulse.prototype.update = function() {
        this.progress += this.speed;
        return this.progress >= 1;
    };

    Pulse.prototype.draw = function() {
        const currX = this.from.x + (this.to.x - this.from.x) * this.progress;
        const currY = this.from.y + (this.to.y - this.from.y) * this.progress;

        ctx.beginPath();
        ctx.arc(currX, currY, 2.5, 0, Math.PI * 2);
        ctx.fillStyle = this.color;
        ctx.shadowColor = this.color;
        ctx.shadowBlur = 10;
        ctx.fill();
        ctx.shadowBlur = 0;
    };

    function init() {
        resize();
        neurons = [];
        pulses = [];

        const count = Math.floor((width * height) / 18000);
        for (let i = 0; i < count; i++) {
            const isHub = i % 7 === 0;
            neurons.push(new Neuron(isHub));
        }
    }

    function animate() {
        ctx.clearRect(0, 0, width, height);

        const primaryColor = getComputedStyle(document.documentElement).getPropertyValue('--primary').trim() || '#e11d48';

        for (let i = 0; i < neurons.length; i++) {
            neurons[i].update();
            neurons[i].draw(primaryColor);

            for (let j = i + 1; j < neurons.length; j++) {
                const dx = neurons[i].x - neurons[j].x;
                const dy = neurons[i].y - neurons[j].y;
                const dist = Math.sqrt(dx * dx + dy * dy);

                const maxDist = 135;
                if (dist < maxDist) {
                    ctx.beginPath();
                    ctx.moveTo(neurons[i].x, neurons[i].y);
                    ctx.lineTo(neurons[j].x, neurons[j].y);
                    
                    const alpha = (1 - dist / maxDist) * 0.22;
                    ctx.strokeStyle = primaryColor;
                    ctx.globalAlpha = alpha;
                    ctx.lineWidth = neurons[i].isHub || neurons[j].isHub ? 1.4 : 0.8;
                    ctx.stroke();
                    ctx.globalAlpha = 1;

                    if (Math.random() < 0.0006) {
                        pulses.push(new Pulse(neurons[i], neurons[j], primaryColor));
                    }
                }
            }
        }

        for (let k = pulses.length - 1; k >= 0; k--) {
            if (pulses[k].update()) {
                pulses.splice(k, 1);
            } else {
                pulses[k].draw();
            }
        }

        requestAnimationFrame(animate);
    }

    window.addEventListener('resize', init);
    init();
    animate();
}

/* --------------------------------------------------------------------------
   4. NAVBAR SCROLL & MOBILE HAMBURGER
   -------------------------------------------------------------------------- */
function initNavbarScroll() {
    const navbar = document.getElementById('navbar');
    const hamburger = document.getElementById('hamburger');
    const navMenu = document.getElementById('nav-menu');
    const navLinks = document.querySelectorAll('.nav-link');
    const sections = document.querySelectorAll('section[id]');

    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }

        // Active link on scroll
        let current = '';
        sections.forEach(section => {
            const sectionTop = section.offsetTop - 120;
            const sectionHeight = section.offsetHeight;
            if (window.scrollY >= sectionTop && window.scrollY < sectionTop + sectionHeight) {
                current = section.getAttribute('id');
            }
        });

        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === `#${current}`) {
                link.classList.add('active');
            }
        });
    });

    // Mobile Hamburger
    hamburger.addEventListener('click', () => {
        navMenu.classList.toggle('active');
    });

    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            navMenu.classList.remove('active');
        });
    });
}

/* --------------------------------------------------------------------------
   5. STATS COUNTER ANIMATION
   -------------------------------------------------------------------------- */
function initStatsCounter() {
    const statNumbers = document.querySelectorAll('.stat-number');
    let animated = false;

    function countUp() {
        const statsSection = document.querySelector('.stats-bar');
        if (!statsSection) return;

        const rect = statsSection.getBoundingClientRect();
        if (rect.top <= window.innerHeight && !animated) {
            animated = true;

            statNumbers.forEach(stat => {
                const target = parseInt(stat.getAttribute('data-target'));
                let current = 0;
                const increment = Math.ceil(target / 40);
                const timer = setInterval(() => {
                    current += increment;
                    if (current >= target) {
                        stat.textContent = target;
                        clearInterval(timer);
                    } else {
                        stat.textContent = current;
                    }
                }, 40);
            });
        }
    }

    window.addEventListener('scroll', countUp);
    countUp(); // Trigger check on load
}

/* --------------------------------------------------------------------------
   6. PUBLICATION FILTER TABS
   -------------------------------------------------------------------------- */
function initPublicationFilters() {
    const filterBtns = document.querySelectorAll('#pub-filters .filter-btn');
    const pubCards = document.querySelectorAll('.pub-card');

    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            const filterValue = btn.getAttribute('data-filter');

            pubCards.forEach(card => {
                const categories = card.getAttribute('data-category').split(' ');
                if (filterValue === 'all' || categories.includes(filterValue)) {
                    card.style.display = 'flex';
                } else {
                    card.style.display = 'none';
                }
            });
        });
    });
}

/* --------------------------------------------------------------------------
   7. SUBJECTS HANDLED FILTER & SEARCH
   -------------------------------------------------------------------------- */
function initSubjectFiltersAndSearch() {
    const searchInput = document.getElementById('subject-search');
    const filterBtns = document.querySelectorAll('#subject-category-filters .subj-filter-btn');
    const subjectCards = document.querySelectorAll('.subject-card');

    let currentCategory = 'all';
    let currentSearch = '';

    function filterSubjects() {
        subjectCards.forEach(card => {
            const cardCat = card.getAttribute('data-cat');
            const cardText = card.textContent.toLowerCase();

            const matchesCat = (currentCategory === 'all' || cardCat === currentCategory);
            const matchesSearch = (cardText.includes(currentSearch));

            if (matchesCat && matchesSearch) {
                card.style.display = 'flex';
            } else {
                card.style.display = 'none';
            }
        });
    }

    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentCategory = btn.getAttribute('data-cat');
            filterSubjects();
        });
    });

    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            currentSearch = e.target.value.toLowerCase().trim();
            filterSubjects();
        });
    }
}

/* --------------------------------------------------------------------------
   8. PUBLICATION ABSTRACT MODALS
   -------------------------------------------------------------------------- */
const paperDetailsData = {
    paper1: {
        title: "Alzheimer’s Disease Detection using Multi-Atlas Segmentation Based on Temporal Group Sparse Regression",
        type: "IEEE International Conference Paper (ICCAMS 2023)",
        authors: "K. Velkumar, B. Subramanian Chokkalingam, Dr. A. Solairaj, L. S. Vignesh",
        doi: "10.1109/iccams60113.2023.10526013",
        abstract: "Early diagnostic identification of Alzheimer's Disease (AD) is pivotal for clinical intervention. This paper presents a novel multi-atlas segmentation framework integrating temporal group sparse regression on neuroimaging data. The proposed algorithm isolates key structural brain biomarkers in MRI scans with significantly higher Dice Similarity Coefficients compared to traditional atlas methods."
    },
    paper2: {
        title: "Optimizing Resource Management and Data Security in Cloud Computing Environments",
        type: "IEEE International Conference Paper (ICONAT 2024)",
        authors: "L. S. Vignesh",
        doi: "ICONAT 2024 Proceeding",
        abstract: "Cloud infrastructure virtualization requires continuous balancing between efficient resource allocation and robust data security protocols. This research proposes an optimized dynamic load distribution algorithm coupled with cryptographic encryption for sensitive data payloads hosted on multi-tenant cloud architectures."
    },
    paper3: {
        title: "Keyloggers Software Detection Techniques",
        type: "IEEE International Conference Paper (ISCO 2016)",
        authors: "A. Solairaj, S. C. Prabanand, J. Mathalairaj, C. Prathap, L. S. Vignesh",
        doi: "10.1109/isco.2016.7726880",
        abstract: "Keyloggers represent a significant threat to user privacy and credential security. This paper reviews and evaluates heuristic and signature-based detection techniques for stealthy software keyloggers operating at kernel and user space levels."
    },
    paper4: {
        title: "Tri-Sec for Files using AWS",
        type: "International Journal of Applied Engineering and Research (IJAER)",
        authors: "L. S. Vignesh",
        doi: "IJAER April 2015",
        abstract: "Introducing a triple-layer security framework (Tri-Sec) for storing sensitive user files within Amazon Web Services (AWS) S3 bucket environments. Combines AES-256 bit encryption, dynamic file splitting, and access control tokens."
    },
    paper5: {
        title: "Machine Learning Based Epilepsy Detection Using EEG Data",
        type: "Indian Journal of Natural Sciences",
        authors: "L. S. Vignesh",
        doi: "IJNS Peer Reviewed Journal",
        abstract: "Automated detection of epileptic seizures from electroencephalogram (EEG) signals using machine learning feature extraction techniques. Evaluates Support Vector Machines (SVM) and Convolutional Neural Networks on clinical EEG datasets."
    },
    paper6: {
        title: "Performance Characterization of Quantum-Safe Break-Glass Access for Electronic Medical Records",
        type: "International Research Journal on Advanced Engineering Hub (IRJAEH - July 2026)",
        authors: "Vignesh L. S., Dr. M Sathya, C Prathap, Dr. T Venishkumar, Vinothkumar, V Vinothini",
        doi: "10.47392/IRJAEH.2026.0638",
        abstract: "Migrating electronic medical records (EMRs) to post-quantum cryptography (PQC) is urgent, because records exfiltrated today can be decrypted once a cryptographically relevant quantum computer exists. PQ-BG is a break-glass EMR scheme built entirely from quantum-resistant components: AES-256-GCM, ML-KEM-768 (FIPS 203), Shamir (t, n) secret sharing, and an ML-DSA-65-signed (FIPS 204) hash-chained audit trail. Record protection completes in <150 ms even for 200 MB DICOM studies, with fully audited emergency access completing in 259 ms."
    }
};

function initModals() {
    const modal = document.getElementById('paper-modal');
    const modalOverlay = document.getElementById('modal-overlay');
    const modalClose = document.getElementById('modal-close');
    const modalBody = document.getElementById('modal-body');
    const openBtns = document.querySelectorAll('.open-modal-btn');

    openBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const paperId = btn.getAttribute('data-paper');
            const data = paperDetailsData[paperId];

            if (data) {
                modalBody.innerHTML = `
                    <span class="pub-type-badge ieee" style="margin-bottom: 1rem; display: inline-block;">${data.type}</span>
                    <h3 style="font-family: var(--font-heading); font-size: 1.4rem; font-weight: 800; margin-bottom: 1rem;">${data.title}</h3>
                    <p style="color: var(--primary); font-family: var(--font-code); font-size: 0.85rem; margin-bottom: 1rem;"><strong>DOI / Ref:</strong> ${data.doi}</p>
                    <p style="color: var(--text-muted); font-size: 0.95rem; margin-bottom: 1.25rem;"><strong>Authors:</strong> ${data.authors}</p>
                    <hr style="border: none; border-top: var(--glass-border); margin-bottom: 1.25rem;">
                    <h4 style="font-family: var(--font-heading); font-size: 1.1rem; font-weight: 700; margin-bottom: 0.5rem;">Abstract</h4>
                    <p style="line-height: 1.7; color: var(--text-main); font-size: 0.95rem;">${data.abstract}</p>
                `;
                modal.classList.add('active');
                modal.setAttribute('aria-hidden', 'false');
            }
        });
    });

    function closeModal() {
        modal.classList.remove('active');
        modal.setAttribute('aria-hidden', 'true');
    }

    modalOverlay.addEventListener('click', closeModal);
    modalClose.addEventListener('click', closeModal);
}

/* --------------------------------------------------------------------------
   9. CONTACT FORM HANDLER
   -------------------------------------------------------------------------- */
function initContactForm() {
    const form = document.getElementById('contact-form');
    if (!form) return;

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = document.getElementById('sender-name').value;
        const email = document.getElementById('sender-email').value;

        alert(`Thank you ${name}! Your message has been prepared for Prof. Vignesh L.S. (lsisreviving@gmail.com). Direct mail client can be opened.`);
        form.reset();
    });
}

/* --------------------------------------------------------------------------
   10. BACK TO TOP BUTTON
   -------------------------------------------------------------------------- */
function initBackToTop() {
    const backBtn = document.getElementById('back-to-top');
    if (!backBtn) return;

    window.addEventListener('scroll', () => {
        if (window.scrollY > 400) {
            backBtn.classList.add('active');
        } else {
            backBtn.classList.remove('active');
        }
    });

    backBtn.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
}

/* --------------------------------------------------------------------------
   11. DYNAMIC 3D TILT EFFECT FOR CARDS
   -------------------------------------------------------------------------- */
function init3DTiltEffects() {
    const cards = document.querySelectorAll('.trophy-card, .patent-card, .pub-card, .academic-card, .subject-card, .avatar-card, .project-item, .contact-card');
    
    cards.forEach(card => {
        card.style.transition = 'transform 0.15s ease-out, box-shadow 0.3s ease, border-color 0.3s ease';
        
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;
            
            const rotateX = ((y - centerY) / centerY) * -8;
            const rotateY = ((x - centerX) / centerX) * 8;
            
            card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-6px)`;
        });
        
        card.addEventListener('mouseleave', () => {
            card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) translateY(0px)';
        });
    });
}
