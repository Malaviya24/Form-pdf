import os
from docx import Document
from docx.enum.text import WD_ALIGN_PARAGRAPH, WD_UNDERLINE
from docx.oxml import OxmlElement, parse_xml
from docx.oxml.ns import nsdecls, qn
from docx.shared import Inches, Mm, Pt, RGBColor

ROOT = r"e:\Paid Project\court-forms"
OUT_PATH = os.path.join(ROOT, "templates", "docx", "profession-tax-enrolment-form-3", "v1", "template.docx")
os.makedirs(os.path.dirname(OUT_PATH), exist_ok=True)


def set_cell_borders(cell, top="111827", bottom="111827", left="111827", right="111827", sz="6"):
    tcPr = cell._tc.get_or_add_tcPr()
    tcBorders = OxmlElement("w:tcBorders")
    for side, col in [("top", top), ("left", left), ("bottom", bottom), ("right", right)]:
        el = OxmlElement(f"w:{side}")
        if col is None:
            el.set(qn("w:val"), "nil")
        else:
            el.set(qn("w:val"), "single")
            el.set(qn("w:sz"), sz)
            el.set(qn("w:space"), "0")
            el.set(qn("w:color"), col)
        tcBorders.append(el)
    tcPr.append(tcBorders)


def set_cell_margins(cell, top=70, bottom=70, left=110, right=110):
    tcPr = cell._tc.get_or_add_tcPr()
    tcMar = OxmlElement("w:tcMar")
    for side, val in [("top", top), ("bottom", bottom), ("left", left), ("right", right)]:
        el = OxmlElement(f"w:{side}")
        el.set(qn("w:w"), str(val))
        el.set(qn("w:type"), "dxa")
        tcMar.append(el)
    tcPr.append(tcMar)


def add_run(p, text, bold=False, size=9.5, underline=None, color=(17, 24, 39)):
    r = p.add_run(text)
    r.bold = bold
    r.font.name = "Noto Serif Gujarati"
    r._element.rPr.rFonts.set(qn("w:ascii"), "Noto Serif Gujarati")
    r._element.rPr.rFonts.set(qn("w:hAnsi"), "Noto Serif Gujarati")
    r._element.rPr.rFonts.set(qn("w:cs"), "Noto Serif Gujarati")
    r.font.size = Pt(size)
    r.font.color.rgb = RGBColor(*color)
    if underline is not None:
        r.font.underline = underline
    return r


def add_ans(p, key, size=10.0, underline=None):
    return add_run(p, "{{" + key + "}}", bold=True, size=size, underline=underline, color=(0, 0, 0))


