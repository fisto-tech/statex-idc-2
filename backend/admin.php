<?php
/**
 * Statex-IDC Admin Dashboard
 * Protected Admin Portal
 */
require_once __DIR__ . '/config/database.php';

// Enforce server-side authentication
requireAuth(false);

// Cache prevention headers
header("Cache-Control: no-cache, no-store, must-revalidate");
header("Pragma: no-cache");
header("Expires: 0");

$csrfToken = getCsrfToken();
$adminUser = $_SESSION['admin_user'] ?? 'admin';
?>
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="csrf-token" content="<?php echo htmlspecialchars($csrfToken); ?>">
  <title>Admin Dashboard - Statex Media Management</title>
  <link rel="icon" href="assets/statex-logo.png">
  <!-- Tailwind CSS -->
  <script src="https://cdn.tailwindcss.com"></script>
  <script>
    tailwind.config = {
      theme: {
        extend: {
          colors: {
            brand: {
              cyan: '#00bcba',
              DEFAULT: '#00bcba',
              hover: '#00a3a1',
              light: '#E6F8F8',
            },
            ink: {
              dark: '#172554',
              slate: '#1E293B',
              muted: '#64748B',
            },
            surface: {
              light: '#FAF7F2',
              DEFAULT: '#FAF7F2',
              white: '#FFFFFF',
            },
            accent: {
              orange: '#FF6B35',
              coral: '#FF4343',
              gold: '#FFB000',
            },
            gold: {
              DEFAULT: '#00bcba',
              dark: '#172554',
              light: '#00bcba',
              50: '#FAF7F2',
              100: '#E6F8F8',
              500: '#00bcba',
              600: '#00a3a1',
              700: '#172554',
            },
            theme: {
              bg: '#FFFFFF',
              secondary: '#FAF7F2',
              text: '#172554',
              body: '#1E293B',
              muted: '#64748B',
              border: '#E2E8F0'
            }
          }
        }
      }
    }
  </script>
  
  <!-- Lucide Icons -->
  <script src="https://unpkg.com/lucide@latest"></script>
  
  <!-- Custom Styling & VW Desktop Sizing -->
  <link rel="stylesheet" href="assets/css/style.css">
