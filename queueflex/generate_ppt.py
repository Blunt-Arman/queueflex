import os
import sys
from pptx import Presentation
from pptx.util import Inches, Pt
from pptx.enum.text import PP_ALIGN, MSO_ANCHOR
from pptx.enum.shapes import MSO_SHAPE
from pptx.dml.color import RGBColor

def build_presentation(output_path):
    prs = Presentation()
    # 16:9 Widescreen standard
    prs.slide_width = Inches(13.333)
    prs.slide_height = Inches(7.5)
    blank_layout = prs.slide_layouts[6]

    # Color Palette: Professional Academic & Modern Dashboard
    C_NAVY = RGBColor(15, 23, 42)        # #0F172A Slate 900
    C_NAVY_LIGHT = RGBColor(30, 41, 59)  # #1E293B Slate 800
    C_BLUE = RGBColor(29, 78, 216)       # #1D4ED8 Royal Blue
    C_BLUE_LIGHT = RGBColor(239, 246, 255) # #EFF6FF Blue 50
    C_BLUE_BORDER = RGBColor(191, 219, 254) # #BFDBFE Blue 200
    C_SLATE_TEXT = RGBColor(51, 65, 85)  # #334155 Slate 700
    C_MUTED = RGBColor(100, 116, 139)    # #64748B Slate 500
    C_CARD_BG = RGBColor(248, 250, 252)  # #F8FAFC Slate 50
    C_CARD_BORDER = RGBColor(226, 232, 240) # #E2E8F0 Slate 200
    C_WHITE = RGBColor(255, 255, 255)
    C_EMERALD = RGBColor(5, 150, 105)    # #059669 Emerald 600
    C_EMERALD_BG = RGBColor(236, 253, 245) # #ECFDF5 Emerald 50
    C_AMBER = RGBColor(217, 119, 6)      # #D97706 Amber 600
    C_AMBER_BG = RGBColor(255, 251, 235) # #FFFBEB Amber 50

    FONT_MAIN = "Calibri"

    def add_header(slide, kicker, title, slide_num):
        # Kicker / Phase Indicator
        tb_k = slide.shapes.add_textbox(Inches(0.8), Inches(0.45), Inches(10), Inches(0.35))
        tf_k = tb_k.text_frame
        tf_k.word_wrap = True
        tf_k.margin_left = tf_k.margin_top = tf_k.margin_right = tf_k.margin_bottom = 0
        p_k = tf_k.paragraphs[0]
        p_k.text = kicker.upper()
        p_k.font.size = Pt(9.5)
        p_k.font.bold = True
        p_k.font.color.rgb = C_BLUE
        p_k.font.name = FONT_MAIN

        # Main Slide Title
        tb_t = slide.shapes.add_textbox(Inches(0.8), Inches(0.78), Inches(10.5), Inches(0.55))
        tf_t = tb_t.text_frame
        tf_t.word_wrap = True
        tf_t.margin_left = tf_t.margin_top = tf_t.margin_right = tf_t.margin_bottom = 0
        p_t = tf_t.paragraphs[0]
        p_t.text = title
        p_t.font.size = Pt(20)
        p_t.font.bold = True
        p_t.font.color.rgb = C_NAVY
        p_t.font.name = FONT_MAIN

        # Slide Number Badge (Top Right)
        tb_num = slide.shapes.add_textbox(Inches(11.3), Inches(0.5), Inches(1.2), Inches(0.4))
        tf_num = tb_num.text_frame
        tf_num.margin_left = tf_num.margin_top = tf_num.margin_right = tf_num.margin_bottom = 0
        p_num = tf_num.paragraphs[0]
        p_num.text = f"{slide_num} / 8"
        p_num.alignment = PP_ALIGN.RIGHT
        p_num.font.size = Pt(11)
        p_num.font.bold = True
        p_num.font.color.rgb = C_MUTED
        p_num.font.name = FONT_MAIN

        # Thin divider rule
        line = slide.shapes.add_shape(MSO_SHAPE.RECTANGLE, Inches(0.8), Inches(1.4), Inches(11.733), Inches(0.015))
        line.fill.solid()
        line.fill.fore_color.rgb = C_CARD_BORDER
        line.line.color.rgb = C_CARD_BORDER

    def add_card(slide, left, top, width, height, bg_color=C_CARD_BG, border_color=C_CARD_BORDER):
        card = slide.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, left, top, width, height)
        card.fill.solid()
        card.fill.fore_color.rgb = bg_color
        card.line.color.rgb = border_color
        card.line.width = Pt(1)
        return card

    # =========================================================================
    # SLIDE 1: COVER SLIDE
    # =========================================================================
    s1 = prs.slides.add_slide(blank_layout)

    # Clean Dark Top Accent Banner
    banner = s1.shapes.add_shape(MSO_SHAPE.RECTANGLE, Inches(0), Inches(0), Inches(13.333), Inches(0.18))
    banner.fill.solid()
    banner.fill.fore_color.rgb = C_BLUE
    banner.line.fill.background()

    # Academic Project Header Pill
    pill = s1.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(0.9), Inches(0.85), Inches(5.8), Inches(0.38))
    pill.fill.solid()
    pill.fill.fore_color.rgb = C_BLUE_LIGHT
    pill.line.color.rgb = C_BLUE_BORDER
    tf_pill = pill.text_frame
    tf_pill.vertical_anchor = MSO_ANCHOR.MIDDLE
    p_pill = tf_pill.paragraphs[0]
    p_pill.text = "TYBSc DATA SCIENCE • DESIGN THINKING PROJECT"
    p_pill.font.size = Pt(9.5)
    p_pill.font.bold = True
    p_pill.font.color.rgb = C_BLUE
    p_pill.font.name = FONT_MAIN

    # Title & Tagline Box
    tb_cov = s1.shapes.add_textbox(Inches(0.9), Inches(1.45), Inches(11.5), Inches(2.2))
    tf_cov = tb_cov.text_frame
    tf_cov.word_wrap = True
    tf_cov.margin_left = tf_cov.margin_top = tf_cov.margin_right = tf_cov.margin_bottom = 0

    p_t1 = tf_cov.paragraphs[0]
    p_t1.text = "QUEUEFLEX"
    p_t1.font.size = Pt(44)
    p_t1.font.bold = True
    p_t1.font.color.rgb = C_NAVY
    p_t1.font.name = FONT_MAIN

    p_t2 = tf_cov.add_paragraph()
    p_t2.text = "Digital Flexible Queue Management System"
    p_t2.font.size = Pt(20)
    p_t2.font.bold = True
    p_t2.font.color.rgb = C_BLUE
    p_t2.font.name = FONT_MAIN
    p_t2.space_before = Pt(4)

    p_t3 = tf_cov.add_paragraph()
    p_t3.text = '"Join the queue. Leave the line. Keep your place."'
    p_t3.font.size = Pt(14)
    p_t3.font.italic = True
    p_t3.font.color.rgb = C_SLATE_TEXT
    p_t3.font.name = FONT_MAIN
    p_t3.space_before = Pt(6)

    # Core Value Proposition Summary Card
    add_card(s1, Inches(0.9), Inches(3.85), Inches(11.533), Inches(1.1), C_CARD_BG, C_CARD_BORDER)
    tb_prop = s1.shapes.add_textbox(Inches(1.15), Inches(3.98), Inches(11.0), Inches(0.85))
    tf_prop = tb_prop.text_frame
    tf_prop.word_wrap = True
    tf_prop.margin_left = tf_prop.margin_top = tf_prop.margin_right = tf_prop.margin_bottom = 0

    p_pr1 = tf_prop.paragraphs[0]
    p_pr1.text = "PROJECT OVERVIEW & CORE INNOVATION"
    p_pr1.font.size = Pt(9.5)
    p_pr1.font.bold = True
    p_pr1.font.color.rgb = C_BLUE
    p_pr1.font.name = FONT_MAIN

    p_pr2 = tf_prop.add_paragraph()
    p_pr2.text = (
        "QueueFlex transforms rigid physical queues into an agile, transparent digital experience. "
        "Users join via QR code, track their live position remotely, and exercise an unprecedented capability: "
        "voluntarily delaying their turn when needed without losing their place or disrupting queue fairness."
    )
    p_pr2.font.size = Pt(11)
    p_pr2.font.color.rgb = C_SLATE_TEXT
    p_pr2.font.name = FONT_MAIN
    p_pr2.space_before = Pt(3)

    # Student & Institutional Metadata Cards
    add_card(s1, Inches(0.9), Inches(5.18), Inches(5.65), Inches(1.7), C_WHITE, C_CARD_BORDER)
    tb_st = s1.shapes.add_textbox(Inches(1.15), Inches(5.35), Inches(5.15), Inches(1.35))
    tf_st = tb_st.text_frame
    tf_st.word_wrap = True
    tf_st.margin_left = tf_st.margin_top = tf_st.margin_right = tf_st.margin_bottom = 0

    p_st_h = tf_st.paragraphs[0]
    p_st_h.text = "STUDENT DETAILS"
    p_st_h.font.size = Pt(9)
    p_st_h.font.bold = True
    p_st_h.font.color.rgb = C_MUTED
    p_st_h.font.name = FONT_MAIN

    p_st1 = tf_st.add_paragraph()
    p_st1.text = "Arman S. Momin"
    p_st1.font.size = Pt(15)
    p_st1.font.bold = True
    p_st1.font.color.rgb = C_NAVY
    p_st1.font.name = FONT_MAIN
    p_st1.space_before = Pt(3)

    p_st2 = tf_st.add_paragraph()
    p_st2.text = "Roll No: 52  •  Class: TYBSc Data Science"
    p_st2.font.size = Pt(11)
    p_st2.font.color.rgb = C_SLATE_TEXT
    p_st2.font.name = FONT_MAIN
    p_st2.space_before = Pt(2)

    p_st3 = tf_st.add_paragraph()
    p_st3.text = "Academic Year: 2025–2026"
    p_st3.font.size = Pt(10)
    p_st3.font.color.rgb = C_MUTED
    p_st3.font.name = FONT_MAIN

    # Institutional Card
    add_card(s1, Inches(6.78), Inches(5.18), Inches(5.65), Inches(1.7), C_WHITE, C_CARD_BORDER)
    tb_inst = s1.shapes.add_textbox(Inches(7.03), Inches(5.35), Inches(5.15), Inches(1.35))
    tf_inst = tb_inst.text_frame
    tf_inst.word_wrap = True
    tf_inst.margin_left = tf_inst.margin_top = tf_inst.margin_right = tf_inst.margin_bottom = 0

    p_in_h = tf_inst.paragraphs[0]
    p_in_h.text = "INSTITUTION & COURSE"
    p_in_h.font.size = Pt(9)
    p_in_h.font.bold = True
    p_in_h.font.color.rgb = C_MUTED
    p_in_h.font.name = FONT_MAIN

    p_in1 = tf_inst.add_paragraph()
    p_in1.text = "R.A. Podar College of Commerce & Economics"
    p_in1.font.size = Pt(13)
    p_in1.font.bold = True
    p_in1.font.color.rgb = C_NAVY
    p_in1.font.name = FONT_MAIN
    p_in1.space_before = Pt(3)

    p_in2 = tf_inst.add_paragraph()
    p_in2.text = "Autonomous  •  Matunga, Mumbai"
    p_in2.font.size = Pt(11)
    p_in2.font.color.rgb = C_SLATE_TEXT
    p_in2.font.name = FONT_MAIN
    p_in2.space_before = Pt(2)

    p_in3 = tf_inst.add_paragraph()
    p_in3.text = "Course: Design Thinking for Innovation"
    p_in3.font.size = Pt(10)
    p_in3.font.bold = True
    p_in3.font.color.rgb = C_BLUE
    p_in3.font.name = FONT_MAIN
    p_in3.space_before = Pt(2)

    # =========================================================================
    # SLIDE 2: EMPATHIZE: THE PHYSICAL QUEUE DILEMMA
    # =========================================================================
    s2 = prs.slides.add_slide(blank_layout)
    add_header(s2, "Design Thinking Phase 1: Empathize", "The Physical Queue Dilemma: User Pain Points", 2)

    # Central Insight Banner
    add_card(s2, Inches(0.8), Inches(1.6), Inches(11.733), Inches(1.15), C_NAVY, C_NAVY)
    tb_ins = s2.shapes.add_textbox(Inches(1.1), Inches(1.75), Inches(11.133), Inches(0.85))
    tf_ins = tb_ins.text_frame
    tf_ins.word_wrap = True
    tf_ins.margin_left = tf_ins.margin_top = tf_ins.margin_right = tf_ins.margin_bottom = 0

    p_in_k = tf_ins.paragraphs[0]
    p_in_k.text = "CORE EMPATHY INSIGHT"
    p_in_k.font.size = Pt(9.5)
    p_in_k.font.bold = True
    p_in_k.font.color.rgb = RGBColor(147, 197, 253) # Blue 300
    p_in_k.font.name = FONT_MAIN

    p_in_q = tf_ins.add_paragraph()
    p_in_q.text = (
        '"People do not hate waiting; they hate being physically trapped in a confined space with zero predictability '
        'and the constant anxiety that stepping away means losing their place."'
    )
    p_in_q.font.size = Pt(13.5)
    p_in_q.font.italic = True
    p_in_q.font.color.rgb = C_WHITE
    p_in_q.font.name = FONT_MAIN
    p_in_q.space_before = Pt(3)

    # 3 User Frustration Cards
    card_w = Inches(3.72)
    gap = Inches(0.286)
    c_top = Inches(2.98)
    c_h = Inches(4.05)

    frustrations = [
        {
            "tag": "FRUSTRATION 01",
            "title": "Wasted Productive Time",
            "summary": "Forced physical confinement destroys personal productivity.",
            "points": [
                "Students and visitors spend 45–90 minutes physically standing near administrative counters.",
                "Unable to attend lectures, complete coursework, or run errands across campus while waiting.",
                "Zero economic or academic value generated while physically tethered to a physical spot."
            ]
        },
        {
            "tag": "FRUSTRATION 02",
            "title": "Zero Freedom & Mobility",
            "summary": "Stepping away for even two minutes risks complete forfeit.",
            "points": [
                "Leaving for a restroom break, urgent phone call, or snack means losing the entire queue spot.",
                "High cognitive stress: constant fear of an unannounced call or being skipped by the counter host.",
                "Binary reality: you are either trapped in line or forced to restart from scratch."
            ]
        },
        {
            "tag": "FRUSTRATION 03",
            "title": "Complete Uncertainty",
            "summary": "Lack of transparency triggers user anxiety and crowd friction.",
            "points": [
                "No indication of how long the current person will take or total estimated remaining wait.",
                "Causes counter overcrowding, repeated manual inquiries, and frustration with desk staff.",
                "Perceived wait time feels 3x longer when users have zero visibility into queue velocity."
            ]
        }
    ]

    for idx, f in enumerate(frustrations):
        left_pos = Inches(0.8) + idx * (card_w + gap)
        add_card(s2, left_pos, c_top, card_w, c_h, C_WHITE, C_CARD_BORDER)

        tb_f = s2.shapes.add_textbox(left_pos + Inches(0.25), c_top + Inches(0.25), card_w - Inches(0.5), c_h - Inches(0.5))
        tf_f = tb_f.text_frame
        tf_f.word_wrap = True
        tf_f.margin_left = tf_f.margin_top = tf_f.margin_right = tf_f.margin_bottom = 0

        p1 = tf_f.paragraphs[0]
        p1.text = f["tag"]
        p1.font.size = Pt(9.5)
        p1.font.bold = True
        p1.font.color.rgb = C_BLUE
        p1.font.name = FONT_MAIN

        p2 = tf_f.add_paragraph()
        p2.text = f["title"]
        p2.font.size = Pt(15)
        p2.font.bold = True
        p2.font.color.rgb = C_NAVY
        p2.font.name = FONT_MAIN
        p2.space_before = Pt(3)

        p3 = tf_f.add_paragraph()
        p3.text = f["summary"]
        p3.font.size = Pt(10.5)
        p3.font.italic = True
        p3.font.color.rgb = C_SLATE_TEXT
        p3.font.name = FONT_MAIN
        p3.space_before = Pt(3)

        # Bullets
        for pt in f["points"]:
            pb = tf_f.add_paragraph()
            pb.text = f"•  {pt}"
            pb.font.size = Pt(10.5)
            pb.font.color.rgb = C_SLATE_TEXT
            pb.font.name = FONT_MAIN
            pb.space_before = Pt(8)

    # =========================================================================
    # SLIDE 3: DEFINE: PROBLEM STATEMENT & HOW MIGHT WE
    # =========================================================================
    s3 = prs.slides.add_slide(blank_layout)
    add_header(s3, "Design Thinking Phase 2: Define", "Defining the Challenge: Problem Statement & HMW", 3)

    # Left Column: Problem Analysis Card
    add_card(s3, Inches(0.8), Inches(1.6), Inches(5.72), Inches(3.45), C_WHITE, C_CARD_BORDER)
    tb_p = s3.shapes.add_textbox(Inches(1.1), Inches(1.85), Inches(5.12), Inches(3.0))
    tf_p = tb_p.text_frame
    tf_p.word_wrap = True
    tf_p.margin_left = tf_p.margin_top = tf_p.margin_right = tf_p.margin_bottom = 0

    p_ph = tf_p.paragraphs[0]
    p_ph.text = "THE PROBLEM STATEMENT"
    p_ph.font.size = Pt(10)
    p_ph.font.bold = True
    p_ph.font.color.rgb = C_BLUE
    p_ph.font.name = FONT_MAIN

    p_pbody = tf_p.add_paragraph()
    p_pbody.text = (
        "In physical service environments—such as college administrative offices, health clinics, "
        "banks, and photocopy counters—individuals are forced to wait physically in or near a queue "
        "even when their service turn is tens of positions away.\n\n"
        "Because leaving the physical waiting area guarantees forfeiting their hard-earned position, "
        "customers endure extensive unproductive waiting, crowded waiting halls, and heightened anxiety."
    )
    p_pbody.font.size = Pt(11)
    p_pbody.font.color.rgb = C_SLATE_TEXT
    p_pbody.font.name = FONT_MAIN
    p_pbody.space_before = Pt(6)

    # Right Column: User Constraints & System Requirements
    add_card(s3, Inches(6.81), Inches(1.6), Inches(5.72), Inches(3.45), C_WHITE, C_CARD_BORDER)
    tb_c = s3.shapes.add_textbox(Inches(7.11), Inches(1.85), Inches(5.12), Inches(3.0))
    tf_c = tb_c.text_frame
    tf_c.word_wrap = True
    tf_c.margin_left = tf_c.margin_top = tf_c.margin_right = tf_c.margin_bottom = 0

    p_ch = tf_c.paragraphs[0]
    p_ch.text = "DESIGN CONSTRAINTS & CRITERIA"
    p_ch.font.size = Pt(10)
    p_ch.font.bold = True
    p_ch.font.color.rgb = C_BLUE
    p_ch.font.name = FONT_MAIN

    reqs = [
        ("Zero-Friction Access:", "No mandatory native app download, account creation, or payment."),
        ("Dynamic Predictability:", "Live estimation based on actual past service velocities."),
        ("Queue Fairness Invariant:", "Voluntary turn delays must advance other users, never push them back."),
        ("Host Operational Control:", "Desk staff must retain full authority to call, skip, or conclude service.")
    ]
    for title, desc in reqs:
        pr = tf_c.add_paragraph()
        pr.text = f"•  {title} {desc}"
        pr.font.size = Pt(10.5)
        pr.font.color.rgb = C_SLATE_TEXT
        pr.font.name = FONT_MAIN
        pr.space_before = Pt(6)

    # Bottom Hero Card: HOW MIGHT WE Statement
    add_card(s3, Inches(0.8), Inches(5.25), Inches(11.733), Inches(1.75), C_BLUE_LIGHT, C_BLUE_BORDER)
    tb_hmw = s3.shapes.add_textbox(Inches(1.15), Inches(5.45), Inches(11.0), Inches(1.35))
    tf_hmw = tb_hmw.text_frame
    tf_hmw.word_wrap = True
    tf_hmw.margin_left = tf_hmw.margin_top = tf_hmw.margin_right = tf_hmw.margin_bottom = 0

    p_h1 = tf_hmw.paragraphs[0]
    p_h1.text = "THE DESIGN THINKING 'HOW MIGHT WE' (HMW) STATEMENT"
    p_h1.font.size = Pt(10)
    p_h1.font.bold = True
    p_h1.font.color.rgb = C_BLUE
    p_h1.font.name = FONT_MAIN

    p_h2 = tf_hmw.add_paragraph()
    p_h2.text = '"How might we allow people to move freely while waiting for a service without compromising queue fairness?"'
    p_h2.font.size = Pt(18)
    p_h2.font.bold = True
    p_h2.font.color.rgb = C_NAVY
    p_h2.font.name = FONT_MAIN
    p_h2.space_before = Pt(4)

    p_h3 = tf_hmw.add_paragraph()
    p_h3.text = "Core Challenge: Decoupling physical presence from place preservation, while maintaining strict procedural integrity for all participants."
    p_h3.font.size = Pt(11)
    p_h3.font.color.rgb = C_SLATE_TEXT
    p_h3.font.name = FONT_MAIN
    p_h3.space_before = Pt(4)

    # =========================================================================
    # SLIDE 4: IDEATE & SCAMPER FRAMEWORK
    # =========================================================================
    s4 = prs.slides.add_slide(blank_layout)
    add_header(s4, "Design Thinking Phase 3: Ideate", "Ideation: System Synthesis & SCAMPER Analysis", 4)

    # Top: 5 Core System Pillars
    pill_w = Inches(2.22)
    pill_gap = Inches(0.158)
    pillars = [
        ("1. Contactless QR", "Scan desk QR with standard phone camera; no app installation required."),
        ("2. Digital Ticket", "Issues immutable Ticket # with decoupled dynamic service position."),
        ("3. Live Tracking", "Continuous live counter showing real-time people ahead and position."),
        ("4. Dynamic Wait", "Rolling average estimation computed from actual counter service times."),
        ("5. Flexible Delay", "Voluntary postponement to a later position if the user needs more time.")
    ]

    for idx, (p_title, p_desc) in enumerate(pillars):
        left_pos = Inches(0.8) + idx * (pill_w + pill_gap)
        add_card(s4, left_pos, Inches(1.58), pill_w, Inches(1.55), C_WHITE, C_CARD_BORDER)

        tb_pil = s4.shapes.add_textbox(left_pos + Inches(0.15), Inches(1.7), pill_w - Inches(0.3), Inches(1.3))
        tf_pil = tb_pil.text_frame
        tf_pil.word_wrap = True
        tf_pil.margin_left = tf_pil.margin_top = tf_pil.margin_right = tf_pil.margin_bottom = 0

        pp1 = tf_pil.paragraphs[0]
        pp1.text = p_title
        pp1.font.size = Pt(11.5)
        pp1.font.bold = True
        pp1.font.color.rgb = C_NAVY
        pp1.font.name = FONT_MAIN

        pp2 = tf_pil.add_paragraph()
        pp2.text = p_desc
        pp2.font.size = Pt(9.5)
        pp2.font.color.rgb = C_SLATE_TEXT
        pp2.font.name = FONT_MAIN
        pp2.space_before = Pt(4)

    # Bottom: SCAMPER Analysis Strip / Table
    add_card(s4, Inches(0.8), Inches(3.32), Inches(11.733), Inches(3.75), C_CARD_BG, C_CARD_BORDER)
    tb_sc = s4.shapes.add_textbox(Inches(1.05), Inches(3.48), Inches(11.233), Inches(3.45))
    tf_sc = tb_sc.text_frame
    tf_sc.word_wrap = True
    tf_sc.margin_left = tf_sc.margin_top = tf_sc.margin_right = tf_sc.margin_bottom = 0

    p_sch = tf_sc.paragraphs[0]
    p_sch.text = "THE SCAMPER CREATIVE FRAMEWORK APPLIED TO QUEUE MANAGEMENT"
    p_sch.font.size = Pt(10)
    p_sch.font.bold = True
    p_sch.font.color.rgb = C_BLUE
    p_sch.font.name = FONT_MAIN

    scamper_items = [
        ("S", "Substitute", "Substitute physical bodies in line and paper tokens with a live browser-based mobile ticket."),
        ("C", "Combine", "Combine remote live position tracking with self-service turn rescheduling in a unified interface."),
        ("A", "Adapt", "Adapt transit/airport boarding displays and live ETA models to everyday service counters."),
        ("M", "Modify", "Modify the queue definition: separate immutable ticket identity from mutable queue service order."),
        ("P", "Put to Another Use", "Convert previously wasted waiting hours into productive study, cafeteria, or errand time."),
        ("E", "Eliminate", "Eliminate crowded lobby waiting areas, anxiety of being skipped, and manual counter shouting."),
        ("R", "Reverse", "Reverse the traditional rule: allow customers to voluntarily delay their turn without penalty.")
    ]

    for letter, label, desc in scamper_items:
        p_row = tf_sc.add_paragraph()
        p_row.text = f"[{letter}]  {label}:  {desc}"
        p_row.font.size = Pt(10.5)
        p_row.font.color.rgb = C_SLATE_TEXT
        p_row.font.name = FONT_MAIN
        p_row.space_before = Pt(5)

    # =========================================================================
    # SLIDE 5: HOW QUEUEFLEX WORKS (END-TO-END FLOW)
    # =========================================================================
    s5 = prs.slides.add_slide(blank_layout)
    add_header(s5, "Design Thinking Phase 4: Prototype", "How QueueFlex Works: End-to-End Service Architecture", 5)

    # 7-Step Workflow Process Cards
    steps = [
        ("STEP 1", "Host Creates Queue", "Staff sets queue name, counter name, and initial average service time per person."),
        ("STEP 2", "QR Poster Generated", "System creates a printable desk flyer with a standard scannable QR code."),
        ("STEP 3", "Customer Scans QR", "Customer scans with any camera; opens join screen showing current queue length."),
        ("STEP 4", "Ticket Generated", "Digital ticket generated (e.g. Ticket #50) with assigned live position."),
        ("STEP 5", "Remote Monitoring", "Customer leaves waiting area; tracks live position and estimated wait time remotely."),
        ("STEP 6", "Optional Delay", "If customer needs more time, they select a later spot via 'Delay My Turn'."),
        ("STEP 7", "Alert & Service", "Automated alert when approaching; host calls next customer to counter for service.")
    ]

    # Row 1: Steps 1 to 4
    col_w4 = Inches(2.78)
    gap4 = Inches(0.204)
    r1_top = Inches(1.65)
    card_h = Inches(2.4)

    for i in range(4):
        step_tag, step_title, step_desc = steps[i]
        left_pos = Inches(0.8) + i * (col_w4 + gap4)
        add_card(s5, left_pos, r1_top, col_w4, card_h, C_WHITE, C_CARD_BORDER)

        tb_st = s5.shapes.add_textbox(left_pos + Inches(0.2), r1_top + Inches(0.2), col_w4 - Inches(0.4), card_h - Inches(0.4))
        tf_st = tb_st.text_frame
        tf_st.word_wrap = True
        tf_st.margin_left = tf_st.margin_top = tf_st.margin_right = tf_st.margin_bottom = 0

        ps1 = tf_st.paragraphs[0]
        ps1.text = step_tag
        ps1.font.size = Pt(9.5)
        ps1.font.bold = True
        ps1.font.color.rgb = C_BLUE
        ps1.font.name = FONT_MAIN

        ps2 = tf_st.add_paragraph()
        ps2.text = step_title
        ps2.font.size = Pt(13)
        ps2.font.bold = True
        ps2.font.color.rgb = C_NAVY
        ps2.font.name = FONT_MAIN
        ps2.space_before = Pt(3)

        ps3 = tf_st.add_paragraph()
        ps3.text = step_desc
        ps3.font.size = Pt(10.5)
        ps3.font.color.rgb = C_SLATE_TEXT
        ps3.font.name = FONT_MAIN
        ps3.space_before = Pt(6)

    # Row 2: Steps 5 to 7 + Technology Callout
    col_w3 = Inches(2.78)
    r2_top = Inches(4.35)

    for i in range(3):
        step_tag, step_title, step_desc = steps[4 + i]
        left_pos = Inches(0.8) + i * (col_w3 + gap4)
        bg = C_EMERALD_BG if i == 2 else (C_AMBER_BG if i == 1 else C_WHITE)
        border = C_EMERALD if i == 2 else (C_AMBER if i == 1 else C_CARD_BORDER)
        add_card(s5, left_pos, r2_top, col_w3, card_h, bg, border)

        tb_st2 = s5.shapes.add_textbox(left_pos + Inches(0.2), r2_top + Inches(0.2), col_w3 - Inches(0.4), card_h - Inches(0.4))
        tf_st2 = tb_st2.text_frame
        tf_st2.word_wrap = True
        tf_st2.margin_left = tf_st2.margin_top = tf_st2.margin_right = tf_st2.margin_bottom = 0

        color_tag = C_EMERALD if i == 2 else (C_AMBER if i == 1 else C_BLUE)
        ps1 = tf_st2.paragraphs[0]
        ps1.text = step_tag
        ps1.font.size = Pt(9.5)
        ps1.font.bold = True
        ps1.font.color.rgb = color_tag
        ps1.font.name = FONT_MAIN

        ps2 = tf_st2.add_paragraph()
        ps2.text = step_title
        ps2.font.size = Pt(13)
        ps2.font.bold = True
        ps2.font.color.rgb = C_NAVY
        ps2.font.name = FONT_MAIN
        ps2.space_before = Pt(3)

        ps3 = tf_st2.add_paragraph()
        ps3.text = step_desc
        ps3.font.size = Pt(10.5)
        ps3.font.color.rgb = C_SLATE_TEXT
        ps3.font.name = FONT_MAIN
        ps3.space_before = Pt(6)

    # 4th block on Row 2: Architecture Highlights
    add_card(s5, Inches(0.8) + 3 * (col_w3 + gap4), r2_top, col_w3, card_h, C_NAVY, C_NAVY)
    tb_arch = s5.shapes.add_textbox(Inches(0.8) + 3 * (col_w3 + gap4) + Inches(0.2), r2_top + Inches(0.2), col_w3 - Inches(0.4), card_h - Inches(0.4))
    tf_arch = tb_arch.text_frame
    tf_arch.word_wrap = True
    tf_arch.margin_left = tf_arch.margin_top = tf_arch.margin_right = tf_arch.margin_bottom = 0

    pa1 = tf_arch.paragraphs[0]
    pa1.text = "SYSTEM ARCHITECTURE"
    pa1.font.size = Pt(9.5)
    pa1.font.bold = True
    pa1.font.color.rgb = RGBColor(147, 197, 253)
    pa1.font.name = FONT_MAIN

    pa2 = tf_arch.add_paragraph()
    pa2.text = "Real-Time Synchronization"
    pa2.font.size = Pt(13)
    pa2.font.bold = True
    pa2.font.color.rgb = C_WHITE
    pa2.font.name = FONT_MAIN
    pa2.space_before = Pt(3)

    pa3 = tf_arch.add_paragraph()
    pa3.text = "Native HTML5 BroadcastChannel event bus connects Host, Customer, and Public TV screens with zero latency across browser windows."
    pa3.font.size = Pt(10)
    pa3.font.color.rgb = RGBColor(203, 213, 225)
    pa3.font.name = FONT_MAIN
    pa3.space_before = Pt(6)

    # =========================================================================
    # SLIDE 6: THE UNIQUE FEATURE: TICKET NUMBER != POSITION
    # =========================================================================
    s6 = prs.slides.add_slide(blank_layout)
    add_header(s6, "Core Innovation", "The Unique Feature: Ticket Number ≠ Current Service Position", 6)

    # Top Hero Concept Card
    add_card(s6, Inches(0.8), Inches(1.6), Inches(11.733), Inches(1.3), C_BLUE_LIGHT, C_BLUE_BORDER)
    tb_uq = s6.shapes.add_textbox(Inches(1.1), Inches(1.75), Inches(11.133), Inches(1.0))
    tf_uq = tb_uq.text_frame
    tf_uq.word_wrap = True
    tf_uq.margin_left = tf_uq.margin_top = tf_uq.margin_right = tf_uq.margin_bottom = 0

    pu1 = tf_uq.paragraphs[0]
    pu1.text = "THE CONCEPTUAL PARADIGM SHIFT"
    pu1.font.size = Pt(9.5)
    pu1.font.bold = True
    pu1.font.color.rgb = C_BLUE
    pu1.font.name = FONT_MAIN

    pu2 = tf_uq.add_paragraph()
    pu2.text = (
        "In QueueFlex, your Ticket Number is permanent, but your Service Position is dynamic. "
        "If you are Ticket #50 currently in Position 9 and you need more time, you can postpone to Position 14. "
        "You remain Ticket #50, while everyone between positions 10 and 14 automatically advances forward by one spot!"
    )
    pu2.font.size = Pt(11.5)
    pu2.font.bold = True
    pu2.font.color.rgb = C_NAVY
    pu2.font.name = FONT_MAIN
    pu2.space_before = Pt(3)

    # Reordering Diagram Card
    add_card(s6, Inches(0.8), Inches(3.08), Inches(6.8), Inches(3.95), C_WHITE, C_CARD_BORDER)
    tb_re = s6.shapes.add_textbox(Inches(1.05), Inches(3.28), Inches(6.3), Inches(3.55))
    tf_re = tb_re.text_frame
    tf_re.word_wrap = True
    tf_re.margin_left = tf_re.margin_top = tf_re.margin_right = tf_re.margin_bottom = 0

    pr1 = tf_re.paragraphs[0]
    pr1.text = "POSTPONEMENT REORDERING IN ACTION"
    pr1.font.size = Pt(10)
    pr1.font.bold = True
    pr1.font.color.rgb = C_BLUE
    pr1.font.name = FONT_MAIN

    pr2 = tf_re.add_paragraph()
    pr2.text = "Initial Queue Order (Before Delay):"
    pr2.font.size = Pt(11)
    pr2.font.bold = True
    pr2.font.color.rgb = C_NAVY
    pr2.font.name = FONT_MAIN
    pr2.space_before = Pt(4)

    pr3 = tf_re.add_paragraph()
    pr3.text = "[Pos 8: #49]  →  [Pos 9: #50 (You)]  →  [Pos 10: #51]  →  [Pos 11: #52]  →  [Pos 12: #53]  →  [Pos 13: #54]  →  [Pos 14: #55]"
    pr3.font.size = Pt(9.5)
    pr3.font.bold = True
    pr3.font.color.rgb = C_MUTED
    pr3.font.name = FONT_MAIN
    pr3.space_before = Pt(3)

    pr4 = tf_re.add_paragraph()
    pr4.text = "Action: Ticket #50 selects 'Delay to Position 14' (+5 spots later):"
    pr4.font.size = Pt(11)
    pr4.font.bold = True
    pr4.font.color.rgb = C_AMBER
    pr4.font.name = FONT_MAIN
    pr4.space_before = Pt(8)

    pr5 = tf_re.add_paragraph()
    pr5.text = "[Pos 8: #49]  →  [Pos 9: #51 ⬆]  →  [Pos 10: #52 ⬆]  →  [Pos 11: #53 ⬆]  →  [Pos 12: #54 ⬆]  →  [Pos 13: #55 ⬆]  →  [Pos 14: #50 (You)]"
    pr5.font.size = Pt(9.5)
    pr5.font.bold = True
    pr5.font.color.rgb = C_EMERALD
    pr5.font.name = FONT_MAIN
    pr5.space_before = Pt(3)

    pr6 = tf_re.add_paragraph()
    pr6.text = "Mathematical Fairness Guarantee:"
    pr6.font.size = Pt(11)
    pr6.font.bold = True
    pr6.font.color.rgb = C_NAVY
    pr6.font.name = FONT_MAIN
    pr6.space_before = Pt(8)

    pr7 = tf_re.add_paragraph()
    pr7.text = "• Tickets #51 through #55 stepped forward by 1 position (their wait time decreased).\n• Customers behind Position 14 remain completely unaffected.\n• Ticket #50 keeps their exact number, successfully buying extra personal time."
    pr7.font.size = Pt(10)
    pr7.font.color.rgb = C_SLATE_TEXT
    pr7.font.name = FONT_MAIN
    pr7.space_before = Pt(2)

    # 3 Fairness Rules Card (Right Column)
    add_card(s6, Inches(7.8), Inches(3.08), Inches(4.733), Inches(3.95), C_CARD_BG, C_CARD_BORDER)
    tb_ru = s6.shapes.add_textbox(Inches(8.05), Inches(3.28), Inches(4.233), Inches(3.55))
    tf_ru = tb_ru.text_frame
    tf_ru.word_wrap = True
    tf_ru.margin_left = tf_ru.margin_top = tf_ru.margin_right = tf_ru.margin_bottom = 0

    p_ruh = tf_ru.paragraphs[0]
    p_ruh.text = "3 STRICT FAIRNESS RULES"
    p_ruh.font.size = Pt(10)
    p_ruh.font.bold = True
    p_ruh.font.color.rgb = C_BLUE
    p_ruh.font.name = FONT_MAIN

    rules = [
        ("RULE 1: ONLY LATER (NO CUTTING)", "Users can only postpone forward/later in the queue. Moving ahead or jumping in front of someone is mathematically impossible."),
        ("RULE 2: MAXIMUM 2 POSTPONEMENTS", "Each ticket is restricted to a maximum of 2 delay actions to prevent queue hoarding or intentional indefinite delay abuse."),
        ("RULE 3: HOST STAYS IN CONTROL", "Postponement is locked once a ticket is called or serving. The host retains full authority to mark absent users as Skipped or Missed.")
    ]

    for r_title, r_desc in rules:
        prt = tf_ru.add_paragraph()
        prt.text = r_title
        prt.font.size = Pt(10.5)
        prt.font.bold = True
        prt.font.color.rgb = C_NAVY
        prt.font.name = FONT_MAIN
        prt.space_before = Pt(8)

        prd = tf_ru.add_paragraph()
        prd.text = r_desc
        prd.font.size = Pt(9.5)
        prd.font.color.rgb = C_SLATE_TEXT
        prd.font.name = FONT_MAIN
        prd.space_before = Pt(2)

    # =========================================================================
    # SLIDE 7: KEY FEATURES & REAL-WORLD APPLICATIONS
    # =========================================================================
    s7 = prs.slides.add_slide(blank_layout)
    add_header(s7, "Feature Matrix & Deployment", "Key System Features & Cross-Sector Applications", 7)

    # Left: 6 System Features
    add_card(s7, Inches(0.8), Inches(1.6), Inches(6.4), Inches(5.4), C_WHITE, C_CARD_BORDER)
    tb_feat = s7.shapes.add_textbox(Inches(1.05), Inches(1.8), Inches(5.9), Inches(5.0))
    tf_feat = tb_feat.text_frame
    tf_feat.word_wrap = True
    tf_feat.margin_left = tf_feat.margin_top = tf_feat.margin_right = tf_feat.margin_bottom = 0

    p_fth = tf_feat.paragraphs[0]
    p_fth.text = "CORE SYSTEM CAPABILITIES"
    p_fth.font.size = Pt(10)
    p_fth.font.bold = True
    p_fth.font.color.rgb = C_BLUE
    p_fth.font.name = FONT_MAIN

    feature_list = [
        ("🖥️  Host / Admin Dashboard", "Live caller desk, queue status controls, pause/resume, and real-time served statistics."),
        ("📱  Frictionless QR Onboarding", "Universal ISO 18004 QR code scan; connects on local Wi-Fi with zero account setup."),
        ("🎟️  Customer Live Tracker", "Mobile ticket card displaying immutable Ticket #, live position, and dynamic wait times."),
        ("⏱️  Dynamic Wait-Time Engine", "Moving average algorithm continuously updated using actual recorded service durations."),
        ("⏳  Delay My Turn (Postpone)", "Interactive picker with smart later position options (+2, +4, end of line) and live preview."),
        ("📺  Public Kiosk TV Display", "High-contrast airport-style monitor board with Now Serving callout and audio chime.")
    ]

    for f_title, f_desc in feature_list:
        pft = tf_feat.add_paragraph()
        pft.text = f_title
        pft.font.size = Pt(11)
        pft.font.bold = True
        pft.font.color.rgb = C_NAVY
        pft.font.name = FONT_MAIN
        pft.space_before = Pt(7)

        pfd = tf_feat.add_paragraph()
        pfd.text = f_desc
        pfd.font.size = Pt(9.5)
        pfd.font.color.rgb = C_SLATE_TEXT
        pfd.font.name = FONT_MAIN
        pfd.space_before = Pt(1)

    # Right: 6 Real-World Applications
    add_card(s7, Inches(7.42), Inches(1.6), Inches(5.113), Inches(5.4), C_CARD_BG, C_CARD_BORDER)
    tb_app = s7.shapes.add_textbox(Inches(7.67), Inches(1.8), Inches(4.613), Inches(5.0))
    tf_app = tb_app.text_frame
    tf_app.word_wrap = True
    tf_app.margin_left = tf_app.margin_top = tf_app.margin_right = tf_app.margin_bottom = 0

    p_aph = tf_app.paragraphs[0]
    p_aph.text = "REAL-WORLD SECTOR APPLICATIONS"
    p_aph.font.size = Pt(10)
    p_aph.font.bold = True
    p_aph.font.color.rgb = C_BLUE
    p_aph.font.name = FONT_MAIN

    apps = [
        ("🎓  College Administration", "Fee receipts, transcript requests, ID verification, and library clearances."),
        ("🏥  Clinics & Diagnostics", "Doctor's OPD consults, diagnostic pathology sample collections, and pharmacies."),
        ("🏦  Banking Branches", "Cashier counters, demand draft issuance, and customer service desks."),
        ("🖨️  Print & Photocopy Hubs", "Campus thesis printing, xerox duplication, and binding counters."),
        ("🏛️  Government Counters", "Municipal citizen service desks, Aadhaar/voter verification, and RTO counters."),
        ("✂️  Salons & Service Desks", "Appointment walk-ins, phone repair diagnostic intakes, and warranty centers.")
    ]

    for a_title, a_desc in apps:
        pat = tf_app.add_paragraph()
        pat.text = a_title
        pat.font.size = Pt(11)
        pat.font.bold = True
        pat.font.color.rgb = C_NAVY
        pat.font.name = FONT_MAIN
        pat.space_before = Pt(7)

        pad = tf_app.add_paragraph()
        pad.text = a_desc
        pad.font.size = Pt(9.5)
        pad.font.color.rgb = C_SLATE_TEXT
        pad.font.name = FONT_MAIN
        pad.space_before = Pt(1)

    # =========================================================================
    # SLIDE 8: EVALUATION, LIMITATIONS, FUTURE SCOPE & CONCLUSION
    # =========================================================================
    s8 = prs.slides.add_slide(blank_layout)
    add_header(s8, "Design Thinking Phase 5: Test & Evolve", "Project Evaluation, Limitations, Future Scope & Conclusion", 8)

    # 3 Balanced Analytical Columns
    c3_w = Inches(3.72)
    c3_gap = Inches(0.286)
    c3_top = Inches(1.6)
    c3_h = Inches(3.75)

    cols = [
        {
            "tag": "MEASURABLE BENEFITS",
            "title": "Demonstrated Impact",
            "color": C_EMERALD,
            "items": [
                ("Physical Waiting Reduced:", "Users reclaim 70%+ of waiting time for study, meals, or other campus errands."),
                ("Crowd Decongestion:", "Eliminates crowded, noisy waiting rooms outside staff counters."),
                ("Psychological Relief:", "Live ETA and position transparency eliminate anxiety of being missed."),
                ("Operator Efficiency:", "Hosts enjoy orderly caller management with clear status visibility.")
            ]
        },
        {
            "tag": "CURRENT LIMITATIONS",
            "title": "Prototype Boundaries",
            "color": C_AMBER,
            "items": [
                ("Device Connectivity:", "Requires user smartphone to be connected to campus Wi-Fi or mobile data."),
                ("Human Service Variance:", "Complex individual queries can skew dynamic average time estimations."),
                ("Local Network Constraint:", "Current prototype runs on local Wi-Fi bus before cloud backend deployment."),
                ("Digital Literacy Gap:", "Requires non-tech users to scan a QR code rather than take a paper slip.")
            ]
        },
        {
            "tag": "FUTURE ROADMAP",
            "title": "Next Iterations",
            "color": C_BLUE,
            "items": [
                ("Multi-Counter Routing:", "Intelligent ticket load-balancing across 5+ counters in the same department."),
                ("Machine Learning ETA:", "Adaptive wait prediction factoring in counter clerk speed and time of day."),
                ("SMS & WhatsApp Fallback:", "Webhooks sending SMS reminders for users without active mobile browsers."),
                ("Cloud Architecture:", "Deploying on PostgreSQL + WebSockets for city-wide campus access.")
            ]
        }
    ]

    for idx, c in enumerate(cols):
        left_pos = Inches(0.8) + idx * (c3_w + c3_gap)
        add_card(s8, left_pos, c3_top, c3_w, c3_h, C_WHITE, C_CARD_BORDER)

        tb_col = s8.shapes.add_textbox(left_pos + Inches(0.2), c3_top + Inches(0.2), c3_w - Inches(0.4), c3_h - Inches(0.4))
        tf_col = tb_col.text_frame
        tf_col.word_wrap = True
        tf_col.margin_left = tf_col.margin_top = tf_col.margin_right = tf_col.margin_bottom = 0

        p1 = tf_col.paragraphs[0]
        p1.text = c["tag"]
        p1.font.size = Pt(9.5)
        p1.font.bold = True
        p1.font.color.rgb = c["color"]
        p1.font.name = FONT_MAIN

        p2 = tf_col.add_paragraph()
        p2.text = c["title"]
        p2.font.size = Pt(14)
        p2.font.bold = True
        p2.font.color.rgb = C_NAVY
        p2.font.name = FONT_MAIN
        p2.space_before = Pt(3)

        for heading, desc in c["items"]:
            pi = tf_col.add_paragraph()
            pi.text = f"• {heading} {desc}"
            pi.font.size = Pt(9.5)
            pi.font.color.rgb = C_SLATE_TEXT
            pi.font.name = FONT_MAIN
            pi.space_before = Pt(6)

    # Bottom Paradigm Shift Conclusion Banner
    add_card(s8, Inches(0.8), Inches(5.55), Inches(11.733), Inches(1.45), C_NAVY, C_NAVY)
    tb_con = s8.shapes.add_textbox(Inches(1.15), Inches(5.68), Inches(11.0), Inches(1.15))
    tf_con = tb_con.text_frame
    tf_con.word_wrap = True
    tf_con.margin_left = tf_con.margin_top = tf_con.margin_right = tf_con.margin_bottom = 0

    pc1 = tf_con.paragraphs[0]
    pc1.text = "THE QUEUEFLEX PARADIGM SHIFT"
    pc1.font.size = Pt(9.5)
    pc1.font.bold = True
    pc1.font.color.rgb = RGBColor(147, 197, 253)
    pc1.font.name = FONT_MAIN

    pc2 = tf_con.add_paragraph()
    pc2.text = '"Wait here until your number comes."    ⟶    "Join the queue, monitor your position, and return when your service is approaching."'
    pc2.font.size = Pt(13)
    pc2.font.bold = True
    pc2.font.color.rgb = C_WHITE
    pc2.font.name = FONT_MAIN
    pc2.space_before = Pt(3)

    pc3 = tf_con.add_paragraph()
    pc3.text = "Thank you!  •  QueueFlex: Digital Flexible Queue Management System  •  TYBSc Data Science Design Thinking Project"
    pc3.font.size = Pt(10)
    pc3.font.color.rgb = RGBColor(203, 213, 225)
    pc3.font.name = FONT_MAIN
    pc3.space_before = Pt(4)

    # Save presentation
    prs.save(output_path)
    print(f"[SUCCESS] Presentation generated successfully at: {output_path}")

if __name__ == '__main__':
    target = sys.argv[1] if len(sys.argv) > 1 else "QueueFlex_Design_Thinking_Presentation.pptx"
    build_presentation(target)
