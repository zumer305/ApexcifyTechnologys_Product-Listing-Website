// Wait until DOM is ready
document.addEventListener("DOMContentLoaded", () => {
  // Sample product data
  const products = [
    { id:1, title:"Wireless Headphones", owner:"Sony", price:120, image:"images/1.png" , desc:"Comfortable over-ear with noise cancellation."},
    { id:2, title:"Smart Watch Pro", owner:"Apple", price:350, image:"https://images.unsplash.com/photo-1523275335684-37898b6baf30?q=80&w=1200&auto=format&fit=crop&ixlib=rb-4.0.3&s=5c3a6bc136", desc:"Track fitness, heart rate and notifications."},
    { id:3, title:"Gaming Laptop 16\"", owner:"Dell", price:1200, image:"https://images.unsplash.com/photo-1517336714731-489689fd1ca8?q=80&w=1200&auto=format&fit=crop&ixlib=rb-4.0.3&s=bb7b0677", desc:"High performance RTX series for gamers."},
    { id:4, title:"Bluetooth Speaker", owner:"JBL", price:90, image:"images/2.png", desc:"Portable speaker with deep bass."},
    { id:5, title:"DSLR Camera", owner:"Canon", price:600, image:"images/3.png", desc:"Capture high quality photos and video."},
    { id:6, title:"iPhone 15", owner:"Apple", price:999, image:"images/4.png", desc:"Powerful camera, sleek design."}
  ];

  // State
  let filtered = [...products];
  let currentIndex = 0;
  let cartCount = 0;

  // Elements
  const productGrid = document.getElementById("productGrid");
  const ownerFilter = document.getElementById("ownerFilter");
  const maxPrice = document.getElementById("maxPrice");
  const searchInput = document.getElementById("searchInput");
  const applyBtn = document.getElementById("applyBtn");
  const resetBtn = document.getElementById("resetBtn");
  const cartCountEl = document.getElementById("cartCount");
  const noResults = document.getElementById("noResults");

  // Modal elements
  const modal = document.getElementById("productModal");
  const modalBackdrop = document.getElementById("modalBackdrop");
  const modalClose = document.getElementById("modalClose");
  const modalImage = document.getElementById("modalImage");
  const modalTitle = document.getElementById("modalTitle");
  const modalOwner = document.getElementById("modalOwner");
  const modalPrice = document.getElementById("modalPrice");
  const modalDesc = document.getElementById("modalDesc");
  const prevBtn = document.getElementById("prevBtn");
  const nextBtn = document.getElementById("nextBtn");
  const addCartModal = document.getElementById("addCartModal");

  // Populate owner filter options
  function populateOwners() {
    const owners = Array.from(new Set(products.map(p => p.owner)));
    owners.forEach(owner => {
      const opt = document.createElement("option");
      opt.value = owner;
      opt.textContent = owner;
      ownerFilter.appendChild(opt);
    });
  }

  // Render products grid
  function renderProducts() {
    productGrid.innerHTML = "";
    if (!filtered.length) {
      noResults.hidden = false;
      return;
    } else {
      noResults.hidden = true;
    }

    filtered.forEach((p, idx) => {
      const card = document.createElement("article");
      card.className = "product-card";
      // store index so modal navigation uses filtered array
      card.dataset.index = idx;
      card.innerHTML = `
        <img class="product-thumb" src="${p.image}" alt="${p.title}">
        <div class="product-meta">
          <div>
            <h3 class="title">${p.title}</h3>
            <p class="owner">${p.owner}</p>
          </div>
          <div class="price">$${p.price}</div>
        </div>
        <div class="card-actions">
          <button class="small-btn" data-action="view">View</button>
          <button class="small-btn primary" data-action="add">Add</button>
        </div>
      `;
      productGrid.appendChild(card);
    });
  }

  // Open modal to show product at filtered[index]
  function openModal(index) {
    currentIndex = index;
    const p = filtered[currentIndex];
    if (!p) return;
    modalImage.src = p.image;
    modalImage.alt = p.title;
    modalTitle.textContent = p.title;
    modalOwner.textContent = `Owner: ${p.owner}`;
    modalPrice.textContent = `$${p.price}`;
    modalDesc.textContent = p.desc || "";
    modal.setAttribute("aria-hidden","false");
    document.body.style.overflow = "hidden";
  }

  function closeModal() {
    modal.setAttribute("aria-hidden","true");
    document.body.style.overflow = "";
  }

  function nextProduct() {
    if (!filtered.length) return;
    currentIndex = (currentIndex + 1) % filtered.length;
    openModal(currentIndex);
  }
  function prevProductFunc() {
    if (!filtered.length) return;
    currentIndex = (currentIndex - 1 + filtered.length) % filtered.length;
    openModal(currentIndex);
  }

  // Add to cart
  function addToCart(product) {
    cartCount++;
    cartCountEl.textContent = cartCount;
    // small visual feedback
    const old = cartCountEl.animate([{ transform: 'scale(1.1)' }, { transform: 'scale(1)' }], { duration: 220 });
  }

  // Apply filters
  function applyFilters() {
    const owner = ownerFilter.value;
    const maxP = parseFloat(maxPrice.value);
    const search = searchInput.value.trim().toLowerCase();

    filtered = products.filter(p => {
      const matchesOwner = owner === "all" || p.owner === owner;
      const matchesPrice = isNaN(maxP) ? true : p.price <= maxP;
      const matchesSearch = p.title.toLowerCase().includes(search);
      return matchesOwner && matchesPrice && matchesSearch;
    });

    renderProducts();
  }

  // Reset filters
  function resetFilters() {
    ownerFilter.value = "all";
    maxPrice.value = "";
    searchInput.value = "";
    filtered = [...products];
    renderProducts();
  }

  // Event delegation for product grid buttons
  productGrid.addEventListener("click", (e) => {
    const btn = e.target.closest("button");
    if (!btn) return;
    const card = btn.closest(".product-card");
    const idx = parseInt(card?.dataset?.index ?? -1, 10);
    if (btn.dataset.action === "view") {
      openModal(idx);
    } else if (btn.dataset.action === "add") {
      const p = filtered[idx];
      addToCart(p);
      // small success animation on card
      card.animate([{ transform: 'translateY(-6px)' }, { transform: 'translateY(0)' }], { duration: 220 });
    }
  });

  // Modal controls
  modalClose?.addEventListener("click", closeModal);
  modalBackdrop?.addEventListener("click", closeModal);
  nextBtn?.addEventListener("click", nextProduct);
  prevBtn?.addEventListener("click", prevProductFunc);
  addCartModal?.addEventListener("click", () => {
    const p = filtered[currentIndex];
    addToCart(p);
  });

  // Keyboard navigation inside modal: left / right / esc
  document.addEventListener("keydown", (e) => {
    if (modal.getAttribute("aria-hidden") === "false") {
      if (e.key === "ArrowRight") nextProduct();
      else if (e.key === "ArrowLeft") prevProductFunc();
      else if (e.key === "Escape") closeModal();
    }
  });

  // apply/reset buttons
  applyBtn.addEventListener("click", applyFilters);
  resetBtn.addEventListener("click", resetFilters);

  // init
  populateOwners();
  renderProducts();
});
