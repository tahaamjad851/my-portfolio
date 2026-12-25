# Taha Amjad: portfolio

A career portfolio built with plain HTML, CSS and JavaScript.

## Run it
Open `index.html` in a browser. There is nothing to install or build.

## Files
| Path | What it does |
|---|---|
| `index.html` | Page structure and fixed text |
| `css/style.css` | All styling. Colours and fonts are at the top |
| `js/data.js` | Projects, skills, roadmap and journal entries |
| `js/render.js` | Turns `data.js` into HTML |
| `js/backdrop.js` | The moving background behind the whole page (WebGL) |
| `js/depth.js` | The 3D shapes in Career, Skills and Journal (WebGL) |
| `js/motion.js` | Scroll animation. The site works without it |
| `js/main.js` | Menu, filters, case-study pages, resume viewer |
| `tools/make_resume.py` | Builds the resume PDF (`pip install reportlab`). Then save page 1 as `assets/resume-page.png` for the viewer |

## Add content
Add an object to the matching list in `js/data.js`. A project gets its card, filters and case study automatically.

## Third-party work
- [GSAP and ScrollTrigger](https://gsap.com) for animation (GSAP standard licence)
- [Lenis](https://github.com/darkroomengineering/lenis) for smooth scrolling (MIT)
- Sora (headings) and Hanken Grotesk (text) fonts (SIL Open Font License)
- Hero video (`assets/hero.mp4`): shows the words "Design in Motion Festival". Creator and permission: to be added
