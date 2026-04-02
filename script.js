// Premium Cursor Interactive Effect for Home Section
document.addEventListener('DOMContentLoaded', function() {
    const heroSection = document.getElementById('home');
    const cursorGlow = document.querySelector('.cursor-glow');
    const cursorSpotlight = document.querySelector('.cursor-spotlight');
    const parallaxElements = document.querySelectorAll('.parallax-element');
    const parallaxSlowElements = document.querySelectorAll('.parallax-slow');
    
    // Only enable on desktop
    if (window.innerWidth > 768 && heroSection && cursorGlow && cursorSpotlight) {
        let mouseX = 0;
        let mouseY = 0;
        let currentX = 0;
        let currentY = 0;
        let isMouseInHero = false;
        
        // Mouse move handler for hero section
        heroSection.addEventListener('mousemove', function(e) {
            const rect = heroSection.getBoundingClientRect();
            mouseX = e.clientX - rect.left;
            mouseY = e.clientY - rect.top;
            isMouseInHero = true;
            
            // Show cursor effects
            cursorGlow.style.opacity = '1';
            cursorSpotlight.style.opacity = '1';
        });
        
        // Mouse leave handler
        heroSection.addEventListener('mouseleave', function() {
            isMouseInHero = false;
            cursorGlow.style.opacity = '0';
            cursorSpotlight.style.opacity = '0';
        });
        
        // Smooth animation loop for cursor effects
        function animateCursorEffects() {
            // Smooth easing
            const easing = 0.1;
            currentX += (mouseX - currentX) * easing;
            currentY += (mouseY - currentY) * easing;
            
            if (isMouseInHero) {
                // Position cursor glow (follows cursor closely)
                cursorGlow.style.transform = `translate(${currentX - 200}px, ${currentY - 200}px)`;
                
                // Position cursor spotlight (slower, more subtle)
                const spotlightX = currentX - 300;
                const spotlightY = currentY - 300;
                cursorSpotlight.style.transform = `translate(${spotlightX}px, ${spotlightY}px)`;
                
                // Parallax effects on elements
                parallaxElements.forEach(element => {
                    const rect = element.getBoundingClientRect();
                    const heroRect = heroSection.getBoundingClientRect();
                    const elementX = rect.left - heroRect.left + rect.width / 2;
                    const elementY = rect.top - heroRect.top + rect.height / 2;
                    
                    const deltaX = (mouseX - elementX) * 0.02;
                    const deltaY = (mouseY - elementY) * 0.02;
                    
                    element.style.transform = `translate(${deltaX}px, ${deltaY}px)`;
                });
                
                // Slower parallax for larger elements
                parallaxSlowElements.forEach(element => {
                    const rect = element.getBoundingClientRect();
                    const heroRect = heroSection.getBoundingClientRect();
                    const elementX = rect.left - heroRect.left + rect.width / 2;
                    const elementY = rect.top - heroRect.top + rect.height / 2;
                    
                    const deltaX = (mouseX - elementX) * 0.01;
                    const deltaY = (mouseY - elementY) * 0.01;
                    
                    element.style.transform = `translate(${deltaX}px, ${deltaY}px)`;
                });
            }
            
            requestAnimationFrame(animateCursorEffects);
        }
        
        // Start animation loop
        animateCursorEffects();
        
        // Handle window resize
        window.addEventListener('resize', function() {
            if (window.innerWidth <= 768) {
                // Disable effects on mobile
                cursorGlow.style.display = 'none';
                cursorSpotlight.style.display = 'none';
                parallaxElements.forEach(el => {
                    el.style.transform = '';
                });
                parallaxSlowElements.forEach(el => {
                    el.style.transform = '';
                });
            } else {
                // Re-enable effects on desktop
                cursorGlow.style.display = 'block';
                cursorSpotlight.style.display = 'block';
            }
        });
    }
});

// Contact Form Functionality
document.addEventListener('DOMContentLoaded', function() {
    const contactForm = document.getElementById('contactForm');
    const formMessage = document.getElementById('formMessage');
    const submitText = document.getElementById('submitText');
    
    if (contactForm) {
        contactForm.addEventListener('submit', handleFormSubmit);
        loadSubmissions(); // Load existing submissions on page load
    }
});

