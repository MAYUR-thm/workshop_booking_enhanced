/**
 * FOSSEE Workshop Portal - Modern JavaScript
 * Enhanced Interactive Features & Animations
 */

(function($) {
    'use strict';

    // ===============================================
    // GLOBAL VARIABLES & CONFIGURATION
    // ===============================================
    
    const FOSSEE = {
        // Configuration
        config: {
            scrollOffset: 100,
            animationDuration: 300,
            debounceDelay: 100,
            lazyLoadOffset: 200,
            particleCount: 50
        },
        
        // State management
        state: {
            isScrolled: false,
            isMobile: false,
            isLoading: false,
            currentSection: null
        },
        
        // Cached DOM elements
        $window: $(window),
        $document: $(document),
        $body: $('body'),
        $navbar: $('.modern-navbar'),
        $backToTop: $('.back-to-top'),
        $loadingSpinner: $('.modern-loading-overlay')
    };

    // ===============================================
    // UTILITY FUNCTIONS
    // ===============================================
    
    /**
     * Debounce function to limit function calls
     */
    function debounce(func, wait, immediate) {
        let timeout;
        return function executedFunction() {
            const context = this;
            const args = arguments;
            const later = function() {
                timeout = null;
                if (!immediate) func.apply(context, args);
            };
            const callNow = immediate && !timeout;
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
            if (callNow) func.apply(context, args);
        };
    }

    /**
     * Throttle function to limit function calls
     */
    function throttle(func, limit) {
        let inThrottle;
        return function() {
            const args = arguments;
            const context = this;
            if (!inThrottle) {
                func.apply(context, args);
                inThrottle = true;
                setTimeout(() => inThrottle = false, limit);
            }
        }
    }

    /**
     * Check if element is in viewport
     */
    function isInViewport(element, offset = 0) {
        const rect = element.getBoundingClientRect();
        return (
            rect.top >= -offset &&
            rect.left >= 0 &&
            rect.bottom <= (window.innerHeight || document.documentElement.clientHeight) + offset &&
            rect.right <= (window.innerWidth || document.documentElement.clientWidth)
        );
    }

    /**
     * Smooth scroll to element
     */
    function smoothScrollTo(target, offset = 0) {
        const targetElement = $(target);
        if (targetElement.length) {
            const targetOffset = targetElement.offset().top - offset;
            $('html, body').animate({
                scrollTop: targetOffset
            }, FOSSEE.config.animationDuration, 'swing');
        }
    }

    /**
     * Generate random number between min and max
     */
    function randomBetween(min, max) {
        return Math.random() * (max - min) + min;
    }

    // ===============================================
    // LOADING MANAGEMENT
    // ===============================================
    
    const LoadingManager = {
        show() {
            FOSSEE.state.isLoading = true;
            FOSSEE.$loadingSpinner.addClass('show');
            FOSSEE.$body.addClass('loading');
        },

        hide() {
            FOSSEE.state.isLoading = false;
            FOSSEE.$loadingSpinner.removeClass('show');
            FOSSEE.$body.removeClass('loading');
        },

        init() {
            // Show loading on AJAX requests
            $(document).ajaxStart(() => this.show());
            $(document).ajaxStop(() => this.hide());
            
            // Hide loading when page is fully loaded
            FOSSEE.$window.on('load', () => {
                setTimeout(() => this.hide(), 500);
            });
        }
    };

    // ===============================================
    // NAVIGATION ENHANCEMENTS
    // ===============================================
    
    const NavigationManager = {
        init() {
            this.handleScroll();
            this.setupMobileToggle();
            this.setupDropdowns();
            this.setupActiveStates();
            this.setupSearchFunctionality();
        },

        handleScroll() {
            const handleScrollEvent = throttle(() => {
                const scrollTop = FOSSEE.$window.scrollTop();
                const shouldShowScrolled = scrollTop > FOSSEE.config.scrollOffset;

                if (shouldShowScrolled !== FOSSEE.state.isScrolled) {
                    FOSSEE.state.isScrolled = shouldShowScrolled;
                    FOSSEE.$navbar.toggleClass('scrolled', shouldShowScrolled);
                }

                // Show/hide back to top button
                FOSSEE.$backToTop.toggleClass('show', scrollTop > 300);
            }, 16); // ~60fps

            FOSSEE.$window.on('scroll', handleScrollEvent);
        },

        setupMobileToggle() {
            const $toggler = $('.modern-toggler');
            const $navbarCollapse = $('.navbar-collapse');

            $toggler.on('click', function() {
                $(this).toggleClass('active');
                
                // Animate hamburger lines
                const lines = $(this).find('.toggler-line');
                if ($(this).hasClass('active')) {
                    lines.eq(0).css('transform', 'rotate(45deg) translate(5px, 5px)');
                    lines.eq(1).css('opacity', '0');
                    lines.eq(2).css('transform', 'rotate(-45deg) translate(7px, -6px)');
                } else {
                    lines.css({
                        'transform': 'none',
                        'opacity': '1'
                    });
                }
            });

            // Close mobile menu when clicking outside
            FOSSEE.$document.on('click', function(e) {
                if (!$(e.target).closest('.navbar').length) {
                    $navbarCollapse.removeClass('show');
                    $toggler.removeClass('active').find('.toggler-line').css({
                        'transform': 'none',
                        'opacity': '1'
                    });
                }
            });
        },

        setupDropdowns() {
            $('.modern-user-dropdown').on('click', function(e) {
                e.preventDefault();
                const $dropdown = $(this).next('.modern-dropdown-menu');
                $dropdown.toggleClass('show');
                
                // Add ripple effect
                const $ripple = $('<div class="ripple"></div>');
                $(this).append($ripple);
                
                setTimeout(() => $ripple.remove(), 600);
            });

            // Enhanced dropdown animations
            $('.modern-dropdown-item').on('mouseenter', function() {
                $(this).addClass('hover-effect');
            }).on('mouseleave', function() {
                $(this).removeClass('hover-effect');
            });
        },

        setupActiveStates() {
            const currentPath = window.location.pathname;
            $('.modern-nav-link').each(function() {
                const linkPath = $(this).attr('href');
                if (linkPath === currentPath) {
                    $(this).addClass('active');
                }
            });
        },

        setupSearchFunctionality() {
            // Quick search functionality (if search input exists)
            const $searchInput = $('#quickSearch');
            if ($searchInput.length) {
                const searchHandler = debounce(function() {
                    const query = $(this).val().toLowerCase();
                    // Implement search logic here
                    console.log('Searching for:', query);
                }, FOSSEE.config.debounceDelay);

                $searchInput.on('input', searchHandler);
            }
        }
    };

    // ===============================================
    // ANIMATION SYSTEM
    // ===============================================
    
    const AnimationManager = {
        init() {
            this.initAOS();
            this.setupHoverEffects();
            this.setupButtonAnimations();
            this.setupCardAnimations();
            this.createFloatingElements();
        },

        initAOS() {
            if (typeof AOS !== 'undefined') {
                AOS.init({
                    duration: 800,
                    easing: 'ease-out-cubic',
                    once: true,
                    offset: 100,
                    delay: 0,
                    disable: function() {
                        return window.innerWidth < 768;
                    }
                });

                // Refresh AOS on dynamic content changes
                FOSSEE.$document.on('contentChanged', () => {
                    AOS.refresh();
                });
            }
        },

        setupHoverEffects() {
            // Enhanced button hover effects
            $('.modern-btn').each(function() {
                $(this).on('mouseenter', function() {
                    const $this = $(this);
                    $this.addClass('hover-active');
                    
                    // Create glow effect
                    if (!$this.find('.btn-glow').length) {
                        $this.append('<div class="btn-glow"></div>');
                    }
                }).on('mouseleave', function() {
                    $(this).removeClass('hover-active');
                });
            });

            // Card hover effects
            $('.glass-card, .floating-card').hover(
                function() {
                    $(this).addClass('hover-lift');
                    $(this).css('transform', 'translateY(-10px) scale(1.02)');
                },
                function() {
                    $(this).removeClass('hover-lift');
                    $(this).css('transform', 'translateY(0) scale(1)');
                }
            );
        },

        setupButtonAnimations() {
            // Click ripple effect for buttons
            $('.modern-btn, .modern-dropdown-item').on('click', function(e) {
                const $button = $(this);
                const $ripple = $('<span class="ripple-effect"></span>');
                
                const buttonRect = this.getBoundingClientRect();
                const size = Math.max(buttonRect.width, buttonRect.height);
                const x = e.clientX - buttonRect.left - size / 2;
                const y = e.clientY - buttonRect.top - size / 2;
                
                $ripple.css({
                    width: size + 'px',
                    height: size + 'px',
                    left: x + 'px',
                    top: y + 'px'
                });
                
                $button.append($ripple);
                
                setTimeout(() => $ripple.remove(), 600);
            });
        },

        setupCardAnimations() {
            // Staggered animation for card grids
            $('.card-grid .card').each(function(index) {
                $(this).css('animation-delay', (index * 0.1) + 's');
            });

            // Parallax effect for floating cards
            if (!FOSSEE.state.isMobile) {
                FOSSEE.$window.on('scroll', throttle(() => {
                    const scrolled = FOSSEE.$window.scrollTop();
                    const rate = scrolled * -0.5;
                    
                    $('.floating-card').each(function(index) {
                        const speed = (index + 1) * 0.3;
                        $(this).css('transform', `translateY(${rate * speed}px)`);
                    });
                }, 16));
            }
        },

        createFloatingElements() {
            // Dynamic floating background elements
            const $floatingBg = $('.floating-bg');
            
            for (let i = 0; i < 8; i++) {
                const $element = $('<div class="dynamic-float"></div>');
                const size = randomBetween(20, 80);
                const delay = randomBetween(0, 20);
                const duration = randomBetween(15, 25);
                
                $element.css({
                    width: size + 'px',
                    height: size + 'px',
                    left: randomBetween(0, 100) + '%',
                    top: randomBetween(0, 100) + '%',
                    animationDelay: delay + 's',
                    animationDuration: duration + 's'
                });
                
                $floatingBg.append($element);
            }
        }
    };

    // ===============================================
    // PERFORMANCE OPTIMIZATION
    // ===============================================
    
    const PerformanceManager = {
        init() {
            this.setupLazyLoading();
            this.optimizeImages();
            this.preloadCriticalResources();
            this.setupIntersectionObserver();
        },

        setupLazyLoading() {
            // Lazy load images
            const imageObserver = new IntersectionObserver((entries, observer) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        const img = entry.target;
                        img.src = img.dataset.src;
                        img.classList.remove('lazy');
                        img.classList.add('loaded');
                        observer.unobserve(img);
                    }
                });
            });

            document.querySelectorAll('img[data-src]').forEach(img => {
                imageObserver.observe(img);
            });
        },

        optimizeImages() {
            // Add loading attributes to images
            $('img').each(function() {
                if (!$(this).attr('loading')) {
                    $(this).attr('loading', 'lazy');
                }
            });
        },

        preloadCriticalResources() {
            // Preload important CSS and JS files
            const criticalResources = [
                '/static/workshop_app/css/bootstrap.min.css',
                '/static/workshop_app/css/font-awesome.css'
            ];

            criticalResources.forEach(resource => {
                const link = document.createElement('link');
                link.rel = 'preload';
                link.as = resource.endsWith('.css') ? 'style' : 'script';
                link.href = resource;
                document.head.appendChild(link);
            });
        },

        setupIntersectionObserver() {
            // Animate elements when they come into view
            const observer = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('animate-in');
                    }
                });
            }, {
                threshold: 0.1,
                rootMargin: '0px 0px -50px 0px'
            });

            document.querySelectorAll('.animate-on-scroll').forEach(el => {
                observer.observe(el);
            });
        }
    };

    // ===============================================
    // FORM ENHANCEMENTS
    // ===============================================
    
    const FormManager = {
        init() {
            this.setupFormValidation();
            this.enhanceInputs();
            this.setupAjaxForms();
            this.addFormAnimations();
        },

        setupFormValidation() {
            // Real-time form validation
            $('form').each(function() {
                const $form = $(this);
                
                $form.find('input, textarea, select').on('blur', function() {
                    const $field = $(this);
                    const value = $field.val();
                    const isRequired = $field.prop('required');
                    
                    if (isRequired && !value) {
                        $field.addClass('is-invalid').removeClass('is-valid');
                    } else if (value) {
                        $field.addClass('is-valid').removeClass('is-invalid');
                    }
                });
            });
        },

        enhanceInputs() {
            // Floating label effect
            $('.form-floating input, .form-floating textarea').on('focus blur', function() {
                const $this = $(this);
                const $parent = $this.closest('.form-floating');
                
                if ($this.val() !== '' || $this.is(':focus')) {
                    $parent.addClass('focused');
                } else {
                    $parent.removeClass('focused');
                }
            });

            // Auto-resize textareas
            $('textarea').each(function() {
                this.setAttribute('style', 'height:' + (this.scrollHeight) + 'px;overflow-y:hidden;');
            }).on('input', function() {
                this.style.height = 'auto';
                this.style.height = (this.scrollHeight) + 'px';
            });
        },

        setupAjaxForms() {
            // Enhanced AJAX form submission
            $('form[data-ajax="true"]').on('submit', function(e) {
                e.preventDefault();
                
                const $form = $(this);
                const $submitBtn = $form.find('[type="submit"]');
                const originalText = $submitBtn.text();
                
                // Show loading state
                $submitBtn.prop('disabled', true).text('Processing...');
                LoadingManager.show();
                
                $.ajax({
                    url: $form.attr('action'),
                    method: $form.attr('method') || 'POST',
                    data: $form.serialize(),
                    success: function(response) {
                        toastr.success(response.message || 'Form submitted successfully!');
                        if (response.redirect) {
                            window.location.href = response.redirect;
                        }
                    },
                    error: function(xhr) {
                        const response = xhr.responseJSON;
                        toastr.error(response?.message || 'An error occurred. Please try again.');
                    },
                    complete: function() {
                        $submitBtn.prop('disabled', false).text(originalText);
                        LoadingManager.hide();
                    }
                });
            });
        },

        addFormAnimations() {
            // Stagger form field animations
            $('.form-group, .form-floating').each(function(index) {
                $(this).css('animation-delay', (index * 0.1) + 's');
            });
        }
    };

    // ===============================================
    // NOTIFICATION SYSTEM
    // ===============================================
    
    const NotificationManager = {
        init() {
            this.setupToastr();
            this.setupCustomAlerts();
            this.setupAutoHide();
        },

        setupToastr() {
            // Enhanced toastr configuration
            if (typeof toastr !== 'undefined') {
                toastr.options = {
                    closeButton: true,
                    debug: false,
                    newestOnTop: true,
                    progressBar: true,
                    positionClass: "toast-top-right",
                    preventDuplicates: true,
                    onclick: null,
                    showDuration: "400",
                    hideDuration: "1000",
                    timeOut: "6000",
                    extendedTimeOut: "2000",
                    showEasing: "swing",
                    hideEasing: "linear",
                    showMethod: "slideDown",
                    hideMethod: "slideUp",
                    tapToDismiss: true,
                    onShown: function() {
                        $(this).addClass('animated bounceInRight');
                    },
                    onHidden: function() {
                        $(this).removeClass('animated bounceInRight');
                    }
                };
            }
        },

        setupCustomAlerts() {
            // Custom alert system
            window.showAlert = function(message, type = 'info', duration = 5000) {
                const alertHtml = `
                    <div class="modern-alert alert-${type}" data-aos="fade-down">
                        <div class="alert-content">
                            <div class="alert-icon">
                                <i class="fa fa-${type === 'success' ? 'check-circle' : 
                                                 type === 'error' ? 'exclamation-circle' :
                                                 type === 'warning' ? 'exclamation-triangle' : 'info-circle'}"></i>
                            </div>
                            <div class="alert-message">${message}</div>
                            <button type="button" class="alert-close">
                                <i class="fa fa-times"></i>
                            </button>
                        </div>
                    </div>
                `;
                
                const $alert = $(alertHtml);
                $('.messages-container').append($alert);
                
                // Auto hide
                setTimeout(() => {
                    $alert.addClass('fade-out');
                    setTimeout(() => $alert.remove(), 300);
                }, duration);
                
                // Manual close
                $alert.find('.alert-close').on('click', function() {
                    $alert.addClass('fade-out');
                    setTimeout(() => $alert.remove(), 300);
                });
            };
        },

        setupAutoHide() {
            // Auto-hide existing alerts
            $('.modern-alert').each(function() {
                const $alert = $(this);
                setTimeout(() => {
                    $alert.addClass('fade-out');
                    setTimeout(() => $alert.remove(), 300);
                }, 8000);
            });
        }
    };

    // ===============================================
    // UTILITY FEATURES
    // ===============================================
    
    const UtilityManager = {
        init() {
            this.setupBackToTop();
            this.setupSmoothScrolling();
            this.setupKeyboardNavigation();
            this.setupPrintStyles();
            this.setupResponsiveHelpers();
        },

        setupBackToTop() {
            FOSSEE.$backToTop.on('click', function(e) {
                e.preventDefault();
                $('html, body').animate({
                    scrollTop: 0
                }, FOSSEE.config.animationDuration, 'swing');
            });
        },

        setupSmoothScrolling() {
            // Smooth scrolling for anchor links
            $('a[href^="#"]:not([href="#"])').on('click', function(e) {
                e.preventDefault();
                const target = $(this.getAttribute('href'));
                if (target.length) {
                    smoothScrollTo(target, 100);
                }
            });
        },

        setupKeyboardNavigation() {
            // Enhanced keyboard navigation
            FOSSEE.$document.on('keydown', function(e) {
                // ESC key to close modals and dropdowns
                if (e.keyCode === 27) {
                    $('.modal').modal('hide');
                    $('.dropdown-menu').removeClass('show');
                    $('.navbar-collapse').removeClass('show');
                }
                
                // Ctrl/Cmd + K for search
                if ((e.ctrlKey || e.metaKey) && e.keyCode === 75) {
                    e.preventDefault();
                    $('#quickSearch').focus();
                }
            });
        },

        setupPrintStyles() {
            // Optimize for printing
            window.addEventListener('beforeprint', function() {
                FOSSEE.$body.addClass('printing');
            });
            
            window.addEventListener('afterprint', function() {
                FOSSEE.$body.removeClass('printing');
            });
        },

        setupResponsiveHelpers() {
            // Update mobile state
            const updateMobileState = () => {
                FOSSEE.state.isMobile = window.innerWidth < 768;
                FOSSEE.$body.toggleClass('is-mobile', FOSSEE.state.isMobile);
            };
            
            updateMobileState();
            FOSSEE.$window.on('resize', debounce(updateMobileState, 250));
            
            // Responsive font sizing
            const updateFontSize = () => {
                const vw = Math.max(document.documentElement.clientWidth || 0, window.innerWidth || 0);
                const fontSize = Math.min(Math.max(vw / 100, 14), 18);
                document.documentElement.style.fontSize = fontSize + 'px';
            };
            
            updateFontSize();
            FOSSEE.$window.on('resize', debounce(updateFontSize, 250));
        }
    };

    // ===============================================
    // ANALYTICS & TRACKING
    // ===============================================
    
    const AnalyticsManager = {
        init() {
            this.setupEventTracking();
            this.trackUserInteractions();
            this.setupPerformanceMonitoring();
        },

        setupEventTracking() {
            // Track button clicks
            $('.modern-btn').on('click', function() {
                const buttonText = $(this).text().trim();
                const buttonType = $(this).hasClass('modern-btn-primary') ? 'primary' : 'secondary';
                
                // Send to analytics (replace with your analytics service)
                console.log('Button clicked:', {
                    text: buttonText,
                    type: buttonType,
                    timestamp: new Date().toISOString()
                });
            });
            
            // Track form submissions
            $('form').on('submit', function() {
                const formId = $(this).attr('id') || 'unknown';
                console.log('Form submitted:', {
                    formId: formId,
                    timestamp: new Date().toISOString()
                });
            });
        },

        trackUserInteractions() {
            // Track scroll depth
            let maxScroll = 0;
            FOSSEE.$window.on('scroll', throttle(() => {
                const scrollPercent = Math.round((FOSSEE.$window.scrollTop() / (FOSSEE.$document.height() - FOSSEE.$window.height())) * 100);
                if (scrollPercent > maxScroll) {
                    maxScroll = scrollPercent;
                    
                    // Track milestone percentages
                    if ([25, 50, 75, 100].includes(scrollPercent)) {
                        console.log('Scroll milestone:', scrollPercent + '%');
                    }
                }
            }, 1000));
        },

        setupPerformanceMonitoring() {
            // Monitor page load time
            window.addEventListener('load', function() {
                const loadTime = performance.now();
                console.log('Page load time:', Math.round(loadTime) + 'ms');
                
                // Monitor largest contentful paint
                if ('PerformanceObserver' in window) {
                    const observer = new PerformanceObserver((list) => {
                        const entries = list.getEntries();
                        const lastEntry = entries[entries.length - 1];
                        console.log('LCP:', Math.round(lastEntry.startTime) + 'ms');
                    });
                    observer.observe({ entryTypes: ['largest-contentful-paint'] });
                }
            });
        }
    };

    // ===============================================
    // INITIALIZATION
    // ===============================================
    
    $(document).ready(function() {
        // Initialize all managers
        LoadingManager.init();
        NavigationManager.init();
        AnimationManager.init();
        PerformanceManager.init();
        FormManager.init();
        NotificationManager.init();
        UtilityManager.init();
        AnalyticsManager.init();
        
        // Custom initialization for specific pages
        const currentPage = $('body').attr('class') || '';
        
        if (currentPage.includes('home')) {
            initHomePage();
        } else if (currentPage.includes('workshop')) {
            initWorkshopPage();
        }
        
        // Global event listeners
        setupGlobalEvents();
        
        // Performance optimization
        requestIdleCallback(() => {
            optimizeAfterLoad();
        });
        
        console.log('🚀 FOSSEE Workshop Portal initialized successfully!');
    });

    // ===============================================
    // PAGE-SPECIFIC INITIALIZATIONS
    // ===============================================
    
    function initHomePage() {
        // Home page specific functionality
        setupHeroAnimations();
        setupStatsCounter();
    }

    function initWorkshopPage() {
        // Workshop page specific functionality
        setupWorkshopFilters();
        setupWorkshopCards();
    }

    function setupHeroAnimations() {
        // Typewriter effect for hero title
        const heroTitle = document.querySelector('.hero-title');
        if (heroTitle) {
            const text = heroTitle.textContent;
            heroTitle.textContent = '';
            
            let i = 0;
            const typeWriter = () => {
                if (i < text.length) {
                    heroTitle.textContent += text.charAt(i);
                    i++;
                    setTimeout(typeWriter, 50);
                }
            };
            
            setTimeout(typeWriter, 1000);
        }
    }

    function setupStatsCounter() {
        // Animate statistics numbers
        $('.stat-number').each(function() {
            const $this = $(this);
            const finalNumber = parseInt($this.text().replace(/\D/g, ''));
            const suffix = $this.text().replace(/\d/g, '');
            
            const observer = new IntersectionObserver((entries) => {
                if (entries[0].isIntersecting) {
                    animateCounter($this[0], 0, finalNumber, suffix, 2000);
                    observer.disconnect();
                }
            });
            
            observer.observe(this);
        });
    }

    function animateCounter(element, start, end, suffix, duration) {
        const range = end - start;
        const startTime = performance.now();
        
        const animate = (currentTime) => {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);
            
            const current = Math.floor(progress * range + start);
            element.textContent = current.toLocaleString() + suffix;
            
            if (progress < 1) {
                requestAnimationFrame(animate);
            }
        };
        
        requestAnimationFrame(animate);
    }

    function setupWorkshopFilters() {
        // Workshop filtering functionality
        const $filterButtons = $('.filter-btn');
        const $workshopCards = $('.workshop-card');
        
        $filterButtons.on('click', function() {
            const filter = $(this).data('filter');
            
            $filterButtons.removeClass('active');
            $(this).addClass('active');
            
            $workshopCards.fadeOut(200, function() {
                if (filter === 'all' || $(this).hasClass(filter)) {
                    $(this).fadeIn(200);
                }
            });
        });
    }

    function setupWorkshopCards() {
        // Workshop card interactions
        $('.workshop-card').hover(
            function() {
                $(this).find('.card-overlay').fadeIn(200);
            },
            function() {
                $(this).find('.card-overlay').fadeOut(200);
            }
        );
    }

    function setupGlobalEvents() {
        // Global click handler for analytics
        FOSSEE.$document.on('click', '[data-track]', function() {
            const trackingData = $(this).data('track');
            console.log('Tracked interaction:', trackingData);
        });
        
        // Global form validation
        FOSSEE.$document.on('submit', 'form[data-validate]', function(e) {
            if (!validateForm(this)) {
                e.preventDefault();
                showAlert('Please fill in all required fields correctly.', 'error');
            }
        });
    }

    function validateForm(form) {
        let isValid = true;
        const $form = $(form);
        
        $form.find('[required]').each(function() {
            const $field = $(this);
            if (!$field.val().trim()) {
                $field.addClass('is-invalid');
                isValid = false;
            } else {
                $field.removeClass('is-invalid').addClass('is-valid');
            }
        });
        
        return isValid;
    }

    function optimizeAfterLoad() {
        // Remove unused CSS classes
        setTimeout(() => {
            $('[class=""]').removeAttr('class');
        }, 2000);
        
        // Preload next page resources
        if (document.querySelector('a[rel="next"]')) {
            const nextPageUrl = document.querySelector('a[rel="next"]').href;
            const link = document.createElement('link');
            link.rel = 'prefetch';
            link.href = nextPageUrl;
            document.head.appendChild(link);
        }
    }

    // ===============================================
    // EXPOSE GLOBAL API
    // ===============================================
    
    window.FOSSEE = {
        ...FOSSEE,
        LoadingManager,
        NavigationManager,
        AnimationManager,
        NotificationManager,
        showAlert: window.showAlert,
        smoothScrollTo,
        version: '2.0.0'
    };

})(jQuery);

