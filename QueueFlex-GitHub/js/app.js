// QueueFlex Main Application Router & Orchestrator

import { store } from './state.js';
import { sound } from './sound.js';
import { renderLandingView } from './views/landingView.js';
import { renderHostView } from './views/hostView.js';
import { renderCreateQueueView } from './views/createQueueView.js';
import { renderQrJoinView } from './views/qrJoinView.js';
import { renderCustomerView } from './views/customerView.js';
import { renderPublicDisplayView } from './views/publicDisplayView.js';
import { renderCompletedView } from './views/completedView.js';

class App {
  constructor() {
    this.currentRoute = 'landing';
    this.routeParams = {};
    this.root = document.getElementById('app-root');
    this.navEl = document.getElementById('main-nav');
    this.demoBarEl = document.getElementById('demo-bar');
  }

  init() {
    // Setup Global Toast System
    window.showToast = (msg, type = 'info') => this.showToast(msg, type);

    // Setup Hash Routing
    window.addEventListener('hashchange', () => this.handleRouting());
    this.handleRouting();

    // Subscribe to State Store updates (for local actions AND cross-tab BroadcastChannel sync!)
    store.subscribe((state, event) => {
      this.handleStateUpdate(state, event);
    });

    // Wire global navigation
    this.bindGlobalEvents();
  }

