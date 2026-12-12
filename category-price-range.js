/* =========================================================
   TOO GOOD BITES & GRILL - CATEGORY PRICE RANGE DISPLAY
   Shows min-max price range for each category
========================================================= */

(function() {
  'use strict';

  let attempts = 0;
  const maxAttempts = 50; // Try for up to 5 seconds

  // Wait for products to load
  function initPriceRange() {
    attempts++;

    // Check if we're on a category page
    if (document.body.dataset.page !== 'category') return;

    // Get products from global scope
    if (!window.products || !window.currentMenuCategory) {
      // Try again if not loaded yet
      if (attempts < maxAttempts) {
        setTimeout(initPriceRange, 100);
      }
      return;
    }

    const products = window.products;
    const category = window.currentMenuCategory;
    
    if (!category || !category.matches) {
      if (attempts < maxAttempts) {
        setTimeout(initPriceRange, 100);
      }
      return;
    }

    // Filter products for this category
    const categoryProducts = products.filter(category.matches);

    if (categoryProducts.length === 0) {
      // Hide the price range if no products
      const rangeElement = document.getElementById('categoryPriceRange');
      if (rangeElement) {
        rangeElement.setAttribute('hidden', 'hidden');
      }
      return;
    }

    // Calculate price range
    const prices = categoryProducts.map(p => p.price);
    const minPrice = Math.min(...prices);
    const maxPrice = Math.max(...prices);

    // Format currency
    function formatPrice(price) {
      return `GH₵ ${price.toLocaleString('en-GH', {
        minimumFractionDigits: 0,
        maximumFractionDigits: 0
      })}`;
    }

    // Update the display
    const rangeElement = document.getElementById('categoryPriceRange');
    const rangeValueElement = document.getElementById('categoryPriceRangeValue');

    if (rangeElement && rangeValueElement) {
      rangeValueElement.textContent = `${formatPrice(minPrice)} – ${formatPrice(maxPrice)}`;
      rangeElement.removeAttribute('hidden');
      console.log('Price range updated:', formatPrice(minPrice), '–', formatPrice(maxPrice));
    }
  }

  // Start when DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initPriceRange);
  } else {
    initPriceRange();
  }

  // Also listen for products loaded event
  window.addEventListener('productsLoaded', function(event) {
    console.log('Products loaded event received');
    setTimeout(initPriceRange, 100);
  });

  // And try after window load as backup
  window.addEventListener('load', function() {
    setTimeout(initPriceRange, 500);
  });
})();
