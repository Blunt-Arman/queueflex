// Screen 1: Landing & Welcome View with Design Thinking Context

export function renderLandingView(container, store, navigate) {
  const activeQueue = store.getActiveQueue();
  const queueId = activeQueue ? activeQueue.id : 'q_demo_college_office';
  const queueName = activeQueue ? activeQueue.name : 'College Administrative Office';

  container.innerHTML = `
    <div class="max-w-5xl mx-auto px-4 py-8 md:py-12">
      <!-- Hero Section -->
      <div class="text-center space-y-4 mb-12">
        <div class="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-xs font-semibold tracking-wide uppercase shadow-sm">
          <span class="w-2 h-2 rounded-full bg-blue-600 animate-pulse"></span>
          Design Thinking Project Prototype
        </div>
        <h1 class="text-4xl md:text-5xl font-extrabold text-slate-900 tracking-tight leading-tight">
          Queue<span class="text-blue-600">Flex</span>
        </h1>
        <p class="text-xl md:text-2xl font-medium text-slate-600 max-w-2xl mx-auto">
          "Join the queue. Leave the line. Keep your place."
        </p>
        <p class="text-sm md:text-base text-slate-500 max-w-xl mx-auto">
          A smart, flexible digital queue management prototype that eliminates physical waiting while guaranteeing mathematical fairness.
        </p>
        
        <!-- Primary Action CTA Row -->
        <div class="pt-4 flex flex-wrap items-center justify-center gap-3">
          <button id="btn-goto-host" class="px-5 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold shadow-lg shadow-blue-600/20 transition transform active:scale-95 flex items-center gap-2">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"/></svg>
            Host / Admin Dashboard
          </button>

          <button id="btn-goto-customer" class="px-5 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold shadow-md transition transform active:scale-95 flex items-center gap-2">
            <svg class="w-5 h-5 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z"/></svg>
            Customer Ticket (#50 Demo)
          </button>

          <button id="btn-goto-display" class="px-5 py-3 rounded-xl bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 font-semibold shadow-sm transition transform active:scale-95 flex items-center gap-2">
            <svg class="w-5 h-5 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/></svg>
            Public Display (TV Screen)
          </button>

          <button id="btn-goto-qr" class="px-5 py-3 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 font-semibold transition flex items-center gap-2">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z"/></svg>
            Scan & Join QR Page
          </button>
        </div>
      </div>

      <!-- Design Thinking Context Card -->
      <div class="bg-gradient-to-br from-slate-900 to-indigo-950 text-white rounded-2xl p-6 md:p-8 shadow-xl mb-12 border border-slate-800">
        <div class="flex items-center gap-2 mb-4 text-blue-400 text-xs font-bold tracking-wider uppercase">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"/></svg>
          Design Thinking Framework
        </div>
        <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div class="bg-white/5 rounded-xl p-4 border border-white/10">
            <h3 class="font-semibold text-rose-300 text-sm mb-1 uppercase tracking-wide">1. The Core Problem</h3>
            <p class="text-xs md:text-sm text-slate-300 leading-relaxed">
              People waste hours physically stranded near service counters (college offices, clinics, banks, photocopy shops) even when their turn is far away, fearing loss of their spot.
            </p>
          </div>
          <div class="bg-white/5 rounded-xl p-4 border border-white/10">
            <h3 class="font-semibold text-emerald-300 text-sm mb-1 uppercase tracking-wide">2. The Proposed Solution</h3>
            <p class="text-xs md:text-sm text-slate-300 leading-relaxed">
              A digital queue system where users join via QR code, get estimated wait times, leave the physical line, and uniquely <strong>postpone their service position</strong> when they need more time.
            </p>
          </div>
          <div class="bg-white/5 rounded-xl p-4 border border-white/10">
            <h3 class="font-semibold text-amber-300 text-sm mb-1 uppercase tracking-wide">3. "How Might We" (HMW)</h3>
            <p class="text-xs md:text-sm text-slate-300 leading-relaxed">
              <em>"How might we allow people to move freely while waiting for a service without compromising queue fairness or disrupting counter operations?"</em>
            </p>
          </div>
        </div>
      </div>

      <!-- Quick Join & Features Grid -->
      <div class="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
        <!-- Join Any Queue Box -->
        <div class="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
          <div>
            <div class="flex items-center justify-between mb-4">
              <h2 class="text-lg font-bold text-slate-900">Direct Customer Join</h2>
              <span class="text-xs bg-emerald-100 text-emerald-800 font-semibold px-2 py-0.5 rounded-full">Self-Service</span>
            </div>
            <p class="text-sm text-slate-500 mb-4">
              Enter a queue ID or join the currently active demo queue directly as a new customer.
            </p>
            <div class="space-y-3">
              <div>
                <label class="block text-xs font-semibold text-slate-600 mb-1">Queue ID or Demo Code</label>
                <input id="input-join-id" type="text" value="${queueId}" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="e.g. q_demo_college_office">
              </div>
              <div>
                <label class="block text-xs font-semibold text-slate-600 mb-1">Your Name (Optional)</label>
                <input id="input-join-name" type="text" placeholder="e.g. Sarah Connor" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
              </div>
            </div>
          </div>
          <div class="pt-6">
            <button id="btn-submit-join" class="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold transition active:scale-98 flex items-center justify-center gap-2">
              Join Queue & Get Digital Ticket
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14 5l7 7m0 0l-7 7m7-7H3"/></svg>
            </button>
          </div>
        </div>

        <!-- System Capabilities & Fairness Highlights -->
        <div class="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <h2 class="text-lg font-bold text-slate-900 mb-4">Core Innovation & Fairness Rules</h2>
          <ul class="space-y-3.5 text-sm text-slate-600">
            <li class="flex items-start gap-3">
              <div class="w-6 h-6 rounded-lg bg-blue-100 text-blue-600 flex items-center justify-center shrink-0 mt-0.5 font-bold text-xs">1</div>
              <div>
                <strong class="text-slate-800">Immutable Ticket, Dynamic Position:</strong>
                Ticket #50 remains Ticket #50 forever, but its position in line adjusts dynamically when postponed.
              </div>
            </li>
            <li class="flex items-start gap-3">
              <div class="w-6 h-6 rounded-lg bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0 mt-0.5 font-bold text-xs">2</div>
              <div>
                <strong class="text-slate-800">Automatic Forward Shift:</strong>
                When someone postpones, every person behind them automatically shifts forward by one position!
              </div>
            </li>
            <li class="flex items-start gap-3">
              <div class="w-6 h-6 rounded-lg bg-amber-100 text-amber-600 flex items-center justify-center shrink-0 mt-0.5 font-bold text-xs">3</div>
              <div>
                <strong class="text-slate-800">Anti-Abuse Fairness:</strong>
                Users can only postpone forward (never cut ahead), maximum 2 delays per ticket, and cannot delay once called.
              </div>
            </li>
            <li class="flex items-start gap-3">
              <div class="w-6 h-6 rounded-lg bg-purple-100 text-purple-600 flex items-center justify-center shrink-0 mt-0.5 font-bold text-xs">4</div>
              <div>
                <strong class="text-slate-800">Instant Multi-Window Sync:</strong>
                Open Host, Customer, and Public Display across tabs — all update concurrently via BroadcastChannel.
              </div>
            </li>
          </ul>
        </div>
      </div>

      <!-- Prototype Reset / Demo Banner -->
      <div class="bg-slate-100 rounded-xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4 border border-slate-200 text-sm text-slate-600">
        <div class="flex items-center gap-3">
          <span class="text-xl">🎓</span>
          <div>
            <span class="font-semibold text-slate-800">Demo Queue Loaded:</span>
            <span>${queueName} (${activeQueue ? activeQueue.tickets.length : 10} tickets in system)</span>
          </div>
        </div>
        <div class="flex items-center gap-2">
          <button id="btn-reset-demo" class="px-3 py-1.5 rounded-lg bg-white border border-slate-300 text-slate-700 hover:bg-slate-50 font-medium text-xs transition">
            Reload Sample Tickets (#41 - #56)
          </button>
          <button id="btn-new-queue" class="px-3 py-1.5 rounded-lg bg-blue-600 text-white hover:bg-blue-700 font-medium text-xs transition">
            + Create New Queue
          </button>
        </div>
      </div>
    </div>
  `;

  // Attach event handlers
  container.querySelector('#btn-goto-host').onclick = () => navigate('host');
  container.querySelector('#btn-goto-customer').onclick = () => {
    // If ticket #50 exists, bind it to view
    const demo = store.getActiveQueue();
    if (demo) {
      const tkt50 = demo.tickets.find(t => t.ticketNumber === 50);
      if (tkt50) {
        store.setMyTicketInfo(demo.id, tkt50.id, 50);
      }
    }
    navigate('customer');
  };
  container.querySelector('#btn-goto-display').onclick = () => navigate('display');
  container.querySelector('#btn-goto-qr').onclick = () => navigate('qr');
  container.querySelector('#btn-new-queue').onclick = () => navigate('create');
  
  container.querySelector('#btn-reset-demo').onclick = () => {
    store.resetAll();
    navigate('landing');
  };

  container.querySelector('#btn-submit-join').onclick = () => {
    const qid = container.querySelector('#input-join-id').value.trim();
    const name = container.querySelector('#input-join-name').value.trim();
    let targetQueueId = qid;
    if (!store.getQueue(targetQueueId)) {
      alert("Queue ID not found. Using default demo queue.");
      targetQueueId = queueId;
    }
    try {
      store.joinQueue(targetQueueId, { customerName: name });
      navigate('customer');
    } catch (err) {
      alert(err.message);
    }
  };
}
