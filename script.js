console.log('Script loaded successfully!');

/* ── 1. CUSTOM CURSOR — hollow ring style (restored from v1) ──
   #cursor      = 14px hollow bordered ring, snaps to mouse
   #cursor-trail = 36px faint ring that lerps behind
   Subtract half element size to center: 14/2=7, 36/2=18
*/
const cursor = document.getElementById('cursor');
const trail = document.getElementById('cursor-trail');
let mx = 0, my = 0, tx = 0, ty = 0;

document.addEventListener('mousemove', e => {
    mx = e.clientX; my = e.clientY;
    cursor.style.transform = `translate(${mx - 7}px,${my - 7}px)`;
});

/* Trail lerps toward mouse position each frame */
function animateTrail() {
    tx += (mx - tx - 18) * 0.12;
    ty += (my - ty - 18) * 0.12;
    trail.style.transform = `translate(${tx}px,${ty}px)`;
    requestAnimationFrame(animateTrail);
}
animateTrail();


/* ── 2. TYPING EFFECT ── */
const phrases = ['Frontend Developer', 'UI/UX Enthusiast', 'Clean Code Advocate', 'Problem Solver', 'BBIT Student'];
let pi = 0, ci = 0, del = false;
const typedEl = document.getElementById('typed-text');

function type() {
    const cur = phrases[pi];
    if (!del) {
        typedEl.textContent = cur.slice(0, ++ci);
        if (ci === cur.length) { del = true; setTimeout(type, 1800); return; }
    } else {
        typedEl.textContent = cur.slice(0, --ci);
        if (ci === 0) { del = false; pi = (pi + 1) % phrases.length; }
    }
    setTimeout(type, del ? 45 : 85);
}
type();


/* ── 3. SCROLL REVEAL ── */
const revealEls = document.querySelectorAll('.reveal,.timeline-item');
const revealObs = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('visible'); });
}, { threshold: .12 });
revealEls.forEach(el => revealObs.observe(el));


/* ── 4. SKILL BARS ── */
const skillObs = new IntersectionObserver(entries => {
    entries.forEach(e => {
        if (e.isIntersecting)
            e.target.querySelectorAll('.skill-fill').forEach(b => b.style.width = b.dataset.w + '%');
    });
}, { threshold: .25 });
document.querySelectorAll('.skill-group').forEach(g => skillObs.observe(g));


/* ── 5. NAV SHRINK ON SCROLL + ACTIVE LINK HIGHLIGHT ── */
const mainNav = document.getElementById('mainNav');
const sections = document.querySelectorAll('section[id]');
const deskLinks = document.querySelectorAll('.nav-links a');
const drawLinks = document.querySelectorAll('.drawer-link');

window.addEventListener('scroll', () => {
    mainNav.classList.toggle('scrolled', window.scrollY > 50);

    let current = '';
    sections.forEach(s => { if (window.scrollY >= s.offsetTop - 180) current = s.id; });
    [...deskLinks, ...drawLinks].forEach(a => {
        a.classList.toggle('active', a.getAttribute('href') === '#' + current);
    });
});


/* ── 6. HAMBURGER MENU ── */
const navToggle = document.getElementById('navToggle');
const navDrawer = document.getElementById('navDrawer');

navToggle.addEventListener('click', () => {
    navToggle.classList.toggle('open');
    navDrawer.classList.toggle('open');
});
drawLinks.forEach(l => l.addEventListener('click', () => {
    navToggle.classList.remove('open');
    navDrawer.classList.remove('open');
}));
document.addEventListener('click', e => {
    if (!navToggle.contains(e.target) && !navDrawer.contains(e.target)) {
        navToggle.classList.remove('open');
        navDrawer.classList.remove('open');
    }
});


