// Screen 4: QR Code Display & Customer Join View

import { QRCodeGenerator } from '../qr.js';
import { QueueAlgorithm } from '../algorithm.js';

export function renderQrJoinView(container, store, navigate, queueIdParam = null) {
  const activeQueue = queueIdParam ? store.getQueue(queueIdParam) : store.getActiveQueue();
  
  if (!activeQueue) {
    container.innerHTML = `
      <div class="max-w-md mx-auto px-4 py-16 text-center">
        <h2 class="text-xl font-bold text-slate-800">Queue Not Found</h2>
        <p class="text-sm text-slate-500 mt-2">The requested queue does not exist or has been deleted.</p>
        <button id="btn-back" class="mt-4 px-4 py-2 bg-blue-600 text-white rounded-xl text-sm font-semibold">
          Return to Dashboard
        </button>
      </div>
    `;
    container.querySelector('#btn-back').onclick = () => navigate('landing');
    return;
  }

  const queueId = activeQueue.id;
  const activeWaiting = QueueAlgorithm.getActiveWaitingQueue(activeQueue.tickets);
  const waitingCount = activeWaiting.length;
  const nextJoinPosition = waitingCount + 1;

  const avgTime = QueueAlgorithm.calculateEffectiveServiceTime(
    activeQueue.serviceDurationsHistory,
    activeQueue.avgServiceTimeMinutes
  );
  const totalEstMinutes = Math.round(nextJoinPosition * avgTime);

  // Network Host Configuration
  // On localhost, phones on the same Wi-Fi cannot resolve "localhost", so suggest LAN IP.
  // When hosted publicly (e.g. GitHub Pages, Netlify, Vercel), use the live public URL directly!
  const currentOrigin = window.location.origin;
  const pathname = window.location.pathname;
  const isLocalhost = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
  
  const detectedLanIp = "192.168.0.103";
  let activeBaseUrl = isLocalhost 
    ? `http://${detectedLanIp}:${window.location.port || 3000}${pathname}`
    : `${currentOrigin}${pathname}`;

  const cleanBase = activeBaseUrl.endsWith('#') ? activeBaseUrl.slice(0, -1) : activeBaseUrl;
  let currentJoinUrl = `${cleanBase}#join?queue=${queueId}`;

  container.innerHTML = `
    <div class="max-w-5xl mx-auto px-4 py-8">
      <!-- Nav Header -->
      <div class="mb-6 flex items-center justify-between no-print">
        <button id="btn-back-host" class="text-sm font-medium text-slate-500 hover:text-slate-800 flex items-center gap-1 transition">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 19l-7-7m0 0l7-7m-7 7h18"/></svg>
          Back to Host Dashboard
        </button>

        <div class="flex items-center gap-2">
          <!-- Simulate mobile scan in new tab -->
          <button id="btn-simulate-scan" class="px-3.5 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs transition flex items-center gap-1.5 shadow-sm">
            <svg class="w-4 h-4 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z"/></svg>
            Simulate Phone Scan ↗
          </button>

          <button id="btn-print" class="px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold text-xs transition flex items-center gap-1.5 shadow-sm">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z"/></svg>
            Print Poster
          </button>
        </div>
      </div>

      <!-- Network Target Configuration Banner (For Phone Camera Scanning) -->
      <div class="bg-blue-50/80 border border-blue-200 rounded-2xl p-4 mb-6 text-xs text-blue-900 no-print flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <span class="font-bold flex items-center gap-1 text-blue-950">
            ${isLocalhost ? '📱 Scanning on Local Wi-Fi?' : '🌐 Public QR Link Active'}
          </span>
          <p class="text-[11px] text-blue-800 mt-0.5">
            ${isLocalhost 
              ? 'Phones cannot open "localhost". Enter your computer\'s Wi-Fi IP address below so phones on the same Wi-Fi can scan:' 
              : 'This QR code encodes your live public URL. Any smartphone camera can scan it directly.'}
          </p>
        </div>
        <div class="flex items-center gap-2 shrink-0">
          <input id="input-host-url" type="text" value="${activeBaseUrl}" class="px-3 py-1.5 rounded-lg border border-blue-300 bg-white text-xs font-mono w-60 focus:outline-none focus:ring-2 focus:ring-blue-500">
          <button id="btn-update-qr" class="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg transition text-xs">
            Update QR
          </button>
        </div>
      </div>

      <!-- Main Layout: QR Poster on Left, Customer Join Preview on Right -->
      <div class="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
        
        <!-- Printable QR Poster Card -->
        <div id="print-area" class="bg-white rounded-3xl border-2 border-slate-200 p-8 shadow-xl text-center relative overflow-hidden">
          <div class="absolute top-0 inset-x-0 h-3 bg-gradient-to-r from-blue-600 via-indigo-600 to-sky-500"></div>
          
          <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-bold uppercase tracking-wider mb-3">
            QueueFlex Smart Entry
          </div>

          <h1 class="text-2xl font-black text-slate-900 tracking-tight">
            ${activeQueue.name}
          </h1>
          <p class="text-sm font-medium text-slate-500 mt-1 mb-6">
            ${activeQueue.counter || "Service Desk"}
          </p>

          <!-- QR Code Canvas Frame -->
          <div class="p-5 bg-white rounded-2xl border-2 border-slate-900 inline-block shadow-md mb-4">
            <canvas id="qr-canvas" class="mx-auto rounded"></canvas>
            <div class="mt-3 font-mono font-bold text-xs text-slate-900 tracking-wider uppercase">
              SCAN WITH PHONE CAMERA
            </div>
          </div>

          <!-- Quick instructions -->
          <div class="space-y-1 text-xs text-slate-600 max-w-xs mx-auto">
            <p class="font-bold text-slate-800">"Join the queue. Leave the line. Keep your place."</p>
            <p class="text-[11px] text-slate-400">Scan using iPhone Camera, Android Camera, or Google Lens.</p>
          </div>

          <!-- Shareable Link Box (Hidden in Print) -->
          <div class="mt-6 pt-6 border-t border-slate-100 no-print">
            <label class="block text-xs font-semibold text-slate-600 mb-1 text-left">Direct Shareable Link</label>
            <div class="flex items-center gap-2">
              <input id="input-share-url" type="text" readonly value="${currentJoinUrl}" class="w-full text-xs font-mono px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-600 focus:outline-none">
              <button id="btn-copy-url" class="px-3 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-semibold transition shrink-0">
                Copy
              </button>
            </div>
            <span id="copy-feedback" class="text-[11px] text-emerald-600 font-medium hidden mt-1 block text-left">Copied to clipboard!</span>
          </div>
        </div>

        <!-- Customer Pre-Join Screen (What customer sees after scanning QR) -->
        <div class="bg-white rounded-3xl border border-slate-200 p-6 md:p-8 shadow-lg no-print">
          <div class="flex items-center justify-between mb-4">
            <span class="text-xs font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-100">
              Customer Join View
            </span>
            <span class="w-2.5 h-2.5 rounded-full ${activeQueue.status === 'active' ? 'bg-emerald-500' : 'bg-amber-500'}"></span>
          </div>

          <h2 class="text-xl font-bold text-slate-900 mb-1">
            Join as the Next Customer
          </h2>
          <p class="text-xs text-slate-500 mb-6">
            When you join, you will be assigned the last position in line. You can monitor your spot and delay if needed!
          </p>

          <!-- Queue Status At-a-Glance -->
          <div class="grid grid-cols-2 gap-3 mb-6">
            <div class="bg-slate-50 p-3.5 rounded-xl border border-slate-100">
              <div class="text-xs text-slate-500 font-medium">Your Position Will Be</div>
              <div class="text-2xl font-black text-blue-600 mt-0.5">
                #${nextJoinPosition} <span class="text-xs font-normal text-slate-400">in line</span>
              </div>
            </div>

            <div class="bg-slate-50 p-3.5 rounded-xl border border-slate-100">
              <div class="text-xs text-slate-500 font-medium">Est. Wait Time</div>
              <div class="text-2xl font-black text-slate-800 mt-0.5">
                ~${totalEstMinutes} <span class="text-xs font-normal text-slate-400">min</span>
              </div>
            </div>
          </div>

          <!-- Customer Join Form -->
          <form id="form-join" class="space-y-4">
            <div>
              <label class="block text-xs font-semibold text-slate-700 mb-1">Your Name / Student ID *</label>
              <input id="cust-name" type="text" required placeholder="e.g. Devansh Nair" class="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
            </div>

            <div>
              <label class="block text-xs font-semibold text-slate-700 mb-1">Service Required (Optional)</label>
              <input id="cust-note" type="text" placeholder="e.g. Marksheet Collection, Inquiry" class="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
            </div>

            <div class="pt-2">
              <button type="submit" class="w-full py-3.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-base shadow-lg shadow-blue-600/25 transition transform active:scale-98 flex items-center justify-center gap-2">
                <span>Join Queue as Position #${nextJoinPosition}</span>
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14 5l7 7m0 0l-7 7m7-7H3"/></svg>
              </button>
            </div>
          </form>

          <div class="mt-6 text-center text-xs text-slate-400">
            🔒 100% Free & instant. No account signup or download required.
          </div>
        </div>

      </div>
    </div>
  `;

  // Render QR Code onto the canvas
  const canvas = container.querySelector('#qr-canvas');
  const drawQr = (url) => {
    if (canvas) {
      QRCodeGenerator.renderToCanvas(canvas, url, { size: 220, margin: 4 });
    }
  };
  drawQr(currentJoinUrl);

  // Navigation handlers
  container.querySelector('#btn-back-host').onclick = () => navigate('host');
  container.querySelector('#btn-print').onclick = () => window.print();

  // Simulate mobile scan in separate window
  container.querySelector('#btn-simulate-scan').onclick = () => {
    const testUrl = window.location.href.split('#')[0] + `#/join?queue=${queueId}`;
    window.open(testUrl, '_blank', 'width=420,height=750');
  };

  // Update QR Code on host URL change
  const hostInput = container.querySelector('#input-host-url');
  const shareInput = container.querySelector('#input-share-url');
  container.querySelector('#btn-update-qr').onclick = () => {
    let base = hostInput.value.trim().replace(/#+$/, '');
    if (!base.endsWith('/') && !base.endsWith('.html')) {
      base = base + '/';
    }
    const newJoinUrl = `${base}#join?queue=${queueId}`;
    shareInput.value = newJoinUrl;
    drawQr(newJoinUrl);
    window.showToast("QR Code updated with new address!", "success");
  };

  // Copy link
  const copyBtn = container.querySelector('#btn-copy-url');
  const copyFeedback = container.querySelector('#copy-feedback');
  copyBtn.onclick = () => {
    navigator.clipboard.writeText(shareInput.value).then(() => {
      copyFeedback.classList.remove('hidden');
      setTimeout(() => copyFeedback.classList.add('hidden'), 2500);
    }).catch(() => {
      alert("Queue Link: " + shareInput.value);
    });
  };

  // Join Form Submission
  container.querySelector('#form-join').onsubmit = (e) => {
    e.preventDefault();
    const name = container.querySelector('#cust-name').value;
    const note = container.querySelector('#cust-note').value;
    try {
      const ticket = store.joinQueue(queueId, { customerName: name, serviceNote: note, isCurrentUser: true });
      window.showToast(`Joined queue! You are Ticket #${ticket.ticketNumber} at Position #${ticket.currentPosition}.`, 'success');
      navigate('customer');
    } catch (err) {
      alert(err.message);
    }
  };
}
