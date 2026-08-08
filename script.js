// Drawer Logic
const menuBtn = document.getElementById('menu-btn');
const closeBtn = document.getElementById('close-drawer');
const drawer = document.getElementById('nav-drawer');
const overlay = document.getElementById('drawer-overlay');

function toggleDrawer() {
    const isClosed = drawer.classList.contains('-translate-x-full');
    if (isClosed) {
        drawer.classList.remove('-translate-x-full');
        overlay.classList.remove('hidden');
        setTimeout(() => overlay.classList.remove('opacity-0'), 10);
    } else {
        drawer.classList.add('-translate-x-full');
        overlay.classList.add('opacity-0');
        setTimeout(() => overlay.classList.add('hidden'), 300);
    }
}

if (menuBtn) menuBtn.addEventListener('click', toggleDrawer);
if (closeBtn) closeBtn.addEventListener('click', toggleDrawer);
if (overlay) overlay.addEventListener('click', toggleDrawer);

// Page Switching Logic
function switchPage(page) {
    if (page === 'menu') {
        document.getElementById('page-menu').classList.remove('hidden');
        document.getElementById('page-about').classList.add('hidden');
        document.getElementById('nav-menu-active').classList.remove('hidden');
        document.getElementById('nav-menu-inactive').classList.add('hidden');
        document.getElementById('nav-about-active').classList.add('hidden');
        document.getElementById('nav-about-inactive').classList.remove('hidden');
    } else if (page === 'about') {
        document.getElementById('page-menu').classList.add('hidden');
        document.getElementById('page-about').classList.remove('hidden');
        document.getElementById('nav-menu-active').classList.add('hidden');
        document.getElementById('nav-menu-inactive').classList.remove('hidden');
        document.getElementById('nav-about-active').classList.remove('hidden');
        document.getElementById('nav-about-inactive').classList.add('hidden');
    }
    
    // Auto-close drawer on mobile if open
    if (!drawer.classList.contains('-translate-x-full')) {
        toggleDrawer();
    }
    window.scrollTo(0, 0);
}

// Menu Data Loading & Rendering
async function loadMenuData() {
    try {
        const response = await fetch('menu.json');
        const data = await response.json();
        const container = document.getElementById('menu-container');
        if (!container) return;

        let html = '';
        let globalIndex = 0;
        
        data.categories.forEach(category => {
            category.subcategories.forEach(sub => {
                // Generate a section for each subcategory
                let itemsHtml = sub.items.map(item => `
                    <li class="flex items-center group hover:bg-primary-container/20 p-3 -mx-3 rounded-lg transition-colors duration-300 cursor-pointer">
                        <div class="flex flex-col w-full">
                            <div class="flex items-center w-full">
                                <span class="font-body-md font-semibold text-on-background group-hover:text-primary transition-colors">${item.name}</span>
                                <div class="dotted-leader !border-primary-container opacity-40 group-hover:opacity-100 transition-opacity flex-grow mx-2 border-b border-dashed mt-3 h-0"></div>
                                <span class="font-price-tag text-price-tag bg-primary-container text-on-primary-container px-3 py-1 rounded-md font-bold shadow-sm group-hover:scale-105 transition-transform whitespace-nowrap">₹${item.price}</span>
                            </div>
                            ${item.desc ? `<span class="text-sm text-on-surface-variant mt-1">${item.desc}</span>` : ''}
                        </div>
                    </li>
                `).join('');

                const isEven = globalIndex % 2 === 0;
                
                const imagePositionClass = isEven 
                    ? '-top-10 -left-4 md:-left-10' 
                    : '-top-10 -right-4 md:-right-10';
                    
                const titleAlignmentClass = isEven 
                    ? 'text-right w-3/4 ml-auto pl-16'
                    : 'pr-16';

                let imageName = sub.name.replace(/\s+/g, '');
                imageName = imageName.substring(0, imageName.length - 1);

                // Use existing section styling from original HTML
                html += `
                <section data-category="${category.id}" class="relative bg-surface-container-lowest bg-gradient-to-br from-transparent to-primary-container/10 border border-primary-container/40 rounded-2xl p-8 pt-12 md:p-10 z-10 transition-all duration-300 hover:shadow-xl hover:shadow-primary-container/20 hover:-translate-y-1 hover:border-primary-container/80">
                    <div class="absolute ${imagePositionClass} w-28 h-28 rounded-full overflow-hidden border-4 border-surface-container-lowest ring-2 ring-primary-container shadow-lg shadow-primary-container/40 z-20 transition-transform duration-500 hover:rotate-6 bg-primary-container flex items-center justify-center">
                        <img src="img/${imageName}.jpeg" alt="${sub.name}" class="w-full h-full object-cover rounded-full" />
                    </div>
                    <h3 class="font-headline-lg-mobile md:font-headline-lg text-headline-lg-mobile md:text-headline-lg text-on-background uppercase mb-6 ${titleAlignmentClass}">${sub.name}</h3>
                    <ul class="flex flex-col gap-4">
                        ${itemsHtml}
                    </ul>
                </section>
                `;
                globalIndex++;
            });
        });

        container.innerHTML = html;
        
        // Initialize search after building DOM
        initSearch();
    } catch (error) {
        console.error("Error loading menu data:", error);
    }
}

