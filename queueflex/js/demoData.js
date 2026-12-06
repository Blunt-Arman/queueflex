// Demo Data Generator for QueueFlex
// Provides realistic sample queues and tickets for immediate presentation and testing.

export class DemoDataService {
  static createSampleQueue() {
    const queueId = "q_demo_college_office";
    const now = Date.now();

    // Sample queue with tickets #41 to #56:
    // #41: Serving
    // #42 to #49: Ahead of user (Positions 1 to 8)
    // #50: The Evaluator / Customer Ticket! (Position 9)
    // #51 to #56: Behind the user (Positions 10 to 15) -> allows instant postponement testing!
    const sampleCustomers = [
      { name: "Priya Sharma", note: "Fee Receipt Collection", ticketNum: 41, status: "serving" },
      { name: "Aarav Patel", note: "ID Card Verification", ticketNum: 42, status: "waiting" },
      { name: "Sneha Reddy", note: "Bonafide Certificate", ticketNum: 43, status: "waiting" },
      { name: "Rahul Verma", note: "Transcript Request", ticketNum: 44, status: "waiting" },
      { name: "Ananya Iyer", note: "Bus Pass Renewal", ticketNum: 45, status: "waiting" },
      { name: "Kunal Deshmukh", note: "Library Clearance", ticketNum: 46, status: "waiting" },
      { name: "Pooja Nair", note: "Hostel NOC Form", ticketNum: 47, status: "waiting" },
      { name: "Vikram Malhotra", note: "Scholarship Form", ticketNum: 48, status: "waiting" },
      { name: "Divya Kapoor", note: "Grade Sheet Correction", ticketNum: 49, status: "waiting" },
      // #50 is the user's primary ticket
      { name: "Rohan Gupta (You)", note: "Course Add/Drop Slip", ticketNum: 50, status: "waiting" },
      // People behind #50:
      { name: "Meera Joshi", note: "Migration Certificate", ticketNum: 51, status: "waiting" },
      { name: "Aditya Sen", note: "Provisional Degree", ticketNum: 52, status: "waiting" },
      { name: "Tanvi Rao", note: "Duplicate ID Card", ticketNum: 53, status: "waiting" },
      { name: "Siddharth Das", note: "Sports Certificate NOC", ticketNum: 54, status: "waiting" },
      { name: "Ishita Roy", note: "Exam Revaluation Form", ticketNum: 55, status: "waiting" },
      { name: "Harsh Vardhan", note: "Fee Concession Form", ticketNum: 56, status: "waiting" }
    ];

    const tickets = sampleCustomers.map((cust, idx) => {
      const isServing = cust.status === 'serving';
      return {
        id: `tkt_demo_${cust.ticketNum}`,
        ticketNumber: cust.ticketNum,
        customerName: cust.name,
        serviceNote: cust.note,
        joinedAt: new Date(now - (18 - idx) * 3 * 60 * 1000).toISOString(),
        calledAt: isServing ? new Date(now - 1.5 * 60 * 1000).toISOString() : null,
        status: cust.status, // serving, waiting
        postponementsUsed: 0,
        postponeHistory: [],
        almostThere: cust.ticketNum === 42, // Aarav flagged almost there
        currentPosition: isServing ? 0 : idx,
        peopleAhead: isServing ? 0 : idx - 1
      };
    });

    return {
      id: queueId,
      name: "College Administrative Office",
      counter: "Counter 2 (Academic Records)",
      category: "College Office",
      status: "active", // active | paused
      avgServiceTimeMinutes: 3,
      maxCapacity: 60,
      createdAt: new Date(now - 60 * 60 * 1000).toISOString(),
      currentServingTicket: 41,
      ticketCounter: 56, // Highest ticket issued so far
      serviceDurationsHistory: [2.5, 3.2, 2.8, 3.5, 2.9], // Realistic past durations in minutes
      tickets: tickets,
      stats: {
        totalServedToday: 14,
        totalSkipped: 1,
        totalPostponed: 2
      }
    };
  }

  // Pre-configured templates for quick one-click setup
  static getTemplates() {
    return [
      {
        name: "College Office",
        counter: "Counter 2 (Academic Verification)",
        category: "College & Universities",
        avgTime: 3,
        capacity: 60
      },
      {
        name: "Campus Health Clinic",
        counter: "Doctor's OPD Room 104",
        category: "Healthcare & Clinics",
        avgTime: 5,
        capacity: 35
      },
      {
        name: "National Bank Branch",
        counter: "Cashier & Cheque Counter 4",
        category: "Banking & Finance",
        avgTime: 4,
        capacity: 80
      },
      {
        name: "Campus Print & Photocopy Shop",
        counter: "Fast Print Terminal 1",
        category: "Retail & Services",
        avgTime: 2,
        capacity: 40
      }
    ];
  }
}
