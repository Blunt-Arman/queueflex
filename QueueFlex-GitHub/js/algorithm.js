// QueueFlex Pure Algorithm & Calculation Engine
// Implements queue ordering, postponement mechanics, fairness validation, and wait-time estimation.

export class QueueAlgorithm {
  /**
   * Returns waiting tickets in current service order (excluding served/skipped/missed/cancelled)
   * Tickets with status 'waiting' or 'approaching' or 'postponed' are in the active waiting line.
   */
  static getActiveWaitingQueue(tickets) {
    return tickets.filter(t => ['waiting', 'approaching', 'postponed'].includes(t.status));
  }

  /**
   * Recalculates 1-based dynamic positions for all active waiting tickets.
   * Modifies or annotates tickets with current position & peopleAhead.
   */
  static annotatePositions(tickets) {
    const waiting = QueueAlgorithm.getActiveWaitingQueue(tickets);
    
    // Assign 1-based position in waiting array order
    waiting.forEach((ticket, index) => {
      ticket.currentPosition = index + 1;
      ticket.peopleAhead = index;

      // Rule 5: Check if approaching turn (e.g. within first 3 positions)
      if (ticket.currentPosition <= 3 && ticket.status !== 'postponed') {
        ticket.status = 'approaching';
      } else if (ticket.currentPosition > 3 && ticket.status === 'approaching') {
        ticket.status = 'waiting';
      }
    });

    return tickets;
  }

  /**
   * Validates whether a postponement is allowed under the fairness rules.
   * @param {Object} ticket - The ticket object
   * @param {number} targetPosition - 1-based desired new position
   * @param {Array} activeWaiting - Array of currently active waiting tickets
   * @returns {{ allowed: boolean, reason?: string }}
   */
  static validatePostponement(ticket, targetPosition, activeWaiting) {
    // Rule 2: Max 2 postponements
    const postponementsUsed = ticket.postponementsUsed || 0;
    if (postponementsUsed >= 2) {
      return {
        allowed: false,
        reason: "You have reached the maximum limit of 2 postponements for this ticket."
      };
    }

    // Rule 3: Cannot postpone once called or served
    if (['serving', 'served', 'skipped', 'missed', 'cancelled'].includes(ticket.status)) {
      return {
        allowed: false,
        reason: "Cannot postpone because your turn has already been called or finalized."
      };
    }

    const currentPos = ticket.currentPosition;
    const maxAvailablePos = activeWaiting.length;

    // Rule 1: Can only postpone forward/later, never move ahead
    if (targetPosition <= currentPos) {
      return {
        allowed: false,
        reason: `New position must be later than your current position (#${currentPos}). Moving ahead is not permitted.`
      };
    }

    // Rule 4: Cannot move beyond maximum available queue position
    if (targetPosition > maxAvailablePos) {
      return {
        allowed: false,
        reason: `Target position (${targetPosition}) exceeds total active queue length (${maxAvailablePos}).`
      };
    }

    if (currentPos >= maxAvailablePos) {
      return {
        allowed: false,
        reason: "You are already at the end of the line, so you cannot postpone further."
      };
    }

    return { allowed: true };
  }

  /**
   * Generates smart, user-friendly postponement position options.
   * E.g., for position 18 with 60 people waiting, suggest +2, +5, +10, +15, or end of line.
   * @param {number} currentPos - Current 1-based position
   * @param {number} totalWaiting - Total number of waiting people
   * @returns {Array<{ position: number, offset: number, label: string }>}
   */
  static generateDelayOptions(currentPos, totalWaiting) {
    if (currentPos >= totalWaiting) return [];

    const offsets = [2, 5, 8, 10, 15, 20];
    const options = [];
    const seen = new Set();

    offsets.forEach(offset => {
      const target = currentPos + offset;
      if (target <= totalWaiting && !seen.has(target)) {
        seen.add(target);
        options.push({
          position: target,
          offset: offset,
          label: `Move to Position #${target} (+${offset} people later)`
        });
      }
    });

    // If queue is small (e.g. only 3 people), ensure at least target = totalWaiting is available
    if (totalWaiting > currentPos && !seen.has(totalWaiting)) {
      const offset = totalWaiting - currentPos;
      options.push({
        position: totalWaiting,
        offset: offset,
        label: `Move to End of Line (Position #${totalWaiting}, +${offset} spots)`
      });
    }

    return options.sort((a, b) => a.position - b.position);
  }

