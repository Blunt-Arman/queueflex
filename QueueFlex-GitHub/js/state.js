// Centralized Reactive State Store with LocalStorage & Real-Time Cross-Tab Synchronization
// Powered by HTML5 BroadcastChannel API and Storage Events for instant zero-latency multi-window sync.

import { QueueAlgorithm } from './algorithm.js';
import { DemoDataService } from './demoData.js';
import { sound } from './sound.js';

const STORAGE_KEY = 'queueflex_app_state_v1';
const MY_TICKET_KEY = 'queueflex_active_ticket_info';
const CHANNEL_NAME = 'queueflex_sync_bus';

class StateStore {
  constructor() {
    this.queues = {}; // Map of queueId -> Queue
    this.activeQueueId = null;
    this.subscribers = new Set();
    this.broadcastChannel = null;
    this.lastAction = null;
    this.init();
  }

  init() {
    // 1. Load from localStorage
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        this.queues = parsed.queues || {};
        this.activeQueueId = parsed.activeQueueId || null;
      }
    } catch (e) {
      console.warn("Failed to load saved state:", e);
    }

    // 2. If completely empty or demo queue has old smaller ticket count, load rich Demo Queue
    const activeQ = this.getActiveQueue();
    if (!activeQ || Object.keys(this.queues).length === 0 || activeQ.tickets.length < 12) {
      const demoQueue = DemoDataService.createSampleQueue();
      this.queues[demoQueue.id] = demoQueue;
      this.activeQueueId = demoQueue.id;
      QueueAlgorithm.annotatePositions(demoQueue.tickets);
      
      // Auto-bind ticket #50
      const tkt50 = demoQueue.tickets.find(t => t.ticketNumber === 50);
      if (tkt50) {
        this.setMyTicketInfo(demoQueue.id, tkt50.id, 50);
      }
      this.save(false); // don't broadcast initial boot
    }

    // 3. Initialize BroadcastChannel for instant cross-tab sync
    if (typeof window !== 'undefined' && 'BroadcastChannel' in window) {
      try {
        this.broadcastChannel = new BroadcastChannel(CHANNEL_NAME);
        this.broadcastChannel.onmessage = (event) => {
          this.handleRemoteMessage(event.data);
        };
      } catch (err) {
        console.warn("BroadcastChannel error:", err);
      }
    }

    // 4. Also listen to storage event (secondary sync fallback)
    if (typeof window !== 'undefined') {
      window.addEventListener('storage', (e) => {
        if (e.key === STORAGE_KEY && e.newValue) {
          try {
            const parsed = JSON.parse(e.newValue);
            this.queues = parsed.queues || {};
            this.activeQueueId = parsed.activeQueueId || this.activeQueueId;
            this.notify({ type: 'STORAGE_SYNC' });
          } catch (err) {
            console.error(err);
          }
        }
      });
    }
  }

  handleRemoteMessage(message) {
    if (!message || !message.type) return;

    if (message.payload && message.payload.queues) {
      this.queues = message.payload.queues;
      this.activeQueueId = message.payload.activeQueueId || this.activeQueueId;
    }

    // Handle remote chime or alert
    if (message.type === 'CALL_NEXT') {
      sound.playCallChime();
    } else if (message.type === 'POSTPONE') {
      sound.playSuccessTone();
    }

    this.notify(message);
  }

  save(shouldBroadcast = true, actionType = 'STATE_UPDATE', extraMeta = {}) {
    try {
      const stateObj = {
        queues: this.queues,
        activeQueueId: this.activeQueueId,
        timestamp: Date.now()
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(stateObj));

      if (shouldBroadcast && this.broadcastChannel) {
        this.broadcastChannel.postMessage({
          type: actionType,
          payload: stateObj,
          meta: extraMeta
        });
      }
    } catch (e) {
      console.error("Error saving state:", e);
    }
    this.notify({ type: actionType, meta: extraMeta });
  }

  subscribe(callback) {
    this.subscribers.add(callback);
    return () => this.subscribers.delete(callback);
  }

  notify(event) {
    this.lastAction = event;
    for (const callback of this.subscribers) {
      try {
        callback(this, event);
      } catch (e) {
        console.error("Subscriber notification error:", e);
      }
    }
  }

  // Active Queue helpers
  getActiveQueue() {
    if (!this.activeQueueId || !this.queues[this.activeQueueId]) {
      const firstKey = Object.keys(this.queues)[0];
      if (firstKey) this.activeQueueId = firstKey;
    }
    return this.queues[this.activeQueueId] || null;
  }

  getQueue(queueId) {
    return this.queues[queueId] || null;
  }

  setActiveQueueId(queueId) {
    if (this.queues[queueId]) {
      this.activeQueueId = queueId;
      this.save(true, 'SWITCH_QUEUE');
    }
  }

  // My Ticket tracking helpers
  getMyTicketInfo() {
    try {
      const item = localStorage.getItem(MY_TICKET_KEY);
      return item ? JSON.parse(item) : null;
    } catch (e) {
      return null;
    }
  }

  setMyTicketInfo(queueId, ticketId, ticketNumber) {
    try {
      localStorage.setItem(MY_TICKET_KEY, JSON.stringify({ queueId, ticketId, ticketNumber }));
    } catch (e) {}
  }

  clearMyTicketInfo() {
    try {
      localStorage.removeItem(MY_TICKET_KEY);
    } catch (e) {}
  }

  getMyTicket() {
    const info = this.getMyTicketInfo();
    if (!info) return null;
    const queue = this.queues[info.queueId];
    if (!queue) return null;
    return queue.tickets.find(t => t.id === info.ticketId) || null;
  }

  // Switch which ticket is viewed on the Customer screen (for demonstration & testing)
  switchMyTicket(queueId, ticketId) {
    const queue = this.queues[queueId];
    if (!queue) return;
    const tkt = queue.tickets.find(t => t.id === ticketId);
    if (tkt) {
      this.setMyTicketInfo(queueId, tkt.id, tkt.ticketNumber);
      this.save(false, 'SWITCH_MY_TICKET');
    }
  }

  // CORE ACTIONS

  createQueue({ name, counter = "Counter 1", category = "General", avgServiceTimeMinutes = 3, maxCapacity = 60, initialTicket = 1 }) {
    const id = `q_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
    const newQueue = {
      id,
      name: name.trim(),
      counter: counter.trim(),
      category: category.trim(),
      status: 'active',
      avgServiceTimeMinutes: Math.max(1, Number(avgServiceTimeMinutes) || 3),
      maxCapacity: Math.max(5, Number(maxCapacity) || 60),
      createdAt: new Date().toISOString(),
      currentServingTicket: null,
      ticketCounter: Math.max(0, Number(initialTicket) - 1 || 0),
      serviceDurationsHistory: [],
      tickets: [],
      stats: {
        totalServedToday: 0,
        totalSkipped: 0,
        totalPostponed: 0
      }
    };

    this.queues[id] = newQueue;
    this.activeQueueId = id;
    this.save(true, 'CREATE_QUEUE', { queueId: id });
    return newQueue;
  }

  joinQueue(queueId, { customerName = "Anonymous", serviceNote = "General Service", isCurrentUser = true } = {}) {
    const queue = this.queues[queueId];
    if (!queue) throw new Error("Queue not found");

    if (queue.status === 'paused') {
      throw new Error("This queue is currently paused. Please wait for the host to resume.");
    }

    const activeWaiting = QueueAlgorithm.getActiveWaitingQueue(queue.tickets);
    if (activeWaiting.length >= queue.maxCapacity) {
      throw new Error(`Queue is at maximum capacity (${queue.maxCapacity} people). Please try again shortly.`);
    }

    queue.ticketCounter += 1;
    const ticketNum = queue.ticketCounter;
    const ticketId = `tkt_${Date.now()}_${ticketNum}`;

    const newTicket = {
      id: ticketId,
      ticketNumber: ticketNum,
      customerName: customerName.trim() || `Guest #${ticketNum}`,
      serviceNote: serviceNote.trim() || "Service Request",
      joinedAt: new Date().toISOString(),
      calledAt: null,
      status: 'waiting',
      postponementsUsed: 0,
      postponeHistory: [],
      almostThere: false
    };

    queue.tickets.push(newTicket);
    QueueAlgorithm.annotatePositions(queue.tickets);

    // CRUCIAL BUG FIX:
    // Only bind to local browser ticket if the person actually joined as the current user!
    // When adding demo customers or when host adds walk-ins, do NOT overwrite the user's current ticket!
    if (isCurrentUser) {
      this.setMyTicketInfo(queueId, ticketId, ticketNum);
    }

    this.save(true, 'JOIN_QUEUE', { queueId, ticketNumber: ticketNum, ticketId });
    return newTicket;
  }

  callNext(queueId) {
    const queue = this.queues[queueId];
    if (!queue) return null;

    // 1. If someone is currently serving, finalize them
    const currentServing = queue.tickets.find(t => t.status === 'serving');
    if (currentServing) {
      this.markServed(queueId, currentServing.id, false);
    }

    // 2. Find next waiting ticket (at position 1)
    const activeWaiting = QueueAlgorithm.getActiveWaitingQueue(queue.tickets);
    if (activeWaiting.length === 0) {
      queue.currentServingTicket = null;
      this.save(true, 'CALL_NEXT', { queueId, ticketNumber: null });
      return null;
    }

    const nextTicket = activeWaiting[0];
    nextTicket.status = 'serving';
    nextTicket.calledAt = new Date().toISOString();
    queue.currentServingTicket = nextTicket.ticketNumber;

    // Recalculate remaining positions
    QueueAlgorithm.annotatePositions(queue.tickets);

    sound.playCallChime();
    this.save(true, 'CALL_NEXT', { queueId, ticketNumber: nextTicket.ticketNumber, ticketId: nextTicket.id });
    return nextTicket;
  }

  markServed(queueId, ticketId, shouldSave = true) {
    const queue = this.queues[queueId];
    if (!queue) return;

    const ticket = queue.tickets.find(t => t.id === ticketId);
    if (!ticket) return;

    const completedAt = new Date();
    ticket.status = 'served';
    ticket.completedAt = completedAt.toISOString();

    // Track duration if calledAt was set
    if (ticket.calledAt) {
      const durationMin = (completedAt.getTime() - new Date(ticket.calledAt).getTime()) / (1000 * 60);
      if (durationMin > 0.1 && durationMin < 120) {
        queue.serviceDurationsHistory = queue.serviceDurationsHistory || [];
        queue.serviceDurationsHistory.push(Math.round(durationMin * 10) / 10);
      }
    }

    queue.stats.totalServedToday += 1;
    if (queue.currentServingTicket === ticket.ticketNumber) {
      queue.currentServingTicket = null;
    }

    QueueAlgorithm.annotatePositions(queue.tickets);

    if (shouldSave) {
      this.save(true, 'MARK_SERVED', { queueId, ticketNumber: ticket.ticketNumber });
    }
  }

  markSkipped(queueId, ticketId) {
    const queue = this.queues[queueId];
    if (!queue) return;
    const ticket = queue.tickets.find(t => t.id === ticketId);
    if (!ticket) return;

    ticket.status = 'skipped';
    ticket.skippedAt = new Date().toISOString();
    queue.stats.totalSkipped = (queue.stats.totalSkipped || 0) + 1;

    if (queue.currentServingTicket === ticket.ticketNumber) {
      queue.currentServingTicket = null;
    }

    QueueAlgorithm.annotatePositions(queue.tickets);
    this.save(true, 'MARK_SKIPPED', { queueId, ticketNumber: ticket.ticketNumber });
  }

  markMissed(queueId, ticketId) {
    const queue = this.queues[queueId];
    if (!queue) return;
    const ticket = queue.tickets.find(t => t.id === ticketId);
    if (!ticket) return;

    ticket.status = 'missed';
    ticket.missedAt = new Date().toISOString();

    if (queue.currentServingTicket === ticket.ticketNumber) {
      queue.currentServingTicket = null;
    }

    QueueAlgorithm.annotatePositions(queue.tickets);
    this.save(true, 'MARK_MISSED', { queueId, ticketNumber: ticket.ticketNumber });
  }

  removeTicket(queueId, ticketId) {
    const queue = this.queues[queueId];
    if (!queue) return;
    const ticket = queue.tickets.find(t => t.id === ticketId);
    if (!ticket) return;

    ticket.status = 'cancelled';
    ticket.cancelledAt = new Date().toISOString();

    if (queue.currentServingTicket === ticket.ticketNumber) {
      queue.currentServingTicket = null;
    }

    QueueAlgorithm.annotatePositions(queue.tickets);
    this.save(true, 'REMOVE_TICKET', { queueId, ticketNumber: ticket.ticketNumber });
  }

  postponeTicket(queueId, ticketId, targetPosition) {
    const queue = this.queues[queueId];
    if (!queue) throw new Error("Queue not found");

    const ticket = queue.tickets.find(t => t.id === ticketId);
    if (!ticket) throw new Error("Ticket not found");

    const activeWaiting = QueueAlgorithm.getActiveWaitingQueue(queue.tickets);
    const validation = QueueAlgorithm.validatePostponement(ticket, targetPosition, activeWaiting);

    if (!validation.allowed) {
      throw new Error(validation.reason);
    }

    const { updatedTickets, affectedTickets, shiftedCount } = QueueAlgorithm.executePostponement(
      queue.tickets,
      ticketId,
      targetPosition
    );

    queue.tickets = updatedTickets;
    queue.stats.totalPostponed = (queue.stats.totalPostponed || 0) + 1;

    sound.playSuccessTone();
    this.save(true, 'POSTPONE', {
      queueId,
      ticketNumber: ticket.ticketNumber,
      ticketId,
      newPosition: targetPosition,
      shiftedCount
    });

    return { ticket, newPosition: targetPosition, shiftedCount };
  }

  signalAlmostThere(queueId, ticketId) {
    const queue = this.queues[queueId];
    if (!queue) return;
    const ticket = queue.tickets.find(t => t.id === ticketId);
    if (!ticket) return;

    ticket.almostThere = true;
    ticket.almostTherePingedAt = new Date().toISOString();
    sound.playSuccessTone();
    this.save(true, 'ALMOST_THERE', { queueId, ticketNumber: ticket.ticketNumber });
  }

  leaveQueue(queueId, ticketId) {
    this.removeTicket(queueId, ticketId);
    this.clearMyTicketInfo();
  }

  togglePause(queueId) {
    const queue = this.queues[queueId];
    if (!queue) return;
    queue.status = queue.status === 'active' ? 'paused' : 'active';
    this.save(true, 'TOGGLE_PAUSE', { queueId, status: queue.status });
  }

  updateServiceTime(queueId, newAvgMinutes) {
    const queue = this.queues[queueId];
    if (!queue) return;
    const val = Math.max(0.5, Number(newAvgMinutes) || 3);
    queue.avgServiceTimeMinutes = val;
    this.save(true, 'UPDATE_SERVICE_TIME', { queueId, avgTime: val });
  }

  loadDemoQueue() {
    const demo = DemoDataService.createSampleQueue();
    this.queues[demo.id] = demo;
    this.activeQueueId = demo.id;
    QueueAlgorithm.annotatePositions(demo.tickets);
    
    // Automatically bind the demo customer ticket (#50) to this browser tab
    const sampleCustomerTicket = demo.tickets.find(t => t.ticketNumber === 50);
    if (sampleCustomerTicket) {
      this.setMyTicketInfo(demo.id, sampleCustomerTicket.id, 50);
    }

    this.save(true, 'LOAD_DEMO');
    return demo;
  }

  resetAll() {
    this.queues = {};
    this.activeQueueId = null;
    this.clearMyTicketInfo();
    const demo = this.loadDemoQueue();
    return demo;
  }

  // Simulation helpers for the college presentation
  simulateNext(queueId) {
    return this.callNext(queueId);
  }

  simulateServiceDone(queueId) {
    const queue = this.queues[queueId];
    if (!queue) return null;
    const serving = queue.tickets.find(t => t.status === 'serving');
    if (serving) {
      this.markServed(queueId, serving.id);
      return serving;
    } else {
      return this.callNext(queueId);
    }
  }

  // Add demo customer to the back of the line WITHOUT overwriting the current user's ticket!
  addDemoCustomer(queueId) {
    const randomNames = ["Devansh Nair", "Kavya Pillai", "Rishi Kapoor", "Pooja Hegde", "Varun Dhawan", "Alia Bhatt", "Kabir Singh", "Neha Kakkar"];
    const randomNotes = ["Hostel Fee Slip", "Marksheet Duplicate", "Degree Verification", "Sports Pass", "ID Card Replacement", "Library Pass"];
    
    const randomName = randomNames[Math.floor(Math.random() * randomNames.length)];
    const randomNote = randomNotes[Math.floor(Math.random() * randomNotes.length)];
    
    return this.joinQueue(queueId, { customerName: randomName, serviceNote: randomNote, isCurrentUser: false });
  }
}

export const store = new StateStore();
