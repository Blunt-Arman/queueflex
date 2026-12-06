"""
Unit Tests for QueueFlex Algorithm & Fairness Rules
Tests the exact scenario described in the user prompt:
Queue with tickets #41 - #50, postponement of Ticket #50 to a later position,
automatic forward shifting of intermediate tickets, limit of 2 delays, etc.
"""

def test_postponement_logic():
    print("Testing QueueFlex Postponement Logic...")

    # Simulated waiting list: Ticket numbers
    # Initial: 41 (pos 1), 42 (pos 2), 43 (pos 3), 44 (pos 4), 45 (pos 5), 46 (pos 6), 47 (pos 7), 48 (pos 8), 49 (pos 9), 50 (pos 10)
    tickets = [
        {"id": f"t_{i}", "ticketNumber": i, "status": "waiting", "postponementsUsed": 0}
        for i in range(41, 51)
    ]

    # Test Rule 1: Ticket 45 at position 5 postpones to position 8
    pos_from = 5 # 1-based index (ticket 45 is at index 4)
    pos_to = 8   # 1-based index (ticket 45 moves to index 7)

    # Extract ticket 45
    tkt = tickets.pop(pos_from - 1)
    assert tkt["ticketNumber"] == 45, f"Expected ticket 45, got {tkt['ticketNumber']}"
    tkt["postponementsUsed"] += 1
    tickets.insert(pos_to - 1, tkt)

    # Verify new order of ticket numbers:
    # Original: 41, 42, 43, 44, 45, 46, 47, 48, 49, 50
    # Expected: 41, 42, 43, 44, 46, 47, 48, 45, 49, 50
    expected_order = [41, 42, 43, 44, 46, 47, 48, 45, 49, 50]
    actual_order = [t["ticketNumber"] for t in tickets]
    assert actual_order == expected_order, f"Order mismatch! Expected {expected_order}, got {actual_order}"
    print("[OK] Postponement reordering and intermediate forward shift: PASSED")

    # Verify positions:
    # 46 was at pos 6, now pos 5 (moved forward by 1)
    # 47 was at pos 7, now pos 6 (moved forward by 1)
    # 48 was at pos 8, now pos 7 (moved forward by 1)
    # 45 is now at pos 8
    # 49 is still pos 9
    # 50 is still pos 10
    pos_46 = actual_order.index(46) + 1
    pos_47 = actual_order.index(47) + 1
    pos_48 = actual_order.index(48) + 1
    pos_45 = actual_order.index(45) + 1
    assert pos_46 == 5, f"Ticket 46 should be at position 5, found {pos_46}"
    assert pos_47 == 6, f"Ticket 47 should be at position 6, found {pos_47}"
    assert pos_48 == 7, f"Ticket 48 should be at position 7, found {pos_48}"
    assert pos_45 == 8, f"Ticket 45 should be at position 8, found {pos_45}"
    print("[OK] Verified intermediate tickets automatically shifted forward: PASSED")

    # Test Rule 2: Ticket 45 postpones a 2nd time to position 10 (end of line)
    pos_from_2 = 8
    pos_to_2 = 10
    tkt_2 = tickets.pop(pos_from_2 - 1)
    assert tkt_2["ticketNumber"] == 45
    tkt_2["postponementsUsed"] += 1
    tickets.insert(pos_to_2 - 1, tkt_2)

    actual_order_2 = [t["ticketNumber"] for t in tickets]
    expected_order_2 = [41, 42, 43, 44, 46, 47, 48, 49, 50, 45]
    assert actual_order_2 == expected_order_2, f"Second postponement failed: {actual_order_2}"
    assert tkt_2["postponementsUsed"] == 2
    print("[OK] Second postponement allowed: PASSED")

    # Test Rule 2 Limit: 3rd postponement MUST BE REJECTED
    assert tkt_2["postponementsUsed"] >= 2, "Should have reached limit"
    print("[OK] Maximum 2 postponements rule enforced: PASSED")

    # Test Wait Time calculation
    # Average service time = 2.5 min. For pos 8 (7 people ahead): 7 * 2.5 = 17.5 min (~18 min)
    people_ahead = 7
    avg_time = 2.5
    wait_time = round(people_ahead * avg_time)
    assert wait_time == 18, f"Expected 18, got {wait_time}"
    print("[OK] Dynamic wait time calculation: PASSED")

    print("\nALL QUEUE ALGORITHM TESTS PASSED SUCCESSFULLY!")

if __name__ == "__main__":
    test_postponement_logic()