  /**
   * Executes the postponement reordering algorithm.
   * Reorders the waiting queue array so that ticket at `currentPos` is placed at `targetPos`.
   * Automatically shifts all intervening tickets forward by 1 spot!
   * Ticket numbers stay strictly unchanged.
   *
   * @param {Array} tickets - Full tickets array
   * @param {string} ticketId - ID of ticket to postpone
   * @param {number} targetPosition - 1-based target position in the waiting queue
   * @returns {{ updatedTickets: Array, affectedTickets: Array, shiftedCount: number }}
   */
  static executePostponement(tickets, ticketId, targetPosition) {
    const allTickets = [...tickets];
    const waitingIndices = [];
    const waitingTickets = [];

    allTickets.forEach((t, idx) => {
      if (['waiting', 'approaching', 'postponed'].includes(t.status)) {
        waitingIndices.push(idx);
        waitingTickets.push(t);
      }
    });

    const sourceWaitingIdx = waitingTickets.findIndex(t => t.id === ticketId);
    if (sourceWaitingIdx === -1) {
      throw new Error("Ticket is not in active waiting line.");
    }

    const currentPos = sourceWaitingIdx + 1;
    const targetIdx = targetPosition - 1;

    if (targetPosition <= currentPos || targetIdx >= waitingTickets.length) {
      throw new Error("Invalid target position.");
    }

    // Extract the postponing ticket
    const [targetTicket] = waitingTickets.splice(sourceWaitingIdx, 1);
    targetTicket.postponementsUsed = (targetTicket.postponementsUsed || 0) + 1;
    targetTicket.status = 'postponed';
    targetTicket.lastPostponedAt = new Date().toISOString();
    targetTicket.postponeHistory = targetTicket.postponeHistory || [];
    targetTicket.postponeHistory.push({
      fromPosition: currentPos,
      toPosition: targetPosition,
      timestamp: new Date().toISOString()
    });

    // Insert at new target index
    waitingTickets.splice(targetIdx, 0, targetTicket);

    // Track which tickets were moved forward
    // Intervening tickets shifted from sourceWaitingIdx to targetIdx - 1
    const affectedTickets = [];
    for (let i = sourceWaitingIdx; i < targetIdx; i++) {
      affectedTickets.push(waitingTickets[i]);
    }

    // Re-place sorted waiting tickets back into their original relative positions in allTickets
    waitingIndices.forEach((allIdx, i) => {
      allTickets[allIdx] = waitingTickets[i];
    });

    // Recalculate positions
    QueueAlgorithm.annotatePositions(allTickets);

    return {
      updatedTickets: allTickets,
      affectedTickets,
      shiftedCount: affectedTickets.length
    };
  }

  /**
   * Calculates the dynamic average service time.
   * If actual service history exists, uses moving average of last 5 tickets.
   * Otherwise falls back to host-configured average.
   *
   * @param {Array<number>} completedServiceDurationsMinutes - Durations in minutes
   * @param {number} defaultAvgMinutes - Host configured default
   * @returns {number} Effective average service time in minutes (rounded to 1 decimal)
   */
  static calculateEffectiveServiceTime(completedServiceDurationsMinutes, defaultAvgMinutes) {
    if (!completedServiceDurationsMinutes || completedServiceDurationsMinutes.length === 0) {
      return Number(defaultAvgMinutes) || 3;
    }

    // Take last 5 completed durations
    const recent = completedServiceDurationsMinutes.slice(-5);
    const sum = recent.reduce((acc, val) => acc + val, 0);
    const actualAvg = sum / recent.length;

    // Smooth with host default if fewer than 3 actual samples
    if (recent.length < 3) {
      const smoothed = (actualAvg * recent.length + defaultAvgMinutes * (3 - recent.length)) / 3;
      return Math.max(0.5, Math.round(smoothed * 10) / 10);
    }

    return Math.max(0.5, Math.round(actualAvg * 10) / 10);
  }

  /**
   * Formats estimated waiting time in human-friendly format.
   * E.g., "Approximately 14 min" or "< 2 min" or "Now Serving"
   */
  static formatEstimatedWait(peopleAhead, avgServiceTimeMinutes, status) {
    if (status === 'serving') {
      return 'Serving Now';
    }
    if (peopleAhead <= 0) {
      return '< 1 min (Next Up)';
    }

    const totalMinutes = Math.round(peopleAhead * avgServiceTimeMinutes);

    if (totalMinutes < 1) {
      return '< 1 min';
    }
    if (totalMinutes < 60) {
      return `~${totalMinutes} min`;
    }

    const hours = Math.floor(totalMinutes / 60);
    const mins = totalMinutes % 60;
    return mins > 0 ? `~${hours}h ${mins}m` : `~${hours}h`;
  }
}
