// Screen 3: Create New Queue View

import { DemoDataService } from '../demoData.js';

export function renderCreateQueueView(container, store, navigate) {
  const templates = DemoDataService.getTemplates();

  container.innerHTML = `
    <div class="max-w-2xl mx-auto px-4 py-8">
      <div class="mb-6 flex items-center justify-between">
        <button id="btn-back" class="text-sm font-medium text-slate-500 hover:text-slate-800 flex items-center gap-1 transition">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 19l-7-7m0 0l7-7m-7 7h18"/></svg>
          Back to Dashboard
        </button>
        <span class="text-xs font-semibold uppercase tracking-wider text-blue-600 bg-blue-50 px-3 py-1 rounded-full border border-blue-100">
          Queue Setup Wizard
        </span>
      </div>

      <div class="bg-white rounded-2xl border border-slate-200 shadow-xl overflow-hidden">
        <div class="p-6 border-b border-slate-100 bg-slate-50/50">
          <h2 class="text-xl font-bold text-slate-900">Create a New Queue</h2>
          <p class="text-sm text-slate-500 mt-1">
            Configure your service counter settings. A custom QR code and join link will be generated automatically.
          </p>
        </div>

        <!-- Quick Templates -->
        <div class="p-6 bg-blue-50/40 border-b border-blue-100/60">
          <label class="block text-xs font-bold text-blue-900 uppercase tracking-wider mb-2">
            💡 Or Select a Preset Template:
          </label>
          <div class="grid grid-cols-2 sm:grid-cols-4 gap-2">
            ${templates.map((tpl, i) => `
              <button data-tpl-idx="${i}" class="btn-template text-left p-2.5 rounded-xl border border-blue-200 bg-white hover:border-blue-500 hover:shadow-sm transition text-xs">
                <div class="font-semibold text-slate-800 truncate">${tpl.name}</div>
                <div class="text-slate-500 text-[11px]">${tpl.avgTime}m/person</div>
              </button>
            `).join('')}
          </div>
        </div>

        <form id="form-create-queue" class="p-6 space-y-5">
          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1.5">Queue Name *</label>
            <input id="queue-name" type="text" required placeholder="e.g. Student Affairs Counter" value="College Administrative Office" class="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label class="block text-xs font-semibold text-slate-700 mb-1.5">Counter / Room Designation</label>
              <input id="queue-counter" type="text" placeholder="e.g. Counter 3 or Room 102" value="Counter 2 (Academic Verification)" class="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
            </div>

            <div>
              <label class="block text-xs font-semibold text-slate-700 mb-1.5">Category</label>
              <select id="queue-category" class="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white">
                <option value="College & University">College Office / University</option>
                <option value="Healthcare & Clinics">Healthcare & Clinics</option>
                <option value="Banking & Finance">Banking & Finance</option>
                <option value="Salon & Wellness">Salon & Spa</option>
                <option value="Retail & Print Shop">Print / Photocopy Shop</option>
                <option value="Government Service">Government Counter</option>
              </select>
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label class="block text-xs font-semibold text-slate-700 mb-1.5">
                Avg Service Time per Person (minutes) *
              </label>
              <div class="relative">
                <input id="queue-avg-time" type="number" step="0.5" min="0.5" max="60" required value="3" class="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                <span class="absolute right-3.5 top-2.5 text-xs text-slate-400">min</span>
              </div>
              <p class="text-[11px] text-slate-400 mt-1">Used to compute live estimated waiting times.</p>
            </div>

            <div>
              <label class="block text-xs font-semibold text-slate-700 mb-1.5">
                Maximum Queue Capacity
              </label>
              <div class="relative">
                <input id="queue-capacity" type="number" min="5" max="500" required value="60" class="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                <span class="absolute right-3.5 top-2.5 text-xs text-slate-400">people</span>
              </div>
              <p class="text-[11px] text-slate-400 mt-1">Caps joining when limit is reached.</p>
            </div>
          </div>

          <div class="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
            <button type="button" id="btn-cancel" class="px-5 py-2.5 rounded-xl border border-slate-200 text-slate-600 font-semibold text-sm hover:bg-slate-50 transition">
              Cancel
            </button>
            <button type="submit" class="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm shadow-md transition">
              Create Queue & View Dashboard
            </button>
          </div>
        </form>
      </div>
    </div>
  `;

  // Wire back/cancel
  container.querySelector('#btn-back').onclick = () => navigate('host');
  container.querySelector('#btn-cancel').onclick = () => navigate('host');

  // Wire template clicks
  container.querySelectorAll('.btn-template').forEach(btn => {
    btn.onclick = () => {
      const idx = btn.getAttribute('data-tpl-idx');
      const tpl = templates[idx];
      if (tpl) {
        container.querySelector('#queue-name').value = tpl.name;
        container.querySelector('#queue-counter').value = tpl.counter;
        container.querySelector('#queue-avg-time').value = tpl.avgTime;
        container.querySelector('#queue-capacity').value = tpl.capacity;
      }
    };
  });

  // Submit form
  container.querySelector('#form-create-queue').onsubmit = (e) => {
    e.preventDefault();
    const name = container.querySelector('#queue-name').value;
    const counter = container.querySelector('#queue-counter').value;
    const category = container.querySelector('#queue-category').value;
    const avgServiceTimeMinutes = container.querySelector('#queue-avg-time').value;
    const maxCapacity = container.querySelector('#queue-capacity').value;

    const created = store.createQueue({
      name,
      counter,
      category,
      avgServiceTimeMinutes,
      maxCapacity,
      initialTicket: 1
    });

    navigate('host');
  };
}
