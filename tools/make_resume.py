"""Builds assets/Taha-Amjad-Resume.pdf. Run: python3 tools/make_resume.py
Edit the text below, then run it again."""
from pathlib import Path
from reportlab.lib.pagesizes import A4
from reportlab.lib.colors import HexColor
from reportlab.lib.styles import ParagraphStyle
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, HRFlowable, Table, TableStyle

LINKEDIN = "https://www.linkedin.com/in/taha-amjad851"
GITHUB = "https://github.com/tahaamjad851"

ink, red, grey = HexColor("#16130f"), HexColor("#b8321a"), HexColor("#5c554d")
WIDTH = A4[0] - 108
name = ParagraphStyle("n", fontName="Helvetica-Bold", fontSize=26, leading=34, textColor=ink)
sub = ParagraphStyle("s", fontName="Helvetica", fontSize=10.5, leading=15, textColor=ink)
head = ParagraphStyle("h", fontName="Helvetica-Bold", fontSize=11.5, leading=15, textColor=red, spaceBefore=12, spaceAfter=3)
job = ParagraphStyle("j", fontName="Helvetica-Bold", fontSize=10.5, leading=14, textColor=ink)
when = ParagraphStyle("w", fontName="Helvetica", fontSize=9.5, leading=14, textColor=grey, alignment=2)
body = ParagraphStyle("b", fontName="Helvetica", fontSize=10, leading=14.4, textColor=ink)
dot = ParagraphStyle("d", parent=body, leftIndent=11, bulletIndent=1)


def link(url, text=None):
    return f'<link href="{url}"><u>{text or url.replace("https://", "").replace("www.", "")}</u></link>'


S = [Paragraph("Taha Amjad", name),
     Paragraph("Full-stack developer. Lahore, Pakistan", sub),
     Paragraph(" &nbsp;|&nbsp; ".join([link("mailto:tahaamjad851@gmail.com", "tahaamjad851@gmail.com"), link(GITHUB), link(LINKEDIN)]), sub),
     Spacer(1, 5), HRFlowable(width="100%", color=red, thickness=1.4)]


def section(title):
    S.append(Paragraph(title, head))


def entry(title, dates, points):
    row = Table([[Paragraph(title, job), Paragraph(dates, when)]], colWidths=[WIDTH - 122, 122])
    row.setStyle(TableStyle([("LEFTPADDING", (0, 0), (-1, -1), 0), ("RIGHTPADDING", (0, 0), (-1, -1), 0),
                             ("TOPPADDING", (0, 0), (-1, -1), 3), ("BOTTOMPADDING", (0, 0), (-1, -1), 1), ("VALIGN", (0, 0), (-1, -1), "TOP")]))
    S.append(row)
    S.extend(Paragraph(p, dot, bulletText="\u2022") for p in points)


section("Summary")
S.append(Paragraph("Full-stack developer and BSCS student at UMT Lahore. I build complete web applications, from the interface to the server and database, including work for a client with yards in the USA and Vietnam. "
                   "I work with TypeScript, Next.js and PostgreSQL. Looking for an internship or junior full-stack role.", body))

section("Education")
entry("BSCS, University of Management and Technology (UMT), Lahore", "Expected graduation 2028", [
    "Bachelor of Science in Computer Science. Main subjects of the degree plan (Web Technologies is in progress):",
    "<b>Programming:</b> Programming Fundamentals, Object Oriented Programming, Data Structures, Analysis of Algorithms",
    "<b>Systems:</b> Database Systems, Computer Networks, Operating Systems, Computer Organization and Assembly Language",
    "<b>Building software:</b> Software Engineering, Web Technologies, Information Security, Artificial Intelligence",
])

section("Experience")
entry("Freelance Web Developer, Worldwide Machinery LLC (USA and Vietnam)", "Nov 2026 to now", [
    "International client: a used construction machinery dealer with yards in the USA and Vietnam.",
    "Redesigning and rebuilding the company website around quote requests, with an admin area for staff.",
    "Delivered in small pull requests with automated checks. The site is in client review before launch.",
    "Next.js, TypeScript, GitHub Actions, Vercel. The code is private.",
])
entry("Co-founder, Agenryx Lab", link("https://www.agenryxlab.com/", "agenryxlab.com"), [
    "Company started with a friend, offering AI automation, custom software, and web and mobile development.",
])

section("Projects")
entry("Usman Oil Traders: online store and shop management", "Aug to Sep 2026", [
    "Built a public catalogue, counter sales, stock, customer ledgers and reports on one PostgreSQL database.",
    "Prevented overselling with atomic stock updates, proven by a test that runs two sales at once.",
    "Next.js, TypeScript, Prisma, Redis, Vitest, Playwright. " + link("https://github.com/tahaamjad851/usman-oil-traders"),
])
entry("Umar Siddique Traders: tractor parts store", "Oct to Nov 2026", [
    "Built a catalogue that matches parts to tractors, guest checkout, order tracking and an admin area. Not launched yet.",
    "Kept prices and access rules in the database with SQL functions and row-level security.",
    "Next.js, TypeScript, Supabase, Zod, Vitest, Playwright. " + link("https://github.com/tahaamjad851/ust-store"),
])

section("Technical skills")
for a, b in [("Languages", "TypeScript, JavaScript, SQL, HTML, CSS"),
             ("Frameworks and data", "React, Next.js, PostgreSQL, Prisma, Supabase, Redis"),
             ("Tools", "Git, GitHub Actions, Vercel, Vitest, Playwright"),
             ("Learning now", "AI automation with n8n, accessibility testing")]:
    S.append(Paragraph(f"<b>{a}:</b> {b}", body))

out = Path(__file__).resolve().parent.parent / "assets" / "Taha-Amjad-Resume.pdf"
SimpleDocTemplate(str(out), pagesize=A4, leftMargin=48, rightMargin=48, topMargin=38, bottomMargin=34,
                  title="Taha Amjad: Resume", author="Taha Amjad").build(S)
print(out)
