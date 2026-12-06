// Screen 6: "Delay My Turn" Postponement Modal with Interactive Preview

import { QueueAlgorithm } from '../algorithm.js';

export class DelayModal {
  static open({ ticket, queue, onConfirm, onClose }) {
    // Remove existing modal if any
    const existing = document.getElementById('delay-modal-backdrop');
    if (existing) existing.remove();

    const activeWaiting = QueueAlgorithm.getActiveWaitingQueue(queue.tickets);
    const totalWaiting = activeWaiting.length;
    const currentPos = ticket.currentPosition;
    const postponementsUsed = ticket.postponementsUsed || 0;
    const remaining = Math.max(0, 2 - postponementsUsed);

    // Generate options (+2, +5, +8, etc.)
    const options = QueueAlgorithm.generateDelayOptions(currentPos, totalWaiting);
    let selectedTarget = options.length > 0 ? options[0].position : currentPos + 1;

    // Check if eligible
    const validation = QueueAlgorithm.validatePostponement(ticket, currentPos + 1, activeWaiting);

    const backdrop = document.createElement('div');
    backdrop.id = 'delay-modal-backdrop';
    backdrop.className = 'fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in';

    backdrop.innerHTML = `
      <div class="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 space-y-5 animate-scale-up">
        
        <!-- Modal Header -->
        <div class="flex items-center justify-between border-b border-slate-100 pb-4">
          <div class="flex items-center gap-2">
            <span class="p-2 rounded-xl bg-amber-50 text-amber-600">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
            </span>
            <div>
              <h3 class="font-bold text-lg text-slate-900">Delay / Postpone My Turn</h3>
              <p class="text-xs text-slate-500">Need more time? Keep your ticket and move to a later spot.</p>
            </div>
          </div>
          <button id="btn-close-modal" class="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/></svg>
          </button>
        </div>

        <!-- Ticket & Fairness Status Banner -->
        <div class="flex items-center justify-between bg-slate-50 p-3.5 rounded-2xl border border-slate-200/80 text-xs">
          <div>
            <span class="text-slate-500 font-medium">Ticket:</span>
            <span class="font-bold text-slate-900 font-mono ml-1">#${ticket.ticketNumber}</span>
          </div>
          <div>
            <span class="text-slate-500 font-medium">Current Pos:</span>
            <span class="font-bold text-blue-600 font-mono ml-1">#${currentPos}</span>
          </div>
          <div>
            <span class="text-slate-500 font-medium">Delays Left:</span>
            <span class="font-bold ${remaining > 0 ? 'text-emerald-600' : 'text-rose-600'} font-mono ml-1">${remaining} of 2</span>
          </div>
        </div>

        ${!validation.allowed ? `
          <div class="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs leading-relaxed">
            <strong>Cannot Postpone:</strong> ${validation.reason}
          </div>
        ` : `
          <!-- Position Selection Choices -->
          <div>
            <label class="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
              Select Your Desired Later Position:
            </label>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-48 overflow-y-auto pr-1" id="delay-options-list">
              ${options.map((opt, i) => `
                <button type="button" data-pos="${opt.position}" class="opt-choice text-left p-3 rounded-xl border-2 ${i === 0 ? 'border-blue-600 bg-blue-50/50' : 'border-slate-200 bg-white hover:border-slate-300'} transition flex items-center justify-between">
                  <div>
                    <div class="font-bold text-slate-800 text-sm">Position #${opt.position}</div>
                    <div class="text-[11px] text-slate-500">+${opt.offset} spots later (~${Math.round(opt.offset * queue.avgServiceTimeMinutes)} min extra)</div>
                  </div>
                  <div class="w-4 h-4 rounded-full border-2 border-current flex items-center justify-center ${i === 0 ? 'text-blue-600' : 'text-slate-300'}">
                    <span class="w-2 h-2 rounded-full ${i === 0 ? 'bg-blue-600' : 'bg-transparent'}"></span>
                  </div>
                </button>
              `).join('')}
            </div>
          </div>

          <!-- Fairness & Reordering Guarantee -->
          <div class="p-3.5 bg-blue-50/70 border border-blue-200/70 rounded-2xl text-xs text-blue-900 space-y-1.5">
            <div class="font-semibold flex items-center gap-1.5 text-blue-800">
              <svg class="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
              Mathematical Fairness In Effect:
            </div>
            <p class="text-[11px] text-blue-700 leading-normal" id="preview-text">
              Ticket <strong>#${ticket.ticketNumber}</strong> will move from position <strong>#${currentPos}</strong> to position <strong id="preview-target-num">#${selectedTarget}</strong>.
              All ${selectedTarget - currentPos} people behind you will automatically shift forward by 1 spot!
            </p>
          </div>
        `}

        <!-- Footer Actions -->
        <div class="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
          <button id="btn-cancel-delay" class="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-600 font-semibold text-xs hover:bg-slate-50 transition">
            Close
          </button>
          ${validation.allowed ? `
            <button id="btn-confirm-delay" class="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs shadow-md shadow-blue-600/20 transition active:scale-95 flex items-center gap-1.5">
              Confirm & Move to Position #${selectedTarget}
            </button>
          ` : ''}
        </div>

      </div>
    `;

    document.body.appendChild(backdrop);

    // Event listeners
    const close = () => {
      backdrop.remove();
      if (onClose) onClose();
    };

    backdrop.querySelector('#btn-close-modal').onclick = close;
    backdrop.querySelector('#btn-cancel-delay').onclick = close;

    // Option selections
    const choiceButtons = backdrop.querySelectorAll('.opt-choice');
    const previewTargetNum = backdrop.querySelector('#preview-target-num');
    const previewText = backdrop.querySelector('#preview-text');
    const confirmBtn = backdrop.querySelector('#btn-confirm-delay');

    choiceButtons.forEach(btn => {
      btn.onclick = () => {
        const targetPos = parseInt(btn.getAttribute('data-pos'), 10);
        selectedTarget = targetPos;

        choiceButtons.forEach(b => {
          b.classList.remove('border-blue-600', 'bg-blue-50/50');
          b.classList.add('border-slate-200', 'bg-white');
          const dot = b.querySelector('span');
          if (dot) dot.classList.replace('bg-blue-600', 'bg-transparent');
        });

        btn.classList.add('border-blue-600', 'bg-blue-50/50');
        btn.classList.remove('border-slate-200', 'bg-white');
        const activeDot = btn.querySelector('span');
        if (activeDot) activeDot.classList.replace('bg-transparent', 'bg-blue-600');

        if (previewTargetNum) previewTargetNum.textContent = `#${selectedTarget}`;
        if (previewText) {
          const shifted = selectedTarget - currentPos;
          previewText.innerHTML = `Ticket <strong>#${ticket.ticketNumber}</strong> will move from position <strong>#${currentPos}</strong> to position <strong>#${selectedTarget}</strong>. All ${shifted} people between will automatically shift forward by 1 spot!`;
        }
        if (confirmBtn) {
          confirmBtn.textContent = `Confirm & Move to Position #${selectedTarget}`;
        }
      };
    });

    if (confirmBtn) {
      confirmBtn.onclick = () => {
        backdrop.remove();
        onConfirm(selectedTarget);
      };
    }
  }
}
