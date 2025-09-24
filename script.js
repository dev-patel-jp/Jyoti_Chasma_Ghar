// Encrypt (Base64 encode)
function encrypt(text) {
    return btoa(text);
}

// Decrypt (Base64 decode)
function decrypt(encodedText) {
    return atob(encodedText);
}

// Encrypted values
const encryptedSheetID = "MUVtbXY0VEItT0c5NEN6Q042dGxZODE0Ui1HX1pOQy1HN2hzWEgwQzBnRTg=";
const sheetID = decrypt(encryptedSheetID);
const sheetName = "Sheet1";
const sheetURL = `https://opensheet.elk.sh/${sheetID}/${sheetName}`;

let allProducts = [];
let filteredProducts = [];
let currentSlideIndex = {};

// Show/hide loader
function showLoader() {
    document.getElementById('loader').style.display = 'flex';
}

function hideLoader() {
    document.getElementById('loader').style.display = 'none';
}

// Process Google Drive URLs
function processImageUrl(url) {
    if (!url) return 'https://i.imgur.com/K8eR5yL.png';

    if (url.includes('drive.google.com')) {
        let fileId = null;

        // Case 1: https://drive.google.com/file/d/FILE_ID/view
        let match = url.match(/\/d\/([a-zA-Z0-9_-]+)/);
        if (match && match[1]) {
            fileId = match[1];
        }

        // Case 2: https://drive.google.com/open?id=FILE_ID
        if (!fileId) {
            match = url.match(/id=([a-zA-Z0-9_-]+)/);
            if (match && match[1]) {
                fileId = match[1];
            }
        }

        if (fileId) {
            return `https://drive.google.com/thumbnail?id=${fileId}`;
        }
    }

    if (!url.startsWith('http')) return 'https://i.imgur.com/K8eR5yL.png';
    if (url.startsWith('http://')) return url.replace('http://', 'https://');

    return url;
}

// Fetch products from Google Sheet
showLoader();
fetch(sheetURL)
    .then(res => res.json())
    .then(data => {
        allProducts = data.map(row => {
            const images = [];
            if (row.Image1) images.push(processImageUrl(row.Image1));
            if (row.Image2) images.push(processImageUrl(row.Image2));
            if (row.Image3) images.push(processImageUrl(row.Image3));
            if (images.length === 0) images.push("https://i.imgur.com/K8eR5yL.png");

            return {
                name: row.Name,
                color: row.Color,
                brand: row.Brand,
                category: row.Category?.toLowerCase(),
                images: images
            };
        });

        filteredProducts = [...allProducts];
        displayProducts(filteredProducts);
        hideLoader();
    })
    .catch(err => {
        console.error("Error fetching sheet:", err);
        hideLoader();
        document.getElementById('productList').innerHTML = '<p style="text-align:center; padding: 40px;">Error loading products. Please try again later.</p>';
    });

// Display products with image slider
function displayProducts(products) {
    const container = document.getElementById("productList");
    container.innerHTML = "";

    if (products.length === 0) {
        container.innerHTML = '<p style="text-align:center; padding: 40px;">No products found matching your criteria.</p>';
        return;
    }

    products.forEach((p, index) => {
        if (!p.name) return;

        const productId = `product-${index}`;
        currentSlideIndex[productId] = 0;

        // Create slider HTML
        let slidesHtml = '';
        let dotsHtml = '';

        p.images.forEach((imgSrc, i) => {
            slidesHtml += `<div class="slide">
                        <img src="${imgSrc}" alt="${p.name} - Image ${i + 1}" onerror="this.src='https://i.imgur.com/K8eR5yL.png';">
                    </div>`;

            dotsHtml += `<div class="slider-dot ${i === 0 ? 'active' : ''}" onclick="goToSlide('${productId}', ${i})"></div>`;
        });

        const categoryLabel = p.category ? p.category.charAt(0).toUpperCase() + p.category.slice(1) : 'Eyewear';

        container.innerHTML += `
                    <div class="product" data-category="${p.category}">
                        <div class="product-badge">${categoryLabel}</div>
                        <div class="slider-container">
                            <div class="slider" id="${productId}">
                                ${slidesHtml}
                            </div>
                            <button class="slider-nav slider-prev" onclick="changeSlide('${productId}', -1)">
                                <i class="fas fa-chevron-left"></i>
                            </button>
                            <button class="slider-nav slider-next" onclick="changeSlide('${productId}', 1)">
                                <i class="fas fa-chevron-right"></i>
                            </button>
                            <div class="slider-controls">
                                ${dotsHtml}
                            </div>
                        </div>
                        <div class="product-info">
                            <h3 class="product-name">${p.name}</h3>
                            <p class="product-color"><i class="fas fa-palette"></i> Color: ${p.color}</p>
                            <p class="brand-name"><i class="fas fa-tag"></i> ${p.brand}</p>
                            <a href="https://wa.me/918490990816?text=I'm%20interested%20in%20${encodeURIComponent(p.name)}" 
                               class="enquiry-btn" target="_blank">
                                <i class="fab fa-whatsapp"></i> Enquire Now
                            </a>
                        </div>
                    </div>
                `;
    });

    // Start auto-sliders
    products.forEach((p, index) => {
        const productId = `product-${index}`;
        if (p.images.length > 1) {
            startAutoSlide(productId);
        }
    });
}

// Slider functions
function changeSlide(productId, step) {
    const slider = document.getElementById(productId);
    if (!slider) return;

    const slides = slider.querySelectorAll('.slide');
    if (slides.length <= 1) return;

    currentSlideIndex[productId] += step;

    if (currentSlideIndex[productId] < 0) {
        currentSlideIndex[productId] = slides.length - 1;
    } else if (currentSlideIndex[productId] >= slides.length) {
        currentSlideIndex[productId] = 0;
    }

    updateSlider(productId);
}

function goToSlide(productId, index) {
    currentSlideIndex[productId] = index;
    updateSlider(productId);
}

function updateSlider(productId) {
    const slider = document.getElementById(productId);
    if (!slider) return;

    const slides = slider.querySelectorAll('.slide');
    const dots = slider.parentElement.querySelectorAll('.slider-dot');

    slider.style.transform = `translateX(-${currentSlideIndex[productId] * 100}%)`;

    dots.forEach((dot, i) => {
        dot.classList.toggle('active', i === currentSlideIndex[productId]);
    });
}

function startAutoSlide(productId) {
    setInterval(() => {
        changeSlide(productId, 1);
    }, 3000);
}

// Filter products
function filterProducts(category) {
    if (category === 'all') {
        filteredProducts = [...allProducts];
    } else {
        filteredProducts = allProducts.filter(p => p.category === category);
    }
    displayProducts(filteredProducts);
}

// Search products
function searchProducts() {
    const query = document.getElementById("searchBar").value.trim().toLowerCase();

    if (!query) {
        filteredProducts = [...allProducts];
        displayProducts(filteredProducts);
        return;
    }

    filteredProducts = allProducts.filter(p =>
        (p.name && p.name.toLowerCase().includes(query)) ||
        (p.color && p.color.toLowerCase().includes(query)) ||
        (p.brand && p.brand.toLowerCase().includes(query)) ||
        (p.category && p.category.toLowerCase().includes(query))
    );

    displayProducts(filteredProducts);
}

// Smooth scroll for CTA button
document.querySelector('.hero-primary').addEventListener('click', function (e) {
    e.preventDefault();
    document.querySelector('#products').scrollIntoView({
        behavior: 'smooth'
    });
});