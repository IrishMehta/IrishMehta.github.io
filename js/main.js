// js/main.js
import { init as initClustering, setAnimationPaused } from './animations/clustering.js';
import { initScrollObserver } from './scrollObserver.js';
import { initProjectGroups, initProjectCardsAnimation, initProjectDialog, handleProjectImageErrors } from './animations/projectCards.js';

function initBackgroundPerformanceState() {
    const dialog = document.getElementById('project-dialog');
    let scrollEndTimer = null;
    const updatePause = () => setAnimationPaused(scrollEndTimer !== null || Boolean(dialog?.open));
    if (dialog) {
        new MutationObserver(updatePause).observe(dialog, { attributeFilter: ['open'] });
    }

    window.addEventListener('scroll', () => {
        const scrollStarted = scrollEndTimer === null;
        clearTimeout(scrollEndTimer);
        scrollEndTimer = window.setTimeout(() => {
            scrollEndTimer = null;
            document.body.classList.remove('is-scrolling');
            updatePause();
        }, 140);
        if (scrollStarted) {
            document.body.classList.add('is-scrolling');
            updatePause();
        }
    }, { passive: true });
}

function initSectionNavigation() {
    const root = document.documentElement;
    const nav = document.querySelector('nav');
    const navLinks = [...nav.querySelectorAll('a[href^="#"]')];
    const sections = navLinks.map(link => document.querySelector(link.getAttribute('href')));
    let sectionOffsets = [];
    let navigationOffset = 0;
    let maxScrollY = 0;
    let currentLink = null;
    let activeFrameId = null;

    const updateCurrentSection = () => {
        const scrollY = window.scrollY;
        let nextLink = navLinks[0];
        sectionOffsets.forEach((offset, index) => {
            if (offset <= scrollY + navigationOffset + 32) nextLink = navLinks[index];
        });
        if (maxScrollY > 0 && scrollY >= maxScrollY - 2) {
            nextLink = navLinks[navLinks.length - 1];
        }
        if (nextLink === currentLink) return;
        currentLink?.removeAttribute('aria-current');
        nextLink.setAttribute('aria-current', 'location');
        currentLink = nextLink;
    };

    const measureSections = () => {
        const scrollY = window.scrollY;
        const newOffset = Math.ceil(nav.getBoundingClientRect().bottom + 16);
        sectionOffsets = sections.map(section => section.getBoundingClientRect().top + scrollY);
        maxScrollY = root.scrollHeight - window.innerHeight;
        if (newOffset !== navigationOffset) {
            navigationOffset = newOffset;
            root.style.setProperty('--navigation-offset', `${navigationOffset}px`);
        }
        updateCurrentSection();
    };

    const layoutObserver = new ResizeObserver(measureSections);
    layoutObserver.observe(nav);
    sections.forEach(section => {
        section.setAttribute('tabindex', '-1');
        layoutObserver.observe(section);
    });
    measureSections();
    window.addEventListener('resize', measureSections);
    window.addEventListener('scroll', () => {
        if (activeFrameId !== null) return;
        activeFrameId = requestAnimationFrame(() => {
            activeFrameId = null;
            updateCurrentSection();
        });
    }, { passive: true });
}

// Main Initialization on DOMContentLoaded
document.addEventListener('DOMContentLoaded', () => {
    console.log("DOM Ready - Initializing App Modules");

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // === Initialize Features ===

    // --- Clustering Animation ---
    if (!prefersReducedMotion && document.getElementById('cluster-canvas')) {
         // Check if canvas exists before initializing
         initClustering();
    } else {
         // Handle reduced motion for clustering if needed (e.g., hide canvas)
         const clusterCanvas = document.getElementById('cluster-canvas');
         if (clusterCanvas) clusterCanvas.style.display = 'none'; // Hide canvas
    }
    initBackgroundPerformanceState();
    initSectionNavigation();

    // --- Project Cards & Animations ---
    initProjectGroups();
    initProjectCardsAnimation();
    initProjectDialog();
    handleProjectImageErrors();

    // --- Scroll Observer ---
    initScrollObserver();

    document.querySelectorAll('.accomplishments-toggle').forEach(button => {
        button.addEventListener('click', () => {
            const accomplishments = button.previousElementSibling; // Get the accomplishments div
            if (accomplishments.style.maxHeight) {
                accomplishments.style.maxHeight = null; // Collapse
            } else {
                accomplishments.style.maxHeight = accomplishments.scrollHeight + "px"; // Expand
            }
        });
    });

    console.log("App Initialization Complete.");
});