  handleRouting() {
    const hash = window.location.hash.replace(/^#\/?/, '') || 'landing';
    const [path, queryStr] = hash.split('?');
    this.currentRoute = path || 'landing';

    this.routeParams = {};
    if (queryStr) {
      const params = new URLSearchParams(queryStr);
      for (const [k, v] of params.entries()) {
        this.routeParams[k] = v;
      }
    }

    // Hide global header in public display mode for clean fullscreen TV experience
    if (this.currentRoute === 'display') {
      if (this.navEl) this.navEl.classList.add('hidden');
      if (this.demoBarEl) this.demoBarEl.classList.add('hidden');
    } else {
      if (this.navEl) this.navEl.classList.remove('hidden');
      if (this.demoBarEl) {
        if (window.location.hash.includes('clean=1')) {
          this.demoBarEl.classList.add('hidden');
        } else {
          this.demoBarEl.classList.remove('hidden');
        }
      }
    }

    this.render();
  }

  navigate(route, params = {}) {
    let query = '';
    const entries = Object.entries(params);
    if (entries.length > 0) {
      query = '?' + new URLSearchParams(params).toString();
    }
    window.location.hash = `#/${route}${query}`;
  }

  render() {
    if (!this.root) return;

    // Scroll to top
    window.scrollTo({ top: 0, behavior: 'instant' });

    // Highlight active nav links
    document.querySelectorAll('.nav-link').forEach(link => {
      const target = link.getAttribute('data-route');
      if (target === this.currentRoute) {
        link.classList.add('text-blue-600', 'bg-blue-50');
        link.classList.remove('text-slate-600');
      } else {
        link.classList.remove('text-blue-600', 'bg-blue-50');
        link.classList.add('text-slate-600');
      }
    });

    switch (this.currentRoute) {
      case 'landing':
        renderLandingView(this.root, store, (r, p) => this.navigate(r, p));
        break;
      case 'host':
        renderHostView(this.root, store, (r, p) => this.navigate(r, p));
        break;
      case 'create':
        renderCreateQueueView(this.root, store, (r, p) => this.navigate(r, p));
        break;
      case 'qr':
      case 'join':
        renderQrJoinView(this.root, store, (r, p) => this.navigate(r, p), this.routeParams.queue);
        break;
      case 'customer':
        renderCustomerView(this.root, store, (r, p) => this.navigate(r, p));
        break;
      case 'display':
        renderPublicDisplayView(this.root, store, (r, p) => this.navigate(r, p));
        break;
      case 'completed':
        renderCompletedView(this.root, store, (r, p) => this.navigate(r, p));
        break;
      default:
        renderLandingView(this.root, store, (r, p) => this.navigate(r, p));
        break;
    }
  }

  handleStateUpdate(state, event) {
    // If ticket was called while customer is on customer dashboard, show toast & notification
    if (event && event.type === 'CALL_NEXT') {
      const myTicket = store.getMyTicket();
      if (myTicket && myTicket.ticketNumber === event.meta.ticketNumber) {
        this.showToast("🔔 IT'S YOUR TURN! Please proceed to the counter.", "success", 7000);
        this.triggerBrowserNotification("QueueFlex: It's Your Turn!", `Ticket #${myTicket.ticketNumber} is now being served.`);
      }
    } else if (event && event.type === 'ALMOST_THERE') {
      if (this.currentRoute === 'host') {
        this.showToast(`Customer #${event.meta.ticketNumber} signaled: Almost There!`, "info");
      }
    }

    // Re-render current active view so live updates reflect instantly!
    this.render();
  }

  showToast(message, type = 'info', duration = 3500) {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const toast = document.createElement('div');
    const bgColors = {
      success: 'bg-emerald-900/90 text-white border-emerald-700',
      error: 'bg-rose-900/90 text-white border-rose-700',
      warning: 'bg-amber-900/90 text-white border-amber-700',
      info: 'bg-slate-900/90 text-white border-slate-700'
    };

    const icons = {
      success: '✅',
      error: '❌',
      warning: '⚠️',
      info: 'ℹ️'
    };

    toast.className = `toast-item px-4 py-3 rounded-2xl border shadow-xl backdrop-blur-md text-xs font-semibold flex items-center justify-between gap-3 ${bgColors[type] || bgColors.info}`;
    toast.innerHTML = `
      <div class="flex items-center gap-2">
        <span class="text-sm">${icons[type] || 'ℹ️'}</span>
        <span>${message}</span>
      </div>
      <button class="text-slate-400 hover:text-white text-base leading-none">&times;</button>
    `;

    toast.querySelector('button').onclick = () => toast.remove();
    container.appendChild(toast);

    setTimeout(() => {
      if (toast.parentElement) {
        toast.style.opacity = '0';
        toast.style.transform = 'translateY(-10px)';
        setTimeout(() => toast.remove(), 300);
      }
    }, duration);
  }

  triggerBrowserNotification(title, body) {
    if ('Notification' in window && Notification.permission === 'granted') {
      try {
        new Notification(title, { body, icon: 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><text y=".9em" font-size="90">🎟️</text></svg>' });
      } catch (e) {}
    }
  }

  bindGlobalEvents() {
    // Nav Route clicks
    document.querySelectorAll('.nav-link').forEach(link => {
      link.onclick = (e) => {
        e.preventDefault();
        const route = link.getAttribute('data-route');
        this.navigate(route);
      };
    });

    // Sound toggle
    const soundBtn = document.getElementById('btn-toggle-sound');
    if (soundBtn) {
      soundBtn.onclick = () => {
        sound.soundEnabled = !sound.soundEnabled;
        soundBtn.innerHTML = sound.soundEnabled ? '🔊 Sound On' : '🔇 Muted';
        this.showToast(sound.soundEnabled ? "Audio chimes enabled" : "Audio chimes muted", "info");
      };
    }

    // Demo Floating Bar Actions
    const btnSimNext = document.getElementById('demo-sim-next');
    if (btnSimNext) {
      btnSimNext.onclick = () => {
        const activeQ = store.getActiveQueue();
        if (activeQ) {
          const called = store.simulateNext(activeQ.id);
          if (called) {
            this.showToast(`[Demo] Called Ticket #${called.ticketNumber}`, "success");
          } else {
            this.showToast("[Demo] No more waiting tickets.", "info");
          }
        }
      };
    }

    const btnSimDone = document.getElementById('demo-sim-done');
    if (btnSimDone) {
      btnSimDone.onclick = () => {
        const activeQ = store.getActiveQueue();
        if (activeQ) {
          const served = store.simulateServiceDone(activeQ.id);
          if (served) {
            this.showToast(`[Demo] Completed service for Ticket #${served.ticketNumber}`, "success");
          }
        }
      };
    }

    const btnSimAdd = document.getElementById('demo-sim-add');
    if (btnSimAdd) {
      btnSimAdd.onclick = () => {
        const activeQ = store.getActiveQueue();
        if (activeQ) {
          const tkt = store.addDemoCustomer(activeQ.id);
          this.showToast(`[Demo] Added ${tkt.customerName} (Ticket #${tkt.ticketNumber})`, "success");
        }
      };
    }

    const btnReset = document.getElementById('demo-reset');
    if (btnReset) {
      btnReset.onclick = () => {
        store.resetAll();
        this.showToast("[Demo] Reset queue to initial sample tickets (#41-#56)!", "info");
        this.render();
      };
    }

    const btnMultiTab = document.getElementById('demo-multi-tab');
    if (btnMultiTab) {
      btnMultiTab.onclick = () => {
        window.open(window.location.href.split('#')[0] + '#/customer', '_blank');
        this.showToast("Opened Customer Ticket in a new tab! Test calling next to see instant sync.", "info", 5000);
      };
    }
  }
}

// Boot application when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  const app = new App();
  app.init();
});
