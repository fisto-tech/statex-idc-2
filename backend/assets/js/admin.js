/**
 * Statex-IDC Admin Dashboard & Media Management Controller
 */

document.addEventListener('DOMContentLoaded', () => {
  // Extract CSRF Token
  const csrfMeta = document.querySelector('meta[name="csrf-token"]');
  const CSRF_TOKEN = csrfMeta ? csrfMeta.getAttribute('content') : (sessionStorage.getItem('csrf_token') || '');

  // Application State
  const state = {
    products: [],
    categories: [],
    totalProductsCount: 0,
    currentCategory: '',
    searchQuery: '',
    currentSort: 'catalog',
    activeProductId: null,
    activeProductData: null,
    activeVideoData: null,
    videoToUpload: null,
    isVideoReplacing: false,
    pendingDirectUpload: null,
  };

  // DOM Elements - Main
  const productSearchInput = document.getElementById('productSearchInput');
  const clearSearchBtn = document.getElementById('clearSearchBtn');
  const categoryFilterSelect = document.getElementById('categoryFilterSelect');
  const categoryChipsContainer = document.getElementById('categoryChipsContainer');
  const tableScrollContainer = document.getElementById('tableScrollContainer');
  const productTable = document.getElementById('productTable');
  const productTableHead = document.getElementById('productTableHead');
  const directRowVideoInput = document.getElementById('directRowVideoInput');
  const productCardList = document.getElementById('productCardList');
  const tableLoading = document.getElementById('tableLoading');
  const emptyState = document.getElementById('emptyState');
  const displayedCount = document.getElementById('displayedCount');
  const totalProductsCount = document.getElementById('totalProductsCount');
  const refreshDataBtn = document.getElementById('refreshDataBtn');
  const logoutBtn = document.getElementById('logoutBtn');

  // Stats Elements
  const statTotalProducts = document.getElementById('statTotalProducts');
  const statTotalVideos = document.getElementById('statTotalVideos');

  // Dialog Elements
  const mediaModal = document.getElementById('mediaModal');
  const mediaModalTitle = document.getElementById('mediaModalTitle');
  const modalProductCategory = document.getElementById('modalProductCategory');
  const modalAlert = document.getElementById('modalAlert');
  const modalAlertText = document.getElementById('modalAlertText');
  const modalAlertIcon = document.getElementById('modalAlertIcon');

  // Video Slot Elements
  const videoStatusBadge = document.getElementById('videoStatusBadge');
  const videoUploadedView = document.getElementById('videoUploadedView');
  const videoEmptyView = document.getElementById('videoEmptyView');
  const slotVideoPlayer = document.getElementById('slotVideoPlayer');
  const videoOriginalName = document.getElementById('videoOriginalName');
  const videoFileSize = document.getElementById('videoFileSize');
  const videoUploadDate = document.getElementById('videoUploadDate');
  const videoDisplayTitle = document.getElementById('videoDisplayTitle');
  const downloadVideoBtn = document.getElementById('downloadVideoBtn');
  const editVideoMetaBtn = document.getElementById('editVideoMetaBtn');
  const replaceVideoBtn = document.getElementById('replaceVideoBtn');
  const deleteVideoBtn = document.getElementById('deleteVideoBtn');

  const videoDropzone = document.getElementById('videoDropzone');
  const videoFileInput = document.getElementById('videoFileInput');
  const selectedVideoInfo = document.getElementById('selectedVideoInfo');
  const selectedVideoName = document.getElementById('selectedVideoName');
  const selectedVideoSize = document.getElementById('selectedVideoSize');
  const videoTitleInput = document.getElementById('videoTitleInput');
  const videoDescInput = document.getElementById('videoDescInput');
  const videoProgressBarContainer = document.getElementById('videoProgressBarContainer');
  const videoProgressBar = document.getElementById('videoProgressBar');
  const videoProgressText = document.getElementById('videoProgressText');
  const cancelVideoSelectionBtn = document.getElementById('cancelVideoSelectionBtn');
  const startVideoUploadBtn = document.getElementById('startVideoUploadBtn');
  const videoUploadBtnText = document.getElementById('videoUploadBtnText');

  // View Modal Elements
  const viewModal = document.getElementById('viewModal');
  const viewModalTitle = document.getElementById('viewModalTitle');
  const viewProductCategory = document.getElementById('viewProductCategory');
  const viewProductDescription = document.getElementById('viewProductDescription');
  const viewVideoContainer = document.getElementById('viewVideoContainer');

  // Confirmation Modal Elements
  const confirmModal = document.getElementById('confirmModal');
  const confirmTitle = document.getElementById('confirmTitle');
  const confirmMessage = document.getElementById('confirmMessage');
  const confirmAcceptBtn = document.getElementById('confirmAcceptBtn');
  const confirmCancelBtn = document.getElementById('confirmCancelBtn');

  // Edit Metadata Modal Elements
  const editMetaModal = document.getElementById('editMetaModal');
  const editMetaForm = document.getElementById('editMetaForm');
  const editMetaMediaId = document.getElementById('editMetaMediaId');
  const editMetaMediaType = document.getElementById('editMetaMediaType');
  const editMetaTitleInput = document.getElementById('editMetaTitleInput');
  const editMetaDescInput = document.getElementById('editMetaDescInput');

  // Conditionally load popover polyfill only when native support is missing
  if (!Object.hasOwn(HTMLElement.prototype, 'popover')) {
    import('https://unpkg.com/@oddbird/popover-polyfill@latest/dist/popover.min.js').catch(() => {});
  }

  // Toast Elements & Top-Right Notification Controller
  const toastNotification = document.getElementById('toastNotification');
  const toastMessage = document.getElementById('toastMessage');
  const toastIcon = document.getElementById('toastIcon');
  const toastLiveRegion = document.getElementById('toastLiveRegion');

  let toastTimer = null;
  let isToastPaused = false;

  function hideToast() {
    if (!toastNotification) return;
    if (typeof toastNotification.hidePopover === 'function') {
      try {
        if (toastNotification.matches(':popover-open') || toastNotification.classList.contains(':popover-open')) {
          toastNotification.hidePopover();
        }
      } catch (err) {
        toastNotification.classList.remove(':popover-open');
      }
    } else {
      toastNotification.classList.remove(':popover-open');
    }
  }

  function scheduleToastDismiss() {
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      if (!isToastPaused) {
        hideToast();
      }
    }, 3500);
  }

  if (toastNotification) {
    toastNotification.addEventListener('mouseenter', () => { isToastPaused = true; });
    toastNotification.addEventListener('mouseleave', () => {
      isToastPaused = false;
      scheduleToastDismiss();
    });
    toastNotification.addEventListener('focusin', () => { isToastPaused = true; });
    toastNotification.addEventListener('focusout', (e) => {
      if (!toastNotification.contains(e.relatedTarget)) {
        isToastPaused = false;
        scheduleToastDismiss();
      }
    });
  }

  function showToast(message, type = 'success') {
    if (!toastNotification) return;
    if (toastTimer) clearTimeout(toastTimer);
    toastMessage.textContent = message;

    const baseClasses = 'statex-toast-popover items-center gap-2.5 px-4 py-3 rounded-xl border shadow-xl text-xs md:text-sm max-w-md text-white';

    if (type === 'deleted') {
      toastNotification.className = `${baseClasses} bg-[#FF4343] border-rose-700`;
      toastIcon.setAttribute('data-lucide', 'trash-2');
      toastIcon.className = 'w-4 h-4 text-white shrink-0';
    } else if (type === 'error') {
      toastNotification.className = `${baseClasses} bg-[#FF4343] border-rose-700`;
      toastIcon.setAttribute('data-lucide', 'alert-circle');
      toastIcon.className = 'w-4 h-4 text-white shrink-0';
    } else if (type === 'info') {
      toastNotification.className = `${baseClasses} bg-blue-600 border-blue-700`;
      toastIcon.setAttribute('data-lucide', 'info');
      toastIcon.className = 'w-4 h-4 text-white shrink-0';
    } else {
      toastNotification.className = `${baseClasses} bg-emerald-600 border-emerald-700`;
      toastIcon.setAttribute('data-lucide', 'check-circle-2');
      toastIcon.className = 'w-4 h-4 text-white shrink-0';
    }
    lucide.createIcons();

    if (typeof document.ariaNotify === 'function') {
      document.ariaNotify(message);
    } else if (toastLiveRegion) {
      toastLiveRegion.textContent = message;
    }

    if (typeof toastNotification.showPopover === 'function') {
      try {
        toastNotification.showPopover();
      } catch (err) {
        toastNotification.classList.add(':popover-open');
      }
    } else {
      toastNotification.classList.add(':popover-open');
    }

    scheduleToastDismiss();
  }

  // =========================================================
  // API Fetch Utilities
  // =========================================================
  async function apiRequest(url, options = {}) {
    const headers = options.headers || {};
    if (!options.isFormData) {
      headers['Content-Type'] = 'application/json';
    }
    if (CSRF_TOKEN) {
      headers['X-CSRF-TOKEN'] = CSRF_TOKEN;
    }

    try {
      const response = await fetch(url, {
        ...options,
        headers,
        credentials: 'same-origin'
      });

      if (response.status === 401) {
        window.location.href = 'login.html';
        return { success: false, message: 'Session expired' };
      }

      return await response.json();
    } catch (err) {
      console.error('API Error:', err);
      return { success: false, message: 'Server connection error.' };
    }
  }

  // =========================================================
  // Load Stats
  // =========================================================
  async function loadStats() {
    const res = await apiRequest('api/get-stats.php');
    if (res.success && res.stats) {
      statTotalProducts.textContent = res.stats.total_products;
      state.totalProductsCount = parseInt(res.stats.total_products, 10) || 0;
      statTotalVideos.textContent = res.stats.total_videos;
      updateAllCountBadge();
    }
  }

  // Update All Count Chip dynamically
  function updateAllCountBadge() {
    const el = document.getElementById('allCount');
    if (el) {
      el.textContent = state.totalProductsCount || (state.products ? state.products.length : 0);
    }
  }

  // =========================================================
  // Load Categories
  // =========================================================
  async function loadCategories() {
    const res = await apiRequest('api/get-categories.php');
    if (res.success && res.categories) {
      state.categories = res.categories;

      // Populate filter dropdown
      categoryFilterSelect.innerHTML = '<option value="">All Categories</option>';

      res.categories.forEach(cat => {
        // Filter option
        const opt = document.createElement('option');
        opt.value = cat.id;
        opt.textContent = `${cat.category_name} (${cat.product_count})`;
        categoryFilterSelect.appendChild(opt);
      });

      // Populate category quick chips
      renderCategoryChips();
    }
  }

  function renderCategoryChips() {
    if (!categoryChipsContainer) return;
    const totalCount = state.totalProductsCount || (state.products ? state.products.length : 0);
    // Keep the "All" chip
    categoryChipsContainer.innerHTML = `
      <button type="button" class="category-chip px-2.5 py-1 rounded-md text-[11px] font-semibold ${!state.currentCategory ? 'bg-[#00bcba] text-white border border-[#00bcba] shadow-xs' : 'bg-white text-[#1E293B] border border-[#E2E8F0] hover:bg-[#FAF7F2]'} transition-colors cursor-pointer" data-category-id="">
        All (<span id="allCount">${totalCount}</span>)
      </button>
    `;

    state.categories.forEach(cat => {
      const isSelected = String(state.currentCategory) === String(cat.id);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `category-chip px-2.5 py-1 rounded-md text-[11px] font-semibold ${isSelected ? 'bg-[#00bcba] text-white border border-[#00bcba] shadow-xs' : 'bg-white text-[#1E293B] border border-[#E2E8F0] hover:bg-[#FAF7F2]'} transition-colors cursor-pointer`;
      btn.dataset.categoryId = cat.id;
      btn.innerHTML = `${cat.category_name} (${cat.product_count})`;
      categoryChipsContainer.appendChild(btn);
    });

    // Add click listeners to chips
    categoryChipsContainer.querySelectorAll('.category-chip').forEach(chip => {
      chip.addEventListener('click', () => {
        state.currentCategory = chip.dataset.categoryId || '';
        categoryFilterSelect.value = state.currentCategory;
        renderCategoryChips();
        loadProducts();
      });
    });
  }

  // =========================================================
  // Load Products
  // =========================================================
  async function loadProducts() {
    tableLoading.classList.remove('hidden');

    const params = new URLSearchParams();
    if (state.currentCategory) params.append('category_id', state.currentCategory);
    if (state.searchQuery) params.append('search', state.searchQuery);
    if (state.currentSort) params.append('sort', state.currentSort);

    const res = await apiRequest(`api/get-products.php?${params.toString()}`);
    tableLoading.classList.add('hidden');

    if (res.success && res.products) {
      state.products = res.products;
      if (res.total !== undefined && !state.currentCategory && !state.searchQuery) {
        state.totalProductsCount = res.total;
      }
      renderProductsList(res.products);
      updateAllCountBadge();
      totalProductsCount.textContent = state.totalProductsCount || res.total || res.products.length;
      displayedCount.textContent = res.products.length;
    } else {
      showToast(res.message || 'Failed to load products', 'error');
    }
  }

  // =========================================================
  // Sync sticky category header top offset with thead height
  // =========================================================
  function syncStickyHeaderOffset() {
    if (tableScrollContainer && productTableHead) {
      const h = productTableHead.getBoundingClientRect().height;
      if (h > 0) {
        tableScrollContainer.style.setProperty('--thead-h', `${Math.round(h)}px`);
      }
    }
  }

  if (typeof ResizeObserver !== 'undefined' && productTableHead) {
    new ResizeObserver(syncStickyHeaderOffset).observe(productTableHead);
  }
  window.addEventListener('resize', syncStickyHeaderOffset);

  // =========================================================
  // Render Products Grouped by Category (Sticky Category Rows)
  // =========================================================
  function renderProductsList(products) {
    if (productTable) {
      productTable.querySelectorAll('tbody.category-group').forEach(tb => tb.remove());
    }
    productCardList.innerHTML = '';

    if (!products || products.length === 0) {
      emptyState.classList.remove('hidden');
      return;
    }
    emptyState.classList.add('hidden');

    // Group products by category preserving server order
    const categoryGroups = [];
    const groupMap = new Map();
    products.forEach(p => {
      const catKey = String(p.category_id || p.category_name);
      if (!groupMap.has(catKey)) {
        const group = {
          category_id: p.category_id,
          category_name: p.category_name,
          items: []
        };
        groupMap.set(catKey, group);
        categoryGroups.push(group);
      }
      groupMap.get(catKey).items.push(p);
    });

    categoryGroups.forEach((group, catIdx) => {
      const catNumber = catIdx + 1;

      // 1. Desktop Table: one <tbody> per category so category header sticks per group
      const tbody = document.createElement('tbody');
      tbody.className = 'category-group font-normal';

      const catRow = document.createElement('tr');
      catRow.className = 'category-sticky-row';
      catRow.innerHTML = `
        <th scope="colgroup" colspan="4" class="category-sticky-cell text-left px-4 py-2 text-xs font-bold text-[#172554] bg-[#e5e5e7]">
          ${catNumber}. ${escapeHtml(group.category_name)}
        </th>
      `;
      tbody.appendChild(catRow);

      // Mobile sticky category group container
      const mobileGroup = document.createElement('div');
      mobileGroup.className = 'space-y-2';
      const mobileCatHeader = document.createElement('div');
      mobileCatHeader.className = 'mobile-category-sticky px-3 py-2 rounded-lg text-xs font-bold text-[#172554] bg-[#e5e5e7]';
      mobileCatHeader.textContent = `${catNumber}. ${group.category_name}`;
      mobileGroup.appendChild(mobileCatHeader);

      group.items.forEach((p, itemIdx) => {
        const hasVideo = p.has_video == 1;
        const itemNumber = itemIdx + 1;

        const previewBtnHtml = hasVideo
          ? `<button type="button" class="table-action-btn action-preview-btn inline-flex items-center justify-center gap-1.5 px-3 py-1 rounded-md text-xs font-semibold bg-[#172554] hover:bg-[#0f172a] text-white transition-colors cursor-pointer shadow-xs" data-product-id="${p.id}" title="Preview Video">
               <i data-lucide="play" class="w-3.5 h-3.5"></i>
               <span>Preview</span>
             </button>`
          : `<span class="text-xs font-medium text-[#64748B]">—</span>`;

        const uploadReplaceBtnHtml = hasVideo
          ? `<button type="button" class="table-action-btn action-replace-row-btn inline-flex items-center justify-center gap-1.5 px-3 py-1 rounded-md text-xs font-semibold bg-[#FF6B35]/15 hover:bg-[#FF6B35] text-[#C2410C] hover:text-white border border-[#FF6B35]/40 transition-colors cursor-pointer" data-product-id="${p.id}" title="Replace Video">
               <i data-lucide="refresh-cw" class="w-3.5 h-3.5"></i>
               <span>Replace</span>
             </button>`
          : `<button type="button" class="table-action-btn action-upload-row-btn inline-flex items-center justify-center gap-1.5 px-3 py-1 rounded-md text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white transition-colors cursor-pointer shadow-xs" data-product-id="${p.id}" title="Upload Video">
               <i data-lucide="upload" class="w-3.5 h-3.5"></i>
               <span>Upload</span>
             </button>`;

        const deleteBtnHtml = hasVideo
          ? `<button type="button" class="table-delete-btn action-delete-video-row-btn inline-flex items-center justify-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold bg-[#FF4343]/10 hover:bg-[#FF4343] text-[#DC2626] hover:text-white border border-[#FF4343]/40 transition-colors cursor-pointer" data-product-id="${p.id}" data-media-id="${p.video_id}" title="Delete Video">
               <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
               <span>Delete</span>
             </button>`
          : `<span class="text-xs font-medium text-[#64748B]">—</span>`;

        // Desktop row (exact column order: Product Name | Preview | Upload/Replace | Delete)
        const tr = document.createElement('tr');
        tr.className = 'product-row transition-colors';
        tr.innerHTML = `
          <td class="table-td py-2.5 px-3 md:px-4">
            <div class="table-product-name font-medium text-xs md:text-sm text-[#0F172A] leading-tight">
              <span class="text-[#475569] font-semibold mr-1.5">${itemNumber}.</span>${escapeHtml(p.product_name)}
            </div>
          </td>
          <td class="table-td py-2.5 px-3 text-center">${previewBtnHtml}</td>
          <td class="table-td py-2.5 px-3 text-center">${uploadReplaceBtnHtml}</td>
          <td class="table-td py-2.5 px-3 text-center">${deleteBtnHtml}</td>
        `;
        tbody.appendChild(tr);

        // Mobile card
        const card = document.createElement('div');
        card.className = 'bg-white p-3.5 rounded-xl border border-[#CBD5E1] space-y-2.5 shadow-xs';
        card.innerHTML = `
          <div>
            <h4 class="text-sm font-semibold text-[#0F172A] leading-snug"><span class="text-[#475569] font-semibold mr-1.5">${itemNumber}.</span>${escapeHtml(p.product_name)}</h4>
          </div>
          <div class="grid grid-cols-3 gap-2 pt-2 border-t border-[#E2E8F0] text-xs">
            <div class="flex justify-center">${hasVideo ? previewBtnHtml : '<span class="py-1 text-xs text-[#64748B]">No Video</span>'}</div>
            <div class="flex justify-center">${uploadReplaceBtnHtml}</div>
            <div class="flex justify-center">${hasVideo ? deleteBtnHtml : '<span class="py-1 text-xs text-[#64748B]">—</span>'}</div>
          </div>
        `;
        mobileGroup.appendChild(card);
      });

      if (productTable) {
        productTable.appendChild(tbody);
      }
      productCardList.appendChild(mobileGroup);
    });

    lucide.createIcons();
    syncStickyHeaderOffset();
    attachProductActionListeners();
  }

  function attachProductActionListeners() {
    // Preview Video Button
    document.querySelectorAll('.action-preview-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = parseInt(btn.dataset.productId, 10);
        openViewModal(id);
      });
    });

    // Direct Upload Video Button
    document.querySelectorAll('.action-upload-row-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = parseInt(btn.dataset.productId, 10);
        triggerDirectRowUpload(id, false, btn);
      });
    });

    // Direct Replace Video Button
    document.querySelectorAll('.action-replace-row-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = parseInt(btn.dataset.productId, 10);
        const prod = state.products.find(item => item.id == id);
        promptConfirm(
          'Replace Video',
          `Select a new video to replace the existing video for "${prod ? prod.product_name : 'this product'}".`,
          () => {
            triggerDirectRowUpload(id, true, btn);
          },
          'Select Video',
          false,
          'refresh-cw'
        );
      });
    });

    // Direct Delete Video Button
    document.querySelectorAll('.action-delete-video-row-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const productId = parseInt(btn.dataset.productId, 10);
        const mediaId = parseInt(btn.dataset.mediaId, 10);
        const prod = state.products.find(item => item.id == productId);
        promptConfirm(
          'Delete Video',
          `Are you sure you want to permanently delete the uploaded video for "${prod ? prod.product_name : 'this product'}"?`,
          async () => {
            const res = await apiRequest('api/delete-media.php', {
              method: 'POST',
              body: JSON.stringify({ media_id: mediaId, product_id: productId, media_type: 'video' })
            });
            if (res.success) {
              showToast(res.message, 'deleted');
              loadProducts();
              loadStats();
            } else {
              showToast(res.message || 'Failed to delete video', 'error');
            }
          }
        );
      });
    });
  }

  function triggerDirectRowUpload(productId, isReplace, buttonEl) {
    if (!directRowVideoInput) return;
    state.pendingDirectUpload = { productId, isReplace, buttonEl };
    directRowVideoInput.value = '';
    directRowVideoInput.click();
  }

  if (directRowVideoInput) {
    directRowVideoInput.addEventListener('change', () => {
      if (!directRowVideoInput.files || !directRowVideoInput.files[0] || !state.pendingDirectUpload) return;
      const file = directRowVideoInput.files[0];
      const ext = file.name.split('.').pop().toLowerCase();
      if (!['mp4', 'webm', 'mov'].includes(ext)) {
        showToast('Please select a valid video file (MP4, WebM, MOV)', 'error');
        state.pendingDirectUpload = null;
        return;
      }

      const { productId, isReplace, buttonEl } = state.pendingDirectUpload;
      state.pendingDirectUpload = null;

      const prod = state.products.find(item => item.id == productId);
      const productTitle = prod ? prod.product_name : '';

      const formData = new FormData();
      formData.append('product_id', productId);
      formData.append('media_type', 'video');
      formData.append('media_file', file);
      formData.append('title', productTitle);
      if (isReplace) formData.append('replace', '1');

      const originalHtml = buttonEl ? buttonEl.innerHTML : '';
      const originalClassName = buttonEl ? buttonEl.className : '';
      if (buttonEl) {
        buttonEl.disabled = true;
        buttonEl.className = 'table-action-btn inline-flex items-center justify-center gap-1.5 px-3 py-1 rounded-md text-xs font-semibold bg-blue-600 text-white border border-blue-600 cursor-wait';
        buttonEl.innerHTML = '<span>0%</span>';
      }

      const xhr = new XMLHttpRequest();
      xhr.open('POST', 'api/upload-media.php');
      if (CSRF_TOKEN) {
        xhr.setRequestHeader('X-CSRF-TOKEN', CSRF_TOKEN);
      }

      if (buttonEl) {
        buttonEl.innerHTML = '<span>Validating...</span>';
      }

      let cloudStageTimer = null;
      const cloudStages = ['Uploading to cloud...', 'Processing video...', 'Saving...'];
      let cloudStageIdx = 0;

      xhr.upload.onprogress = (e) => {
        if (e.lengthComputable && buttonEl) {
          const percent = Math.round((e.loaded / e.total) * 100);
          if (percent < 100) {
            buttonEl.innerHTML = `<span>${percent}%</span>`;
          } else if (!cloudStageTimer) {
            buttonEl.innerHTML = `<span>${cloudStages[0]}</span>`;
            cloudStageTimer = setInterval(() => {
              cloudStageIdx = (cloudStageIdx + 1) % cloudStages.length;
              buttonEl.innerHTML = `<span>${cloudStages[cloudStageIdx]}</span>`;
            }, 1800);
          }
        }
      };

      xhr.onload = () => {
        if (cloudStageTimer) {
          clearInterval(cloudStageTimer);
          cloudStageTimer = null;
        }
        let res;
        try {
          res = JSON.parse(xhr.responseText);
        } catch (err) {
          res = { success: false, message: 'Server returned unexpected response.' };
        }
        if (xhr.status === 200 && res.success) {
          showToast(res.message, 'success');
          loadProducts();
          loadStats();
        } else {
          if (buttonEl) {
            buttonEl.disabled = false;
            buttonEl.className = originalClassName;
            buttonEl.innerHTML = originalHtml;
          }
          showToast(res.message || 'Upload failed', 'error');
        }
      };

      xhr.onerror = () => {
        if (buttonEl) {
          buttonEl.disabled = false;
          buttonEl.className = originalClassName;
          buttonEl.innerHTML = originalHtml;
        }
        showToast('Network error during upload.', 'error');
      };

      xhr.send(formData);
    });
  }

  // =========================================================
  // Media Management Modal (Strictly 1 Video Slot)
  // =========================================================
  async function openMediaModal(productId) {
    state.activeProductId = productId;
    state.videoToUpload = null;
    state.isVideoReplacing = false;
    resetUploadForms();

    modalAlert.classList.add('hidden');
    mediaModalTitle.textContent = 'Loading Product Details...';
    modalProductCategory.textContent = 'Loading...';

    mediaModal.showModal();
    lucide.createIcons();

    const res = await apiRequest(`api/get-media.php?product_id=${productId}`);
    if (res.success) {
      state.activeProductData = res.product;
      state.activeVideoData = res.video;

      mediaModalTitle.textContent = res.product.product_name;
      modalProductCategory.textContent = res.product.category_name;

      renderVideoSlot(res.video);
    } else {
      showToast(res.message || 'Error loading media', 'error');
      mediaModal.close();
    }
  }

  // Render Video Slot State
  function renderVideoSlot(video) {
    if (video) {
      // Slot Filled
      videoStatusBadge.className = 'px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-200';
      videoStatusBadge.textContent = 'Uploaded';

      videoUploadedView.classList.remove('hidden');
      videoEmptyView.classList.add('hidden');

      // Update Player (cache-bust on replace)
      const videoUrl = `${video.file_path}?v=${encodeURIComponent(video.updated_at || Date.now())}`;
      slotVideoPlayer.src = videoUrl;
      slotVideoPlayer.load();

      // Meta
      videoOriginalName.textContent = video.original_name;
      videoFileSize.textContent = video.file_size_formatted;
      videoUploadDate.textContent = new Date(video.uploaded_at).toLocaleDateString();
      videoDisplayTitle.textContent = video.title || '(No Title Set)';

      // Action links
      downloadVideoBtn.href = video.file_path;
      downloadVideoBtn.setAttribute('download', video.original_name);
    } else {
      // Slot Empty
      videoStatusBadge.className = 'px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#FAF7F2] text-[#64748B] border border-[#E2E8F0]';
      videoStatusBadge.textContent = 'Not Uploaded';

      videoUploadedView.classList.add('hidden');
      videoEmptyView.classList.remove('hidden');
      slotVideoPlayer.pause();
      slotVideoPlayer.src = '';
    }
    lucide.createIcons();
  }

  function resetUploadForms() {
    // Reset video form
    videoFileInput.value = '';
    selectedVideoInfo.classList.add('hidden');
    videoDropzone.classList.remove('hidden');
    videoProgressBarContainer.classList.add('hidden');
    videoProgressBar.style.width = '0%';
    videoTitleInput.value = '';
    videoDescInput.value = '';
    startVideoUploadBtn.disabled = false;
    videoUploadBtnText.textContent = 'Upload Video';
  }

  // =========================================================
  // Drag and Drop & File Selection Handlers
  // =========================================================
  // Video Drag and Drop
  videoDropzone.addEventListener('click', () => videoFileInput.click());
  videoDropzone.addEventListener('dragover', (e) => {
    e.preventDefault();
    videoDropzone.classList.add('dropzone-active');
  });
  videoDropzone.addEventListener('dragleave', () => videoDropzone.classList.remove('dropzone-active'));
  videoDropzone.addEventListener('drop', (e) => {
    e.preventDefault();
    videoDropzone.classList.remove('dropzone-active');
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleVideoSelected(e.dataTransfer.files[0]);
    }
  });
  videoFileInput.addEventListener('change', () => {
    if (videoFileInput.files && videoFileInput.files[0]) {
      handleVideoSelected(videoFileInput.files[0]);
    }
  });

  function handleVideoSelected(file) {
    const ext = file.name.split('.').pop().toLowerCase();
    if (!['mp4', 'webm', 'mov'].includes(ext)) {
      showToast('Please select a valid video file (MP4, WebM, MOV)', 'error');
      return;
    }
    state.videoToUpload = file;
    selectedVideoName.textContent = file.name;
    selectedVideoSize.textContent = formatBytes(file.size);
    videoTitleInput.value = file.name.substring(0, file.name.lastIndexOf('.')) || file.name;

    videoDropzone.classList.add('hidden');
    selectedVideoInfo.classList.remove('hidden');
    videoUploadBtnText.textContent = state.isVideoReplacing ? 'Replace Video File' : 'Upload Video';
  }

  cancelVideoSelectionBtn.addEventListener('click', () => {
    state.videoToUpload = null;
    state.isVideoReplacing = false;
    selectedVideoInfo.classList.add('hidden');
    videoDropzone.classList.remove('hidden');
    videoFileInput.value = '';
  });

  // =========================================================
  // Upload Processing (Progress Bar + XMLHttpRequest)
  // =========================================================
  startVideoUploadBtn.addEventListener('click', () => {
    if (!state.videoToUpload) return;
    executeUpload('video', state.videoToUpload, videoTitleInput.value, videoDescInput.value, state.isVideoReplacing);
  });

  function executeUpload(mediaType, file, title, description, isReplace) {
    const progressBar = videoProgressBar;
    const progressText = videoProgressText;
    const progressContainer = videoProgressBarContainer;
    const submitBtn = startVideoUploadBtn;

    const formData = new FormData();
    formData.append('product_id', state.activeProductId);
    formData.append('media_type', mediaType);
    formData.append('media_file', file);
    formData.append('title', title);
    formData.append('description', description);
    if (isReplace) formData.append('replace', '1');

    progressContainer.classList.remove('hidden');
    submitBtn.disabled = true;

    const xhr = new XMLHttpRequest();
    xhr.open('POST', 'api/upload-media.php');

    if (CSRF_TOKEN) {
      xhr.setRequestHeader('X-CSRF-TOKEN', CSRF_TOKEN);
    }

    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) {
        const percent = Math.round((e.loaded / e.total) * 100);
        progressBar.style.width = percent + '%';
        progressText.textContent = percent >= 100
          ? 'Uploading to cloud... Please wait.'
          : `Uploading ${percent}% (${formatBytes(e.loaded)} / ${formatBytes(e.total)})`;
      }
    };

    xhr.onload = () => {
      submitBtn.disabled = false;
      let res;
      try {
        res = JSON.parse(xhr.responseText);
      } catch (err) {
        res = { success: false, message: 'Server returned unexpected response.' };
      }

      if (xhr.status === 200 && res.success) {
        showToast(res.message, 'success');
        state.videoToUpload = null;
        state.isVideoReplacing = false;
        state.activeVideoData = res.media;
        renderVideoSlot(res.media);
        resetUploadForms();
        loadProducts();
        loadStats();
      } else {
        showToast(res.message || 'Upload failed', 'error');
        progressBar.style.width = '0%';
        progressContainer.classList.add('hidden');
      }
    };

    xhr.onerror = () => {
      submitBtn.disabled = false;
      showToast('Network error during upload.', 'error');
      progressContainer.classList.add('hidden');
    };

    xhr.send(formData);
  }

  // =========================================================
  // Media Actions: Replace & Delete
  // =========================================================
  // Replace Video Action
  replaceVideoBtn.addEventListener('click', () => {
    promptConfirm(
      'Replace Video',
      'Uploading a new video will permanently overwrite and delete the existing video file on the server. Do you want to select a replacement video?',
      () => {
        state.isVideoReplacing = true;
        videoUploadedView.classList.add('hidden');
        videoEmptyView.classList.remove('hidden');
        videoFileInput.click();
      }
    );
  });

  // Delete Video Action
  deleteVideoBtn.addEventListener('click', () => {
    if (!state.activeVideoData) return;
    promptConfirm(
      'Delete Video',
      'Are you sure you want to permanently delete this video? This will remove the file from the server storage.',
      async () => {
        const res = await apiRequest('api/delete-media.php', {
          method: 'POST',
          body: JSON.stringify({ media_id: state.activeVideoData.id })
        });
        if (res.success) {
          showToast(res.message, 'deleted');
          state.activeVideoData = null;
          renderVideoSlot(null);
          loadProducts();
          loadStats();
        } else {
          showToast(res.message || 'Failed to delete video', 'error');
        }
      }
    );
  });

  // Edit Video Metadata
  editVideoMetaBtn.addEventListener('click', () => {
    if (!state.activeVideoData) return;
    editMetaMediaId.value = state.activeVideoData.id;
    editMetaMediaType.value = 'video';
    editMetaTitleInput.value = state.activeVideoData.title || '';
    if (editMetaDescInput) editMetaDescInput.value = state.activeVideoData.description || '';
    editMetaModal.showModal();
  });

  editMetaForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const mediaId = editMetaMediaId.value;
    const title = editMetaTitleInput.value.trim();
    const description = editMetaDescInput ? editMetaDescInput.value.trim() : '';

    const res = await apiRequest('api/update-media.php', {
      method: 'POST',
      body: JSON.stringify({ media_id: mediaId, title, description })
    });

    if (res.success) {
      showToast(res.message, 'success');
      editMetaModal.close();
      if (state.activeVideoData) {
        state.activeVideoData.title = title;
        state.activeVideoData.description = description;
        videoDisplayTitle.textContent = title || '(No Title Set)';
      }
      loadProducts();
    } else {
      showToast(res.message || 'Failed to update metadata', 'error');
    }
  });

  // =========================================================
  // Quick View Modal
  // =========================================================
  async function openViewModal(productId) {
    const res = await apiRequest(`api/get-media.php?product_id=${productId}`);
    if (!res.success) {
      showToast('Error loading product details', 'error');
      return;
    }

    const prod = res.product;
    viewModalTitle.textContent = prod.product_name;
    viewProductCategory.textContent = prod.category_name;

    if (prod.description) {
      viewProductDescription.textContent = prod.description;
      viewProductDescription.classList.remove('hidden');
    } else {
      viewProductDescription.classList.add('hidden');
    }

    // Video Container (cache-bust on replace, edge-to-edge full video)
    if (res.video) {
      const videoUrl = `${res.video.file_path}?v=${encodeURIComponent(res.video.updated_at || Date.now())}`;
      viewVideoContainer.innerHTML = `
        <video controls autoplay playsinline class="w-full h-auto max-h-[78dvh] object-contain block">
          <source src="${videoUrl}" type="video/mp4">
        </video>
      `;
    } else {
      viewVideoContainer.innerHTML = `
        <div class="text-center py-12 px-4">
          <i data-lucide="video-off" class="w-8 h-8 text-stone-500 mx-auto mb-1"></i>
          <span class="text-xs text-stone-400">No video uploaded</span>
        </div>
      `;
    }

    viewModal.showModal();
    lucide.createIcons();
  }

  if (viewModal) {
    viewModal.addEventListener('close', () => {
      const v = viewVideoContainer.querySelector('video');
      if (v) {
        v.pause();
        v.src = '';
      }
    });
  }

  // =========================================================
  // Confirmation Dialog Utility
  // =========================================================
  let confirmCallback = null;
  function promptConfirm(title, message, onConfirm, btnText = 'Confirm', isDanger = true, iconName = 'alert-triangle') {
    confirmTitle.textContent = title;
    confirmMessage.textContent = message;
    confirmCallback = onConfirm;
    confirmAcceptBtn.textContent = btnText;

    const confirmIconContainer = document.getElementById('confirmIconContainer');
    const confirmIcon = document.getElementById('confirmIcon');

    if (iconName === 'log-out') {
      confirmIcon.setAttribute('data-lucide', 'log-out');
      confirmIconContainer.className = 'confirm-modal-icon w-12 h-12 md:w-14 md:h-14 rounded-2xl bg-[#FF4343]/10 text-[#FF4343] border border-[#FF4343]/20 flex items-center justify-center mb-3.5 shadow-inner shrink-0';
      confirmAcceptBtn.className = 'confirm-modal-btn flex-1 py-2.5 px-4 rounded-xl text-xs md:text-sm font-semibold bg-[#FF4343] hover:bg-[#e03838] text-white transition-colors cursor-pointer shadow-md shadow-[#FF4343]/20';
    } else {
      confirmIcon.setAttribute('data-lucide', iconName);
      confirmIconContainer.className = isDanger
        ? 'confirm-modal-icon w-12 h-12 md:w-14 md:h-14 rounded-2xl bg-[#FF4343]/10 text-[#FF4343] border border-[#FF4343]/20 flex items-center justify-center mb-3.5 shadow-inner shrink-0'
        : 'confirm-modal-icon w-12 h-12 md:w-14 md:h-14 rounded-2xl bg-[#00bcba]/10 text-[#00bcba] border border-[#00bcba]/20 flex items-center justify-center mb-3.5 shadow-inner shrink-0';
      confirmAcceptBtn.className = isDanger 
        ? 'confirm-modal-btn flex-1 py-2.5 px-4 rounded-xl text-xs md:text-sm font-semibold bg-[#FF4343] hover:bg-[#e03838] text-white transition-colors cursor-pointer shadow-md shadow-[#FF4343]/20'
        : 'confirm-modal-btn flex-1 py-2.5 px-4 rounded-xl text-xs md:text-sm font-semibold bg-[#00bcba] hover:bg-[#00a3a1] text-white transition-colors cursor-pointer shadow-md shadow-[#00bcba]/20';
    }

    lucide.createIcons();
    confirmModal.showModal();
  }

  confirmAcceptBtn.addEventListener('click', () => {
    confirmModal.close();
    if (confirmCallback) {
      confirmCallback();
      confirmCallback = null;
    }
  });

  // =========================================================
  // Search, Filter & Sort Handlers
  // =========================================================
  let searchDebounceTimer = null;
  productSearchInput.addEventListener('input', () => {
    clearTimeout(searchDebounceTimer);
    const val = productSearchInput.value.trim();
    clearSearchBtn.classList.toggle('hidden', val.length === 0);

    searchDebounceTimer = setTimeout(() => {
      state.searchQuery = val;
      loadProducts();
    }, 250);
  });

  clearSearchBtn.addEventListener('click', () => {
    productSearchInput.value = '';
    clearSearchBtn.classList.add('hidden');
    state.searchQuery = '';
    loadProducts();
  });

  categoryFilterSelect.addEventListener('change', () => {
    state.currentCategory = categoryFilterSelect.value;
    renderCategoryChips();
    loadProducts();
  });

  refreshDataBtn.addEventListener('click', () => {
    refreshDataBtn.classList.add('animate-pulse');
    Promise.all([loadStats(), loadCategories(), loadProducts()]).then(() => {
      refreshDataBtn.classList.remove('animate-pulse');
      showToast('Data refreshed successfully');
    });
  });

  // Logout Action
  logoutBtn.addEventListener('click', () => {
    promptConfirm(
      'Confirm Logout',
      'Are you sure you want to end your session and logout from the Statex Admin Portal?',
      () => {
        window.location.href = 'logout.php';
      },
      'Logout',
      true,
      'log-out'
    );
  });

  // Helper: Escape HTML
  function escapeHtml(text) {
    if (!text) return '';
    return String(text)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  // Helper: Format Bytes
  function formatBytes(bytes) {
    if (!bytes || bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }

  // =========================================================
  // Initial Boot
  // =========================================================
  lucide.createIcons();
  loadStats();
  loadCategories();
  loadProducts();
});