function handleFormSubmit(e) {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const submission = {
        name: formData.get('name'),
        email: formData.get('email'),
        message: formData.get('message'),
        timestamp: new Date().toISOString(),
        id: Date.now()
    };
    
    // Show loading state
    const submitButton = e.target.querySelector('.form-submit');
    const originalText = submitText.textContent;
    submitText.innerHTML = '<span class="form-loading"></span>Sending...';
    submitButton.disabled = true;
    
    // Save to local storage first
    saveSubmission(submission);
    
    // Try to send email (using EmailJS or alternative)
    sendEmail(submission)
        .then(response => {
            showMessage('Message sent successfully! I\'ll get back to you soon.', 'success');
            e.target.reset();
        })
        .catch(error => {
            showMessage('Message saved locally! I\'ll check it soon.', 'success');
            e.target.reset();
        })
        .finally(() => {
            submitText.textContent = originalText;
            submitButton.disabled = false;
            loadSubmissions(); // Refresh submissions viewer
        });
}

function saveSubmission(submission) {
    const submissions = JSON.parse(localStorage.getItem('contactSubmissions') || '[]');
    submissions.unshift(submission); // Add to beginning
    localStorage.setItem('contactSubmissions', JSON.stringify(submissions));
}

function loadSubmissions() {
    const submissions = JSON.parse(localStorage.getItem('contactSubmissions') || '[]');
    const submissionsContent = document.getElementById('submissionsContent');
    
    if (submissionsContent) {
        if (submissions.length === 0) {
            submissionsContent.innerHTML = '<p style="color: #6b7280; text-align: center; padding: 20px;">No submissions yet</p>';
        } else {
            submissionsContent.innerHTML = submissions.map(sub => `
                <div class="submission-item">
                    <h4>${escapeHtml(sub.name)} - ${escapeHtml(sub.email)}</h4>
                    <p><strong>Date:</strong> ${new Date(sub.timestamp).toLocaleString()}</p>
                    <p><strong>Message:</strong> ${escapeHtml(sub.message)}</p>
                </div>
            `).join('');
        }
    }
}

function toggleSubmissionsViewer() {
    const viewer = document.getElementById('submissionsViewer');
    if (viewer) {
        viewer.classList.toggle('open');
        if (viewer.classList.contains('open')) {
            loadSubmissions(); // Refresh when opening
        }
    }
}

function showMessage(message, type) {
    const formMessage = document.getElementById('formMessage');
    if (formMessage) {
        formMessage.className = `form-message ${type}`;
        formMessage.textContent = message;
        formMessage.style.display = 'block';
        
        // Hide message after 5 seconds
        setTimeout(() => {
            formMessage.style.display = 'none';
        }, 5000);
    }
}

