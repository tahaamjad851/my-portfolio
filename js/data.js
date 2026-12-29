/* All the words on the site live here.
   To add a project, a skill, a roadmap stage or a journal entry, add one object
   to the matching list. The page builds itself from this file.
   Text wrapped in [[double brackets]] is a detail still to fill in: it shows
   highlighted on the page so it cannot be missed. */

window.PORTFOLIO = {
  email: "tahaamjad851@gmail.com",
  github: "https://github.com/tahaamjad851",
  linkedin: "https://www.linkedin.com/in/taha-amjad851",

  about: "I build web apps from start to finish: the screen, the server and the database.",

  strengths: [
    ["Front end", "Responsive screens in React and Next.js"],
    ["Back end", "Sign-in, staff roles and server logic"],
    ["Data", "PostgreSQL databases that keep records correct"],
    ["Testing", "Automated tests for the features that matter most"]
  ],

  responsibilities: [
    "Turn a business problem into screens, data and rules",
    "Build responsive, accessible interfaces",
    "Design databases and write the server logic around them",
    "Protect accounts, roles and private data",
    "Test, deploy, watch and fix what is live"
  ],

  compare: [
    ["Responsive interfaces", "Applied in three projects", "Formal accessibility audits"],
    ["Server logic and databases", "Applied in three projects", "Query tuning on large data"],
    ["Security", "Roles, rate limits, row-level rules", "Bot protection, threat modelling"],
    ["Testing", "Unit, integration and browser tests", "Load testing"],
    ["Running it live", "Deployed on Vercel", "Monitoring and alerts"],
    ["AI automation", "One n8n workflow, being rebuilt", "Measuring output quality"]
  ],

  references: [
    ["U.S. Bureau of Labor Statistics: Web Developers and Digital Designers", "https://www.bls.gov/OOH/computer-and-information-technology/web-developers.htm"],
    ["My Next Move: Web Developers", "https://www.mynextmove.org/profile/summary/15-1254.00"]
  ],

  /* level: "applied" = used independently in a project,
            "practiced" = used in coursework or smaller work,
            "foundation" = I understand the basics */
  skills: [
    { group: "Interface", items: [
      ["HTML and CSS", "applied", ["usman-oil-traders", "ust-store", "worldwide-machinery"]],
      ["JavaScript and TypeScript", "applied", ["ust-store", "usman-oil-traders", "worldwide-machinery"]],
      ["React and Next.js", "applied", ["worldwide-machinery", "usman-oil-traders", "ust-store"]],
      ["Scroll animation (GSAP, Lenis)", "practiced", ["usman-oil-traders"]]
    ]},
    { group: "Server and data", items: [
      ["PostgreSQL and SQL migrations", "applied", ["ust-store", "usman-oil-traders"]],
      ["Prisma", "applied", ["usman-oil-traders"]],
      ["Supabase and row-level security", "applied", ["ust-store"]],
      ["Sign-in, roles and rate limits", "applied", ["usman-oil-traders", "ust-store", "worldwide-machinery"]]
    ]}
  ],

  learning: ["Self-hosted n8n workflows", "Accessibility testing with a screen reader", "Reading query plans in PostgreSQL"],
  gaps: ["Monitoring a live app", "Bot protection on public forms", "Checking the quality of AI output"],

  projects: [
    {
      id: "worldwide-machinery",
      name: "Worldwide Machinery",
      short: "Website redesign for a used-machinery company in the USA and Vietnam.",
      status: "In client review",
      period: "Nov 2026 to now",
      tags: ["Client work", "Full stack"],
      tech: ["Next.js", "TypeScript", "GitHub Actions", "Vercel"],
      image: ["assets/worldwide-machinery-home.jpg", "Home page of the Worldwide Machinery redesign: the headline The Right Machine, The Right Deal over a photo of excavators at dusk, then a form to search machines and a row of equipment categories.", "The redesigned home page, in client review. Contact details are hidden."],
      facts: [["2", "countries: USA and Vietnam"], ["35", "pull requests so far"], ["2", "major design rounds"]],
      links: [],
      linksNote: "The code is private because it belongs to the client, so there is no link here. I can walk through it in person.",
      flow: ["Visitor browses machines", "Requests a quote", "Form checked and rate limited", "Honest confirmation shown", "Admin signs out when idle"],
      flowTitle: "The path from machine to quote",
      study: [
        ["Overview", "A redesign of the website for Worldwide Machinery LLC, a company that sells used construction machinery from yards in the USA and Vietnam. I work on it as a freelance developer from Lahore. It is in review with the client before launch."],
        ["Problem", "People do not buy a machine from a cart. They look, compare and ask. The site has to make that question easy to send."],
        ["Who uses it", "Buyers looking for a machine, often on a phone, and the company's staff who manage listings."],
        ["Goals and scope", ["Clear listings with the condition of each machine", "A quote request that is reachable from every phone screen", "A private admin area", "No online payment"]],
        ["Tools", "Next.js and TypeScript, deployed on Vercel. GitHub Actions and Dependabot keep checks and packages current."],
        ["Approach", "I worked in small pull requests, each with one purpose, so every change could be reviewed on its own preview link. The second design round rebuilt the look in charcoal navy and copper."],
        ["Main features", ["Quote request with a fixed button on phones", "Admin area with an automatic sign-out", "Loading screen, new logo, icons and share image", "Production build that refuses to run when a required secret is missing"]],
        ["Challenge and solution", "The first success screen suggested that a confirmation email had been sent, which was not true. I rewrote it to say only what had really happened."],
        ["Testing", "Automated checks run on pull requests, and each change was looked at on a preview. Several production builds failed along the way, and the build now says clearly when a secret is missing."],
        ["Results and limits", ["Working and in review, not launched", "No visitor numbers or business results to report yet"]],
        ["Lessons and next steps", "Wording is part of correctness: a confident message about something that did not happen is a bug. Next: final client sign-off, then launch."]
      ]
    },
    {
      id: "usman-oil-traders",
      name: "Usman Oil Traders",
      short: "Online store and counter system for an engine oil shop.",
      status: "Live",
      period: "Aug to Sep 2026",
      tags: ["Full stack", "E-commerce"],
      tech: ["Next.js", "TypeScript", "PostgreSQL", "Prisma", "Redis", "Auth.js", "Vitest", "Playwright"],
      image: ["assets/usman-oil-traders-home.jpg", "Home page of the Usman Oil Traders store: a search bar, then car, motorcycle and tractor categories.", "The live home page, December 2026"],
      facts: [["22", "database models"], ["2", "staff roles"], ["3", "layers of tests"]],
      links: [["Visit the live store", "https://usman-oil-traders.vercel.app"], ["Source code on GitHub", "https://github.com/tahaamjad851/usman-oil-traders"]],
      flow: ["Customer builds a cart", "Order saved, handed to WhatsApp", "Staff confirm price", "Stock drops in one transaction", "Payment and ledger recorded"],
      flowTitle: "How one order moves through the shop",
      code: {
        title: "The rule that protects the last bottle",
        note: "Shortened from lib/services/local-sale.service.ts",
        text: "const updated = await tx.product.update({\n  where: { id: item.productId },\n  data: { stockQuantity: { decrement: item.quantity } },\n});\n\nif (updated.stockQuantity < 0 && !data.allowNegativeStock) {\n  throw new ValidationError(\"Not enough stock\"); // whole sale rolls back\n}"
      },
      study: [
        ["Overview", "A public catalogue and a private dashboard in one application. Customers browse and send an order to WhatsApp. Staff run the counter, stock, purchases, payments and reports."],
        ["Problem", "The shop sells at the counter and online from the same shelf. Without one shared record, stock counts drift and nobody can say who owes what."],
        ["Who uses it", "Customers looking for the right grade of oil, the shopkeeper at the counter, and the owner, who alone may see costs and profit."],
        ["Goals and scope", ["One stock number for counter and website", "Counter sales, purchases, expenses, customer and supplier ledgers (khata)", "Out of scope for version one: online payment and customer accounts"]],
        ["Tools", "Next.js and TypeScript, PostgreSQL through Prisma, Redis for rate limiting, Auth.js for staff sign-in, Vitest and Playwright for tests."],
        ["Approach", "Every page and API route goes through a service function. That function checks the role, validates the input, runs the change in a transaction and writes the audit log."],
        ["Main features", ["Search by name, SKU or viscosity grade", "Point-of-sale screen for the counter", "Stock history, low-stock report and quick adjustments", "Owner-only cost, margin and profit figures", "Audit log of sensitive changes"]],
        ["Challenge and solution", "Two sales can claim the last unit at the same instant. Reading the stock first and writing it later lets both succeed. I decrease the number in a single database step, then check the result and roll the whole sale back if it went below zero."],
        ["Testing", "Unit tests cover the services. Integration tests start a real PostgreSQL server and fire two sales at once for one unit: exactly one must win. Playwright tests cover checkout, a counter sale, payment and role limits."],
        ["Results and limits", ["The store is online with a small catalogue", "Product photos do not load on the live site at the moment, so that is the next fix", "Prices shown are indicative and confirmed on WhatsApp"]],
        ["Lessons and next steps", "A mocked database cannot prove anything about two people buying at once. Next: repair image storage, then add alerts so I learn about a problem like that before a visitor does."]
      ]
    },
    {
      id: "ust-store",
      name: "Umar Siddique Traders",
      short: "Online store for tractor parts, with cash on delivery.",
      status: "Built, not launched",
      period: "Oct to Nov 2026",
      tags: ["Full stack", "E-commerce"],
      tech: ["Next.js", "TypeScript", "Supabase", "PostgreSQL", "Zod", "Vitest", "Playwright"],
      facts: [["14", "SQL migrations"], ["359", "unit tests at the orders phase"], ["6", "checkout steps"]],
      links: [["Source code on GitHub", "https://github.com/tahaamjad851/ust-store"], ["Project roadmap and test reports", "https://github.com/tahaamjad851/ust-store/blob/main/docs/ROADMAP.md"]],
      image: ["assets/umar-siddique-traders-home.jpg", "Home page of the Umar Siddique Traders store: a search bar, a red tractor in a field behind the headline Tractor parts and lubricants, and a form to pick a tractor make and model.", "The home page with example products. I added the 3D tractor for this portfolio."],
      flow: ["Cart holds only ids and quantities", "Database recalculates every price", "Order placed in one transaction", "Guest gets a private tracking link", "Staff confirm, ship, collect cash"],
      flowTitle: "How checkout works without trusting the browser",
      code: {
        title: "The bug that showed an error on every success",
        note: "Shortened from src/components/forms/is-redirect-error.ts",
        text: "// Next.js rejects the promise when an action redirects.\n// That is the navigation starting, not a failure.\nexport function isRedirectError(error) {\n  return typeof error?.digest === \"string\"\n    && error.digest.startsWith(\"NEXT_REDIRECT;\");\n}"
      },
      study: [
        ["Overview", "A catalogue, cart, checkout and admin area for a tractor parts business. Farmers can filter parts by tractor make and model, order without an account, and follow the order from a link."],
        ["Problem", "Tractor parts are hard to buy online because the buyer must know the part fits. Prices also change often, so the owner needs to update many at once."],
        ["Who uses it", "Farmers and mechanics ordering from a phone, and a shop owner who is not technical."],
        ["Goals and scope", ["Parts matched to tractor models", "Cash on delivery, with delivery cost agreed by phone", "A daily prices screen, plus spreadsheet import and export", "Not included yet: online payment, returns screens and customer email"]],
        ["Tools", "Next.js, TypeScript, Supabase (PostgreSQL, sign-in and storage), Zod for validation, Vitest and Playwright."],
        ["Approach", "The rules live in the database. Row-level security decides who can read each row, and one SQL function places the order. The website never sends a price, so a changed price in the browser has no effect."],
        ["Main features", ["Two-level categories, brands and tractor compatibility", "Double-click-safe checkout", "Order tracking that hides phone, email and address", "Printable order slip and courier tracking", "A written guide for the shop owner"]],
        ["Challenge and solution", "Every successful sign-in briefly showed “Something went wrong”. The framework signals a redirect by rejecting a promise, and my form treated that as a failure. I reproduced it, taught the forms to recognise a redirect, and added a unit test."],
        ["Testing", "359 unit tests passed at the end of the orders phase, plus 111 checks of the order rules on a local PostgreSQL. Browser tests ran a full guest order on phone and desktop sizes against a local stand-in for Supabase."],
        ["Results and limits", ["The code is complete up to orders, but the store has not opened and its demo is paused", "The newest database tests have not been run against the hosted project", "A script could reserve stock with fake orders, so it needs bot protection before launch"]],
        ["Lessons and next steps", "A list of migrations is not proof that they ran, so I wrote a check that compares the real database with what the code expects. Next: bot protection and an automatic cancel for stale orders."]
      ]
    }
  ],

  // picture: the file and a short description of it
  roadmap: [
    { when: "Dec 2026", stage: "Foundations", status: "In progress", picture: ["assets/next-1.jpg", "Floating layers of a web page in cream and pink"],
      name: "This portfolio", subject: "Web Technologies",
      goal: "My own site in plain HTML, CSS and JavaScript.",
      output: "A public website",
      done: "Works on phone, tablet and desktop",
      learn: ["MDN Web Docs", "https://developer.mozilla.org/"] },
    { when: "Jan to Feb 2027", stage: "Foundations", status: "Planned", picture: ["assets/next-2.jpg", "A field of columns that grow from short to tall"],
      name: "Algorithm visualiser", subject: "Data Structures",
      goal: "Watch sorting and path finding run step by step.",
      output: "A web page with eight algorithms",
      done: "Every algorithm has tests",
      learn: ["MDN canvas tutorial", "https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API/Tutorial"] },
    { when: "Mar to Apr 2027", stage: "Applied practice", status: "Planned", picture: ["assets/next-3.jpg", "A week planner made of raised blocks"],
      name: "Semester planner", subject: "Database Systems",
      goal: "Build a timetable without clashes and plan your GPA.",
      output: "A web app and its database",
      done: "Ten classmates plan a semester",
      learn: ["PostgreSQL tutorial", "https://www.postgresql.org/docs/current/tutorial.html"] },
    { when: "May 2027", stage: "Applied practice", status: "Planned", picture: ["assets/next-4.jpg", "A pink ball joined to smaller balls by thin rods"],
      name: "Live chat server", subject: "Computer Networks",
      goal: "Chat rooms where messages arrive at once.",
      output: "A server, a web client and a load test",
      done: "100 people chat, no lost messages",
      learn: ["Beej's Guide to Network Programming", "https://beej.us/guide/bgnet/"] },
    { when: "Jun to Jul 2027", stage: "Portfolio growth", status: "Planned", picture: ["assets/next-5.jpg", "A twisted stack of pages with one pink page sliding out"],
      name: "Lecture notes assistant", subject: "Artificial Intelligence",
      goal: "Ask your lecture notes a question and see the source page.",
      output: "A working assistant for one course",
      done: "Tested on 50 questions",
      learn: ["pgvector guide", "https://github.com/pgvector/pgvector"] },
    { when: "Aug to Sep 2027", stage: "Internship ready", status: "Planned", picture: ["assets/next-6.jpg", "Hundreds of thin columns that form a wave"],
      name: "Lahore air forecaster", subject: "Machine Learning",
      goal: "Predict tomorrow's air quality in Lahore.",
      output: "A prototype and 15 internship applications",
      done: "It beats a simple guess on 60 new days",
      learn: ["Forecasting: Principles and Practice", "https://otexts.com/fpp3/"] }
  ],

  journal: [
    { date: "2026-11-01", topic: "Debugging", title: "An error that appeared when everything worked",
      learned: "In Next.js, a redirect after sign-in can look like an error to the code.",
      challenge: "Why did a correct sign-in sometimes show an error message?",
      solved: "I recorded the page, saw the message flash before the redirect, and made the code check for a redirect first.",
      improve: "Trust the failing test sooner. It was right." },
    { date: "2026-10-31", topic: "Databases", title: "Recorded is not the same as applied",
      learned: "A database can say a change was made when it never was.",
      challenge: "Why was a column missing although its change was marked as done?",
      solved: "I wrote a repair that is safe to run twice, and a check that lists anything missing.",
      improve: "Run the check after every change." },
    { date: "2026-08-22", topic: "Testing", title: "Two sales, one bottle",
      learned: "Two people can buy the last item if the code reads the stock first and changes it later.",
      challenge: "How do I prove the stock can never go below zero?",
      solved: "I changed the stock in one database step, then tested two sales at the same moment. Only one succeeded.",
      improve: "Turn the protection off once, to see the test fail." }
  ]
};