// Search & Filter Logic
function initSearch() {
    const searchInput = document.getElementById('menu-search');
    const filterSelect = document.getElementById('menu-filter');
    if (!searchInput || !filterSelect) return;

    // Get all newly generated menu sections
    const sections = Array.from(document.querySelectorAll('#menu-container section'));

    function filterMenu() {
        const query = searchInput.value.toLowerCase().trim();
        const category = filterSelect.value; 

        sections.forEach(sec => {
            let secCategory = sec.getAttribute('data-category') || 'all';
            let sectionHasVisibleItems = false;
            const categoryMatch = (category === 'all' || category === secCategory);

            const items = sec.querySelectorAll('li');
            items.forEach(item => {
                const nameEl = item.querySelector('.font-body-md.font-semibold');
                if (!nameEl) return;
                const itemName = nameEl.textContent.toLowerCase();
                const searchMatch = itemName.includes(query);
                
                if (categoryMatch && searchMatch) {
                    item.style.display = 'flex';
                    sectionHasVisibleItems = true;
                } else {
                    item.style.display = 'none';
                }
            });

            if (sectionHasVisibleItems) {
                sec.style.display = 'block';
            } else {
                sec.style.display = 'none';
            }
        });
    }

    // Since initSearch is called when the data is loaded, we can just replace the listener 
    // by removing the old one if it exists, or just attach it.
    searchInput.removeEventListener('input', searchInput._filterHandler);
    filterSelect.removeEventListener('change', filterSelect._filterHandler);
    
    searchInput._filterHandler = filterMenu;
    filterSelect._filterHandler = filterMenu;
    
    searchInput.addEventListener('input', filterMenu);
    filterSelect.addEventListener('change', filterMenu);
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', loadMenuData);
} else {
    loadMenuData();
}

// Custom Dropdown Logic
function initCustomDropdown() {
    const trigger = document.getElementById('filter-dropdown-trigger');
    const menu = document.getElementById('filter-dropdown-menu');
    const chevron = document.getElementById('filter-chevron');
    const selectedText = document.getElementById('filter-selected-text');
    const options = document.querySelectorAll('#filter-options li');
    const hiddenSelect = document.getElementById('menu-filter');
    const container = document.getElementById('custom-dropdown-container');

    if (!trigger || !menu) return;

    function toggleDropdown() {
        const isOpen = !menu.classList.contains('opacity-0');
        if (isOpen) {
            menu.classList.add('opacity-0', 'invisible', '-translate-y-2', 'pointer-events-none');
            menu.classList.remove('opacity-100', 'visible', 'translate-y-0');
            chevron.classList.remove('rotate-180');
            trigger.classList.remove('ring-2', 'ring-primary/20', 'bg-surface-container-lowest');
        } else {
            menu.classList.remove('opacity-0', 'invisible', '-translate-y-2', 'pointer-events-none');
            menu.classList.add('opacity-100', 'visible', 'translate-y-0');
            chevron.classList.add('rotate-180');
            trigger.classList.add('ring-2', 'ring-primary/20', 'bg-surface-container-lowest');
        }
    }

    trigger.addEventListener('click', (e) => {
        e.stopPropagation();
        toggleDropdown();
    });

    trigger.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            toggleDropdown();
        }
    });

    options.forEach(option => {
        option.addEventListener('click', (e) => {
            e.stopPropagation();
            const value = option.getAttribute('data-value');
            // Remove the checkmark text from the textContent we grab
            const textNode = Array.from(option.childNodes).find(node => node.nodeType === Node.TEXT_NODE && node.textContent.trim() !== '');
            const text = textNode ? textNode.textContent.trim() : '';
            
            // Update selected text
            selectedText.textContent = text;
            
            // Update hidden select
            hiddenSelect.value = value;
            
            // Trigger change event for search filter logic
            hiddenSelect.dispatchEvent(new Event('change'));
            
            // Update checkmarks
            options.forEach(opt => {
                const check = opt.querySelector('span');
                if (opt === option) {
                    check.classList.remove('opacity-0');
                    check.classList.add('opacity-100');
                } else {
                    check.classList.add('opacity-0');
                    check.classList.remove('opacity-100');
                }
            });
            
            toggleDropdown();
        });
    });

    // Close on outside click
    document.addEventListener('click', (e) => {
        if (container && !container.contains(e.target)) {
            if (!menu.classList.contains('opacity-0')) {
                toggleDropdown();
            }
        }
    });
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initCustomDropdown);
} else {
    initCustomDropdown();
}