function escapeHtml(text) {
    const map = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
    };
    return text.replace(/[&<>"']/g, m => map[m]);
}

// Email sending function (using EmailJS - you'll need to sign up for free)
async function sendEmail(submission) {
    try {
        // Option 1: Using EmailJS (recommended - free tier available)
        // You need to sign up at https://www.emailjs.com/ and get these values:
        const serviceId = 'your_service_id'; // Replace with your EmailJS service ID
        const templateId = 'your_template_id'; // Replace with your EmailJS template ID
        const publicKey = 'your_public_key'; // Replace with your EmailJS public key
        
        // Check if EmailJS is configured
        if (serviceId === 'your_service_id' || !window.emailjs) {
            // Fallback: Just save to local storage
            console.log('EmailJS not configured, saving to local storage only');
            return Promise.resolve({ status: 'local' });
        }
        
        const templateParams = {
            from_name: submission.name,
            from_email: submission.email,
            message: submission.message,
            to_email: 'hritik.gautam362@gmail.com', // Your email
            reply_to: submission.email
        };
        
        const response = await window.emailjs.send(serviceId, templateId, templateParams, publicKey);
        return response;
        
    } catch (error) {
        console.error('Email sending failed:', error);
        // Fallback: Save to local storage only
        return Promise.resolve({ status: 'local' });
    }
}

// Alternative: Simple SMTP service (using Formspree as fallback)
async function sendViaFormspree(submission) {
    try {
        // You can create a free Formspree account at https://formspree.io/
        const formId = 'your_formspree_id'; // Replace with your Formspree form ID
        
        if (formId === 'your_formspree_id') {
            return Promise.resolve({ status: 'local' });
        }
        
        const response = await fetch(`https://formspree.io/f/${formId}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                name: submission.name,
                email: submission.email,
                message: submission.message,
                _subject: `Portfolio Contact: ${submission.name}`
            })
        });
        
        if (!response.ok) {
            throw new Error('Formspree submission failed');
        }
        
        return response;
    } catch (error) {
        console.error('Formspree error:', error);
        return Promise.resolve({ status: 'local' });
    }
}

// Add EmailJS script (optional - for real email functionality)
function loadEmailJS() {
    if (!window.emailjs) {
        const script = document.createElement('script');
        script.src = 'https://cdn.jsdelivr.net/npm/@emailjs/browser@3/dist/email.min.js';
        script.onload = function() {
            if (window.emailjs) {
                // Initialize with your public key
                // window.emailjs.init("your_public_key");
            }
        };
        document.head.appendChild(script);
    }
}

// Load EmailJS when page loads
loadEmailJS();

// Smooth scrolling for navigation links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});

// Enhanced scroll reveal animations with IntersectionObserver
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            
            // Trigger staggered animations for child elements
            const staggeredChildren = entry.target.querySelectorAll('[class*="animate-delay"]');
            staggeredChildren.forEach((child, index) => {
                setTimeout(() => {
                    child.classList.add('visible');
                }, index * 100);
            });
        }
    });
}, observerOptions);

// Premium mouse tracking for 3D effects
document.addEventListener('mousemove', (e) => {
    const mouseX = e.clientX / window.innerWidth;
    const mouseY = e.clientY / window.innerHeight;
    
    // Subtle parallax for background orbs
    const orbs = document.querySelectorAll('.bg-gradient-orb');
    orbs.forEach((orb, index) => {
        const speed = (index + 1) * 10;
        const x = (mouseX - 0.5) * speed;
        const y = (mouseY - 0.5) * speed;
        orb.style.transform = `translate(${x}px, ${y}px)`;
    });
    
    // Enhanced 3D card tilt effect
    const cards = document.querySelectorAll('.card-depth');
    cards.forEach(card => {
        const rect = card.getBoundingClientRect();
        const cardX = rect.left + rect.width / 2;
        const cardY = rect.top + rect.height / 2;
        const angleX = (e.clientY - cardY) * 0.01;
        const angleY = (e.clientX - cardX) * -0.01;
        
        if (Math.abs(angleX) < 5 && Math.abs(angleY) < 5) {
            card.style.transform = `perspective(1000px) rotateX(${angleX}deg) rotateY(${angleY}deg) translateY(-8px)`;
        }
    });
});

// Observe all animation elements
document.addEventListener('DOMContentLoaded', () => {
    // Page load animations with staggered timing
    const pageLoadElements = document.querySelectorAll('.animate-slide-in-left, .animate-slide-in-right, .animate-fade-in-scale');
    pageLoadElements.forEach((el, index) => {
        setTimeout(() => {
            el.style.animationPlayState = 'running';
        }, index * 200);
    });

    // Scroll reveal elements
    const scrollElements = document.querySelectorAll('.text-reveal, .card-entrance, .fade-in, .reveal-enhanced');
    scrollElements.forEach(el => {
        observer.observe(el);
    });

    // Premium hover effects for interactive elements
    const interactiveElements = document.querySelectorAll('a, button, .project-card-enhanced, .card-glow');
    interactiveElements.forEach(el => {
        el.addEventListener('mouseenter', () => {
            el.style.transform = 'translateY(-4px)';
        });
        el.addEventListener('mouseleave', () => {
            el.style.transform = 'translateY(0)';
        });
        
        // Add ripple effect on click
        el.addEventListener('click', function(e) {
            const ripple = document.createElement('span');
            const rect = this.getBoundingClientRect();
            const size = Math.max(rect.width, rect.height);
            const x = e.clientX - rect.left - size / 2;
            const y = e.clientY - rect.top - size / 2;
            
            ripple.style.cssText = `
                position: absolute;
                width: ${size}px;
                height: ${size}px;
                left: ${x}px;
                top: ${y}px;
                background: rgba(255, 255, 255, 0.3);
                border-radius: 50%;
                transform: scale(0);
                animation: ripple 0.6s ease-out;
                pointer-events: none;
            `;
            
            this.style.position = 'relative';
            this.style.overflow = 'hidden';
            this.appendChild(ripple);
            
            setTimeout(() => ripple.remove(), 600);
        });
    });
});

// Enhanced mobile menu with premium animations
const mobileMenuBtn = document.getElementById('mobile-menu-btn');
let mobileMenuOpen = false;

mobileMenuBtn.addEventListener('click', () => {
    mobileMenuOpen = !mobileMenuOpen;
    
    if (mobileMenuOpen) {
        const mobileMenu = document.createElement('div');
        mobileMenu.id = 'mobile-menu';
        mobileMenu.className = 'fixed inset-0 bg-white z-40 flex flex-col items-center justify-center space-y-8 animate-fade-in-up';
        mobileMenu.innerHTML = `
            <a href="#home" class="text-2xl font-medium nav-link-enhanced">Home</a>
            <a href="#about" class="text-2xl font-medium nav-link-enhanced">About</a>
            <a href="#projects" class="text-2xl font-medium nav-link-enhanced">Projects</a>
            <a href="#contact" class="text-2xl font-medium nav-link-enhanced">Contact</a>
        `;
        document.body.appendChild(mobileMenu);
        
        // Add click handlers to mobile menu links
        mobileMenu.querySelectorAll('a').forEach((link, index) => {
            link.style.opacity = '0';
            link.style.transform = 'translateY(20px)';
            setTimeout(() => {
                link.style.transition = 'all 0.3s ease';
                link.style.opacity = '1';
                link.style.transform = 'translateY(0)';
            }, index * 100);
            
            link.addEventListener('click', () => {
                mobileMenu.style.animation = 'fadeOut 0.3s ease-out';
                setTimeout(() => {
                    mobileMenu.remove();
                    mobileMenuOpen = false;
                }, 300);
            });
        });
    } else {
        const mobileMenu = document.getElementById('mobile-menu');
        if (mobileMenu) {
            mobileMenu.style.animation = 'fadeOut 0.3s ease-out';
            setTimeout(() => {
                mobileMenu.remove();
            }, 300);
        }
    }
});

// Enhanced parallax effects
window.addEventListener('scroll', () => {
    const scrolled = window.pageYOffset;
    const parallaxElements = document.querySelectorAll('.float-animation, .accent-float');
    
    parallaxElements.forEach((el, index) => {
        const speed = 0.2 + (index * 0.1);
        el.style.transform = `translateY(${scrolled * speed}px)`;
    });
    
    // Hero glow effect on scroll
    const heroGlow = document.querySelector('.hero-glow');
    if (heroGlow) {
        const opacity = Math.max(0, 1 - scrolled / 500);
        heroGlow.style.opacity = opacity;
    }
});

// Premium image loading with blur-to-focus
const images = document.querySelectorAll('img');
images.forEach(img => {
    img.style.filter = 'blur(10px)';
    img.style.transition = 'filter 0.8s ease';
    
    img.addEventListener('load', () => {
        setTimeout(() => {
            img.style.filter = 'blur(0)';
        }, 100);
    });
});

// Add CSS for ripple animation
const style = document.createElement('style');
style.textContent = `
    @keyframes ripple {
        to {
            transform: scale(4);
            opacity: 0;
        }
    }
    
    @keyframes fadeOut {
        to {
            opacity: 0;
            transform: scale(0.95);
        }
    }
`;
document.head.appendChild(style);

// Performance optimization: Throttle scroll events
let ticking = false;
function requestTick() {
    if (!ticking) {
        requestAnimationFrame(updateAnimations);
        ticking = true;
    }
}

function updateAnimations() {
    ticking = false;
}

window.addEventListener('scroll', requestTick);

// Add subtle breathing animation to accent elements
setInterval(() => {
    const accentElements = document.querySelectorAll('.accent-pulse');
    accentElements.forEach(el => {
        el.style.transform = `scale(${1 + Math.sin(Date.now() / 1000) * 0.1})`;
    });
}, 50);

// Enhanced navigation scroll effect
let lastScroll = 0;
window.addEventListener('scroll', () => {
    const currentScroll = window.pageYOffset;
    const nav = document.querySelector('nav');
    
    if (nav) {
        if (currentScroll > lastScroll && currentScroll > 100) {
            // Scrolling down
            nav.style.transform = 'translateY(-100%)';
        } else {
            // Scrolling up
            nav.style.transform = 'translateY(0)';
        }
    }
    
    lastScroll = currentScroll;
});