// ===============================================
// ADDITIONAL CSS ANIMATIONS (INJECTED)
// ===============================================

// Inject additional CSS for animations
const additionalCSS = `
<style>
.ripple-effect {
    position: absolute;
    border-radius: 50%;
    background: rgba(255, 255, 255, 0.6);
    pointer-events: none;
    transform: scale(0);
    animation: ripple 0.6s linear;
}

@keyframes ripple {
    to {
        transform: scale(4);
        opacity: 0;
    }
}

.btn-glow {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: inherit;
    border-radius: inherit;
    opacity: 0;
    filter: blur(10px);
    animation: glow-pulse 1.5s ease-in-out infinite alternate;
}

@keyframes glow-pulse {
    from {
        opacity: 0.5;
        transform: scale(1);
    }
    to {
        opacity: 1;
        transform: scale(1.05);
    }
}

.dynamic-float {
    position: absolute;
    background: rgba(255, 255, 255, 0.05);
    border: 1px solid rgba(255, 255, 255, 0.1);
    border-radius: 50%;
    animation: dynamicFloat 20s infinite linear;
}

@keyframes dynamicFloat {
    0% {
        transform: translateY(0) rotate(0deg);
        opacity: 0;
    }
    10% {
        opacity: 1;
    }
    90% {
        opacity: 1;
    }
    100% {
        transform: translateY(-100vh) rotate(360deg);
        opacity: 0;
    }
}

.fade-out {
    opacity: 0;
    transform: translateX(100%);
    transition: all 0.3s ease;
}

.animate-in {
    opacity: 1;
    transform: translateY(0);
    transition: all 0.6s ease;
}

.animate-on-scroll {
    opacity: 0;
    transform: translateY(30px);
}

.printing .floating-bg,
.printing .back-to-top,
.printing .modern-navbar {
    display: none !important;
}

.loading {
    overflow: hidden;
}

.is-mobile .floating-cards,
.is-mobile .floating-bg {
    display: none;
}

.hover-effect {
    background: rgba(255, 255, 255, 0.1) !important;
    transform: translateX(5px);
}

@media (prefers-reduced-motion: reduce) {
    * {
        animation-duration: 0.01ms !important;
        animation-iteration-count: 1 !important;
        transition-duration: 0.01ms !important;
    }
}
</style>
`;

// Inject the CSS
document.head.insertAdjacentHTML('beforeend', additionalCSS);