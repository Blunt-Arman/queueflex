// Screen 2: Host / Admin Dashboard

import { QueueAlgorithm } from '../algorithm.js';

export function renderHostView(container, store, navigate) {
  const activeQueue = store.getActiveQueue();

  if (!activeQueue) {
    container.innerHTML = `
      <div class="max-w-md mx-auto px-4 py-16 text-center space-y-4">
        <h2 class="text-xl font-bold text-slate-800">No Queue Found</h2>
        <p class="text-sm text-slate-500">Create a queue or load the demo queue to get started.</p>
        <button id="btn-create" class="px-5 py-2.5 bg-blue-600 text-white rounded-xl text-sm font-semibold">
          Create New Queue
        </button>
      </div>
    `;
    container.querySelector('#btn-create').onclick = () => navigate('create');
    return;
  }

  const queueId = activeQueue.id;
  const activeWaiting = QueueAlgorithm.getActiveWaitingQueue(activeQueue.tickets);
  const waitingCount = activeWaiting.length;
  const currentServingTicket = activeQueue.tickets.find(t => t.status === 'serving');

  const effectiveAvgTime = QueueAlgorithm.calculateEffectiveServiceTime(
    activeQueue.serviceDurationsHistory,
    activeQueue.avgServiceTimeMinutes
  );
  const estTotalWaitMinutes = Math.round(waitingCount * effectiveAvgTime);

  container.innerHTML = `
    <div class="max-w-6xl mx-auto px-4 py-6 md:py-8 space-y-6">
      
      <!-- Top Bar: Queue Info, Switcher, and Global Actions -->
      <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
        <div>
          <div class="flex items-center gap-2 mb-1">
            <span class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold ${
              activeQueue.status === 'active' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
            }">
              <span class="w-1.5 h-1.5 rounded-full ${activeQueue.status === 'active' ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'}"></span>
              ${activeQueue.status === 'active' ? 'ACTIVE' : 'PAUSED'}
            </span>
            <span class="text-xs font-mono text-slate-400">ID: ${activeQueue.id}</span>
          </div>
          <h1 class="text-2xl font-black text-slate-900 tracking-tight">
            ${activeQueue.name}
          </h1>
          <p class="text-xs font-medium text-slate-500">
            ${activeQueue.counter || "General Counter"} • ${activeQueue.category || "Service Desk"}
          </p>
        </div>

        <div class="flex flex-wrap items-center gap-2">
          <!-- Pause/Resume Button -->
          <button id="btn-toggle-pause" class="px-3.5 py-2 rounded-xl text-xs font-semibold border ${
            activeQueue.status === 'active' 
              ? 'border-amber-200 bg-amber-50 text-amber-700 hover:bg-amber-100' 
              : 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
          } transition flex items-center gap-1.5">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="${activeQueue.status === 'active' ? 'M10 9v6m4-6v6m7-3a9 9 0 11-18 0 9 9 0 0118 0z' : 'M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z'}"/></svg>
            ${activeQueue.status === 'active' ? 'Pause Queue' : 'Resume Queue'}
          </button>

          <!-- QR Code Page -->
          <button id="btn-show-qr" class="px-3.5 py-2 rounded-xl text-xs font-semibold border border-indigo-200 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 transition flex items-center gap-1.5">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z"/></svg>
            QR & Flyer
          </button>

          <!-- Public TV Screen -->
          <button id="btn-show-display" class="px-3.5 py-2 rounded-xl text-xs font-semibold border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 transition flex items-center gap-1.5">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/></svg>
            TV Display
          </button>

          <!-- Add Customer -->
          <button id="btn-add-customer" class="px-3.5 py-2 rounded-xl text-xs font-semibold bg-slate-900 text-white hover:bg-slate-800 transition flex items-center gap-1.5">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/></svg>
            Add Customer
          </button>
        </div>
      </div>

      <!-- Live Serving Banner + Call Next Action Box -->
      <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        <!-- NOW SERVING HERO CARD -->
        <div class="md:col-span-2 bg-gradient-to-br from-slate-900 via-slate-800 to-indigo-950 text-white rounded-3xl p-6 md:p-8 shadow-xl relative overflow-hidden flex flex-col justify-between">
          <div class="absolute -right-10 -bottom-10 w-48 h-48 bg-blue-500/10 rounded-full blur-2xl"></div>

          <div>
            <div class="flex items-center justify-between mb-4">
              <span class="text-xs font-bold uppercase tracking-widest text-emerald-400 bg-emerald-950/60 border border-emerald-500/30 px-3 py-1 rounded-full flex items-center gap-1.5">
                <span class="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
                Now Serving at Counter
              </span>
              <span class="text-xs text-slate-400 font-medium">${activeQueue.counter || "Counter 1"}</span>
            </div>

            ${currentServingTicket ? `
              <div class="flex flex-col sm:flex-row sm:items-baseline gap-2 sm:gap-4 my-2">
                <div class="text-6xl font-black font-mono tracking-tight text-white">
                  #${currentServingTicket.ticketNumber}
                </div>
                <div>
                  <div class="text-lg font-bold text-slate-100">${currentServingTicket.customerName}</div>
                  <div class="text-xs text-slate-400">${currentServingTicket.serviceNote || "General Service"}</div>
                </div>
              </div>
              <p class="text-xs text-slate-400 mt-2">
                Called at: ${new Date(currentServingTicket.calledAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                ${currentServingTicket.almostThere ? '• <span class="text-emerald-400 font-semibold">Customer flagged: Almost There!</span>' : ''}
              </p>
            ` : `
              <div class="my-4">
                <div class="text-4xl font-bold text-slate-500 font-mono">NO ACTIVE TICKET</div>
                <p class="text-xs text-slate-400 mt-1">Counter is currently ready. Click "Call Next" below to invite the next waiting customer.</p>
              </div>
            `}
          </div>

          <!-- Serving Actions Row -->
          <div class="pt-6 mt-6 border-t border-white/10 flex flex-wrap items-center gap-3">
            <button id="btn-call-next" class="px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-sm shadow-lg shadow-blue-600/30 transition transform active:scale-95 flex items-center gap-2">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5.882V19.24a1.76 1.76 0 01-3.417.592l-2.147-6.15M18 13a3 3 0 100-6M5.436 13.683A4.001 4.001 0 017 6h1.832c4.1 0 7.625-1.234 9.168-3v14c-1.543-1.766-5.067-3-9.168-3H7a3.988 3.988 0 01-1.564-.317z"/></svg>
              Call Next Customer
            </button>

            ${currentServingTicket ? `
              <button id="btn-mark-served" class="px-4 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs transition flex items-center gap-1.5">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/></svg>
                Mark Served (Done)
              </button>

              <button id="btn-mark-skip" class="px-3.5 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-slate-200 font-semibold text-xs transition">
                Skip (No Response)
              </button>

              <button id="btn-mark-miss" class="px-3.5 py-3 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 font-semibold text-xs transition">
                Mark Missed
              </button>
            ` : ''}
          </div>
        </div>

        <!-- QUICK QUEUE METRICS -->
        <div class="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm flex flex-col justify-between space-y-4">
          <h3 class="text-xs font-bold uppercase tracking-wider text-slate-400">Queue Vitals</h3>
          
          <div class="space-y-3.5">
            <div class="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-100">
              <span class="text-xs font-medium text-slate-600">Waiting in Line:</span>
              <span class="text-lg font-bold font-mono text-slate-900">${waitingCount} <span class="text-xs text-slate-400 font-normal">/ ${activeQueue.maxCapacity}</span></span>
            </div>

            <div class="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-100">
              <span class="text-xs font-medium text-slate-600">Dynamic Avg Service:</span>
              <div class="flex items-center gap-1">
                <span class="text-lg font-bold font-mono text-blue-600">~${effectiveAvgTime}m</span>
                <button id="btn-edit-avg" title="Change service time" class="text-slate-400 hover:text-slate-700 text-xs ml-1">✏️</button>
              </div>
            </div>

            <div class="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-100">
              <span class="text-xs font-medium text-slate-600">Total Est. Clearance:</span>
              <span class="text-lg font-bold font-mono text-slate-900">~${estTotalWaitMinutes}m</span>
            </div>

            <div class="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-100">
              <span class="text-xs font-medium text-slate-600">Served Today:</span>
              <span class="text-lg font-bold font-mono text-emerald-600">${activeQueue.stats.totalServedToday || 0}</span>
            </div>
          </div>

          <div class="text-[11px] text-slate-400 text-center pt-2">
            Updated live dynamically as customers are processed.
          </div>
        </div>

      </div>

      <!-- LIVE QUEUE TABLE -->
      <div class="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        <div class="p-5 border-b border-slate-100 flex items-center justify-between">
          <div class="flex items-center gap-2">
            <h2 class="text-base font-bold text-slate-900">Live Active Queue Order</h2>
            <span class="text-xs bg-slate-100 text-slate-700 font-semibold px-2.5 py-0.5 rounded-full font-mono">
              ${waitingCount} waiting
            </span>
          </div>
          <span class="text-xs text-slate-400 hidden sm:inline">
            Notice: Ticket # and Service Position are distinct!
          </span>
        </div>

        <div class="overflow-x-auto">
          <table class="w-full text-left text-xs">
            <thead class="bg-slate-50 text-slate-500 uppercase tracking-wider font-semibold border-b border-slate-100">
              <tr>
                <th class="py-3.5 px-4">Position</th>
                <th class="py-3.5 px-4">Ticket #</th>
                <th class="py-3.5 px-4">Customer</th>
                <th class="py-3.5 px-4">Status</th>
                <th class="py-3.5 px-4">Est. Wait</th>
                <th class="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100 font-medium text-slate-700">
              ${activeWaiting.length === 0 ? `
                <tr>
                  <td colspan="6" class="py-12 text-center text-slate-400 text-sm">
                    No customers currently waiting in queue.
                  </td>
                </tr>
              ` : activeWaiting.map(t => {
                const isNext = t.currentPosition === 1;
                const isPostponed = t.status === 'postponed' || (t.postponementsUsed > 0);
                const isApproaching = t.currentPosition <= 3;
                const waitStr = QueueAlgorithm.formatEstimatedWait(t.peopleAhead, effectiveAvgTime, t.status);

                return `
                  <tr class="hover:bg-slate-50/80 transition ${isNext ? 'bg-blue-50/30 font-semibold' : ''}">
                    <!-- Position Column -->
                    <td class="py-3.5 px-4">
                      <div class="flex items-center gap-2">
                        <span class="w-7 h-7 rounded-lg ${isNext ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-700'} font-mono font-bold flex items-center justify-center text-xs">
                          ${t.currentPosition}
                        </span>
                        ${isNext ? '<span class="text-[10px] uppercase font-bold text-blue-600">NEXT</span>' : ''}
                      </div>
                    </td>

                    <!-- Ticket # Column (Immutable!) -->
                    <td class="py-3.5 px-4 font-mono font-bold text-sm text-slate-900">
                      #${t.ticketNumber}
                    </td>

                    <!-- Customer Info -->
                    <td class="py-3.5 px-4">
                      <div class="font-bold text-slate-800">${t.customerName}</div>
                      <div class="text-[11px] text-slate-400">${t.serviceNote || "General"}</div>
                    </td>

                    <!-- Status Pill -->
                    <td class="py-3.5 px-4">
                      <div class="flex items-center gap-1.5">
                        <span class="px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                          t.status === 'postponed' 
                            ? 'bg-purple-100 text-purple-700' 
                            : isApproaching 
                            ? 'bg-amber-100 text-amber-700' 
                            : 'bg-slate-100 text-slate-700'
                        }">
                          ${t.status === 'postponed' ? '⏳ Postponed' : isApproaching ? 'Approaching' : 'Waiting'}
                        </span>
                        ${t.almostThere ? `
                          <span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 flex items-center gap-1" title="Customer alerted they are returning">
                            ⚡ Returning
                          </span>
                        ` : ''}
                      </div>
                    </td>

                    <!-- Est. Wait -->
                    <td class="py-3.5 px-4 text-slate-600 font-mono">
                      ${waitStr}
                    </td>

                    <!-- Action Dropdown / Buttons -->
                    <td class="py-3.5 px-4 text-right">
                      <div class="flex items-center justify-end gap-1.5">
                        ${isNext ? `
                          <button data-tkt-id="${t.id}" class="btn-table-call px-2.5 py-1 rounded-lg bg-blue-600 text-white hover:bg-blue-700 text-xs font-semibold shadow-sm transition">
                            Call
                          </button>
                        ` : `
                          <button data-tkt-id="${t.id}" class="btn-table-call px-2 py-1 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 text-xs font-medium transition">
                            Call
                          </button>
                        `}

                        <button data-tkt-id="${t.id}" class="btn-table-skip px-2 py-1 rounded-lg text-slate-400 hover:text-amber-600 hover:bg-amber-50 text-xs transition" title="Skip">
                          Skip
                        </button>

                        <button data-tkt-id="${t.id}" class="btn-table-remove px-2 py-1 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 text-xs transition" title="Remove">
                          ✕
                        </button>
                      </div>
                    </td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  `;

  // Attach event handlers
  container.querySelector('#btn-toggle-pause').onclick = () => {
    store.togglePause(queueId);
    navigate('host');
  };

  container.querySelector('#btn-show-qr').onclick = () => navigate('qr');
  container.querySelector('#btn-show-display').onclick = () => navigate('display');
  container.querySelector('#btn-add-customer').onclick = () => {
    const name = prompt("Enter customer name:", "Walk-in Student");
    if (name) {
      store.joinQueue(queueId, { customerName: name, serviceNote: "Walk-in Counter", isCurrentUser: false });
      window.showToast(`Added ticket for ${name}!`, "success");
      navigate('host');
    }
  };

  container.querySelector('#btn-call-next').onclick = () => {
    const called = store.callNext(queueId);
    if (called) {
      window.showToast(`Now calling Ticket #${called.ticketNumber} (${called.customerName})!`, "success");
    } else {
      window.showToast("No customers currently waiting in queue.", "info");
    }
    navigate('host');
  };

  const markServedBtn = container.querySelector('#btn-mark-served');
  if (markServedBtn && currentServingTicket) {
    markServedBtn.onclick = () => {
      store.markServed(queueId, currentServingTicket.id);
      window.showToast(`Ticket #${currentServingTicket.ticketNumber} marked as Served!`, "success");
      navigate('host');
    };
  }

  const markSkipBtn = container.querySelector('#btn-mark-skip');
  if (markSkipBtn && currentServingTicket) {
    markSkipBtn.onclick = () => {
      store.markSkipped(queueId, currentServingTicket.id);
      window.showToast(`Ticket #${currentServingTicket.ticketNumber} skipped (no response).`, "warning");
      navigate('host');
    };
  }

  const markMissBtn = container.querySelector('#btn-mark-miss');
  if (markMissBtn && currentServingTicket) {
    markMissBtn.onclick = () => {
      store.markMissed(queueId, currentServingTicket.id);
      window.showToast(`Ticket #${currentServingTicket.ticketNumber} marked as Missed.`, "warning");
      navigate('host');
    };
  }

  // Edit average service time
  container.querySelector('#btn-edit-avg').onclick = () => {
    const val = prompt("Enter new approximate service time per person (minutes):", activeQueue.avgServiceTimeMinutes);
    if (val && !isNaN(val)) {
      store.updateServiceTime(queueId, parseFloat(val));
      window.showToast(`Average service time updated to ${val} min!`, "info");
      navigate('host');
    }
  };

  // Table action buttons
  container.querySelectorAll('.btn-table-call').forEach(btn => {
    btn.onclick = () => {
      const tid = btn.getAttribute('data-tkt-id');
      const target = activeQueue.tickets.find(t => t.id === tid);
      if (target) {
        // If someone else is serving, finalize them
        if (currentServingTicket) {
          store.markServed(queueId, currentServingTicket.id, false);
        }
        target.status = 'serving';
        target.calledAt = new Date().toISOString();
        activeQueue.currentServingTicket = target.ticketNumber;
        QueueAlgorithm.annotatePositions(activeQueue.tickets);
        store.save(true, 'CALL_NEXT', { queueId, ticketNumber: target.ticketNumber });
        window.showToast(`Calling Ticket #${target.ticketNumber}!`, "success");
        navigate('host');
      }
    };
  });

  container.querySelectorAll('.btn-table-skip').forEach(btn => {
    btn.onclick = () => {
      const tid = btn.getAttribute('data-tkt-id');
      store.markSkipped(queueId, tid);
      navigate('host');
    };
  });

  container.querySelectorAll('.btn-table-remove').forEach(btn => {
    btn.onclick = () => {
      const tid = btn.getAttribute('data-tkt-id');
      if (confirm("Remove this ticket from queue?")) {
        store.removeTicket(queueId, tid);
        navigate('host');
      }
    };
  });
}
