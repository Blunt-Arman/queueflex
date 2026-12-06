// Screen 5 & 7: Customer Ticket Dashboard & Live Remote Queue Tracker

import { QueueAlgorithm } from '../algorithm.js';
import { DelayModal } from './delayModal.js';
import { sound } from '../sound.js';

export function renderCustomerView(container, store, navigate) {
  const activeTicket = store.getMyTicket();
  const activeQueue = store.getActiveQueue();

  if (!activeTicket || !activeQueue) {
    container.innerHTML = `
      <div class="max-w-md mx-auto px-4 py-16 text-center space-y-4">
        <div class="w-16 h-16 rounded-full bg-blue-50 text-blue-600 mx-auto flex items-center justify-center">
          <svg class="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z"/></svg>
        </div>
        <h2 class="text-xl font-bold text-slate-800">No Active Ticket Found</h2>
        <p class="text-sm text-slate-500">
          You don't currently have an active ticket in this browser session. You can join the demo queue or scan a QR code.
        </p>
        <div class="pt-2 flex flex-col sm:flex-row items-center justify-center gap-2">
          <button id="btn-demo-tkt" class="w-full sm:w-auto px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-semibold transition">
            Load Demo Ticket (#50)
          </button>
          <button id="btn-goto-join" class="w-full sm:w-auto px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-sm font-semibold transition">
            Join Queue via Code
          </button>
        </div>
      </div>
    `;

    container.querySelector('#btn-demo-tkt').onclick = () => {
      const demo = store.getActiveQueue();
      if (demo) {
        const tkt50 = demo.tickets.find(t => t.ticketNumber === 50) || demo.tickets[0];
        if (tkt50) {
          store.setMyTicketInfo(demo.id, tkt50.id, tkt50.ticketNumber);
          navigate('customer');
        }
      }
    };
    container.querySelector('#btn-goto-join').onclick = () => navigate('qr');
    return;
  }

  // Calculate dynamic stats
  const activeWaiting = QueueAlgorithm.getActiveWaitingQueue(activeQueue.tickets);
  const totalWaiting = activeWaiting.length;
  const isServing = activeTicket.status === 'serving';
  const isServed = activeTicket.status === 'served';
  const isSkipped = activeTicket.status === 'skipped';
  const isMissed = activeTicket.status === 'missed';
  const isCancelled = activeTicket.status === 'cancelled';

  // If finalized, redirect to completed
  if (isServed || isSkipped || isMissed || isCancelled) {
    navigate('completed');
    return;
  }

  const effectiveAvgTime = QueueAlgorithm.calculateEffectiveServiceTime(
    activeQueue.serviceDurationsHistory,
    activeQueue.avgServiceTimeMinutes
  );

  const currentPos = activeTicket.currentPosition || 1;
  const peopleAhead = Math.max(0, currentPos - 1);
  const peopleBehind = Math.max(0, totalWaiting - currentPos);
  const estimatedWaitStr = QueueAlgorithm.formatEstimatedWait(peopleAhead, effectiveAvgTime, activeTicket.status);

  const postponementsUsed = activeTicket.postponementsUsed || 0;
  const postponementsRemaining = Math.max(0, 2 - postponementsUsed);
  const isApproaching = currentPos <= 3 && !isServing;
  const isLastInLine = currentPos >= totalWaiting && !isServing;

  // Render Mobile-first Ticket View
  container.innerHTML = `
    <div class="max-w-md mx-auto px-4 py-6">
      <!-- Back / Top Navigation -->
      <div class="flex items-center justify-between mb-4">
        <button id="btn-back-home" class="text-xs font-semibold text-slate-500 hover:text-slate-800 flex items-center gap-1 transition">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 19l-7-7m0 0l7-7m-7 7h18"/></svg>
          Home
        </button>

        <!-- Ticket Selector Dropdown for Evaluator Testing -->
        <div class="flex items-center gap-1.5">
          <label class="text-[11px] text-slate-400 font-medium">Switch Ticket:</label>
          <select id="select-ticket-switch" class="text-xs font-mono font-bold py-1 px-2 rounded-lg bg-white border border-slate-200 text-slate-700 shadow-sm focus:outline-none focus:ring-1 focus:ring-blue-500">
            ${activeWaiting.map(t => `
              <option value="${t.id}" ${t.id === activeTicket.id ? 'selected' : ''}>
                #${t.ticketNumber} (Pos ${t.currentPosition})
              </option>
            `).join('')}
          </select>
        </div>
      </div>

      <!-- Live Urgent Alerts -->
      ${isServing ? `
        <div class="mb-5 p-4 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-lg animate-ring-flash">
          <div class="flex items-start gap-3">
            <span class="text-2xl">🔔</span>
            <div>
              <h3 class="font-extrabold text-base tracking-tight">IT'S YOUR TURN!</h3>
              <p class="text-xs text-emerald-100 mt-0.5">Please proceed immediately to <strong>${activeQueue.counter || "the counter"}</strong>.</p>
            </div>
          </div>
        </div>
      ` : isApproaching ? `
        <div class="mb-5 p-4 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-md animate-pulse-subtle">
          <div class="flex items-start gap-3">
            <span class="text-2xl">⚠️</span>
            <div>
              <h3 class="font-bold text-sm tracking-tight">Your Turn is Approaching!</h3>
              <p class="text-xs text-amber-100 mt-0.5">You are #${currentPos} in line. Please start walking back to the service area.</p>
            </div>
          </div>
        </div>
      ` : ''}

      <!-- DIGITAL TICKET CARD (Perforated Design) -->
      <div class="ticket-card border border-slate-200/80 mb-5">
        <!-- Top Half: Header & Big Ticket Number -->
        <div class="p-6 text-center bg-gradient-to-b from-blue-50/50 to-white">
          <div class="text-[11px] font-bold uppercase tracking-widest text-slate-400 mb-1">
            ${activeQueue.name}
          </div>
          <div class="text-xs font-semibold text-slate-600 mb-3">
            ${activeQueue.counter || "General Counter"}
          </div>

          <div class="inline-block px-7 py-4 rounded-2xl bg-slate-900 text-white shadow-xl shadow-slate-900/10 mb-2">
            <div class="text-[10px] font-bold uppercase tracking-widest text-slate-400">
              Your Digital Ticket
            </div>
            <div class="text-5xl font-black font-mono tracking-tight text-white mt-1">
              #${activeTicket.ticketNumber}
            </div>
          </div>

          <div class="text-xs text-slate-500 mt-1 font-medium">
            Name: <span class="text-slate-800 font-bold">${activeTicket.customerName}</span>
          </div>
        </div>

        <!-- Ticket Perforation Cutouts -->
        <div class="ticket-notch-left"></div>
        <div class="ticket-notch-right"></div>
        <div class="ticket-dashed-line"></div>

        <!-- Bottom Half: Live Metrics & Position -->
        <div class="p-6 pt-8 bg-white space-y-4">
          
          <!-- Key Metrics Grid -->
          <div class="grid grid-cols-3 gap-2 text-center">
            <div class="p-3 bg-slate-50 rounded-xl border border-slate-100">
              <div class="text-[11px] font-semibold text-slate-500 uppercase tracking-wide">Position</div>
              <div class="text-2xl font-black ${isServing ? 'text-emerald-600' : 'text-blue-600'} font-mono mt-0.5">
                ${isServing ? 'NOW' : `#${currentPos}`}
              </div>
            </div>

            <div class="p-3 bg-slate-50 rounded-xl border border-slate-100">
              <div class="text-[11px] font-semibold text-slate-500 uppercase tracking-wide">Ahead</div>
              <div class="text-2xl font-black text-slate-800 font-mono mt-0.5">
                ${isServing ? '0' : peopleAhead}
              </div>
            </div>

            <div class="p-3 bg-slate-50 rounded-xl border border-slate-100">
              <div class="text-[11px] font-semibold text-slate-500 uppercase tracking-wide">Est. Wait</div>
              <div class="text-sm font-black text-slate-800 mt-2 truncate">
                ${estimatedWaitStr}
              </div>
            </div>
          </div>

          <!-- Status Indicator Pill -->
          <div class="flex items-center justify-between px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-100 text-xs">
            <span class="text-slate-500 font-medium">Queue Status:</span>
            <div class="flex items-center gap-1.5 font-bold ${
              isServing ? 'text-emerald-600' : isApproaching ? 'text-amber-600' : 'text-blue-600'
            }">
              <span class="w-2 h-2 rounded-full ${
                isServing ? 'bg-emerald-500 animate-ping' : isApproaching ? 'bg-amber-500 animate-pulse' : 'bg-blue-600'
              }"></span>
              ${isServing ? 'Now Serving' : isApproaching ? 'Approaching Turn' : 'Waiting in Queue'}
            </div>
          </div>

          <!-- Behind & Postponement Stats -->
          <div class="bg-blue-50/50 rounded-xl p-3 border border-blue-100 flex items-center justify-between text-xs">
            <div>
              <span class="text-slate-500 font-medium">People behind you:</span>
              <span class="font-bold text-slate-800 font-mono ml-1">${peopleBehind}</span>
            </div>
            <div>
              <span class="text-slate-500 font-medium">Delays left:</span>
              <span class="font-bold ${postponementsRemaining > 0 ? 'text-blue-600' : 'text-rose-600'} font-mono ml-1">
                ${postponementsRemaining} / 2
              </span>
            </div>
          </div>

          ${activeTicket.almostThere ? `
            <div class="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs flex items-center justify-center gap-2 font-medium">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/></svg>
              Host notified: You are returning to counter!
            </div>
          ` : ''}

          <!-- Postponement History Notice (if already postponed) -->
          ${activeTicket.postponeHistory && activeTicket.postponeHistory.length > 0 ? `
            <div class="p-2.5 rounded-xl bg-purple-50 border border-purple-200 text-purple-800 text-[11px] text-center font-medium">
              ⏳ Postponed previously from Position #${activeTicket.postponeHistory[0].fromPosition} to #${activeTicket.postponeHistory[0].toPosition}
            </div>
          ` : ''}

        </div>
      </div>

      <!-- Action Buttons -->
      <div class="space-y-3">
        
        <!-- Main Feature: Delay My Turn -->
        ${isLastInLine ? `
          <div class="bg-amber-50 border border-amber-200 rounded-2xl p-4 text-xs text-amber-900 space-y-2">
            <div class="font-bold flex items-center gap-1.5">
              <span>ℹ️</span> You are currently the last person in line (#${currentPos} of ${totalWaiting}).
            </div>
            <p class="text-[11px] text-amber-800 leading-relaxed">
              Queue fairness rules allow delaying only when other people are behind you to take your spot.
            </p>
            <button id="btn-add-behind-me" class="w-full py-2 px-3 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs shadow-sm transition flex items-center justify-center gap-1.5">
              <span>+ Add a Person Behind Me to Test Delaying</span>
            </button>
          </div>
        ` : `
          <button id="btn-delay-turn" ${postponementsRemaining === 0 || isServing ? 'disabled' : ''} class="w-full py-3.5 px-4 rounded-2xl bg-blue-600 hover:bg-blue-700 disabled:bg-slate-200 disabled:text-slate-400 disabled:cursor-not-allowed text-white font-bold text-sm shadow-lg shadow-blue-600/20 transition transform active:scale-98 flex items-center justify-center gap-2">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
            Delay My Turn (Postpone)
          </button>
        `}

        <!-- I'm Almost There Button -->
        <button id="btn-almost-there" ${activeTicket.almostThere ? 'disabled' : ''} class="w-full py-3 px-4 rounded-2xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold text-xs shadow-sm transition active:scale-98 flex items-center justify-center gap-2 disabled:opacity-50">
          <svg class="w-4 h-4 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z"/></svg>
          ${activeTicket.almostThere ? "Host Notified: Almost There" : "I'm Almost There (Notify Host)"}
        </button>

        <!-- Leave Queue -->
        <button id="btn-leave-queue" class="w-full py-2 text-center text-xs font-semibold text-rose-500 hover:text-rose-700 transition">
          Leave Queue & Cancel Ticket
        </button>
      </div>

      <!-- Mathematical Guarantee Rationale -->
      <div class="mt-6 text-center text-[11px] text-slate-400 leading-relaxed max-w-xs mx-auto">
        Your ticket number <strong>#${activeTicket.ticketNumber}</strong> remains immutable.
        Postponing shifts your service position while advancing people behind you.
      </div>
    </div>
  `;

  // Navigation handlers
  container.querySelector('#btn-back-home').onclick = () => navigate('landing');

  // Switch ticket dropdown
  const switchSelect = container.querySelector('#select-ticket-switch');
  if (switchSelect) {
    switchSelect.onchange = (e) => {
      store.switchMyTicket(activeQueue.id, e.target.value);
      navigate('customer');
    };
  }

  // Delay My Turn Click
  const delayBtn = container.querySelector('#btn-delay-turn');
  if (delayBtn) {
    delayBtn.onclick = () => {
      DelayModal.open({
        ticket: activeTicket,
        queue: activeQueue,
        onConfirm: (targetPos) => {
          try {
            const res = store.postponeTicket(activeQueue.id, activeTicket.id, targetPos);
            window.showToast(`Turn successfully delayed to Position #${res.newPosition}! Others stepped forward.`, 'success', 5000);
            navigate('customer');
          } catch (err) {
            window.showToast(err.message, 'error');
          }
        }
      });
    };
    if (window.location.hash.includes('modal=delay')) {
      setTimeout(() => delayBtn.click(), 200);
    }
  }

  // Add person behind me shortcut
  const addBehindBtn = container.querySelector('#btn-add-behind-me');
  if (addBehindBtn) {
    addBehindBtn.onclick = () => {
      const newTkt = store.addDemoCustomer(activeQueue.id);
      window.showToast(`Added ${newTkt.customerName} (Ticket #${newTkt.ticketNumber}) behind you! You can now postpone.`, 'success');
      navigate('customer');
    };
  }

  // I'm Almost There Click
  const almostBtn = container.querySelector('#btn-almost-there');
  if (almostBtn) {
    almostBtn.onclick = () => {
      store.signalAlmostThere(activeQueue.id, activeTicket.id);
      window.showToast("Host notified that you're on your way!", "success");
      navigate('customer');
    };
  }

  // Leave Queue Click
  container.querySelector('#btn-leave-queue').onclick = () => {
    if (confirm("Are you sure you want to leave this queue? Your ticket will be cancelled.")) {
      store.leaveQueue(activeQueue.id, activeTicket.id);
      window.showToast("You have left the queue.", "info");
      navigate('landing');
    }
  };
}
