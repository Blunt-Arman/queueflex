// Screen 9: Queue Completed / Thank You View

export function renderCompletedView(container, store, navigate) {
  const activeTicket = store.getMyTicket();
  const activeQueue = store.getActiveQueue();

  const status = activeTicket ? activeTicket.status : 'served';
  const ticketNumber = activeTicket ? activeTicket.ticketNumber : 50;

  const isServed = status === 'served';
  const isSkipped = status === 'skipped';
  const isMissed = status === 'missed';

  container.innerHTML = `
    <div class="max-w-md mx-auto px-4 py-12 text-center">
      <div class="bg-white rounded-3xl border border-slate-200 p-8 shadow-xl space-y-6">
        
        <!-- Status Icon Badge -->
        <div class="w-20 h-20 rounded-full mx-auto flex items-center justify-center ${
          isServed 
            ? 'bg-emerald-50 text-emerald-600' 
            : isSkipped 
            ? 'bg-amber-50 text-amber-600' 
            : 'bg-rose-50 text-rose-600'
        }">
          ${isServed ? `
            <svg class="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/></svg>
          ` : isSkipped ? `
            <svg class="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/></svg>
          ` : `
            <svg class="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/></svg>
          `}
        </div>

        <!-- Heading -->
        <div>
          <span class="text-xs font-mono font-bold text-slate-400 uppercase tracking-widest">
            Ticket #${ticketNumber}
          </span>
          <h2 class="text-2xl font-black text-slate-900 mt-1">
            ${isServed ? "Service Completed!" : isSkipped ? "Turn Skipped" : "Service Concluded"}
          </h2>
          <p class="text-xs text-slate-500 mt-1">
            ${isServed 
              ? "Thank you for using QueueFlex. We hope you enjoyed not standing in line!" 
              : "Your ticket was called but not answered in time. You may rejoin the queue at any time."
            }
          </p>
        </div>

        <!-- Experience Stats Summary -->
        <div class="bg-slate-50 p-4 rounded-2xl border border-slate-100 space-y-2 text-xs text-slate-600">
          <div class="flex items-center justify-between">
            <span>Waiting Experience:</span>
            <span class="font-bold text-slate-800">Remote / Mobile</span>
          </div>
          <div class="flex items-center justify-between">
            <span>Postponements Used:</span>
            <span class="font-bold text-slate-800">${activeTicket ? activeTicket.postponementsUsed || 0 : 0} of 2</span>
          </div>
          <div class="flex items-center justify-between">
            <span>Estimated Physical Time Saved:</span>
            <span class="font-bold text-emerald-600">~25 - 45 min</span>
          </div>
        </div>

        <!-- Design Thinking Rating Demo -->
        <div class="pt-2">
          <label class="block text-xs font-semibold text-slate-700 mb-2">Rate your QueueFlex experience:</label>
          <div class="flex items-center justify-center gap-2 text-2xl text-amber-400 cursor-pointer">
            <span class="star-rate hover:scale-125 transition">⭐</span>
            <span class="star-rate hover:scale-125 transition">⭐</span>
            <span class="star-rate hover:scale-125 transition">⭐</span>
            <span class="star-rate hover:scale-125 transition">⭐</span>
            <span class="star-rate hover:scale-125 transition">⭐</span>
          </div>
        </div>

        <!-- Action CTA -->
        <div class="space-y-2 pt-2">
          <button id="btn-done-home" class="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm shadow-md transition">
            Back to QueueFlex Home
          </button>
          <button id="btn-rejoin-queue" class="w-full py-2.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 font-semibold text-xs transition">
            Join Queue Again
          </button>
        </div>

      </div>
    </div>
  `;

  // Attach actions
  container.querySelector('#btn-done-home').onclick = () => {
    store.clearMyTicketInfo();
    navigate('landing');
  };

  container.querySelector('#btn-rejoin-queue').onclick = () => {
    store.clearMyTicketInfo();
    navigate('qr');
  };

  container.querySelectorAll('.star-rate').forEach(star => {
    star.onclick = () => {
      window.showToast("Thank you for your feedback!", "success");
    };
  });
}