def build():
    doc = Document()
    sec = doc.sections[0]
    sec.page_width = Mm(210)
    sec.page_height = Mm(297)
    sec.top_margin = Mm(13)
    sec.bottom_margin = Mm(13)
    sec.left_margin = Mm(14)
    sec.right_margin = Mm(14)

    # ==================== PAGE 1 ====================
    hdr_tbl = doc.add_table(rows=1, cols=1)
    hdr_tbl.alignment = WD_ALIGN_PARAGRAPH.CENTER
    c0 = hdr_tbl.cell(0, 0)
    c0.width = Mm(75)
    set_cell_borders(c0, sz="12")
    set_cell_margins(c0, top=60, bottom=60, left=120, right=120)
    hp = c0.paragraphs[0]
    hp.alignment = WD_ALIGN_PARAGRAPH.CENTER
    hp.paragraph_format.space_before = Pt(0)
    hp.paragraph_format.space_after = Pt(0)
    add_run(hp, "FORM - 3     નમુનો – ૩", bold=True, size=12.5, color=(0, 0, 0))

    tp = doc.add_paragraph()
    tp.alignment = WD_ALIGN_PARAGRAPH.CENTER
    tp.paragraph_format.space_before = Pt(5)
    tp.paragraph_format.space_after = Pt(2)
    add_run(tp, "ધંધા રોજગાર વેરા પ્રમાણપત્ર અરજી\n", bold=True, size=13, color=(0, 0, 0))
    add_run(tp, "Profession & Business Tax Enrolment / Revision Certificate Application", bold=True, size=10, color=(0, 0, 0))

    sp = doc.add_paragraph()
    sp.alignment = WD_ALIGN_PARAGRAPH.CENTER
    sp.paragraph_format.space_before = Pt(3)
    sp.paragraph_format.space_after = Pt(3)
    add_run(
        sp,
        "Application for a Certificate of Enrolment / Revision of Certificate of Enrolment under sub-section (2) "
        "of section 5 of the Gujarat State Tax on Profession, Traders, Callings and Employments Act, 1976.\n"
        "ગુજરાત રાજય વ્યવસાય, વ્યાપાર ધંધા અને રોજગાર વેરા અધિનિયમ, ૧૯૭૬ની કલમ ૫ ની પેટા–કલમ (૨) હેઠળ નોંધણી / પ્રમાણપત્ર સુધારવા માટે અરજી.\n"
        "[ See rule 4 - (1) ]    [ જુઓ નિયમ ૪ – (૧) ]\n",
        size=9.2,
    )
    add_run(sp, "(PLEASE TYPE OR USE BLOCK LETTERS ONLY)  |  ( માત્ર મોટા અક્ષરોમાં ટાઈપ કરો અથવા તેનો ઉપયોગ કરો )", bold=True, size=8.8)

    ip = doc.add_paragraph()
    ip.paragraph_format.space_before = Pt(4)
    ip.paragraph_format.space_after = Pt(6)
    add_run(
        ip,
        "I hereby apply for a certificate of enrolment under the Gujarat State Tax on Profession, Trades, Callings and Employments Act, 1976, as per particulars given below :-\n"
        "હું આથી, નીચે આપેલી વિગતો પ્રમાણે ગુજરાત રાજય વ્યવસાય, વ્યાપાર, ધંધા અને રોજગાર વેરા અધિનિયમ, ૧૯૭૬ હેઠળ નોંધણી પ્રમાણપત્ર / નોંધણી પ્રમાણપત્ર સુધારવા માટે અરજી કરૂં છું.",
        size=9.2,
    )

    t1 = doc.add_table(rows=3, cols=2)
    t1.autofit = False
    for row in t1.rows:
        row.cells[0].width = Mm(80)
        row.cells[1].width = Mm(102)
        for cell in row.cells:
            set_cell_borders(cell)
            set_cell_margins(cell, top=80, bottom=80, left=100, right=100)

    p = t1.cell(0, 0).paragraphs[0]
    add_run(p, "Name of the applicant :\nઅરજદારનું નામ :", size=9.5)
    add_ans(t1.cell(0, 1).paragraphs[0], "applicant_name", size=10.5)

    p = t1.cell(1, 0).paragraphs[0]
    add_run(p, "Profession / Trade / Calling\nવ્યવસાય / વ્યાપાર / ધંધો", size=9.5)
    add_ans(t1.cell(1, 1).paragraphs[0], "profession_trade_name", size=10.5)

    # Row 2: left full postal address, right nested 2-col table matching samle.pdf
    ap_left = t1.cell(2, 0).paragraphs[0]
    add_run(ap_left, "Address\nસરનામું\n\n", bold=True, size=9.5)
    add_ans(ap_left, "address_building", size=9.8)
    add_run(ap_left, ", ", bold=True, size=9.8)
    add_ans(ap_left, "address_street", size=9.8)
    add_run(ap_left, "\n", bold=True, size=9.8)
    add_ans(ap_left, "address_local_body", size=9.8)
    add_run(ap_left, " ", bold=True, size=9.8)
    add_ans(ap_left, "address_town_city", size=9.8)
    add_run(ap_left, "\n", bold=True, size=9.8)
    add_ans(ap_left, "address_taluka", size=9.8)
    add_run(ap_left, ", ", bold=True, size=9.8)
    add_ans(ap_left, "address_district", size=9.8)
    add_run(ap_left, ", પીનકોડ: ", bold=True, size=9.8)
    add_ans(ap_left, "pin_code", size=9.8)

    c_right = t1.cell(2, 1)
    set_cell_margins(c_right, top=0, bottom=0, left=0, right=0)
    sub = c_right.add_table(rows=5, cols=2)
    # Remove default blank paragraph before nested table
    c_right.paragraphs[0]._element.getparent().remove(c_right.paragraphs[0]._element)
    for idx_r, row in enumerate(sub.rows):
        row.cells[0].width = Mm(51)
        row.cells[1].width = Mm(51)
        for cell in row.cells:
            set_cell_borders(cell)
            set_cell_margins(cell, top=60, bottom=60, left=80, right=80)

    sub_rows = [
        ("Building\nમકાન", "address_building"),
        ("Street / Road\nલત્તો / માર્ગ", "address_street"),
        ("Local Body\nગ્રામપંચાયત / નગરપાલિકા", "address_local_body"),
    ]
    for r_i, (lbl, key) in enumerate(sub_rows):
        add_run(sub.cell(r_i, 0).paragraphs[0], lbl, size=9.0)
        add_ans(sub.cell(r_i, 1).paragraphs[0], key, size=9.8)

    # Row 3: Town/City | Pin Code, Row 4: Taluka | District
    for r_i, ((l1, k1), (l2, k2)) in [
        (3, (("Town / City  નગર / શહેર\n", "address_town_city"), ("Pin Code  પીનકોડ\n", "pin_code"))),
        (4, (("Taluka  તાલુકો\n", "address_taluka"), ("District  જિલ્લો\n", "address_district"))),
    ]:
        p_l = sub.cell(r_i, 0).paragraphs[0]
        add_run(p_l, l1, size=8.8)
        add_ans(p_l, k1, size=9.8)
        p_r = sub.cell(r_i, 1).paragraphs[0]
        add_run(p_r, l2, size=8.8)
        add_ans(p_r, k2, size=9.8)

    # ==================== PAGE 2 ====================
    doc.add_page_break()
    t2 = doc.add_table(rows=6, cols=2)
    t2.autofit = False
    metrics = [
        ("*Period of standing in the Profession\n*વ્યવસાયમાં સ્થાયી થયાની મુદત", "standing_period_date"),
        ("*Annual turnover of all Sales / Purchases\n*તમામ વેચાણ / ખરીદીની વાર્ષિક હેરફેર", "annual_turnover"),
        ("*Number of workers in the factory\n*કારખાનામાં કામદારોની સંખ્યા", "factory_workers_count"),
        ("*Number of employees employed in the establishment\n*સંસ્થામાં નોકરીએ રહેલા નોકરોની સંખ્યા", "establishment_employees_count"),
        ("*Number of taxis, three wheeler of goods vehicles, trucks and buses for which permits under the Motor Vehicles Act, 1939, are held.\n*જેને માટે મોટરવાહન અધિનિયમ, ૧૯૩૯ હેઠળ પરમિટો ધરાવેલી હોય તે બસો, ટેક્ષીઓ, ટ્રકો અથવા ત્રણ પૈડાવાળા માલવાહકોની સંખ્યા.", "motor_vehicles_count"),
        ("*If Co-operative Society, the profession trade or calling in which it is engaged and whether it is a State level or district level society.\n*સહકારી મંડળી હોય તો કયા વ્યવસાય, વ્યાપાર અથવા ધંધામાં રોકાયેલ છે અને તે રાજય કક્ષાના અથવા જિલ્લા કક્ષાની મંડળી છે કે કેમ ?", "coop_society_details"),
    ]
    for r_i, (lbl, key) in enumerate(metrics):
        c_l, c_r = t2.rows[r_i].cells
        c_l.width = Mm(110)
        c_r.width = Mm(72)
        for c in (c_l, c_r):
            set_cell_borders(c)
            set_cell_margins(c, top=75, bottom=75, left=95, right=95)
        add_run(c_l.paragraphs[0], lbl, size=9.2)
        add_ans(c_r.paragraphs[0], key, size=10.0)

    mp = doc.add_paragraph()
    mp.paragraph_format.space_before = Pt(8)
    mp.paragraph_format.space_after = Pt(4)
    add_run(
        mp,
        '"If a person is simultaneously engaged in employment of more than one employer, please give details regarding name and address of each employer and monthly salary received from him"\n'
        '*કોઈ વ્યકિત વધારે કામે રાખનારની નોકરીમાં એકી સાથે કામ કરતી હોય તો દરેક કામે રાખનારનાં કામ તથા સરનામાં સંબંધી અને તેની પાસેથી મળતા માસિક પગારની નોંધ આપવી.',
        size=9.1,
    )

    emp_tbl = doc.add_table(rows=4, cols=2)
    emp_tbl.autofit = False
    for r in emp_tbl.rows:
        r.cells[0].width = Mm(124)
        r.cells[1].width = Mm(58)
        for c in r.cells:
            set_cell_borders(c)
            set_cell_margins(c, top=65, bottom=65, left=85, right=85)
    add_run(emp_tbl.cell(0, 0).paragraphs[0], "દરેક કામે રાખનારનું નામ અને સરનામું\nName & Address of each employer", bold=True, size=9.0)
    add_run(emp_tbl.cell(0, 1).paragraphs[0], "દરેક કામે રાખનાર પાસેથી મળતો માસિક પગાર\nMonthly salary received (Rs.)", bold=True, size=9.0)
    add_ans(emp_tbl.cell(1, 0).paragraphs[0], "employer1_name_address", size=9.5)
    add_ans(emp_tbl.cell(1, 1).paragraphs[0], "employer1_monthly_salary", size=9.5)
    add_ans(emp_tbl.cell(2, 0).paragraphs[0], "employer2_name_address", size=9.5)
    add_ans(emp_tbl.cell(2, 1).paragraphs[0], "employer2_monthly_salary", size=9.5)
    tot_p = emp_tbl.cell(3, 0).paragraphs[0]
    tot_p.alignment = WD_ALIGN_PARAGRAPH.RIGHT
    add_run(tot_p, "કુલ / Total", bold=True, size=9.5)
    add_ans(emp_tbl.cell(3, 1).paragraphs[0], "total_multi_employer_salary", size=9.8)

    np = doc.add_paragraph()
    np.paragraph_format.space_before = Pt(8)
    add_run(np, "Note : ", bold=True, size=9.0)
    add_run(np, "If the space is not sufficient to include all details, Please give details on separate sheet and attach the same with application.\n", size=9.0)
    add_run(np, "નોંધ : ", bold=True, size=9.0)
    add_run(np, "તમામ વિગતોનો સમાવેશ કરવા માટે જગ્યા પુરતી ન હોય તો કાગળ પર વિગતો આપવી અને તે આ અરજી સાથે જોડવી.", size=9.0)

    # ==================== PAGE 3 ====================
    doc.add_page_break()
    p3_intro = doc.add_paragraph()
    p3_intro.paragraph_format.space_after = Pt(6)
    add_run(
        p3_intro,
        "Please fill names and addresses of other places of work if any in the State of Gujarat on the reverse of this form.\n"
        "(ગુજરાત રાજયમાં કામના અન્ય સ્થળો હોય તો તેના પુરેપુરા નામ અને સરનામાં આ નમૂનાની પાછળ આપો)",
        size=9.2,
    )

    t3 = doc.add_table(rows=5, cols=2)
    t3.autofit = False
    for r in t3.rows:
        r.cells[0].width = Mm(124)
        r.cells[1].width = Mm(58)
        for c in r.cells:
            set_cell_borders(c)
            set_cell_margins(c, top=70, bottom=70, left=90, right=90)

    add_run(t3.cell(0, 0).paragraphs[0], "Total number of other places of work.\nકામના અન્ય સ્થળોની કુલ સંખ્યા.", size=9.2)
    add_ans(t3.cell(0, 1).paragraphs[0], "total_other_places", size=10.0)

    c_sales = t3.cell(1, 0).merge(t3.cell(1, 1))
    sp3 = c_sales.paragraphs[0]
    add_run(
        sp3,
        "If registered under the Gujarat Sales Tax Act, 1969 / Central Sales Tax Act, 1956 the number of Registration Certificate held :\n"
        "ગુજરાત વેચાણવેરા અધિનિયમ, ૧૯૬૯ / કેન્દ્રિય વેચાણવેરા અધિનિયમ, ૧૯૫૬ હેઠળ રજીસ્ટર થયેલ હોય, તો ધરાવેલ રજિસ્ટ્રેશન પ્રમાણપત્રના નંબરો :\n",
        size=9.1,
    )
    add_run(sp3, "Gujarat Sales Tax Registration Certificate No. / ગુજરાત વેચાણ વેરા રજિસ્ટ્રેશન પ્રમાણપત્ર નંબર : ", size=9.2)
    add_ans(sp3, "gst_sales_tax_no", size=9.8, underline=WD_UNDERLINE.SINGLE)
    add_run(sp3, "\nCentral Sales Tax Registration Certificate No. / કેન્દ્રિય વેચાણ વેરા રજિસ્ટ્રેશન પ્રમાણપત્ર નંબર : ", size=9.2)
    add_ans(sp3, "cst_sales_tax_no", size=9.8, underline=WD_UNDERLINE.SINGLE)

    c_rev = t3.cell(2, 0).merge(t3.cell(2, 1))
    rp = c_rev.paragraphs[0]
    rp.alignment = WD_ALIGN_PARAGRAPH.CENTER
    add_run(
        rp,
        "(Please fill in this part, in case, the application is for revision of a certificate of enrolment.)\n"
        "(નોંધણી પ્રમાણપત્ર સુધારવા માટે અરજી હોય તે બાબતમાં, ભાગ ભરો.)",
        bold=True,
        size=9.1,
    )

    add_run(t3.cell(3, 0).paragraphs[0], "Number of certificate of enrolment.\nનોંધણી પ્રમાણપત્રનો નંબર.", size=9.2)
    add_ans(t3.cell(3, 1).paragraphs[0], "enrolment_cert_no", size=10.0)

    add_run(t3.cell(4, 0).paragraphs[0], "Grounds on which revision is sought.\nકયા કારણોસર સુધારવા માટે માંગણી કરી છે તે.", size=9.2)
    add_ans(t3.cell(4, 1).paragraphs[0], "revision_grounds", size=10.0)

    dp = doc.add_paragraph()
    dp.paragraph_format.space_before = Pt(10)
    dp.paragraph_format.space_after = Pt(8)
    add_run(
        dp,
        "The above statements are true to the best of knowledge and belief.\n"
        "ઉપરના નિવેદનો મારી ઉત્તમોત્તમ જાણ અને માન્યતા પ્રમાણે ખરા છે.",
        size=9.3,
    )

    sig_tbl = doc.add_table(rows=1, cols=2)
    sig_tbl.autofit = False
    for c in sig_tbl.rows[0].cells:
        c.width = Mm(91)
        set_cell_borders(c, top=None, bottom=None, left=None, right=None)
    lp = sig_tbl.cell(0, 0).paragraphs[0]
    add_run(lp, "સ્થળ (Place) – ", size=9.5)
    add_ans(lp, "place", size=10.0, underline=WD_UNDERLINE.SINGLE)
    add_run(lp, "\nતારીખ (Date) – ", size=9.5)
    add_ans(lp, "application_date", size=10.0, underline=WD_UNDERLINE.SINGLE)

    rp_sig = sig_tbl.cell(0, 1).paragraphs[0]
    rp_sig.alignment = WD_ALIGN_PARAGRAPH.CENTER
    add_ans(rp_sig, "applicant_name", size=10.0, underline=WD_UNDERLINE.DOTTED)
    add_run(rp_sig, "\nઅરજદારની સહી / Signature of Applicant", size=9.0)

    docs_hdr = doc.add_paragraph()
    docs_hdr.paragraph_format.space_before = Pt(10)
    docs_hdr.paragraph_format.space_after = Pt(4)
    add_run(docs_hdr, "નોંધણી માટે જરૂરી આધાર નીચે મુજબ રજૂ કરવા : -", bold=True, size=9.5, underline=WD_UNDERLINE.SINGLE)

    docs_list = [
        ("૧.", "રેશનકાર્ડની ઝેરોક્ષ", "} રજિસ્ટ્રેશન કરવાના ડોક્યુમેન્ટ્સ"),
        ("૨.", "ચૂંટણી કાર્ડ ઝેરોક્ષ", ""),
        ("૩.", "મતદાર કાર્ડ ની ઝેરોક્ષ", ""),
        ("૪.", "લાઈટ બિલ ની ઝેરોક્ષ", ""),
        ("૫.", "દુકાન માલિકીની હોય તો દસ્તાવેજ ની નકલ અને ભાડું આપતા હોય તો ભાડાની ચિઠ્ઠી અથવા ભાડા કરાર", ""),
        ("૬.", "જીએસટી પ્રમાણપત્ર", "} પેઢીના ડોક્યુમેન્ટ્સ"),
        ("૭.", "પાનકાર્ડ ની વિગત", ""),
        ("૮.", "ગુમાસ્તાધારા હેઠળ પ્રમાણપત્ર હોય તો તેની નકલ", ""),
    ]
    dtbl = doc.add_table(rows=len(docs_list), cols=3)
    dtbl.autofit = False
    for idx_d, (n_txt, item_txt, grp_txt) in enumerate(docs_list):
        r_cells = dtbl.rows[idx_d].cells
        r_cells[0].width = Mm(10)
        r_cells[1].width = Mm(118)
        r_cells[2].width = Mm(54)
        for c in r_cells:
            set_cell_borders(c, top=None, bottom="E5E7EB", left=None, right=None, sz="4")
            set_cell_margins(c, top=35, bottom=35, left=40, right=40)
        add_run(r_cells[0].paragraphs[0], n_txt, size=9.0)
        add_run(r_cells[1].paragraphs[0], item_txt, size=9.0)
        add_run(r_cells[2].paragraphs[0], grp_txt, bold=bool(grp_txt), size=8.8)

    # ==================== PAGE 4 ====================
    doc.add_page_break()
    p4_top = doc.add_paragraph()
    p4_top.paragraph_format.space_after = Pt(8)
    add_run(p4_top, "Enrolment Certificate No. / નોંધણી પ્રમાણપત્ર નંબર : ", bold=True, size=9.5)
    add_ans(p4_top, "enrolment_cert_no", size=10.0, underline=WD_UNDERLINE.SINGLE)

    off_box = doc.add_table(rows=1, cols=1)
    off_box.autofit = False
    oc = off_box.cell(0, 0)
    oc.width = Mm(182)
    set_cell_borders(oc, sz="8")
    set_cell_margins(oc, top=90, bottom=90, left=120, right=120)
    op = oc.paragraphs[0]
    op.alignment = WD_ALIGN_PARAGRAPH.CENTER
    add_run(op, "For office use only.\nમાત્ર કચેરીના ઉપયોગ માટે", bold=True, size=9.5, underline=WD_UNDERLINE.SINGLE)
    op2 = oc.add_paragraph()
    op2.paragraph_format.space_before = Pt(8)
    add_run(op2, "Amount of tax payable / ભરવા યોગ્ય વેરાની રકમ : __________________     Date by which to be paid / કઈ તારીખ સુધી : __________________\n\n", size=9.2)
    op3 = oc.add_paragraph()
    op3.alignment = WD_ALIGN_PARAGRAPH.RIGHT
    add_run(op3, "_____________________________________________\nSignature of the officer issuing the Certificate\nપ્રમાણપત્ર આપનાર અધિકારીની સહી", size=9.0)

    note4 = doc.add_paragraph()
    note4.paragraph_format.space_before = Pt(6)
    add_run(note4, "*Please fill whichever is applicable. / * જે બાબત લાગુ પડતી હોય તે ભરો.\n", size=8.8)
    add_run(note4, "Name and address of other places of work, if any in Gujarat State.\nગુજરાત રાજયમાં કામના અન્ય સ્થળો હોય તો તેના નામ અને સરનામાં.", bold=True, size=9.3)

    otbl = doc.add_table(rows=3, cols=2)
    otbl.autofit = False
    for r_i, row in enumerate(otbl.rows):
        row.cells[0].width = Mm(18)
        row.cells[1].width = Mm(164)
        for c in row.cells:
            set_cell_borders(c)
            set_cell_margins(c, top=60, bottom=60, left=80, right=80)
    add_run(otbl.cell(0, 0).paragraphs[0], "ક્રમ", bold=True, size=9.0)
    add_run(otbl.cell(0, 1).paragraphs[0], "કામના અન્ય સ્થળનું નામ અને સરનામું / Name & Address of Other Place", bold=True, size=9.0)
    add_run(otbl.cell(1, 0).paragraphs[0], "૧", size=9.0)
    add_ans(otbl.cell(1, 1).paragraphs[0], "other_place_1", size=9.5)
    add_run(otbl.cell(2, 0).paragraphs[0], "૨", size=9.0)
    add_ans(otbl.cell(2, 1).paragraphs[0], "other_place_2", size=9.5)

    # Dashed Acknowledgment Box
    sp_gap = doc.add_paragraph()
    sp_gap.paragraph_format.space_before = Pt(6)
    sp_gap.paragraph_format.space_after = Pt(2)

    ack_tbl = doc.add_table(rows=1, cols=1)
    ack_tbl.autofit = False
    ac = ack_tbl.cell(0, 0)
    ac.width = Mm(182)
    tcPr = ac._tc.get_or_add_tcPr()
    tcBorders = parse_xml(
        f'<w:tcBorders {nsdecls("w")}>'
        '<w:top w:val="dashed" w:sz="10" w:space="0" w:color="111827"/>'
        '<w:left w:val="dashed" w:sz="10" w:space="0" w:color="111827"/>'
        '<w:bottom w:val="dashed" w:sz="10" w:space="0" w:color="111827"/>'
        '<w:right w:val="dashed" w:sz="10" w:space="0" w:color="111827"/>'
        '</w:tcBorders>'
    )
    tcPr.append(tcBorders)
    set_cell_margins(ac, top=90, bottom=90, left=110, right=110)

    ap1 = ac.paragraphs[0]
    ap1.alignment = WD_ALIGN_PARAGRAPH.CENTER
    add_run(ap1, "Acknowledgment  /  પહોંચ\n", bold=True, size=10.5, underline=WD_UNDERLINE.SINGLE)
    add_run(ap1, "*( Particulars of Name Address to be filled in by the applicant)  |  (અરજદારે ભરવાના નામ અને સરનામાંની વિગતો)", size=8.5)

    ap2 = ac.add_paragraph()
    ap2.paragraph_format.space_before = Pt(6)
    ap2.paragraph_format.space_after = Pt(6)
    add_run(ap2, "Received an application for Enrolment in Form - 3 From ", size=9.2)
    for k, sep in [
        ("applicant_name", ", "),
        ("address_building", ", "),
        ("address_street", ", "),
        ("address_local_body", " "),
        ("address_town_city", ", "),
        ("address_taluka", ", "),
        ("address_district", ", "),
        ("pin_code", ""),
    ]:
        add_ans(ap2, k, size=9.5, underline=WD_UNDERLINE.DOTTED)
        if sep:
            add_run(ap2, sep, bold=True, size=9.5, underline=WD_UNDERLINE.DOTTED)
    add_run(ap2, " તરફથી નમુના–૩ પ્રમાણે નોંધણી માટે અરજી મળી.", size=9.2)

    ack_grid = ac.add_table(rows=2, cols=2)
    ack_grid.autofit = False
    for r in ack_grid.rows:
        r.cells[0].width = Mm(62)
        r.cells[1].width = Mm(112)
        for c in r.cells:
            set_cell_borders(c)
            set_cell_margins(c, top=60, bottom=60, left=80, right=80)
    add_run(ack_grid.cell(0, 0).paragraphs[0], "Name of the applicant :\nઅરજદારનું નામ :", size=9.2)
    add_ans(ack_grid.cell(0, 1).paragraphs[0], "applicant_name", size=9.8)
    add_run(ack_grid.cell(1, 0).paragraphs[0], "Full Postal Address\nપુરેપુરૂં ટપાલનું સરનામું", size=9.2)
    fp_p = ack_grid.cell(1, 1).paragraphs[0]
    for k, sep in [
        ("address_building", ", "),
        ("address_street", ", "),
        ("address_local_body", " "),
        ("address_town_city", ", "),
        ("address_taluka", ", "),
        ("address_district", ", પીનકોડ: "),
        ("pin_code", ""),
    ]:
        add_ans(fp_p, k, size=9.5)
        if sep:
            add_run(fp_p, sep, bold=True, size=9.5)

    ap_foot = ac.add_paragraph()
    ap_foot.paragraph_format.space_before = Pt(12)
    add_run(ap_foot, "Date / તારીખ : ____________________                    Receiving officer's Signature / સ્વીકારનાર અધિકારીની સહી", size=9.0)

    doc.save(OUT_PATH)
    print(f"Saved {OUT_PATH} ({os.path.getsize(OUT_PATH)} bytes)")


if __name__ == "__main__":
    build()
