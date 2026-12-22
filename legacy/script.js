




// script.js - Complete JavaScript with all animations and mobile menu
document.addEventListener('DOMContentLoaded', function() {
  // ========== DARK MODE TOGGLE ==========
  const themeToggle = document.getElementById('themeToggle');
  const body = document.body;

  const savedTheme = localStorage.getItem('theme');
  if (savedTheme === 'dark') {
    body.classList.add('dark');
    updateIcon(true);
  } else {
    body.classList.remove('dark');
    updateIcon(false);
  }

  function updateIcon(isDark) {
    if (!themeToggle) return;
    const icon = themeToggle.querySelector('i');
    if (isDark) {
      icon.classList.remove('fa-moon');
      icon.classList.add('fa-sun');
    } else {
      icon.classList.remove('fa-sun');
      icon.classList.add('fa-moon');
    }
  }

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const isDark = body.classList.toggle('dark');
      localStorage.setItem('theme', isDark ? 'dark' : 'light');
      updateIcon(isDark);
    });
  }

  // ========== DETECT TOUCH DEVICE ==========
  const isTouchDevice = () => {
    return (('ontouchstart' in window) ||
      (navigator.maxTouchPoints > 0) ||
      (navigator.msMaxTouchPoints > 0));
  };

  // ========== CUSTOM CURSOR (only on non-touch & desktop width) ==========
  if (!isTouchDevice() && window.innerWidth > 768) {
    const cursorDot = document.getElementById('cursorDot');
    const cursorOutline = document.getElementById('cursorOutline');
    if (cursorDot && cursorOutline) {
      window.addEventListener('mousemove', (e) => {
        cursorDot.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`;
        cursorOutline.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`;
      });
      
      const hoverElements = document.querySelectorAll('a, button, .btn, .project-card, .service-card, .skill-card');
      hoverElements.forEach(el => {
        el.addEventListener('mouseenter', () => {
          cursorOutline.style.transform = `scale(1.5)`;
        });
        el.addEventListener('mouseleave', () => {
          cursorOutline.style.transform = `scale(1)`;
        });
      });
    }
  }

  // ========== TYPING ANIMATION ==========
  const words = ["Front-End Developer", "UI/UX Designer", "Creative Problem Solver"];
  let wordIndex = 0;
  let charIndex = 0;
  let isDeleting = false;
  const typingSpeed = 100;
  const deletingSpeed = 50;
  const delayBetweenWords = 2000;
  const typedTextSpan = document.getElementById('typing-text');
  
  if (typedTextSpan) {
    function typeEffect() {
      const currentWord = words[wordIndex];
      if (isDeleting) {
        typedTextSpan.textContent = currentWord.substring(0, charIndex - 1);
        charIndex--;
        if (charIndex === 0) {
          isDeleting = false;
          wordIndex = (wordIndex + 1) % words.length;
          setTimeout(typeEffect, 500);
          return;
        }
        setTimeout(typeEffect, deletingSpeed);
      } else {
        typedTextSpan.textContent = currentWord.substring(0, charIndex + 1);
        charIndex++;
        if (charIndex === currentWord.length) {
          isDeleting = true;
          setTimeout(typeEffect, delayBetweenWords);
          return;
        }
        setTimeout(typeEffect, typingSpeed);
      }
    }
    typeEffect();
  }

  // ========== MAGNETIC BUTTONS (desktop only) ==========
  if (!isTouchDevice()) {
    const magneticButtons = document.querySelectorAll('.magnetic');
    magneticButtons.forEach(btn => {
      btn.addEventListener('mousemove', (e) => {
        const rect = btn.getBoundingClientRect();
        const x = e.clientX - rect.left - rect.width / 2;
        const y = e.clientY - rect.top - rect.height / 2;
        btn.style.transform = `translate(${x * 0.3}px, ${y * 0.3}px)`;
      });
      btn.addEventListener('mouseleave', () => {
        btn.style.transform = 'translate(0px, 0px)';
      });
    });

    // Tilt effect on project cards
    const tiltCards = document.querySelectorAll('.tilt-card');
    tiltCards.forEach(card => {
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;
        const rotateX = (y - centerY) / 20;
        const rotateY = (centerX - x) / 20;
        card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-6px)`;
      });
      card.addEventListener('mouseleave', () => {
        card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) translateY(0px)';
      });
    });
  }

  // ========== MOBILE MENU TOGGLE ==========
  const mobileBtn = document.getElementById('mobileMenuBtn');
  const navLinks = document.getElementById('navLinks');
  if (mobileBtn && navLinks) {
    mobileBtn.addEventListener('click', () => {
      navLinks.classList.toggle('active');
      const icon = mobileBtn.querySelector('i');
      if (icon) {
        icon.classList.toggle('fa-bars');
        icon.classList.toggle('fa-times');
      }
    });
    
    // Close menu when a link is clicked
    navLinks.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        navLinks.classList.remove('active');
        if (mobileBtn) {
          const icon = mobileBtn.querySelector('i');
          if (icon) {
            icon.classList.add('fa-bars');
            icon.classList.remove('fa-times');
          }
        }
      });
    });
  }

  // ========== ACTIVE NAV HIGHLIGHT & SMOOTH SCROLL ==========
  const sections = document.querySelectorAll('section');
  const navItems = document.querySelectorAll('.nav-link');

  function updateActiveNav() {
    let current = '';
    const scrollPos = window.scrollY + 150;
    sections.forEach(section => {
      const top = section.offsetTop;
      const height = section.clientHeight;
      if (scrollPos >= top && scrollPos < top + height) {
        current = section.getAttribute('id');
      }
    });
    navItems.forEach(link => {
      link.classList.remove('active-nav');
      if (link.getAttribute('href') === `#${current}`) {
        link.classList.add('active-nav');
      }
    });
  }

  window.addEventListener('scroll', updateActiveNav);
  window.addEventListener('load', updateActiveNav);

  // Smooth scroll for all anchor links
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
      e.preventDefault();
      const targetId = this.getAttribute('href');
      if (targetId === '#') return;
      const target = document.querySelector(targetId);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
        // Close mobile menu if open
        if (navLinks && navLinks.classList.contains('active')) {
          navLinks.classList.remove('active');
          if (mobileBtn) {
            const icon = mobileBtn.querySelector('i');
            if (icon) {
              icon.classList.add('fa-bars');
              icon.classList.remove('fa-times');
            }
          }
        }
      }
    });
  });

  // ========== SCROLL REVEAL ANIMATION ==========
  const revealElements = document.querySelectorAll('.section, .skill-card, .project-card, .service-card, .about-grid > *');
  revealElements.forEach(el => el.classList.add('reveal'));

  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('active');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -30px 0px' });

  revealElements.forEach(el => revealObserver.observe(el));

  // ========== PROGRESS BARS ANIMATION ==========
  const progressBars = document.querySelectorAll('.progress-fill');
  const progressObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const bar = entry.target;
        let targetWidth = bar.getAttribute('data-width');
        if (!targetWidth) {
          const style = bar.getAttribute('style');
          const match = style?.match(/width:\s*(\d+)%/);
          if (match) targetWidth = match[1];
        }
        if (targetWidth) {
          bar.style.width = targetWidth + '%';
        }
        progressObserver.unobserve(bar);
      }
    });
  }, { threshold: 0.5 });
  
  progressBars.forEach(bar => {
    const style = bar.getAttribute('style');
    const match = style?.match(/width:\s*(\d+)%/);
    if (match) {
      bar.setAttribute('data-width', match[1]);
      bar.style.width = '0%';
    }
    progressObserver.observe(bar);
  });

  // Additional observer for skill cards (ensures progress fills when card appears)
  const skillCardsObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const card = entry.target;
        const fill = card.querySelector('.progress-fill');
        if (fill && fill.getAttribute('data-width')) {
          fill.style.width = fill.getAttribute('data-width') + '%';
        }
        skillCardsObserver.unobserve(card);
      }
    });
  }, { threshold: 0.3 });
  
  document.querySelectorAll('.skill-card').forEach(card => skillCardsObserver.observe(card));

  // ========== BACK TO TOP BUTTON ==========
  const backToTop = document.getElementById('backToTop');
  if (backToTop) {
    window.addEventListener('scroll', () => {
      if (window.scrollY > 500) {
        backToTop.classList.add('show');
      } else {
        backToTop.classList.remove('show');
      }
    });
    backToTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // ========== CONTACT FORM VALIDATION ==========
  const form = document.getElementById('contactForm');
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      let valid = true;
      const name = document.getElementById('name');
      const email = document.getElementById('email');
      const message = document.getElementById('message');
      const nameErr = document.getElementById('nameError');
      const emailErr = document.getElementById('emailError');
      const msgErr = document.getElementById('msgError');
      const feedback = document.getElementById('formFeedback');

      if (nameErr) nameErr.textContent = '';
      if (emailErr) emailErr.textContent = '';
      if (msgErr) msgErr.textContent = '';

      if (!name.value.trim()) {
        if (nameErr) nameErr.textContent = 'Name required';
        valid = false;
      }
      const emailRegex = /^[^\s@]+@([^\s@.,]+\.)+[^\s@.,]{2,}$/;
      if (!email.value.trim() || !emailRegex.test(email.value.trim())) {
        if (emailErr) emailErr.textContent = 'Valid email required';
        valid = false;
      }
      if (!message.value.trim() || message.value.trim().length < 10) {
        if (msgErr) msgErr.textContent = 'Message must be at least 10 characters';
        valid = false;
      }

      if (valid) {
        if (feedback) {
          feedback.innerHTML = '<i class="fas fa-check-circle"></i> Message sent! (Demo)';
          feedback.style.color = '#10b981';
        }
        form.reset();
        setTimeout(() => {
          if (feedback) feedback.innerHTML = '';
        }, 3000);
      } else {
        if (feedback) {
          feedback.innerHTML = 'Please fix errors above.';
          feedback.style.color = '#ef4444';
        }
      }
    });
  }
});
// Make entire project cards clickable
document.querySelectorAll('.project-card').forEach(card => {
  card.style.cursor = 'pointer';
  const link = card.querySelector('.project-link');
  if (link && link.href) {
    card.addEventListener('click', (e) => {
      // Don't trigger if the click was on the link itself (to avoid double navigation)
      if (e.target.closest('.project-link')) return;
      window.open(link.href, link.target || '_blank');
    });
  }
});