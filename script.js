/**
 * Sean Phelan - Digital Growth Presentation
 * Navigation & Controls
 */

(function() {
    'use strict';

    // ============================================
    // State
    // ============================================

    const state = {
        currentSlide: 1,
        totalSlides: 0,
        isTransitioning: false,
        isFullscreen: false,
        controlsHintVisible: true,
        controlsHintTimeout: null
    };

    // ============================================
    // DOM Elements
    // ============================================

    const elements = {
        slides: null,
        progressBar: null,
        counterCurrent: null,
        counterTotal: null,
        controlsHint: null
    };

    // ============================================
    // Initialize
    // ============================================

    function init() {
        // Cache DOM elements
        elements.slides = document.querySelectorAll('.slide');
        elements.progressBar = document.querySelector('.progress__bar');
        elements.counterCurrent = document.querySelector('.counter__current');
        elements.counterTotal = document.querySelector('.counter__total');
        elements.controlsHint = document.querySelector('.controls-hint');

        // Set total slides
        state.totalSlides = elements.slides.length;
        elements.counterTotal.textContent = state.totalSlides;

        // Initialize slide from URL hash if present
        const hashSlide = getSlideFromHash();
        if (hashSlide && hashSlide >= 1 && hashSlide <= state.totalSlides) {
            state.currentSlide = hashSlide;
        }

        // Show initial slide
        goToSlide(state.currentSlide, false);

        // Bind event listeners
        bindEvents();

        // Auto-hide controls hint after 5 seconds
        scheduleControlsHintHide();

        console.log(`Presentation initialized with ${state.totalSlides} slides`);
    }

    // ============================================
    // Event Binding
    // ============================================

    function bindEvents() {
        // Keyboard navigation
        document.addEventListener('keydown', handleKeydown);

        // Mouse wheel navigation (optional)
        // document.addEventListener('wheel', handleWheel, { passive: true });

        // Touch support for tablets
        let touchStartX = 0;
        let touchStartY = 0;

        document.addEventListener('touchstart', (e) => {
            touchStartX = e.touches[0].clientX;
            touchStartY = e.touches[0].clientY;
        }, { passive: true });

        document.addEventListener('touchend', (e) => {
            const touchEndX = e.changedTouches[0].clientX;
            const touchEndY = e.changedTouches[0].clientY;
            const deltaX = touchEndX - touchStartX;
            const deltaY = touchEndY - touchStartY;

            // Only trigger if horizontal swipe is dominant
            if (Math.abs(deltaX) > Math.abs(deltaY) && Math.abs(deltaX) > 50) {
                if (deltaX < 0) {
                    nextSlide();
                } else {
                    prevSlide();
                }
            }
        }, { passive: true });

        // Fullscreen change listener
        document.addEventListener('fullscreenchange', handleFullscreenChange);
        document.addEventListener('webkitfullscreenchange', handleFullscreenChange);

        // Hash change listener
        window.addEventListener('hashchange', handleHashChange);

        // Click anywhere to show controls hint briefly
        document.addEventListener('click', () => {
            showControlsHint();
            scheduleControlsHintHide();
        });
    }

    // ============================================
    // Keyboard Handler
    // ============================================

    function handleKeydown(e) {
        // Show controls hint on any key
        showControlsHint();
        scheduleControlsHintHide();

        switch (e.key) {
            case 'ArrowRight':
            case 'ArrowDown':
            case ' ':
            case 'PageDown':
                e.preventDefault();
                nextSlide();
                break;

            case 'ArrowLeft':
            case 'ArrowUp':
            case 'PageUp':
                e.preventDefault();
                prevSlide();
                break;

            case 'Home':
                e.preventDefault();
                goToSlide(1);
                break;

            case 'End':
                e.preventDefault();
                goToSlide(state.totalSlides);
                break;

            case 'f':
            case 'F':
                e.preventDefault();
                toggleFullscreen();
                break;

            case 's':
            case 'S':
                e.preventDefault();
                goToSlide(1);
                break;

            case 'Escape':
                if (state.isFullscreen) {
                    exitFullscreen();
                }
                break;

            // Number keys for quick navigation (1-9)
            case '1':
            case '2':
            case '3':
            case '4':
            case '5':
            case '6':
            case '7':
            case '8':
            case '9':
                e.preventDefault();
                const slideNum = parseInt(e.key);
                if (slideNum <= state.totalSlides) {
                    goToSlide(slideNum);
                }
                break;
        }
    }

    // ============================================
    // Navigation
    // ============================================

    function nextSlide() {
        if (state.isTransitioning) return;
        if (state.currentSlide < state.totalSlides) {
            goToSlide(state.currentSlide + 1);
        }
    }

    function prevSlide() {
        if (state.isTransitioning) return;
        if (state.currentSlide > 1) {
            goToSlide(state.currentSlide - 1);
        }
    }

    function goToSlide(slideNumber, animate = true) {
        if (slideNumber < 1 || slideNumber > state.totalSlides) return;
        if (slideNumber === state.currentSlide && animate) return;

        state.isTransitioning = true;

        // Remove active class from current slide
        const currentSlideEl = elements.slides[state.currentSlide - 1];
        if (currentSlideEl) {
            currentSlideEl.classList.remove('active');
        }

        // Update state
        state.currentSlide = slideNumber;

        // Add active class to new slide
        const newSlideEl = elements.slides[state.currentSlide - 1];
        if (newSlideEl) {
            newSlideEl.classList.add('active');
        }

        // Update UI
        updateProgress();
        updateCounter();
        updateHash();

        // Reset transition lock
        setTimeout(() => {
            state.isTransitioning = false;
        }, animate ? 600 : 0);
    }

    // ============================================
    // UI Updates
    // ============================================

    function updateProgress() {
        const progress = ((state.currentSlide - 1) / (state.totalSlides - 1)) * 100;
        elements.progressBar.style.width = `${progress}%`;
    }

    function updateCounter() {
        elements.counterCurrent.textContent = state.currentSlide;
    }

    function updateHash() {
        const newHash = `#slide-${state.currentSlide}`;
        if (window.location.hash !== newHash) {
            history.replaceState(null, null, newHash);
        }
    }

    function getSlideFromHash() {
        const hash = window.location.hash;
        const match = hash.match(/^#slide-(\d+)$/);
        return match ? parseInt(match[1]) : null;
    }

    function handleHashChange() {
        const hashSlide = getSlideFromHash();
        if (hashSlide && hashSlide !== state.currentSlide) {
            goToSlide(hashSlide);
        }
    }

    // ============================================
    // Controls Hint
    // ============================================

    function showControlsHint() {
        if (elements.controlsHint) {
            elements.controlsHint.classList.remove('hidden');
            state.controlsHintVisible = true;
        }
    }

    function hideControlsHint() {
        if (elements.controlsHint) {
            elements.controlsHint.classList.add('hidden');
            state.controlsHintVisible = false;
        }
    }

    function scheduleControlsHintHide() {
        if (state.controlsHintTimeout) {
            clearTimeout(state.controlsHintTimeout);
        }
        state.controlsHintTimeout = setTimeout(hideControlsHint, 5000);
    }

    // ============================================
    // Fullscreen
    // ============================================

    function toggleFullscreen() {
        if (state.isFullscreen) {
            exitFullscreen();
        } else {
            enterFullscreen();
        }
    }

    function enterFullscreen() {
        const elem = document.documentElement;

        if (elem.requestFullscreen) {
            elem.requestFullscreen();
        } else if (elem.webkitRequestFullscreen) {
            elem.webkitRequestFullscreen();
        } else if (elem.msRequestFullscreen) {
            elem.msRequestFullscreen();
        }
    }

    function exitFullscreen() {
        if (document.exitFullscreen) {
            document.exitFullscreen();
        } else if (document.webkitExitFullscreen) {
            document.webkitExitFullscreen();
        } else if (document.msExitFullscreen) {
            document.msExitFullscreen();
        }
    }

    function handleFullscreenChange() {
        state.isFullscreen = !!(
            document.fullscreenElement ||
            document.webkitFullscreenElement ||
            document.msFullscreenElement
        );
    }

    // ============================================
    // Wheel Handler (disabled by default)
    // ============================================

    // let wheelTimeout = null;
    // function handleWheel(e) {
    //     if (wheelTimeout) return;
    //
    //     if (e.deltaY > 0) {
    //         nextSlide();
    //     } else if (e.deltaY < 0) {
    //         prevSlide();
    //     }
    //
    //     wheelTimeout = setTimeout(() => {
    //         wheelTimeout = null;
    //     }, 500);
    // }

    // ============================================
    // Initialize on DOM Ready
    // ============================================

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

})();
