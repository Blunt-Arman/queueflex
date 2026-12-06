import os
import sys
import docx
from docx.shared import Inches, Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.oxml import OxmlElement, parse_xml
from docx.oxml.ns import qn, nsdecls

def create_report():
    doc = docx.Document()

    # Define color palette (Professional Academic Theme)
    COLOR_PRIMARY = RGBColor(30, 58, 138)    # Deep Navy (#1e3a8a)
    COLOR_SECONDARY = RGBColor(30, 64, 175) # Navy (#1e40af)
    COLOR_SLATE = RGBColor(51, 65, 85)      # Slate (#334155)
    COLOR_MUTED = RGBColor(100, 116, 139)   # Gray (#64748b)
    COLOR_BODY = RGBColor(17, 24, 39)       # Soft Black (#111827)
    
    # -------------------------------------------------------------
    # Page Setup: A4, 1-inch (72pt) Margins
    # -------------------------------------------------------------
    section = doc.sections[0]
    section.page_width = Inches(8.27)   # 210 mm
    section.page_height = Inches(11.69) # 297 mm
    section.top_margin = Inches(1.0)
    section.bottom_margin = Inches(1.0)
    section.left_margin = Inches(1.0)
    section.right_margin = Inches(1.0)
    section.different_first_page_header_footer = True

    # -------------------------------------------------------------
    # Base Styles Setup
    # -------------------------------------------------------------
    normal_style = doc.styles['Normal']
    normal_style.font.name = 'Times New Roman'
    normal_style.font.size = Pt(11.5)
    normal_style.font.color.rgb = COLOR_BODY
    normal_style.paragraph_format.line_spacing = 1.15
    normal_style.paragraph_format.space_after = Pt(4.5)
    normal_style.paragraph_format.space_before = Pt(0)
    normal_style.paragraph_format.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY

    # -------------------------------------------------------------
    # Helper Functions
    # -------------------------------------------------------------
    def add_p(text, bold=False, italic=False, font_size=11.5, color=COLOR_BODY, 
              align=WD_ALIGN_PARAGRAPH.JUSTIFY, space_before=0, space_after=4.5, line_spacing=1.15):
        p = doc.add_paragraph()
        p.alignment = align
        p.paragraph_format.space_before = Pt(space_before)
        p.paragraph_format.space_after = Pt(space_after)
        p.paragraph_format.line_spacing = line_spacing
        run = p.add_run(text)
        run.bold = bold
        run.italic = italic
        run.font.name = 'Times New Roman'
        run.font.size = Pt(font_size)
        run.font.color.rgb = color
        return p

    def add_h1(text):
        p = doc.add_paragraph()
        p.paragraph_format.space_before = Pt(11)
        p.paragraph_format.space_after = Pt(3)
        p.paragraph_format.keep_with_next = True
        run = p.add_run(text)
        run.bold = True
        run.font.name = 'Times New Roman'
        run.font.size = Pt(14.5)
        run.font.color.rgb = COLOR_PRIMARY
        return p

    def add_h2(text):
        p = doc.add_paragraph()
        p.paragraph_format.space_before = Pt(8)
        p.paragraph_format.space_after = Pt(2.5)
        p.paragraph_format.keep_with_next = True
        run = p.add_run(text)
        run.bold = True
        run.font.name = 'Times New Roman'
        run.font.size = Pt(12.5)
        run.font.color.rgb = COLOR_SECONDARY
        return p

    def add_h3(text):
        p = doc.add_paragraph()
        p.paragraph_format.space_before = Pt(5)
        p.paragraph_format.space_after = Pt(2)
        p.paragraph_format.keep_with_next = True
        run = p.add_run(text)
        run.bold = True
        run.font.name = 'Times New Roman'
        run.font.size = Pt(11.5)
        run.font.color.rgb = COLOR_SLATE
        return p

    def add_bullet(lead, text):
        p = doc.add_paragraph(style='List Bullet')
        p.paragraph_format.space_before = Pt(0)
        p.paragraph_format.space_after = Pt(2.5)
        p.paragraph_format.line_spacing = 1.15
        p.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
        r_lead = p.add_run(lead)
        r_lead.bold = True
        r_lead.font.name = 'Times New Roman'
        r_lead.font.size = Pt(11)
        r_lead.font.color.rgb = COLOR_BODY
        r_text = p.add_run(text)
        r_text.font.name = 'Times New Roman'
        r_text.font.size = Pt(11)
        r_text.font.color.rgb = COLOR_BODY
        return p

    def add_callout(quote_text, label="DESIGN THINKING DIRECTIVE:"):
        tbl = doc.add_table(rows=1, cols=1)
        tbl.alignment = WD_TABLE_ALIGNMENT.CENTER
        cell = tbl.cell(0, 0)
        cell.width = Inches(6.27)
        
        # Border: Left thick blue, others none
        tcPr = cell._tc.get_or_add_tcPr()
        tcBorders = OxmlElement('w:tcBorders')
        
        left = OxmlElement('w:left')
        left.set(qn('w:val'), 'single')
        left.set(qn('w:sz'), '24') # 3pt
        left.set(qn('w:space'), '0')
        left.set(qn('w:color'), '1E3A8A')
        tcBorders.append(left)
        
        for side in ['top', 'bottom', 'right']:
            b = OxmlElement(f'w:{side}')
            b.set(qn('w:val'), 'none')
            tcBorders.append(b)
        tcPr.append(tcBorders)
        
        # Background shading
        shd = OxmlElement('w:shd')
        shd.set(qn('w:val'), 'clear')
        shd.set(qn('w:color'), 'auto')
        shd.set(qn('w:fill'), 'F8FAFC')
        tcPr.append(shd)
        
        # Padding
        tcMar = OxmlElement('w:tcMar')
        for m, val in [('top', 120), ('bottom', 120), ('left', 180), ('right', 180)]:
            node = OxmlElement(f'w:{m}')
            node.set(qn('w:w'), str(val))
            node.set(qn('w:type'), 'dxa')
            tcMar.append(node)
        tcPr.append(tcMar)
        
        # Cell text
        cp = cell.paragraphs[0]
        cp.paragraph_format.space_before = Pt(1)
        cp.paragraph_format.space_after = Pt(2)
        cp.paragraph_format.line_spacing = 1.15
        
        r_lbl = cp.add_run(f"{label} ")
        r_lbl.bold = True
        r_lbl.font.name = 'Times New Roman'
        r_lbl.font.size = Pt(10)
        r_lbl.font.color.rgb = COLOR_PRIMARY
        
        r_q = cp.add_run(f'"{quote_text}"')
        r_q.italic = True
        r_q.font.name = 'Times New Roman'
        r_q.font.size = Pt(11)
        r_q.font.color.rgb = COLOR_BODY

    def add_figure(img_path, caption_text, width_inches=5.8):
        if not os.path.exists(img_path):
            print(f"Warning: Image not found at {img_path}")
            return
        
        p_img = doc.add_paragraph()
        p_img.alignment = WD_ALIGN_PARAGRAPH.CENTER
        p_img.paragraph_format.space_before = Pt(6)
        p_img.paragraph_format.space_after = Pt(2)
        p_img.paragraph_format.keep_with_next = True
        run = p_img.add_run()
        run.add_picture(img_path, width=Inches(width_inches))
        
        p_cap = doc.add_paragraph()
        p_cap.alignment = WD_ALIGN_PARAGRAPH.CENTER
        p_cap.paragraph_format.space_before = Pt(2)
        p_cap.paragraph_format.space_after = Pt(7)
        
        r_cap = p_cap.add_run(caption_text)
        r_cap.bold = True
        r_cap.font.name = 'Times New Roman'
        r_cap.font.size = Pt(10)
        r_cap.font.color.rgb = COLOR_SLATE

    # Header & Footer setup for subsequent pages
    header = section.header
    hp = header.paragraphs[0]
    hp.alignment = WD_ALIGN_PARAGRAPH.RIGHT
    hp.paragraph_format.space_after = Pt(0)
    hrun = hp.add_run("QueueFlex: Digital Flexible Queue Management System  |  Department of Data Science")
    hrun.font.name = 'Times New Roman'
    hrun.font.size = Pt(8.5)
    hrun.font.color.rgb = COLOR_MUTED
    hrun.italic = True

    footer = section.footer
    fp = footer.paragraphs[0]
    fp.alignment = WD_ALIGN_PARAGRAPH.RIGHT
    fp.paragraph_format.space_before = Pt(0)
    
    frun_left = fp.add_run("R.A. Podar College of Commerce & Economics  |  TYBSc Data Science          ")
    frun_left.font.name = 'Times New Roman'
    frun_left.font.size = Pt(9)
    frun_left.font.color.rgb = COLOR_MUTED
    
    frun_p = fp.add_run("Page ")
    frun_p.font.name = 'Times New Roman'
    frun_p.font.size = Pt(9)
    frun_p.font.color.rgb = COLOR_MUTED
    
    fldSimple1 = OxmlElement('w:fldSimple')
    fldSimple1.set(qn('w:instr'), 'PAGE')
    fp._p.append(fldSimple1)
    
    frun_of = fp.add_run(" of ")
    frun_of.font.name = 'Times New Roman'
    frun_of.font.size = Pt(9)
    frun_of.font.color.rgb = COLOR_MUTED
    
    fldSimple2 = OxmlElement('w:fldSimple')
    fldSimple2.set(qn('w:instr'), 'NUMPAGES')
    fp._p.append(fldSimple2)

    # =============================================================
    # PAGE 1: COVER PAGE
    # =============================================================
    add_p("R.A. PODAR COLLEGE OF COMMERCE & ECONOMICS (AUTONOMOUS)", 
          bold=True, font_size=15, color=COLOR_PRIMARY, align=WD_ALIGN_PARAGRAPH.CENTER, space_before=24, space_after=3)
    add_p("MATUNGA, MUMBAI – 400 019", 
          bold=True, font_size=11, color=COLOR_MUTED, align=WD_ALIGN_PARAGRAPH.CENTER, space_after=2)
    add_p("DEPARTMENT OF DATA SCIENCE", 
          bold=True, font_size=13, color=COLOR_SECONDARY, align=WD_ALIGN_PARAGRAPH.CENTER, space_after=2)
    add_p("ACADEMIC YEAR 2026–2027", 
          bold=True, font_size=11, color=COLOR_SLATE, align=WD_ALIGN_PARAGRAPH.CENTER, space_after=28)

    add_p("DESIGN THINKING PROJECT REPORT", 
          bold=True, font_size=12, color=COLOR_MUTED, align=WD_ALIGN_PARAGRAPH.CENTER, space_after=10)

    add_p("QUEUEFLEX", 
          bold=True, font_size=26, color=COLOR_PRIMARY, align=WD_ALIGN_PARAGRAPH.CENTER, space_after=4)
    add_p("Digital Flexible Queue Management System", 
          bold=True, font_size=16, color=COLOR_SECONDARY, align=WD_ALIGN_PARAGRAPH.CENTER, space_after=8)
    add_p("“Join the queue. Leave the line. Keep your place.”", 
          italic=True, font_size=12.5, color=COLOR_SLATE, align=WD_ALIGN_PARAGRAPH.CENTER, space_after=45)

    # Decorative Center Table Box for Student Details
    cov_table = doc.add_table(rows=6, cols=2)
    cov_table.alignment = WD_TABLE_ALIGNMENT.CENTER
    cov_data = [
        ("Student Name:", "Arman S. Momin"),
        ("Roll Number:", "52"),
        ("Class & Specialization:", "TYBSc Data Science (Semester VI)"),
        ("Subject:", "Design Thinking"),
        ("Institution:", "R.A. Podar College of Commerce & Economics, Mumbai"),
        ("Submission Date:", "September 2026")
    ]
    for i, (lbl, val) in enumerate(cov_data):
        r = cov_table.rows[i]
        c0, c1 = r.cells[0], r.cells[1]
        c0.width = Inches(2.2)
        c1.width = Inches(3.8)
        
        p0 = c0.paragraphs[0]
        p0.alignment = WD_ALIGN_PARAGRAPH.RIGHT
        p0.paragraph_format.space_after = Pt(4)
        run0 = p0.add_run(lbl)
        run0.bold = True
        run0.font.name = 'Times New Roman'
        run0.font.size = Pt(11)
        run0.font.color.rgb = COLOR_SLATE
        
        p1 = c1.paragraphs[0]
        p1.alignment = WD_ALIGN_PARAGRAPH.LEFT
        p1.paragraph_format.space_after = Pt(4)
        run1 = p1.add_run(val)
        run1.font.name = 'Times New Roman'
        run1.font.size = Pt(11)
        run1.bold = (i == 0 or i == 1)
        run1.font.color.rgb = COLOR_BODY

    # Clear table borders
    for row in cov_table.rows:
        for cell in row.cells:
            tcPr = cell._tc.get_or_add_tcPr()
            tcBorders = OxmlElement('w:tcBorders')
            for side in ['top', 'left', 'bottom', 'right']:
                b = OxmlElement(f'w:{side}')
                b.set(qn('w:val'), 'none')
                tcBorders.append(b)
            tcPr.append(tcBorders)

    add_p("A capstone Design Thinking assignment submitted in partial fulfillment of the requirements for the degree of Bachelor of Science in Data Science.",
          italic=True, font_size=10, color=COLOR_MUTED, align=WD_ALIGN_PARAGRAPH.CENTER, space_before=55, space_after=0)

    doc.add_page_break()

    # =============================================================
    # PAGE 2: TABLE OF CONTENTS & INTRODUCTION
    # =============================================================
    add_h1("TABLE OF CONTENTS")
    
    toc_table = doc.add_table(rows=15, cols=2)
    toc_table.alignment = WD_TABLE_ALIGNMENT.CENTER
    toc_items = [
        ("1. Introduction and Executive Summary", "2"),
        ("2. Problem Background and Context", "2"),
        ("3. Project Objectives and Scope", "2"),
        ("4. Target User Analysis and Environments", "2"),
        ("5. Design Thinking Stage 1 — Empathize", "3"),
        ("6. Design Thinking Stage 2 — Define", "3"),
        ("7. Design Thinking Stage 3 — Ideate", "4"),
        ("8. SCAMPER Analysis Framework", "4"),
        ("9. Core Queue Logic: Ticket Number vs. Service Position", "5"),
        ("10. Postponement Mechanics & Fairness Guarantees", "5"),
        ("11. Design Thinking Stage 4 — Prototype Implementation", "6"),
        ("12. Public TV Display & QR Smart Entry Workflows", "7"),
        ("13. Design Thinking Stage 5 — Usability Testing & Edge Cases", "8"),
        ("14. System Advantages, Honest Limitations & Future Scope", "8"),
        ("15. Conclusion and References", "8")
    ]
    for i, (title, pg) in enumerate(toc_items):
        r = toc_table.rows[i]
        c0, c1 = r.cells[0], r.cells[1]
        c0.width = Inches(5.6)
        c1.width = Inches(0.67)
        
        p0 = c0.paragraphs[0]
        p0.alignment = WD_ALIGN_PARAGRAPH.LEFT
        p0.paragraph_format.space_after = Pt(2)
        p0.paragraph_format.space_before = Pt(1)
        r0 = p0.add_run(title)
        r0.font.name = 'Times New Roman'
        r0.font.size = Pt(10.5)
        r0.bold = ("Stage" in title or "SCAMPER" in title or "Core" in title or "Introduction" in title)
        r0.font.color.rgb = COLOR_BODY
        
        p1 = c1.paragraphs[0]
        p1.alignment = WD_ALIGN_PARAGRAPH.RIGHT
        p1.paragraph_format.space_after = Pt(2)
        p1.paragraph_format.space_before = Pt(1)
        r1 = p1.add_run(pg)
        r1.font.name = 'Times New Roman'
        r1.font.size = Pt(10.5)
        r1.bold = True
        r1.font.color.rgb = COLOR_PRIMARY

    for row in toc_table.rows:
        for cell in row.cells:
            tcPr = cell._tc.get_or_add_tcPr()
            tcBorders = OxmlElement('w:tcBorders')
            for side in ['top', 'left', 'bottom', 'right']:
                b = OxmlElement(f'w:{side}')
                b.set(qn('w:val'), 'none')
                tcBorders.append(b)
            tcPr.append(tcBorders)

    add_h1("1. INTRODUCTION AND EXECUTIVE SUMMARY")
    add_p("Waiting in queues is one of the most universal, yet structurally neglected, friction points in modern public life. In conventional service environments—ranging from college administrative counters and medical clinics to banking halls and government offices—service delivery inherently occurs one customer at a time. The traditional physical queue model mandates that individuals remain physically co-located within earshot or line-of-sight of a service desk throughout their entire waiting duration. When a user is assigned token #50 while counter personnel are currently attending to token #35, an extensive waiting period is guaranteed. During this idle window, individuals frequently need to attend other departments, purchase meals, complete external study tasks, or simply sit in an uncrowded space. However, stepping away under conventional paradigms poses an immediate penalty: forfeiting their rightful place in line.")
    add_p("QueueFlex is a student-conceived digital queue management system developed under the Design Thinking methodology. Rather than merely converting paper tokens into static screen digits, QueueFlex addresses the behavioral and systemic roots of waiting anxiety through a fundamental design principle: physical presence should no longer serve as the sole proof of queue participation. By establishing an intelligent separation between a user's permanent ticket identity and their dynamic service order, QueueFlex empowers customers to join queues via QR codes, monitor wait times remotely on mobile devices, and temporarily postpone their service turn when unexpected delays arise—all while upholding mathematical fairness so no user can unfairly jump ahead.")

    add_h1("2. PROBLEM BACKGROUND AND CONTEXT")
    add_p("The operational architecture of traditional service queues relies heavily on First-In, First-Out (FIFO) queuing models developed during the early industrial era. While FIFO principles offer elementary transparency, they suffer from acute physical inflexibility. In institutional settings such as R.A. Podar College of Commerce & Economics, administrative desks handle diverse student requests—including marksheet distribution, railway concession verifications, fee receipt validations, and bonafide certifications. Each interaction exhibits stochastic service durations ranging from 90 seconds to over 10 minutes.")
    add_p("This variance generates profound queue instability. Students arriving during peak hours are forced into an agonizing dilemma: either stand idle in crowded corridors, wasting valuable academic hours, or temporarily leave the vicinity and risk missing their called number, thereby suffering complete queue ejection and needing to restart the process from zero.")

    add_h1("3. PROJECT OBJECTIVES AND SCOPE")
    add_bullet("Decouple Presence from Participation: ", "Allow individuals to maintain an active, secure standing in a service line while freely utilizing their waiting time in any physical location.")
    add_bullet("Implement Fair User-Driven Postponement: ", "Provide a controlled mechanism enabling customers to delay their service turn by selecting a later slot without disrupting the overall queue integrity.")
    add_bullet("Provide Dynamic Real-Time Visibility: ", "Supply live status metrics, queue depth indicators, and dynamic estimated wait calculations accessible via standard mobile browsers without requiring native app installations.")
    add_bullet("Maintain Robust Host Administration: ", "Equip service personnel with comprehensive queue oversight tools to call, serve, skip, or mark customers missed while tracking throughput statistics.")

    add_h1("4. TARGET USER ANALYSIS AND SERVICE ENVIRONMENTS")
    add_p("While QueueFlex was conceptualized around college administrative offices, its structural design applies directly to multiple institutional and commercial sectors:")
    add_bullet("Educational Institutions: ", "College admission offices, examination desks, library counters, and scholarship inquiry desks characterized by high student density during deadline windows.")
    add_bullet("Healthcare Facilities & Outpatient Clinics: ", "Patients awaiting doctor consultations or laboratory investigations who benefit from resting comfortably or waiting away from crowded, infectious lobbies.")
    add_bullet("Financial Branches & Public Counters: ", "Retail bank customers, municipal service desks, and passport verification counters experiencing uneven service duration variance.")

    doc.add_page_break()

    # =============================================================
    # PAGE 3: STAGE 1 (EMPATHIZE) & STAGE 2 (DEFINE)
    # =============================================================
    add_h1("5. DESIGN THINKING STAGE 1 — EMPATHIZE")
    add_p("The foundational phase of Design Thinking necessitates setting aside personal assumptions to deeply observe and comprehend the lived experiences of individuals navigating the problem space. The initial investigative focus was not to draft software specifications, but to understand the psychological, social, and logistical friction generated by physical waiting.")
    
    add_h2("5.1 Qualitative Observational Methodology")
    add_p("To avoid the pitfall of fabricated quantitative surveys or artificial statistical claims, the empathy stage was conducted through contextual qualitative inquiry and structured observational protocols across collegiate administrative hubs, local photocopy centers, and public service offices. Observers monitored student movement patterns, verbal exchanges during queue progression, and physical postures over continuous 60-minute service intervals.")
    add_p("Key observational findings revealed consistent behavioral anomalies:")
    add_bullet("The Corridorial Bottleneck: ", "Corridors outside administrative desks rapidly become congested because students fear missing an auditory announcement, creating ambient noise that further impedes counter communication.")
    add_bullet("The Sunk-Cost Confinement: ", "After waiting 25 minutes, individuals develop acute reluctance to leave the queue even for urgent personal needs (e.g., attending a short lecture or using restrooms) because the perceived risk of forfeiting accrued wait time exceeds the immediate benefit of leaving.")
    add_bullet("The Information Void: ", "Static token displays indicate who is currently being served, but offer zero guidance on service pace or estimated clearance times, multiplying cognitive anxiety.")

    add_h2("5.2 Exploratory Stakeholder Inquiry Framework")
    add_p("To complement direct observation, an interview inquiry framework was designed to probe both customer and administrator pain points without introducing leading questions:")
    add_bullet("User Inquiry 1: ", "When you receive a token number far from the current counter display, what primary tasks do you forgo due to queue confinement?")
    add_bullet("User Inquiry 2: ", "If you realize you need an additional 10 minutes to retrieve missing paperwork, how do you currently handle your standing in line?")
    add_bullet("User Inquiry 3: ", "What specific information would give you sufficient confidence to temporarily walk away from a waiting lobby?")
    add_bullet("Host Inquiry 4: ", "How do staff handle individuals who return five minutes after their number has been called and skipped?")

    add_callout(
        "People do not necessarily dislike waiting itself; they dislike being forced to remain physically tied to a physical location under conditions of uncertainty.",
        label="CORE EMPATHY INSIGHT:"
    )

    add_h1("6. DESIGN THINKING STAGE 2 — DEFINE")
    add_p("The Define stage synthesizes observational data into a sharp, actionable problem definition. The central systemic flaw discovered during empathy inquiry is that existing queue management systems conflate physical presence with queue participation. Traditional operations treat physical standing as the sole legal tender for maintaining one's position.")

    add_h2("6.1 Formal Problem Statement")
    add_callout(
        "People often waste time physically waiting near service queues even when their turn is still far away, because leaving the queue can result in losing their position.",
        label="PRIMARY PROBLEM STATEMENT:"
    )

    add_h2("6.2 Decoupling Presence from Participation")
    add_p("The proposed conceptual pivot requires disentangling the physical body of the customer from their logical token in the service pipeline. Once queue standing is maintained as an active digital asset accessible via mobile web technologies, physical co-location becomes entirely optional during the waiting period, becoming mandatory only upon reaching the service threshold.")

    add_h2("6.3 The 'How Might We' (HMW) Design Prompt")
    add_p("To transition the defined challenge into generative ideation, the core design objective was framed through an explicit How Might We inquiry:")
    add_callout(
        "How might we allow people to move freely while waiting for a service without compromising queue fairness?",
        label="HOW MIGHT WE (HMW) QUESTION:"
    )

    add_h2("6.4 Target User Requirements Matrix")
    add_p("From this inquiry prompt, four core functional requirements were established to guide all downstream technical decisions:")
    add_bullet("Live Relative Positioning: ", "Users must see not merely an arbitrary number, but their exact position relative to the counter (e.g., 'Position #9: 8 people ahead').")
    add_bullet("Dynamic Temporal Visibility: ", "The system must present an honest, dynamically adjusted estimated wait time that updates as counter transactions conclude.")
    add_bullet("Flexible Self-Correction: ", "Users must have the agency to postpone their service turn when delayed, without forfeiting their ticket or needing manual administrator intervention.")
    add_bullet("Strict Algorithmic Fairness: ", "Postponement mechanisms must never enable line-jumping, preferential treatment, or displacement of earlier arriving participants.")

    doc.add_page_break()

    # =============================================================
    # PAGE 4: STAGE 3 (IDEATE) & SCAMPER ANALYSIS
    # =============================================================
    add_h1("7. DESIGN THINKING STAGE 3 — IDEATE")
    add_p("During the Ideation phase, divergent thinking was deployed to explore multiple potential solution directions before converging upon a viable, balanced design. Rather than presuming that a single technological intervention would solve queue friction, the team explored several architectural archetypes:")
    add_bullet("Direction A — Scheduled Time-Slot Reservations: ", "Requiring users to book exact 15-minute appointment slots. While effective for predictable consultancies, this model collapses in collegiate environments where walk-in queries fluctuate wildly and transaction times are erratic.")
    add_bullet("Direction B — SMS / Hardware Pager Buzzers: ", "Similar to restaurant vibrating coasters. This reduces lobby standing but incurs substantial hardware overhead, losses, battery failures, or recurring telecom SMS costs.")
    add_bullet("Direction C — Native Mobile Application: ", "Developing an iOS/Android application. This introduces severe adoption friction, requiring students to download multi-megabyte binaries and create accounts for an occasional college interaction.")
    add_bullet("Direction D — Unified Web-Based Reactive Queue: ", "A lightweight, zero-install web application accessed instantly via QR codes, synchronizing counter state in real time across mobile browsers and public screens.")
    add_p("The team converged upon Direction D, recognizing that the optimal solution combined zero-barrier QR access, dynamic algorithmic wait tracking, and an innovative user-driven postponement control.")

    add_h1("8. SCAMPER ANALYSIS FRAMEWORK")
    add_p("To rigorously challenge, reshape, and refine the traditional queuing paradigm, the SCAMPER creative problem-solving framework was systematically applied across every dimension of the service workflow.")

    # SCAMPER Table
    scamper_tbl = doc.add_table(rows=8, cols=3)
    scamper_tbl.alignment = WD_TABLE_ALIGNMENT.CENTER
    scamper_headers = ["Dimension", "Traditional Queue Paradigm", "QueueFlex Innovation"]
    scamper_data = [
        ("S — Substitute", "Physical waiting and paper token slips.", "Digital queue ticket and real-time mobile position tracking."),
        ("C — Combine", "Disconnected physical lines, paper slips, and wall boards.", "QR code entry, mobile ticket, dynamic wait calculation, and public TV screen."),
        ("A — Adapt", "Fixed airport boarding zones and restaurant waiting lists.", "Flexible service queuing where users can adjust position as schedules dictate."),
        ("M — Modify", "Rigid FIFO queue: 'Wait here until called or forfeit place.'", "Dynamic queue ordering: 'Leave, monitor remotely, postpone if delayed, return on time.'"),
        ("P — Put to Other Use", "Restricted to single-counter college office desks.", "Adaptable for multi-counter clinics, banks, salons, repair desks, and municipal halls."),
        ("E — Eliminate", "Unnecessary physical standing, crowded lobbies, and missed calls.", "Eliminates physical line confinement and anxiety over unknown wait times."),
        ("R — Reverse", "Person stands physically -> Turn arrives -> Service occurs.", "Person joins digitally -> Leaves area -> Monitors -> Returns -> Receives service.")
    ]
    
    # Header Row
    hdr_cells = scamper_tbl.rows[0].cells
    for j, h in enumerate(scamper_headers):
        hdr_cells[j].text = h
        hdr_cells[j].width = Inches(1.3) if j==0 else Inches(2.48)
        p = hdr_cells[j].paragraphs[0]
        p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        r = p.runs[0]
        r.bold = True
        r.font.name = 'Times New Roman'
        r.font.size = Pt(10.5)
        r.font.color.rgb = COLOR_PRIMARY
        
        tcPr = hdr_cells[j]._tc.get_or_add_tcPr()
        shd = OxmlElement('w:shd')
        shd.set(qn('w:val'), 'clear')
        shd.set(qn('w:fill'), 'F1F5F9')
        tcPr.append(shd)

    # Body Rows
    for i, row_data in enumerate(scamper_data):
        row_cells = scamper_tbl.rows[i+1].cells
        for j, val in enumerate(row_data):
            row_cells[j].text = val
            row_cells[j].width = Inches(1.3) if j==0 else Inches(2.48)
            p = row_cells[j].paragraphs[0]
            p.alignment = WD_ALIGN_PARAGRAPH.LEFT if j > 0 else WD_ALIGN_PARAGRAPH.CENTER
            p.paragraph_format.space_after = Pt(2.5)
            p.paragraph_format.space_before = Pt(2)
            r = p.runs[0]
            r.font.name = 'Times New Roman'
            r.font.size = Pt(10)
            r.bold = (j == 0)
            r.font.color.rgb = COLOR_BODY

    # Set clean subtle grid borders
    for row in scamper_tbl.rows:
        for cell in row.cells:
            tcPr = cell._tc.get_or_add_tcPr()
            tcBorders = OxmlElement('w:tcBorders')
            for side in ['top', 'bottom']:
                b = OxmlElement(f'w:{side}')
                b.set(qn('w:val'), 'single')
                b.set(qn('w:sz'), '4')
                b.set(qn('w:color'), 'CBD5E1')
                tcBorders.append(b)
            for side in ['left', 'right']:
                b = OxmlElement(f'w:{side}')
                b.set(qn('w:val'), 'none')
                tcBorders.append(b)
            tcPr.append(tcBorders)

    add_h2("8.1 Deep Dive: The Reversal & Modification Dimensions")
    add_p("The most transformative breakthroughs of SCAMPER emerged from the Modify and Reverse axes. Traditional service design treats queue abandonment as binary: an individual either remains present or forfeits entirely. QueueFlex modifies queue topology by introducing controlled postponement. In standard queueing theory, introducing out-of-order execution typically invites accusations of favoritism. QueueFlex reverses the polarity of queue adjustments: while users are categorically prohibited from moving forward, they are granted explicit permission to move backward. This single directional restriction completely neutralizes the threat of queue-jumping while unlocking immense schedule flexibility for the user.")

    doc.add_page_break()

    # =============================================================
    # PAGE 5: PROPOSED SOLUTION & CORE QUEUE LOGIC
    # =============================================================
    add_h1("9. PROPOSED SOLUTION AND CORE QUEUE LOGIC")
    add_p("To translate Design Thinking insights into a robust software model, QueueFlex establishes a mathematically grounded state architecture. The central innovation hinges on an architectural bifurcation: decoupling Ticket Identity from Service Position.")

    add_h2("9.1 Crucial Distinction: Ticket Number vs. Service Position")
    add_p("In conventional queue management systems, a token number and its service order are permanently synonymous. Token #50 strictly follows Token #49. If #50 is absent when called, the ticket is destroyed, creating administrative confusion if the customer subsequently arrives. QueueFlex fundamentally severs this tight coupling:")
    add_bullet("Ticket Number (Immutable Identity): ", "A globally unique, monotonically increasing identifier (e.g., #50) assigned to a user upon scanning the QR code. This identity never changes throughout the queue lifecycle. It serves as the user's permanent credential and verification receipt.")
    add_bullet("Service Position (Dynamic Scheduling Index): ", "The relative, zero-indexed or one-indexed rank of a ticket within the currently active waiting pool (e.g., Position #9). This value continuously updates as prior customers conclude service or as users elect to postpone.")

    add_h2("9.2 Algorithmic Reordering and Ripple Advancement")
    add_p("The behavior of the reordering algorithm is best demonstrated through a concrete operational scenario. Consider seven consecutive customers waiting in line at the College Administrative Office:")
    add_callout(
        "Initial Service Sequence:  [#47 (Pos 1) -> #48 (Pos 2) -> #49 (Pos 3) -> #50 (Pos 4) -> #51 (Pos 5) -> #52 (Pos 6) -> #53 (Pos 7)]",
        label="INITIAL ACTIVE QUEUE STATE:"
    )
    add_p("Now assume that Customer #50 realizes they left an essential identity document in the college library. Under traditional rules, #50 must forfeit. In QueueFlex, Customer #50 opens their mobile interface, reviews available spots, and selects Position #7 (+3 spots later):")
    add_bullet("Target Assignment: ", "Ticket #50 is reassigned to Service Position #7.")
    add_bullet("Automated Ripple Forwarding: ", "All intervening tickets residing between the original position (Pos 4) and target position (Pos 7)—specifically #51, #52, and #53—automatically step forward by exactly one position:")
    add_bullet("Ticket #51: ", "Advanced from Position 5 -> Position 4 (Estimated wait reduced by ~3 min).")
    add_bullet("Ticket #52: ", "Advanced from Position 6 -> Position 5 (Estimated wait reduced by ~3 min).")
    add_bullet("Ticket #53: ", "Advanced from Position 7 -> Position 6 (Estimated wait reduced by ~3 min).")
    add_callout(
        "Updated Service Sequence:  [#47 (Pos 1) -> #48 (Pos 2) -> #49 (Pos 3) -> #51 (Pos 4) -> #52 (Pos 5) -> #53 (Pos 6) -> #50 (Pos 7)]",
        label="REORDERED ACTIVE QUEUE STATE:"
    )
    add_p("Crucially, every other participant either maintains their exact schedule or experiences an accelerated service time. Fairness is preserved because no participant behind #50 was delayed, and participants immediately ahead were unaffected.")

    add_h2("9.3 Queue Fairness and Anti-Abuse Rules Engine")
    add_p("To prevent systemic abuse, the QueueFlex algorithm enforces seven inviolable constraints:")
    add_bullet("Rule 1 (Strict Unidirectionality): ", "A customer can only select service positions located behind their current index. Moving forward into an earlier slot is programmatically blocked.")
    add_bullet("Rule 2 (Allowance Cap): ", "Each ticket is restricted to a maximum of two postponements ('Delays Left: 2 of 2'). Once exhausted, the button locks permanently.")
    add_bullet("Rule 3 (Immutable Active Call): ", "Once a ticket reaches Position #1 and is called by the host ('Now Serving'), postponement is disabled. The customer must report or be marked skipped.")
    add_bullet("Rule 4 (Boundary Enforcement): ", "A user cannot postpone beyond the current active waiting boundary. If a customer is already the last person in line, delaying is disabled until someone joins behind them.")
    add_bullet("Rule 5 (Approaching Alerts): ", "When a user's dynamic position reaches Position #3 or lower, high-priority visual notifications instruct them to begin returning to the counter.")
    add_bullet("Rule 6 (Host Override Authority): ", "The administrative host maintains full control to call, mark served, skip, or manually reposition tickets in response to physical emergencies.")

    add_h2("9.4 Dynamic Waiting Time Estimation Model")
    add_p("Estimated waiting time is calculated as \(T_{est} = N_{ahead} \times T_{effective}\), where \(N_{ahead} = P_{current} - 1\), and \(T_{effective}\) is the rolling average duration of the preceding five completed transactions. QueueFlex explicitly presents this metric with an approximation tilde (e.g., '~24 min') to reflect stochastic variations in transaction complexity.")

    doc.add_page_break()

    # =============================================================
    # PAGE 6: STAGE 4 (PROTOTYPE) - HOST DASHBOARD & DELAY MODAL
    # =============================================================
    add_h1("10. DESIGN THINKING STAGE 4 — PROTOTYPE IMPLEMENTATION")
    add_p("In the Prototype stage of Design Thinking, abstract ideas and mathematical logic are transformed into tangible, interactive artifacts. QueueFlex was constructed as a functional web-based prototype utilizing HTML5, modern CSS via Tailwind styling, vanilla JavaScript ES modules, and the browser's native BroadcastChannel API for real-time inter-tab state synchronization.")

    add_h2("10.1 Host / Administrator Dashboard")
    add_p("The Host Dashboard serves as the command center for desk operators. Designed for clarity and rapid physical operation, the interface consolidates high-impact queue controls, live operational vitals, and customer transaction logging into a single cohesive layout.")

    # INSERT FIGURE 1
    fig1_path = r'C:\Users\arman\.gemini\antigravity\scratch\queueflex\test_capture2.png'
    add_figure(fig1_path, "Figure 1: QueueFlex Host/Admin Dashboard", width_inches=5.8)

    add_p("As demonstrated in Figure 1, the Host Dashboard provides the administrator with a real-time overview of the queue. The prominent dark-slate counter card highlights the currently served ticket (#41 Priya Sharma, Fee Receipt Collection) alongside action buttons: 'Call Next Customer', 'Mark Served (Done)', 'Skip (No Response)', and 'Mark Missed'.")
    add_p("To the right, the 'Queue Vitals' panel reflects live metrics including Waiting Count (15 / 60), Dynamic Average Service Duration (~3m), Total Estimated Clearance Time (~45m), and Cumulative Served Count (14). Directly below, the 'Live Active Queue Order' table itemizes every waiting participant, explicitly displaying their distinct ticket numbers and current service positions, ensuring that staff maintain absolute oversight over shifting priorities.")

    add_h2("10.2 Customer Interface and the Flexible Delay Feature")
    add_p("The customer interface was designed with a mobile-first philosophy, reflecting how students interact with services while walking across campus. After scanning the queue QR code, the user is presented with their live digital ticket showing ticket number (#50), current position (#9), people ahead (8), and estimated wait (~24 min).")
    add_p("When unexpected personal delays arise, the customer clicks 'Delay My Turn (Postpone)', invoking the dedicated postponement modal shown below:")

    # INSERT FIGURE 2
    fig2_path = r'C:\Users\arman\.gemini\antigravity\scratch\queueflex\test_delay_modal.png'
    add_figure(fig2_path, "Figure 2: QueueFlex Flexible Position / Delay Feature", width_inches=5.4)

    add_p("Figure 2 captures the core differentiating innovation of QueueFlex. The modal displays the user's permanent Ticket #50, their Current Position #9, and remaining allowances ('Delays Left: 2 of 2'). The system dynamically computes valid downstream positions based on queue depth, offering structured intervals such as Position #11 (+2 spots, ~6 min extra), Position #14 (+5 spots, ~15 min extra), and Position #15 (+6 spots, ~18 min extra).")
    add_p("A mathematical fairness banner explicitly confirms the algorithmic guarantee: 'Ticket #50 will move from position #9 to position #11. All 2 people behind you will automatically shift forward by 1 spot!' The customer's ticket number remains completely immutable while their service order safely changes.")

    doc.add_page_break()

    # =============================================================
    # PAGE 7: PROTOTYPE (PUBLIC DISPLAY & SMART ENTRY) & WORKFLOW
    # =============================================================
    add_h1("11. PUBLIC TV DISPLAY & SMART ENTRY WORKFLOWS")
    add_p("A robust Design Thinking system must accommodate all participants within a public service ecosystem—not merely smartphone holders, but also individuals waiting inside the physical lobby and administrators orchestrating onboarding.")

    add_h2("11.1 Public TV Display Screen (Lobby Kiosk Mode)")
    add_p("For individuals waiting in physical proximity or those who prefer observing a shared screen, QueueFlex includes a dedicated Fullscreen TV Display mode designed for high-visibility overhead monitors:")

    # INSERT FIGURE 3
    fig3_path = r'C:\Users\arman\.gemini\antigravity\scratch\queueflex\test_display.png'
    add_figure(fig3_path, "Figure 3: QueueFlex Public Queue Display", width_inches=5.4)

    add_p("Figure 3 showcases the dark-mode public screen layout. A large illuminated readout announces 'NOW SERVING #41' with the directive 'PLEASE PROCEED TO COUNTER'. Simultaneously, an adjacent sidebar highlights the next four upcoming customers (#42, #43, #44, #45), providing timely visual cues for individuals to prepare their documentation without revealing sensitive student names.")

    add_h2("11.2 QR Poster Smart Entry and Customer Onboarding")
    add_p("To eliminate manual registration bottlenecks, QueueFlex generates a clean, printable Smart Entry flyer containing an ISO/IEC 18004 compliant QR code paired with an instant onboarding portal:")

    # INSERT FIGURE 4
    fig4_path = r'C:\Users\arman\.gemini\antigravity\scratch\queueflex\test_qr.png'
    add_figure(fig4_path, "Figure 4: QR-Based Queue Entry and Customer Join Interface", width_inches=5.6)

    add_p("Figure 4 demonstrates the dual entry architecture. On the left, the Smart Entry poster presents the high-density QR matrix alongside the college service desk identifier. On the right, the customer onboarding screen previews the exact incoming status prior to joining ('Your Position Will Be #16', 'Est. Wait Time ~48 min'). Students enter basic identification details and click 'Join Queue', instantly generating a live digital ticket.")
    add_p("Note on Prototype Environment: The address bar indicates a local area network endpoint (http://192.168.0.103:3000). This reflects the multi-device evaluation architecture used to validate physical phone camera scanning across a local Wi-Fi subnet, rather than a publicly deployed cloud production domain.")

    add_h2("11.3 End-to-End System Workflow")
    add_p("The operational lifecycle follows fourteen distinct, synchronized steps:")
    add_bullet("Step 1: ", "Host initializes queue desk ('College Administrative Office, Counter 2').")
    add_bullet("Step 2: ", "System generates scannable QR code poster and direct network join link.")
    add_bullet("Step 3: ", "Student scans QR code using phone camera or mobile web browser.")
    add_bullet("Step 4: ", "Student inputs name and optional service request note into join portal.")
    add_bullet("Step 5: ", "System instantiates ticket record and assigns immutable Ticket Number (e.g., #50).")
    add_bullet("Step 6: ", "Student receives ticket view indicating live Service Position (#9) and wait (~24 min).")
    add_bullet("Step 7: ", "Student leaves congested lobby to complete external study or dining tasks.")
    add_bullet("Step 8: ", "Unexpected delay occurs; student taps 'Delay My Turn (Postpone)' on mobile.")
    add_bullet("Step 9: ", "System relocates student to later position (Position #11); delay allowance decrements.")
    add_bullet("Step 10: ", "Intervening participants automatically advance forward by one position.")
    add_bullet("Step 11: ", "Host calls next ticket; public display chime triggers; customer receives alert.")
    add_bullet("Step 12: ", "Student taps 'I'm Almost There', notifying counter staff of imminent arrival.")
    add_bullet("Step 13: ", "Student reports to Counter 2 and completes administrative transaction.")
    add_bullet("Step 14: ", "Host clicks 'Mark Served'; system records duration and clears ticket from queue.")

    doc.add_page_break()

    # =============================================================
    # PAGE 8: TESTING, EVALUATION, LIMITATIONS & CONCLUSION
    # =============================================================
    add_h1("12. DESIGN THINKING STAGE 5 — TEST AND EVALUATION")
    add_p("Testing represents the iterative validation phase of Design Thinking. Rather than fabricating artificial testing percentages or simulated satisfaction scores, a practical usability testing protocol was designed to evaluate user mental models and interface comprehension.")

    add_h2("12.1 Usability Task Evaluation Protocol")
    add_p("A structured evaluation methodology was formulated comprising nine distinct behavioral tasks:")
    add_bullet("Task 1 (Onboarding): ", "Locate and scan the QR code poster to join the queue desk.")
    add_bullet("Task 2 (Ticket Identity): ", "Identify the permanent ticket number assigned to your session.")
    add_bullet("Task 3 (Relative Standing): ", "Differentiate current service position from total queue length.")
    add_bullet("Task 4 (Temporal Expectation): ", "Interpret estimated waiting time and recognize its approximate nature.")
    add_bullet("Task 5 (Postponement Invocation): ", "Open the 'Delay My Turn' dialog and review available later spots.")
    add_bullet("Task 6 (Position Selection): ", "Select a delayed slot and execute the confirmation transaction.")
    add_bullet("Task 7 (Fairness Comprehension): ", "Articulate why postponement moved other participants forward.")
    add_bullet("Task 8 (Arrival Signaling): ", "Utilize the 'I'm Almost There' ping when returning to the lobby.")
    add_bullet("Task 9 (Public Cross-Reference): ", "Correlate mobile ticket status with the public TV screen display.")

    add_h2("12.2 Practical Edge Cases and System Considerations")
    add_bullet("No-Shows & Non-Arrivals: ", "If a called customer does not report, the host utilizes the 'Skip' or 'Mark Missed' action. Missed tickets can be recalled at staff discretion.")
    add_bullet("Smartphone-Free Users: ", "Desk hosts can manually generate walk-in tickets directly from the dashboard, ensuring equitable access for visitors lacking smartphones.")
    add_bullet("Spam Join Prevention: ", "Future iterations will implement geo-fencing or counter-verified one-time PINs to prevent remote joining by non-present individuals.")

    add_h1("13. ADVANTAGES AND SYSTEM LIMITATIONS")
    add_bullet("Key Advantages: ", "Completely eliminates physical lobby crowding; transforms wasted wait time into productive leisure or study hours; grants agency through controlled postponement; operates with zero application download overhead.")
    add_bullet("System Limitations: ", "Waiting estimations rely on average historical velocity and cannot foresee unusually complex transactions; relies on browser connectivity; postponement requires at least one participant waiting behind.")

    add_h1("14. FUTURE SCOPE & DATA SCIENCE INTEGRATION")
    add_p("As a TYBSc Data Science initiative, QueueFlex presents compelling opportunities for statistical and predictive enhancement. Future versions will integrate machine learning models trained on historical timestamp logs to predict service times based on transaction categories, operator speed, time of day, and stochastic Poisson customer arrival distributions. Additionally, multi-counter load balancing algorithms can distribute incoming tickets across specialized desks dynamically.")

    add_h1("15. CONCLUSION")
    add_p("QueueFlex illustrates how human-centered Design Thinking can reimagine a ubiquitous, frustrating civic challenge. By isolating the root friction—the forced conflation of physical presence with queue participation—the project successfully developed a balanced architecture uniting QR entry, dynamic wait estimation, and user-driven postponement. In answering the core prompt, 'How might we allow people to move freely while waiting for a service without compromising queue fairness?', QueueFlex transforms the traditional mandate 'Wait here until your number comes' into an empowering reality: 'Join the queue. Leave the line. Keep your place.'")

    add_h1("16. REFERENCES")
    add_bullet("[1] ", "Brown, T. (2008). 'Design Thinking.' Harvard Business Review, 86(6), pp. 84–92.")
    add_bullet("[2] ", "Norman, D. (2013). The Design of Everyday Things. Basic Books, New York.")
    add_bullet("[3] ", "Larson, R. C. (1987). 'Perspectives on Queues: Social Justice and the Psychology of Queuing.' Operations Research, 35(6), pp. 895–905.")
    add_bullet("[4] ", "Eberle, B. (1996). Scamper: Games for Imagination Development. Prufrock Press, Waco, TX.")

    # Save document
    out_dir = r'C:\Users\arman\.gemini\antigravity\scratch'
    out_path = os.path.join(out_dir, 'QueueFlex_Design_Thinking_Report.docx')
    doc.save(out_path)
    print(f"Report successfully saved to: {out_path}")
    print(f"File size: {os.path.getsize(out_path)} bytes")

if __name__ == '__main__':
    create_report()
