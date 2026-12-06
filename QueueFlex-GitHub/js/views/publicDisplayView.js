// Screen 8: Public TV / Monitor Now-Serving Display Screen

import { QueueAlgorithm } from '../algorithm.js';

export function renderPublicDisplayView(container, store, navigate) {
  const activeQueue = store.getActiveQueue();

  if (!activeQueue) {
    container.innerHTML = `
      <div class="min-h-screen display-board-bg text-white flex items-center justify-center p-6">
        <div class="text-center">
          <h2 class="text-3xl font-bold">No Active Queue Display</h2>
          <button id="btn-back" class="mt-4 px-6 py-2 bg-blue-600 rounded-xl font-bold">Back</button>
        </div>
      </div>
    `;
    container.querySelector('#btn-back').onclick = () => navigate('landing');
    return;
  }

  const activeWaiting = QueueAlgorithm.getActiveWaitingQueue(activeQueue.tickets);
  const currentServingTicket = activeQueue.tickets.find(t => t.status === 'serving');
  const nextTickets = activeWaiting.slice(0, 4);

  container.innerHTML = `
    <div class="min-h-screen display-board-bg text-white flex flex-col justify-between p-6 md:p-12 selection:bg-none">
      
      <!-- Top Header Bar -->
      <div class="flex items-center justify-between border-b border-slate-800/80 pb-6">
        <div class="flex items-center gap-4">
          <div class="w-12 h-12 rounded-2xl bg-blue-600/20 border border-blue-500/40 flex items-center justify-center text-blue-400 font-black text-xl">
            QF
          </div>
          <div>
            <h1 class="text-2xl md:text-3xl font-black tracking-tight text-white uppercase">
              ${activeQueue.name}
            </h1>
            <p class="text-xs md:text-sm font-semibold text-slate-400 tracking-wider uppercase mt-0.5">
              ${activeQueue.counter || "Public Service Counter"}
            </p>
          </div>
        </div>

        <div class="flex items-center gap-4">
          <!-- Live Clock -->
          <div id="live-clock" class="text-xl md:text-2xl font-mono font-bold text-slate-300">
            --:--:--
          </div>

          <!-- Fullscreen Toggle -->
          <button id="btn-fullscreen" class="p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 transition" title="Toggle Fullscreen">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4"/></svg>
          </button>

          <!-- Exit View -->
          <button id="btn-exit-display" class="p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 transition" title="Exit Screen">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/></svg>
          </button>
        </div>
      </div>

      <!-- Main Stage Display Grid -->
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 my-auto py-8">
        
        <!-- GIANT "NOW SERVING" BOARD -->
        <div class="lg:col-span-8 bg-slate-900/90 border-2 border-blue-500/40 rounded-3xl p-8 md:p-14 flex flex-col items-center justify-center text-center shadow-2xl relative overflow-hidden">
          <div class="absolute inset-0 bg-blue-500/5 backdrop-blur-3xl"></div>
          
          <div class="relative z-10 w-full">
            <div class="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 font-extrabold text-sm tracking-widest uppercase mb-4 animate-pulse">
              <span class="w-2.5 h-2.5 rounded-full bg-emerald-400"></span>
              Now Serving
            </div>

            ${currentServingTicket ? `
              <div class="text-8xl md:text-9xl lg:text-[11rem] font-black font-mono tracking-tighter text-white drop-shadow-lg leading-none my-4 animate-scale-up">
                #${currentServingTicket.ticketNumber}
              </div>
              <div class="text-xl md:text-2xl font-bold text-blue-300 tracking-wide uppercase mt-4">
                Please Proceed to Counter
              </div>
            ` : `
              <div class="text-5xl md:text-7xl font-black font-mono tracking-tight text-slate-600 my-8">
                READY
              </div>
              <div class="text-base font-semibold text-slate-400 uppercase tracking-widest">
                Waiting for next customer
              </div>
            `}
          </div>
        </div>

        <!-- "NEXT IN LINE" BOARD -->
        <div class="lg:col-span-4 bg-slate-900/70 border border-slate-800 rounded-3xl p-6 md:p-8 flex flex-col justify-between shadow-xl">
          <div>
            <div class="flex items-center justify-between border-b border-slate-800 pb-4 mb-6">
              <h2 class="text-base font-bold uppercase tracking-widest text-slate-400">
                Next in Line
              </h2>
              <span class="text-xs font-mono font-bold text-blue-400 bg-blue-950/60 px-2.5 py-1 rounded-full border border-blue-800/40">
                ${activeWaiting.length} in Queue
              </span>
            </div>

            <div class="space-y-3">
              ${nextTickets.length === 0 ? `
                <div class="py-12 text-center text-slate-500 text-sm">
                  Queue is clear.
                </div>
              ` : nextTickets.map((t, i) => `
                <div class="p-4 rounded-2xl bg-slate-800/60 border border-slate-700/60 flex items-center justify-between ${
                  i === 0 ? 'border-amber-500/50 bg-amber-500/10' : ''
                }">
                  <div class="flex items-center gap-3">
                    <span class="w-8 h-8 rounded-xl ${i === 0 ? 'bg-amber-500 text-slate-950 font-black' : 'bg-slate-700 text-slate-300 font-bold'} flex items-center justify-center font-mono text-sm">
                      ${t.currentPosition}
                    </span>
                    <span class="text-2xl font-black font-mono tracking-tight text-white">
                      #${t.ticketNumber}
                    </span>
                  </div>
                  <span class="text-xs font-semibold uppercase tracking-wider ${i === 0 ? 'text-amber-400' : 'text-slate-400'}">
                    ${i === 0 ? 'Get Ready' : 'Waiting'}
                  </span>
                </div>
              `).join('')}
            </div>
          </div>

          <!-- Bottom Notice -->
          <div class="pt-6 border-t border-slate-800/80 text-center text-xs text-slate-500">
            Keep an eye on your mobile device for approaching alerts.
          </div>
        </div>

      </div>

      <!-- Bottom Status Marquee / Footer -->
      <div class="text-center text-xs font-medium text-slate-500 uppercase tracking-widest pt-4 border-t border-slate-800/60">
        QueueFlex Digital System • "Join the queue. Leave the line. Keep your place."
      </div>
    </div>
  `;

  // Start live clock
  const clockEl = container.querySelector('#live-clock');
  const updateClock = () => {
    if (clockEl) {
      const now = new Date();
      clockEl.textContent = now.toLocaleTimeString();
    }
  };
  updateClock();
  const timer = setInterval(updateClock, 1000);

  // Exit button
  container.querySelector('#btn-exit-display').onclick = () => {
    clearInterval(timer);
    navigate('host');
  };

  // Fullscreen button
  container.querySelector('#btn-fullscreen').onclick = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
    } else {
      document.exitFullscreen().catch(() => {});
    }
  };
}