</head>
<body class="h-screen max-h-screen bg-[#F1F5F9] text-[#1E293B] flex flex-col overflow-hidden antialiased">

  <!-- ========================================================= -->
  <!-- Top Navigation Header -->
  <!-- ========================================================= -->
  <header id="adminHeader" class="bg-white border-b border-[#E2E8F0] shrink-0 z-30 shadow-xs">
    <div class="w-full pl-4 sm:pl-6 pr-0 h-13 md:h-14 flex items-center justify-between">
      
      <!-- Brand & Title -->
      <div class="flex items-center gap-2.5 md:gap-3">
        <img src="assets/statex-logo.png" alt="STATEX IDC" class="header-logo-img h-8 md:h-9 w-auto object-contain shrink-0">
        <div class="flex items-center gap-2">
          <h1 class="header-title text-base md:text-lg font-extrabold golden-heading leading-tight">STATEX IDC</h1>
          <span class="header-badge hidden sm:inline-block px-1.5 py-0.5 text-[9px] uppercase font-bold tracking-wider rounded bg-[#00bcba]/10 text-[#008f8e] border border-[#00bcba]/30">
            Admin Portal
          </span>
        </div>
      </div>

      <!-- Right Side: Flush Top-Right Logout Button -->
      <div class="flex items-stretch h-full">
        <button 
          type="button" 
          id="logoutBtn"
          class="header-btn inline-flex items-center justify-center gap-1.5 px-4 sm:px-5 h-full rounded-none text-xs font-semibold text-slate-600 hover:text-[#FF4343] hover:bg-[#FF4343]/10 border-l border-[#E2E8F0] transition-colors cursor-pointer"
          title="Logout from portal"
        >
          <i data-lucide="log-out" class="w-3.5 h-3.5 text-slate-500"></i>
          <span class="hidden sm:inline">Logout</span>
        </button>
      </div>

    </div>
  </header>

  <!-- ========================================================= -->
  <!-- Main Container -->
  <!-- ========================================================= -->
  <main id="adminMain" class="flex-1 flex flex-col min-h-0 w-full max-w-7xl mx-auto px-4 sm:px-6 py-2 md:py-2.5 overflow-hidden">

    <!-- Page Title & Quick Actions Bar -->
    <div class="overview-bar shrink-0 flex items-center justify-between gap-3 mb-2 md:mb-2.5">
      <div class="flex items-baseline gap-2.5">
        <h2 class="overview-title text-base md:text-lg font-bold golden-heading">Dashboard Overview</h2>
      </div>
      <div class="flex items-center gap-2">
        <button 
          type="button" 
          id="refreshDataBtn" 
          class="overview-refresh-btn inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-white hover:bg-slate-50 text-slate-700 border border-[#E2E8F0] shadow-xs transition-colors cursor-pointer"
          title="Refresh products & stats"
        >
          <i data-lucide="refresh-cw" class="w-3.5 h-3.5 text-[#00bcba]"></i>
          <span>Refresh</span>
        </button>
      </div>
    </div>

    <!-- ========================================================= -->
    <!-- Summary Stats Cards (Section 3) -->
    <!-- ========================================================= -->
    <div class="stats-grid shrink-0 grid grid-cols-1 sm:grid-cols-2 gap-2 md:gap-3 mb-2.5">
      
      <!-- Card 1: Total Products -->
      <div class="stat-card-item bg-white border border-[#E2E8F0] rounded-xl px-3 py-2.5 shadow-xs hover:border-[#00bcba]/50 transition-all flex items-center justify-between gap-2 min-w-0">
        <div class="stat-card-content flex items-center gap-2.5 min-w-0">
          <span class="stat-card-label text-xs sm:text-sm font-semibold text-[#64748B] leading-tight truncate">Total Products</span>
          <span id="statTotalProducts" class="stat-card-num text-lg md:text-xl font-extrabold text-[#172554] leading-none shrink-0">--</span>
        </div>
        <div class="stat-card-icon-box w-7 h-7 md:w-8 md:h-8 rounded-lg bg-[#00bcba]/10 text-[#00bcba] flex items-center justify-center shrink-0">
          <i data-lucide="package" class="w-4 h-4"></i>
        </div>
      </div>

      <!-- Card 2: Total Uploaded Videos -->
      <div class="stat-card-item bg-white border border-[#E2E8F0] rounded-xl px-3 py-2.5 shadow-xs hover:border-[#00bcba]/50 transition-all flex items-center justify-between gap-2 min-w-0">
        <div class="stat-card-content flex items-center gap-2.5 min-w-0">
          <span class="stat-card-label text-xs sm:text-sm font-semibold text-[#64748B] leading-tight truncate">Uploaded Videos</span>
          <span id="statTotalVideos" class="stat-card-num text-lg md:text-xl font-extrabold text-[#172554] leading-none shrink-0">--</span>
        </div>
        <div class="stat-card-icon-box w-7 h-7 md:w-8 md:h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
          <i data-lucide="video" class="w-4 h-4"></i>
        </div>
      </div>

    </div>

    <!-- ========================================================= -->
    <!-- Product Management Section -->
    <!-- ========================================================= -->
    <div class="product-section-card flex-1 flex flex-col min-h-0 bg-white border border-[#E2E8F0] rounded-xl shadow-xs overflow-hidden">
      
      <!-- Filter & Search Toolbar -->
      <div class="toolbar-wrapper shrink-0 p-2.5 md:p-3 border-b border-[#E2E8F0] bg-white">
        <div class="flex flex-col sm:flex-row gap-2 sm:items-center sm:justify-between">
          
          <!-- Search Box -->
          <div class="toolbar-search-box relative flex-1 max-w-md">
            <div class="toolbar-search-icon absolute left-3 top-1/2 -translate-y-1/2 flex items-center justify-center pointer-events-none text-[#475569]">
              <i data-lucide="search" class="w-4 h-4"></i>
            </div>
            <input 
              type="text" 
              id="productSearchInput" 
              placeholder="Search products or categories..." 
              class="toolbar-search-input w-full pl-9 pr-8 py-1.5 text-xs bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg focus:outline-none focus:border-[#00bcba] focus:ring-1 focus:ring-[#00bcba]/20 text-[#1E293B] placeholder:text-slate-400 font-medium"
            >
            <button 
              type="button" 
              id="clearSearchBtn" 
              class="toolbar-clear-btn hidden absolute inset-y-0 right-0 pr-2.5 flex items-center text-[#64748B] hover:text-[#172554]"
            >
              <i data-lucide="x" class="w-3.5 h-3.5"></i>
            </button>
          </div>

          <!-- Category Filter -->
          <div class="flex items-center gap-2">
            
            <!-- Category Dropdown -->
            <div class="relative">
              <select 
                id="categoryFilterSelect" 
                class="toolbar-select appearance-none pl-3 pr-7 py-1.5 text-xs bg-white border border-[#E2E8F0] rounded-lg font-medium text-[#1E293B] focus:outline-none focus:border-[#00bcba] cursor-pointer hover:border-[#00bcba]/40 transition-colors"
              >
                <option value="">All Categories</option>
                <!-- Dynamically populated -->
              </select>
              <div class="toolbar-select-icon pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-[#64748B]">
                <i data-lucide="chevron-down" class="w-3.5 h-3.5"></i>
              </div>
            </div>

          </div>

        </div>

      </div>

      <!-- Hidden File Input for Direct Row Video Upload / Replace -->
      <input type="file" id="directRowVideoInput" accept=".mp4,.webm,.mov,video/mp4,video/webm,video/quicktime" class="hidden">

      <!-- Product List View (Table on Desktop, Cards on Mobile) -->
      <div id="tableScrollContainer" class="flex-1 min-h-0 overflow-y-auto overflow-x-auto relative custom-table-scroll focus:outline-none" tabindex="0" role="region" aria-label="Products Table">
        
        <!-- Loading State -->
        <div id="tableLoading" class="absolute inset-0 bg-white/80 backdrop-blur-xs flex flex-col items-center justify-center z-30 hidden">
          <div class="w-8 h-8 border-3 border-[#E2E8F0] border-t-[#00bcba] rounded-full animate-spin mb-1.5"></div>
          <p class="text-xs font-semibold text-[#64748B]">Loading products...</p>
        </div>

        <!-- Empty State -->
        <div id="emptyState" class="hidden p-8 text-center">
          <div class="w-10 h-10 rounded-xl bg-[#00bcba]/10 text-[#00bcba] flex items-center justify-center mx-auto mb-2">
            <i data-lucide="package-search" class="w-5 h-5"></i>
          </div>
          <h3 class="text-sm font-bold text-[#172554]">No products found</h3>
          <p class="text-xs text-[#64748B] max-w-sm mx-auto mt-0.5">Try adjusting your search terms or category filter.</p>
        </div>

        <!-- Desktop Table -->
        <div class="hidden md:block">
          <table id="productTable" class="product-catalog-table w-full text-left text-xs border-separate border-spacing-0">
            <thead id="productTableHead" class="sticky top-0 z-20 bg-[#172554] shadow-[0_2px_4px_rgba(23,37,84,0.18)] text-white font-semibold uppercase text-[11px] tracking-wider">
              <tr>
                <th scope="col" class="table-th py-2.5 px-3 md:px-4 bg-[#172554] text-white">Product Name</th>
                <th scope="col" class="table-th table-col-action py-2.5 px-3 text-center bg-[#172554] text-white w-32">Preview</th>
                <th scope="col" class="table-th table-col-action py-2.5 px-3 text-center bg-[#172554] text-white w-44">Upload / Replace</th>
                <th scope="col" class="table-th table-col-action py-2.5 px-3 text-center bg-[#172554] text-white w-28">Delete</th>
              </tr>
            </thead>
            <!-- Category <tbody> groups dynamically rendered -->
          </table>
        </div>

        <!-- Mobile Card List -->
        <div id="productCardList" class="md:hidden p-2 space-y-3 bg-[#F8FAFC]">
          <!-- Dynamically rendered mobile category groups & cards -->
        </div>

      </div>

      <!-- Footer Info Bar -->
      <div class="table-footer shrink-0 px-3 py-1.5 border-t border-[#CBD5E1] bg-white flex items-center justify-between text-xs text-[#475569]">
        <div>
          Showing <span id="displayedCount" class="font-bold text-[#172554]">0</span> of <span id="totalProductsCount" class="font-bold text-[#172554]">0</span> products
        </div>
      </div>

    </div>

  </main>

  <!-- ========================================================= -->
  <!-- MODAL: Dedicated Product Media Management (Section 5) -->
  <!-- ========================================================= -->
  <dialog id="mediaModal" aria-labelledby="mediaModalTitle" closedby="any" class="vw-modal-box w-full max-w-6xl p-0 overflow-hidden shadow-2xl">
    <div class="flex flex-col h-full max-h-[90vh]">
      
      <!-- Modal Header -->
      <div class="p-5 md:p-6 bg-white border-b border-[#E2E8F0] flex items-start justify-between gap-4 shrink-0">
        <div>
          <div class="flex items-center gap-2 mb-1">
            <span id="modalProductCategory" class="px-2.5 py-0.5 rounded-md text-[11px] font-bold tracking-wide uppercase bg-[#00bcba]/10 text-[#008f8e] border border-[#00bcba]/30">
              Category
            </span>
            <span class="text-xs text-[#64748B] font-medium">Slot Restriction: Strictly Max 1 Video</span>
          </div>
          <h1 id="mediaModalTitle" class="text-lg md:text-xl font-bold golden-heading leading-snug">Product Media Management</h1>
        </div>
        <button type="button" id="mediaModalCloseBtn" command="close" commandfor="mediaModal" class="w-8 h-8 rounded-lg text-[#FF4343] bg-[#FF4343]/10 hover:bg-[#FF4343] hover:text-white border border-[#FF4343]/30 flex items-center justify-center transition-all cursor-pointer shadow-xs group" aria-label="Close dialog" title="Close">
          <i data-lucide="x" class="w-5 h-5 text-[#FF4343] group-hover:text-white transition-colors"></i>
        </button>
      </div>

      <!-- Modal Body (Video Slot) -->
      <div class="p-5 md:p-6 overflow-y-auto space-y-6 bg-[#FAF7F2] flex-1 min-h-0">
        
        <!-- Status Toast Banner inside Modal -->
        <div id="modalAlert" class="hidden p-3.5 rounded-xl text-xs md:text-sm flex items-start gap-2">
          <i id="modalAlertIcon" data-lucide="info" class="w-4 h-4 mt-0.5 shrink-0"></i>
          <span id="modalAlertText" class="flex-1 font-medium"></span>
        </div>

        <div class="grid grid-cols-1 gap-5">
          
          <!-- ======================================= -->
          <!-- SLOT 1: Video Management (Strictly Max 1) -->
          <!-- ======================================= -->
          <div class="bg-white border border-[#E2E8F0] rounded-2xl p-5 shadow-xs flex flex-col justify-between">
            
            <div>
              <!-- Slot Header -->
              <div class="flex items-center justify-between pb-3.5 mb-4 border-b border-[#E2E8F0]">
                <div class="flex items-center gap-2.5">
                  <div class="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                    <i data-lucide="video" class="w-4 h-4"></i>
                  </div>
                  <div>
                    <h2 class="text-sm font-bold text-[#172554]">Video Slot</h2>
                    <span class="text-[11px] text-[#64748B]">Formats: MP4, WebM, MOV</span>
                  </div>
                </div>
                <span id="videoStatusBadge" class="px-2.5 py-0.5 rounded-full text-[11px] font-bold">
                  Checking...
                </span>
              </div>

              <!-- VIEW A: When Video IS UPLOADED -->
              <div id="videoUploadedView" class="hidden space-y-4">
                
                <!-- Video Player Container -->
                <div class="relative bg-black rounded-xl overflow-hidden aspect-video shadow-inner">
                  <video id="slotVideoPlayer" controls class="w-full h-full object-contain">
                    <source src="" type="video/mp4">
                    Your browser does not support HTML5 video.
                  </video>
                </div>

                <!-- Video Meta Details -->
                <div class="p-3.5 rounded-xl bg-[#FAF7F2] border border-[#E2E8F0] text-xs space-y-1.5">
                  <div class="flex items-center justify-between">
                    <span class="text-[#64748B]">File Name:</span>
                    <span id="videoOriginalName" class="font-semibold text-[#172554] truncate max-w-[200px]">--</span>
                  </div>
                  <div class="flex items-center justify-between">
                    <span class="text-[#64748B]">File Size:</span>
                    <span id="videoFileSize" class="font-medium text-[#1E293B]">--</span>
                  </div>
                  <div class="flex items-center justify-between">
                    <span class="text-[#64748B]">Upload Date:</span>
                    <span id="videoUploadDate" class="font-medium text-[#1E293B]">--</span>
                  </div>
                  <div class="pt-1.5 border-t border-[#E2E8F0]/80">
                    <span class="text-[#64748B] block text-[11px]">Title / Caption:</span>
                    <span id="videoDisplayTitle" class="font-semibold text-[#008f8e] block truncate">--</span>
                  </div>
                </div>

                <!-- Video Actions (Download, Edit, Replace, Delete) -->
                <div class="flex items-center gap-1.5 pt-2">
                  <a id="downloadVideoBtn" href="#" download class="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-white hover:bg-[#00bcba]/10 text-slate-700 border border-[#E2E8F0] hover:border-[#00bcba]/40 transition-colors cursor-pointer" title="Download Video" aria-label="Download Video">
                    <i data-lucide="download" class="w-4 h-4 text-[#00bcba]"></i>
                  </a>
                  <button type="button" id="editVideoMetaBtn" class="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-white hover:bg-slate-50 text-slate-700 border border-[#E2E8F0] hover:border-slate-300 transition-colors cursor-pointer" title="Edit Video Info" aria-label="Edit Video Info">
                    <i data-lucide="edit-3" class="w-4 h-4 text-[#00bcba]"></i>
                  </button>
                  <button type="button" id="replaceVideoBtn" class="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-white hover:bg-[#FF6B35]/10 text-[#FF6B35] border border-[#FF6B35]/30 hover:border-[#FF6B35]/50 transition-colors cursor-pointer" title="Replace Video" aria-label="Replace Video">
                    <i data-lucide="refresh-cw" class="w-4 h-4 text-[#FF6B35]"></i>
                  </button>
                  <button type="button" id="deleteVideoBtn" class="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-white hover:bg-[#FF4343]/10 text-[#FF4343] border border-[#FF4343]/30 hover:border-[#FF4343]/50 transition-colors ml-auto cursor-pointer" title="Delete Video" aria-label="Delete Video">
                    <i data-lucide="trash-2" class="w-4 h-4 text-[#FF4343]"></i>
                  </button>
                </div>

              </div>

              <!-- VIEW B: When Video is NOT UPLOADED (Upload Dropzone) -->
              <div id="videoEmptyView" class="space-y-4">
                
                <div 
                  id="videoDropzone" 
                  class="border-2 border-dashed border-[#E2E8F0] hover:border-[#00bcba] bg-[#FAF7F2]/50 hover:bg-[#00bcba]/5 rounded-xl p-6 text-center cursor-pointer transition-all flex flex-col items-center justify-center gap-2 group"
                >
                  <input type="file" id="videoFileInput" accept=".mp4,.webm,.mov,video/mp4,video/webm,video/quicktime" class="hidden">
                  <div class="w-12 h-12 rounded-full bg-white border border-[#E2E8F0] flex items-center justify-center text-[#00bcba] group-hover:scale-110 transition-transform shadow-xs">
                    <i data-lucide="upload-cloud" class="w-6 h-6"></i>
                  </div>
                  <div>
                    <p class="text-xs md:text-sm font-semibold text-[#172554]">Click to browse or drag & drop video</p>
                    <p class="text-[11px] text-[#64748B]">MP4, WebM or MOV (Single video file)</p>
                  </div>
                </div>

                <!-- Selected Video File Info & Upload Form -->
                <div id="selectedVideoInfo" class="hidden p-3.5 rounded-xl bg-white border border-[#00bcba]/40 space-y-3">
                  <div class="flex items-center justify-between text-xs">
                    <div class="flex items-center gap-2 truncate">
                      <i data-lucide="file-video" class="w-4 h-4 text-[#00bcba] shrink-0"></i>
                      <span id="selectedVideoName" class="font-semibold text-[#172554] truncate">file.mp4</span>
                    </div>
                    <span id="selectedVideoSize" class="text-[11px] text-[#64748B] font-medium shrink-0">0 MB</span>
                  </div>

                  <!-- Metadata inputs -->
                  <div class="space-y-2 text-xs">
                    <input type="text" id="videoTitleInput" placeholder="Title / Caption (Optional)" class="w-full px-3 py-2 bg-[#FAF7F2]/60 border border-[#E2E8F0] rounded-lg text-xs focus:outline-none focus:border-[#00bcba] text-[#1E293B]">
                    <textarea id="videoDescInput" rows="2" placeholder="Description / Notes (Optional)" class="w-full px-3 py-2 bg-[#FAF7F2]/60 border border-[#E2E8F0] rounded-lg text-xs focus:outline-none focus:border-[#00bcba] text-[#1E293B]"></textarea>
                  </div>

                  <!-- Progress Bar -->
                  <div id="videoProgressBarContainer" class="hidden">
                    <div class="w-full bg-slate-200 rounded-full h-1.5 overflow-hidden">
                      <div id="videoProgressBar" class="bg-[#00bcba] h-1.5 rounded-full transition-all duration-300" style="width: 0%"></div>
                    </div>
                    <p id="videoProgressText" class="text-[10px] text-right text-[#64748B] mt-1">Uploading 0%</p>
                  </div>

                  <div class="flex items-center justify-end gap-2 pt-1">
                    <button type="button" id="cancelVideoSelectionBtn" class="px-3 py-1.5 rounded-lg text-xs text-slate-600 hover:bg-slate-100 cursor-pointer">Cancel</button>
                    <button type="button" id="startVideoUploadBtn" class="px-4 py-1.5 rounded-lg text-xs font-semibold bg-[#00bcba] hover:bg-[#00a3a1] text-white flex items-center gap-1.5 shadow-xs cursor-pointer">
                      <i data-lucide="upload" class="w-3.5 h-3.5"></i>
                      <span id="videoUploadBtnText">Upload Video</span>
                    </button>
                  </div>
                </div>

              </div>

            </div>

          </div>

        </div>

      </div>

      <!-- Modal Footer -->
      <div class="p-4 bg-white border-t border-[#E2E8F0] flex items-center justify-end shrink-0">
        <button type="button" id="mediaModalDoneBtn" command="close" commandfor="mediaModal" class="px-6 py-2.5 rounded-xl text-xs md:text-sm font-semibold bg-[#00bcba] hover:bg-[#00a3a1] text-white transition-all cursor-pointer shadow-md shadow-[#00bcba]/20 flex items-center gap-2">
          <i data-lucide="check" class="w-4 h-4 stroke-[2.4]"></i>
          <span>Done</span>
        </button>
      </div>

    </div>
  </dialog>

  <!-- ========================================================= -->
  <!-- MODAL: Quick Product View (Preview Video) -->
  <!-- ========================================================= -->
  <dialog id="viewModal" aria-labelledby="viewModalTitle" closedby="any" class="vw-preview-modal w-full max-w-4xl p-0 overflow-hidden shadow-2xl">
    <div class="flex flex-col max-h-[92dvh]">
      <div class="p-4 sm:p-5 bg-white border-b border-[#E2E8F0] flex items-center justify-between gap-4 shrink-0">
        <div>
          <span id="viewProductCategory" class="px-2.5 py-0.5 rounded-md text-[11px] font-bold tracking-wide uppercase bg-[#00bcba]/10 text-[#008f8e] border border-[#00bcba]/30">
            Category
          </span>
          <h1 id="viewModalTitle" class="text-lg md:text-xl font-bold golden-heading mt-1">Product Details</h1>
        </div>
        <button type="button" command="close" commandfor="viewModal" class="w-8 h-8 rounded-lg text-[#FF4343] bg-[#FF4343]/10 hover:bg-[#FF4343] hover:text-white flex items-center justify-center transition-all cursor-pointer shadow-xs group shrink-0" aria-label="Close dialog" title="Close">
          <i data-lucide="x" class="w-5 h-5 text-[#FF4343] group-hover:text-white transition-colors"></i>
        </button>
      </div>
      
      <div class="p-0 overflow-hidden bg-black flex-1 min-h-0 flex flex-col">
        <div id="viewProductDescription" class="text-xs md:text-sm text-[#64748B] italic bg-white px-4 py-2.5 border-b border-[#E2E8F0] hidden shrink-0"></div>
        <div id="viewVideoContainer" class="w-full bg-black flex items-center justify-center overflow-hidden">
          <span class="text-xs text-slate-400 py-12">No video uploaded</span>
        </div>
      </div>
    </div>
  </dialog>

  <!-- ========================================================= -->
  <!-- MODAL: Edit Media Metadata (Title) -->
  <!-- ========================================================= -->
  <dialog id="editMetaModal" aria-labelledby="editMetaModalTitle" closedby="any" class="w-full max-w-md p-0 overflow-hidden shadow-2xl rounded-2xl">
    <form id="editMetaForm" method="dialog">
      <div class="p-5 bg-white border-b border-[#E2E8F0] flex items-center justify-between">
        <h1 id="editMetaModalTitle" class="text-base font-bold golden-heading">Edit Media Details</h1>
        <button type="button" id="editMetaCloseBtn" command="close" commandfor="editMetaModal" class="w-7 h-7 rounded-lg text-[#FF4343] bg-[#FF4343]/10 hover:bg-[#FF4343] hover:text-white flex items-center justify-center transition-all cursor-pointer group" aria-label="Close dialog" title="Close">
          <i data-lucide="x" class="w-4 h-4 text-[#FF4343] group-hover:text-white transition-colors"></i>
        </button>
      </div>

      <div class="p-5 space-y-4 bg-white text-xs md:text-sm">
        <input type="hidden" id="editMetaMediaId" value="">
        <input type="hidden" id="editMetaMediaType" value="">
        
        <div>
          <label for="editMetaTitleInput" class="block font-semibold text-[#172554] mb-1">Title / Caption</label>
          <input type="text" id="editMetaTitleInput" placeholder="Display title" class="w-full px-3.5 py-2.5 bg-[#FAF7F2]/60 border border-[#E2E8F0] rounded-xl focus:outline-none focus:border-[#00bcba] font-medium text-[#1E293B]">
        </div>
      </div>

      <div class="p-4 bg-[#FAF7F2]/50 border-t border-[#E2E8F0] flex items-center justify-end gap-2.5">
        <button type="button" id="editMetaCancelBtn" command="close" commandfor="editMetaModal" class="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-200/60 transition-colors cursor-pointer border border-[#E2E8F0]">Cancel</button>
        <button type="submit" id="saveMetaSubmitBtn" class="px-5 py-2 rounded-xl text-xs font-semibold bg-[#00bcba] hover:bg-[#00a3a1] text-white shadow-xs cursor-pointer">Update Details</button>
      </div>
    </form>
  </dialog>

  <!-- ========================================================= -->
  <!-- MODAL: Confirmation Dialog (Delete, Replace, Logout) -->
  <!-- ========================================================= -->
  <dialog id="confirmModal" aria-labelledby="confirmTitle" closedby="any" class="confirm-modal p-0 overflow-hidden shadow-2xl rounded-2xl border border-[#E2E8F0]">
    <div class="confirm-modal-content p-6 md:p-7 text-center bg-white flex flex-col items-center">
      <div id="confirmIconContainer" class="confirm-modal-icon w-12 h-12 md:w-14 md:h-14 rounded-2xl bg-rose-50 text-[#FF4343] border border-rose-100 flex items-center justify-center mb-3.5 shadow-inner shrink-0">
        <i id="confirmIcon" data-lucide="alert-triangle" class="w-6 h-6"></i>
      </div>
      <h1 id="confirmTitle" class="confirm-modal-title text-base md:text-lg font-bold text-[#172554]">Confirm Action</h1>
      <p id="confirmMessage" class="confirm-modal-desc text-xs md:text-sm text-[#64748B] mt-1.5 leading-relaxed max-w-xs">Are you sure you want to proceed with this action?</p>
      
      <div class="confirm-modal-actions flex items-center justify-center gap-3 mt-6 w-full">
        <button type="button" id="confirmCancelBtn" command="close" commandfor="confirmModal" class="confirm-modal-btn flex-1 py-2.5 px-4 rounded-xl text-xs md:text-sm font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors cursor-pointer">
          Cancel
        </button>
        <button type="button" id="confirmAcceptBtn" class="confirm-modal-btn flex-1 py-2.5 px-4 rounded-xl text-xs md:text-sm font-semibold bg-[#FF4343] hover:bg-rose-700 text-white transition-colors cursor-pointer shadow-md shadow-rose-600/20">
          Confirm
        </button>
      </div>
    </div>
  </dialog>

  <!-- Global Toast Notification Region (Top Right) -->
  <div role="region" aria-label="Notifications">
    <div id="toastLiveRegion" class="sr-only" aria-live="polite"></div>
    <div id="toastNotification" popover="manual" class="statex-toast-popover items-center gap-2.5 px-4 py-3 rounded-xl border shadow-xl text-xs md:text-sm max-w-md text-white bg-emerald-600 border-emerald-700">
      <i id="toastIcon" data-lucide="check-circle" class="w-4 h-4 text-white shrink-0"></i>
      <span id="toastMessage" class="font-semibold text-white flex-1">Notification message</span>
      <button type="button" id="toastCloseBtn" popovertarget="toastNotification" popovertargetaction="hide" class="p-1 rounded-md text-white/80 hover:text-white hover:bg-white/15 transition-colors cursor-pointer shrink-0" aria-label="Dismiss notification">
        <i data-lucide="x" class="w-3.5 h-3.5"></i>
      </button>
    </div>
  </div>

  <!-- Application Logic -->
  <script src="assets/js/admin.js"></script>
</body>
</html>