/* ── 7. CONTACT FORM FEEDBACK & SUBMISSION ── */
const contactForm = document.getElementById('contactForm');
if (contactForm) {
    contactForm.addEventListener('submit', async function (e) {
        e.preventDefault(); // Prevent page reload on submit

        const btn = contactForm.querySelector('.btn-primary');
        btn.textContent = 'Sending...';
        btn.disabled = true;

        try {
            const response = await fetch(contactForm.action, {
                method: contactForm.method,
                body: new FormData(contactForm),
                headers: { 'Accept': 'application/json' }
            });

            if (response.ok) {
                btn.textContent = '✓ Message Sent!';
                btn.style.background = '#22c55e';
                btn.style.borderColor = '#22c55e';
                contactForm.reset(); // Clear the inputs
            } else {
                throw new Error('Form response was not ok');
            }
        } catch (error) {
            btn.textContent = '❌ Error Sending';
            btn.style.background = '#ef4444';
            btn.style.borderColor = '#ef4444';
        }

        // Reset the button after 3 seconds
        setTimeout(() => {
            btn.textContent = 'Send Message →';
            btn.style.background = '';
            btn.style.borderColor = '';
            btn.disabled = false;
        }, 3000);
    });
}


/* ── 8. HERO ART — torn paper edge + blossom canopy + ground dapples ──
   Seeded random so the artwork is identical on every load. */
(function () {
    let seed = 7;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const NS = 'http://www.w3.org/2000/svg';

    // Torn paper: jagged bottom edge across a 1440-wide viewBox
    const shape = document.getElementById('paperShape');
    const edge = document.getElementById('paperEdge');
    if (shape && edge) {
        let y = 640, pts = [];
        for (let x = 0; x <= 1440; x += 24) {
            y += (rnd() - 0.5) * 26;
            y = Math.max(610, Math.min(680, y));
            pts.push([x, y.toFixed(1)]);
        }
        const line = 'M' + pts.map(p => p.join(',')).join(' L');
        edge.setAttribute('d', line);
        shape.setAttribute('d', 'M0,0 H1440 V' + pts[pts.length - 1][1] +
            ' ' + pts.slice().reverse().map(p => 'L' + p.join(',')).join(' ') + ' Z');
    }

    const add = (parent, tag, attrs) => {
        const el = document.createElementNS(NS, tag);
        for (const k in attrs) el.setAttribute(k, attrs[k]);
        parent.appendChild(el);
    };

    // Blossom canopy: dense clusters of small blobs
    const canopy = document.getElementById('canopy');
    if (canopy) {
        const clusters = [[640,170,90,45],[740,150,110,50],[850,130,90,42],[560,185,60,30],[930,125,55,28],[690,120,70,32]];
        clusters.forEach(([cx, cy, rx, ry]) => {
            for (let i = 0; i < 70; i++) {
                const a = rnd() * Math.PI * 2, r = Math.sqrt(rnd());
                const x = cx + Math.cos(a) * rx * r, yy = cy + Math.sin(a) * ry * r;
                add(canopy, 'circle', { cx: x.toFixed(1), cy: yy.toFixed(1), r: (2 + rnd() * 6).toFixed(1), opacity: (0.55 + rnd() * 0.45).toFixed(2) });
            }
        });
        for (let i = 0; i < 60; i++) {   // stray petals
            add(canopy, 'circle', { cx: (520 + rnd() * 460).toFixed(1), cy: (90 + rnd() * 130).toFixed(1), r: (1 + rnd() * 2).toFixed(1), opacity: .7 });
        }
    }

    // Shadow dapples on the ground
    const dap = document.getElementById('dapples');
    if (dap) {
        for (let i = 0; i < 130; i++) {
            const x = rnd() * 1440, yy = 330 + Math.pow(rnd(), 0.6) * 90;
            add(dap, 'ellipse', { cx: x.toFixed(1), cy: yy.toFixed(1), rx: (4 + rnd() * 16).toFixed(1), ry: (1.5 + rnd() * 4).toFixed(1), opacity: (0.35 + rnd() * 0.55).toFixed(2) });
        }
        add(dap, 'path', { d: 'M0,420 L0,385 Q200,372 420,392 Q700,370 960,395 Q1200,378 1440,392 L1440,420 Z' });
    }
})();
