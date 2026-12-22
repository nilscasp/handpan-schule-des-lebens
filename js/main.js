        // Mobile Menu Toggle
        function toggleMobileMenu() {
            const navMenu = document.getElementById('nav-menu');
            navMenu.classList.toggle('active');
        }

        // ============================================
        // NAV ACTIVE STATE
        // ============================================
        // Setzt das richtige Menü-Element als aktiv basierend auf der URL.
        // Angebotsseiten (Kurse, Jahresweg samt Stufen, Mentoring, Kaufberatung, Retreats)
        // heben den "Angebote"-Aufklapper hervor.
        document.addEventListener('DOMContentLoaded', function() {
            const navLinks = document.querySelectorAll('#nav-menu .nav-link');
            if (!navLinks.length) return;

            // Sprachversionen mit Anker-Navigation (#home etc.) nicht anfassen
            const firstHref = navLinks[0].getAttribute('href') || '';
            if (firstHref.charAt(0) === '#') return;

            const path = window.location.pathname;

            // Programm-Unterseiten auf /programm/ mappen
            const programmSubpages = [
                '/programm/',
                '/von-anfang-an-handpan-spielen/',
                '/rhythmus-fundament/',
                '/mitgliedschaft/',
                '/mentoring/',
                '/kaufberatung/',
                '/retreats/'
            ];

            const isProgrammSubpage = programmSubpages.some(function(p) {
                return path.indexOf(p) === 0;
            });

            // Alle active entfernen
            navLinks.forEach(function(link) {
                link.classList.remove('active');
            });

            // Main-Nav: passenden Link setzen (nur echte <a>-Tags mit href)
            navLinks.forEach(function(link) {
                if (link.tagName === 'A' && link.getAttribute('href') === path) {
                    link.classList.add('active');
                }
            });

            // Programm-Link auch auf Programm-Unterseiten aktivieren
            if (isProgrammSubpage) {
                const programmLink = document.querySelector('#nav-menu .has-dropdown > .nav-link');
                if (programmLink) programmLink.classList.add('active');
            }

            // Dropdown-Link der aktuellen Seite markieren
            document.querySelectorAll('.nav-dropdown-link').forEach(function(link) {
                link.classList.remove('active');
                if (link.getAttribute('href') === path) {
                    link.classList.add('active');
                }
            });
        });

        // ============================================
        // NAV DROPDOWN (Programm) - Click-Toggle
        // ============================================
        document.addEventListener('DOMContentLoaded', function() {
            const toggle = document.querySelector('.nav-dropdown-toggle');
            if (!toggle) return;
            const container = toggle.parentElement; // .has-dropdown <li>

            function closeDropdown() {
                container.classList.remove('open');
                toggle.setAttribute('aria-expanded', 'false');
            }

            toggle.addEventListener('click', function(e) {
                e.preventDefault();
                e.stopPropagation();
                const willOpen = !container.classList.contains('open');
                container.classList.toggle('open', willOpen);
                toggle.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
            });

            // Klick außerhalb schließt
            document.addEventListener('click', function(e) {
                if (!container.contains(e.target)) {
                    closeDropdown();
                }
            });

            // Escape schließt
            document.addEventListener('keydown', function(e) {
                if (e.key === 'Escape' && container.classList.contains('open')) {
                    closeDropdown();
                }
            });
        });

        // FAQ Toggle
        function toggleFaq(element) {
            const faqItem = element.parentElement;
            faqItem.classList.toggle('open');
            // Update aria-expanded
            const isOpen = faqItem.classList.contains('open');
            element.setAttribute('aria-expanded', isOpen);
        }

        // Scroll to section within page
        function scrollToSection(sectionId, e) {
            if (e) e.preventDefault();
            const section = document.getElementById(sectionId);
            if (section) {
                const navHeight = document.querySelector('nav').offsetHeight;
                const sectionTop = section.offsetTop - navHeight - 20;
                window.scrollTo({
                    top: sectionTop,
                    behavior: 'smooth'
                });
            }
        }

        // ============================================
        // CALENDAR SIDEBAR
        // ============================================
        const MONTH_NAMES_DE = ['Jan', 'Feb', 'Mär', 'Apr', 'Mai', 'Jun', 'Jul', 'Aug', 'Sep', 'Okt', 'Nov', 'Dez'];
        const TYPE_LABELS_DE = { workshop: 'Workshop', kurs: 'Kurs', retreat: 'Retreat', mentoring: 'Mentoring', fest: 'Fest', community: 'Community' };

        function toggleCalendarSidebar() {
            const sidebar = document.getElementById('calendar-sidebar');
            const backdrop = document.getElementById('calendar-backdrop');
            const isOpen = sidebar.classList.contains('active');

            if (!isOpen) {
                sidebar.classList.add('active');
                backdrop.classList.add('active');
                document.body.style.overflow = 'hidden';
                loadEvents();
                // Zählt, wie oft die Termine-Leiste geöffnet wird (nur mit Cookie-Zustimmung)
                if (window.gtag) gtag('event', 'termine_geoeffnet', { seite: location.pathname });
            } else {
                sidebar.classList.remove('active');
                backdrop.classList.remove('active');
                document.body.style.overflow = '';
            }
        }

        document.addEventListener('keydown', function(e) {
            if (e.key === 'Escape') {
                const sidebar = document.getElementById('calendar-sidebar');
                if (sidebar.classList.contains('active')) {
                    toggleCalendarSidebar();
                }
            }
        });

        // Termine kommen ab jetzt aus der Lernplattform — dort pflegt Nils sie
        // im Coach-Bereich, und dieselbe Liste steht auf lernen.handpan.schule.
        // Die statische /events.json bleibt als Netz: fällt die App aus oder
        // antwortet sie nicht wie erwartet, zeigt die Leiste weiter die alten
        // Termine statt einer Fehlermeldung.
        var EVENTS_PRIMARY = 'https://lernen.handpan.schule/api/events.json?locale=de';
        var EVENTS_FALLBACK = '/events.json';

        // Maßgeblich ist die /events.json der Website — dort stehen alle
        // Termine (Kurse, Community-Sessions, VIP). Die Lernplattform kennt
        // bisher nur einen Teil davon; ihre Termine kommen nur dazu, wenn
        // sie in der Website-Liste noch fehlen (gleicher Tag + gleicher Titel).
        function eventKey(ev) {
            return String(ev.date) + '|' + String(ev.title || '').toLowerCase().replace(/[^a-zäöüß0-9]/g, '');
        }

        // Die eigene Liste ist in Millisekunden da, die Lernplattform braucht
        // oft 1–5 Sekunden. Deshalb warten wir nicht auf beide: Die Leiste zeigt
        // sofort eine Ladeanzeige, dann die eigene Liste, und ergänzt die
        // Termine der Lernplattform still, sobald sie kommen. Geholt wird schon
        // vorab (kurz nach dem Laden der Seite und beim Zeigen auf den Knopf),
        // damit die Leiste beim Öffnen meist schon fertig ist.
        var eventsState = { local: null, remote: null, localFailed: false, remoteFailed: false, started: false };

        function fetchList(url, cacheMode, timeoutMs) {
            var ctrl = typeof AbortController === 'function' ? new AbortController() : null;
            var timer = ctrl ? setTimeout(function() { ctrl.abort(); }, timeoutMs) : null;
            return fetch(url, { cache: cacheMode, signal: ctrl ? ctrl.signal : undefined })
                .then(function(r) { if (!r.ok) throw new Error(r.status); return r.json(); })
                .then(function(events) { return Array.isArray(events) ? events : []; })
                .finally(function() { if (timer) clearTimeout(timer); });
        }

        function prefetchEvents() {
            if (eventsState.started) return;
            eventsState.started = true;
            fetchList(EVENTS_FALLBACK, 'no-cache', 8000)
                .then(function(list) { eventsState.local = list; })
                .catch(function() { eventsState.local = []; eventsState.localFailed = true; })
                .then(renderEventsIfOpen);
            fetchList(EVENTS_PRIMARY, 'no-store', 10000)
                .then(function(list) { eventsState.remote = list; })
                .catch(function() { eventsState.remote = []; eventsState.remoteFailed = true; })
                .then(renderEventsIfOpen);
        }

        function mergedEvents() {
            var local = eventsState.local || [];
            var seen = {};
            local.forEach(function(ev) { seen[eventKey(ev)] = true; });
            var extra = (eventsState.remote || []).filter(function(ev) { return !seen[eventKey(ev)]; });
            return local.concat(extra);
        }

        // Die Termine kommen jetzt über das Netz statt aus einer Datei im Repo.
        // Damit ist ihr Inhalt nichts, dem diese Seite blind vertrauen darf:
        // per innerHTML zusammengesetzt würde ein Titel mit Markup — oder eine
        // manipulierte Antwort — hier Code ausführen. Deshalb werden die Karten
        // als echte Elemente gebaut, jeder Text über textContent gesetzt.
        function el(tag, className, text) {
            var node = document.createElement(tag);
            if (className) node.className = className;
            if (text != null && text !== '') node.textContent = String(text);
            return node;
        }

        // Nur Ziele, die zu dieser Seite passen. Ein 'javascript:'-Link im href
        // würde beim Klick ausgeführt — relative Pfade und http(s) reichen uns.
        function safeEventLink(raw) {
            var value = typeof raw === 'string' ? raw.trim() : '';
            if (value === '') return null;
            if (value.charAt(0) === '/' && value.charAt(1) !== '/') return value;
            try {
                var parsed = new URL(value, window.location.origin);
                if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
                    return parsed.href;
                }
            } catch (e) { /* unbrauchbare Adresse */ }
            return null;
        }

        function renderEventCard(ev) {
            var d = new Date(ev.date);
            var typeKey = typeof ev.type === 'string' ? ev.type : '';
            var typeLabel = TYPE_LABELS_DE[typeKey] || typeKey;
            var href = safeEventLink(ev.link);

            // Ohne brauchbares Ziel bleibt die Karte ein Block statt ein Link.
            var card = document.createElement(href ? 'a' : 'div');
            card.className = 'calendar-event';
            if (href) {
                card.setAttribute('href', href);
                card.addEventListener('click', function() { toggleCalendarSidebar(); });
            }

            var badge = el('div', 'calendar-date-badge');
            badge.appendChild(el('span', 'calendar-date-day', d.getDate()));
            badge.appendChild(el('span', 'calendar-date-month', MONTH_NAMES_DE[d.getMonth()]));
            card.appendChild(badge);

            var info = el('div', 'calendar-event-info');
            info.appendChild(el('p', 'calendar-event-title', ev.title));

            var meta = el('div', 'calendar-event-meta');
            if (ev.time) meta.appendChild(el('span', null, ev.time + ' Uhr'));
            if (ev.location) meta.appendChild(el('span', null, ev.location));
            var tag = el('span', 'calendar-event-type', typeLabel);
            // data-type steuert nur die Farbe — als Attribut gesetzt, nicht als Markup.
            tag.setAttribute('data-type', typeKey);
            meta.appendChild(tag);

            info.appendChild(meta);
            card.appendChild(info);
            return card;
        }

        function renderEventsLoading(container) {
            if (container.querySelector('.calendar-loading')) return;
            var box = el('div', 'calendar-loading');
            box.setAttribute('role', 'status');
            for (var i = 0; i < 3; i++) {
                var row = el('div', 'calendar-skeleton');
                row.appendChild(el('span', 'calendar-skeleton-date'));
                var lines = el('span', 'calendar-skeleton-lines');
                lines.appendChild(el('span', 'calendar-skeleton-line'));
                lines.appendChild(el('span', 'calendar-skeleton-line calendar-skeleton-line--short'));
                row.appendChild(lines);
                box.appendChild(row);
            }
            box.appendChild(el('p', 'calendar-loading-text', 'Termine werden geladen …'));
            container.replaceChildren(box);
        }

        function renderEvents() {
            var container = document.getElementById('calendar-events');
            if (!container) return;
            var localDone = eventsState.local !== null;
            var remoteDone = eventsState.remote !== null;
            container.setAttribute('aria-busy', localDone && remoteDone ? 'false' : 'true');

            // Ohne die eigene Liste gibt es noch nichts Verlässliches zu zeigen.
            if (!localDone) { renderEventsLoading(container); return; }

            var now = new Date();
            now.setHours(0, 0, 0, 0);
            var upcoming = mergedEvents().filter(function(ev) {
                return new Date(ev.date) >= now;
            }).sort(function(a, b) {
                return new Date(a.date) - new Date(b.date);
            });

            if (upcoming.length === 0) {
                // Leer ist erst endgültig, wenn auch die Lernplattform geantwortet hat.
                if (!remoteDone) { renderEventsLoading(container); return; }
                var msg = eventsState.localFailed && eventsState.remoteFailed
                    ? 'Die Termine konnten gerade nicht geladen werden. Versuch es gleich noch einmal.'
                    : 'Aktuell sind keine Termine eingetragen. Schau bald wieder vorbei.';
                container.replaceChildren(el('div', 'calendar-empty', msg));
                return;
            }

            container.replaceChildren.apply(container, upcoming.map(renderEventCard));
        }

        function renderEventsIfOpen() {
            var sidebar = document.getElementById('calendar-sidebar');
            if (sidebar && sidebar.classList.contains('active')) renderEvents();
        }

        function loadEvents() {
            prefetchEvents();
            renderEvents();
        }

        // Vorab holen: beim Zeigen auf den Knopf sofort, sonst kurz nach dem Laden.
        document.addEventListener('DOMContentLoaded', function() {
            var toggle = document.getElementById('calendar-toggle');
            if (!toggle || !document.getElementById('calendar-events')) return;
            ['pointerenter', 'focus', 'touchstart'].forEach(function(type) {
                toggle.addEventListener(type, prefetchEvents, { once: true, passive: true });
            });
            var later = window.requestIdleCallback || function(fn) { return setTimeout(fn, 1500); };
            window.addEventListener('load', function() { later(prefetchEvents, { timeout: 4000 }); });
        });

        // ============================================
        // SCROLL REVEAL (IntersectionObserver)
        // ============================================
        document.addEventListener('DOMContentLoaded', function() {
            // Add scroll-reveal class to elements that should animate
            const selectors = '.card, .feature, .feature-card, .quote-block, .highlight-box, .timeline-item, .price-box, .contact-info, .comparison-column, .section-title, .section-intro, .section-divider, .faq-item, .phase, .detail-meta-bar';
            document.querySelectorAll(selectors).forEach(el => {
                el.classList.add('scroll-reveal');
            });

            // Respect prefers-reduced-motion
            if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

            const observer = new IntersectionObserver(function(entries) {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('visible');
                        observer.unobserve(entry.target);
                    }
                });
            }, {
                threshold: 0.08,
                rootMargin: '0px 0px -60px 0px'
            });

            document.querySelectorAll('.scroll-reveal').forEach(el => {
                observer.observe(el);
            });
        });

        // ============================================
        // EMAIL SPAM PROTECTION
        // ============================================
        // E-Mail-Adresse wird erst per JS zusammengesetzt,
        // damit Bots sie nicht aus dem HTML auslesen können.
        document.addEventListener('DOMContentLoaded', function() {
            // --- E-Mail-Schutz ---
            document.querySelectorAll('.protected-email').forEach(function(el) {
                var n = el.getAttribute('data-n');
                var d = el.getAttribute('data-d');
                if (n && d) {
                    var addr = n + '@' + d;
                    el.href = 'mai' + 'lto:' + addr;
                    if (el.textContent.indexOf('geladen') !== -1) {
                        el.textContent = addr;
                    }
                }
            });

            // --- Telefon-Schutz ---
            document.querySelectorAll('.protected-phone').forEach(function(el) {
                var p1 = el.getAttribute('data-p1');
                var p2 = el.getAttribute('data-p2');
                var p3 = el.getAttribute('data-p3');
                var type = el.getAttribute('data-type');
                if (p1 && p2 && p3) {
                    var full = p1 + p2 + p3;
                    var display = '+' + p1.substring(0,2) + ' ' + p1.substring(2) + ' ' + p2 + p3;
                    if (type === 'wa') {
                        el.href = 'https://wa' + '.me/' + full;
                    } else {
                        el.href = 'te' + 'l:+' + full;
                    }
                    if (el.textContent.indexOf('geladen') !== -1) {
                        el.textContent = display;
                    }
                }
            });

            // --- Adress-Schutz (Block) ---
            document.querySelectorAll('.protected-address').forEach(function(el) {
                var parts = [];
                for (var i = 1; i <= 5; i++) {
                    var val = el.getAttribute('data-a' + i);
                    if (val) parts.push(val);
                }
                if (parts.length > 0) {
                    el.innerHTML = parts.join('<br>');
                }
            });

            // --- Adress-Schutz (Inline) ---
            document.querySelectorAll('.protected-address-inline').forEach(function(el) {
                var parts = [];
                for (var i = 1; i <= 5; i++) {
                    var val = el.getAttribute('data-a' + i);
                    if (val) parts.push(val);
                }
                var sep = el.getAttribute('data-sep') || '<br>';
                if (parts.length > 0) {
                    el.innerHTML = parts.join(sep);
                }
            });
        });

        // ============================================
        // WEGFINDER QUIZ
        // ============================================
        let quizAnswers = {};
        let currentStep = 1;
        const totalSteps = 4;

        function startQuiz() {
            document.getElementById('quiz-teaser').style.display = 'none';
            document.getElementById('quiz-container').style.display = 'block';
            if (window.gtag) gtag('event', 'quiz_started');
        }

        function selectOption(element) {
            // Remove selected class from siblings
            const options = element.parentElement.querySelectorAll('.quiz-option');
            options.forEach(opt => opt.classList.remove('selected'));
            
            // Add selected class to clicked option
            element.classList.add('selected');
            
            // Store answer
            const step = element.closest('.quiz-step').dataset.step;
            const value = element.dataset.value;
            quizAnswers[step] = value;
            
            // Wait a moment, then advance
            setTimeout(() => {
                if (currentStep < totalSteps) {
                    nextStep();
                } else {
                    showResult();
                }
            }, 300);
        }

        function nextStep() {
            // Hide current step
            document.querySelector(`.quiz-step[data-step="${currentStep}"]`).classList.remove('active');
            
            // Update progress
            document.querySelector(`.quiz-progress-dot[data-step="${currentStep}"]`).classList.remove('active');
            document.querySelector(`.quiz-progress-dot[data-step="${currentStep}"]`).classList.add('completed');
            
            // Move to next step
            currentStep++;
            
            // Show next step
            document.querySelector(`.quiz-step[data-step="${currentStep}"]`).classList.add('active');
            document.querySelector(`.quiz-progress-dot[data-step="${currentStep}"]`).classList.add('active');
        }

        function showResult() {
            // Hide current step
            document.querySelector(`.quiz-step[data-step="${currentStep}"]`).classList.remove('active');
            document.querySelector(`.quiz-progress-dot[data-step="${currentStep}"]`).classList.add('completed');

            // Calculate recommendation
            const result = calculateRecommendation();

            // Show result
            const resultContainer = document.getElementById('quiz-result');
            resultContainer.innerHTML = result.html;
            document.querySelector('.quiz-step[data-step="result"]').classList.add('active');

            // Save result to localStorage
            try {
                localStorage.setItem('quiz-result', JSON.stringify({
                    answers: quizAnswers,
                    primary: result.primary,
                    secondary: result.secondary,
                    tertiary: result.tertiary,
                    date: new Date().toISOString()
                }));
            } catch(e) {}

            // GA4 Event: Quiz abgeschlossen mit allen Antworten + Empfehlungen
            if (window.gtag) {
                gtag('event', 'quiz_completed', {
                    quiz_level: quizAnswers['1'],
                    quiz_challenge: quizAnswers['2'],
                    quiz_style: quizAnswers['3'],
                    quiz_goal: quizAnswers['4'],
                    quiz_primary: result.primary,
                    quiz_secondary: result.secondary,
                    quiz_tertiary: result.tertiary
                });
            }
        }

        function calculateRecommendation() {
            const level = quizAnswers['1']; // novice, beginner, competent, proficient
            const challenge = quizAnswers['2']; // basics, expression, depth, blockade
            const style = quizAnswers['3']; // self, group, individual, immersion
            const goal = quizAnswers['4']; // foundation, own-voice, presence, community
            
            let primary = null;
            let secondary = null;
            let levelName = '';
            
            // Determine level name
            const levelNames = {
                'novice': 'Neuling',
                'beginner': 'Anfänger',
                'competent': 'Kompetent',
                'proficient': 'Gewandt'
            };
            levelName = levelNames[level] || 'Spieler';
            
            // Logic for primary recommendation
            if (level === 'novice' || level === 'beginner' || challenge === 'basics' || goal === 'foundation') {
                primary = 'rhythmus';
            } else if (style === 'individual' || challenge === 'blockade') {
                primary = 'mentoring';
            } else if (style === 'immersion' || (level === 'proficient' && goal === 'presence')) {
                primary = 'retreat';
            } else if ((level === 'competent' || level === 'proficient') && (goal === 'own-voice' || goal === 'presence' || challenge === 'expression' || challenge === 'depth')) {
                primary = 'path';
            } else if (goal === 'community' || style === 'self') {
                primary = 'community';
            } else {
                primary = 'path';
            }
            
            // Logic for secondary recommendation
            if (primary !== 'community' && (goal === 'community' || style === 'self')) {
                secondary = 'community';
            } else if (primary !== 'mentoring' && challenge === 'blockade') {
                secondary = 'mentoring';
            } else if (primary === 'rhythmus' && (goal === 'own-voice' || goal === 'presence')) {
                secondary = 'path';
            } else if (primary === 'path' && style === 'immersion') {
                secondary = 'retreat';
            } else if (!secondary) {
                secondary = 'community';
            }

            // Logic for tertiary recommendation
            let tertiary = null;
            const allPrograms = ['rhythmus', 'path', 'mentoring', 'retreat', 'community'];
            
            // Find a third option that's different from primary and secondary
            if (primary !== 'community' && secondary !== 'community') {
                tertiary = 'community'; // Community is always a good third option
            } else if (primary !== 'mentoring' && secondary !== 'mentoring') {
                tertiary = 'mentoring'; // 1:1 is always relevant
            } else if (primary !== 'retreat' && secondary !== 'retreat' && (level === 'competent' || level === 'proficient')) {
                tertiary = 'retreat';
            } else if (primary !== 'path' && secondary !== 'path' && level !== 'novice') {
                tertiary = 'path';
            } else {
                tertiary = 'rhythmus';
            }
            
            // Make sure tertiary is different from primary and secondary
            if (tertiary === primary || tertiary === secondary) {
                for (const prog of allPrograms) {
                    if (prog !== primary && prog !== secondary) {
                        tertiary = prog;
                        break;
                    }
                }
            }
            
            // Program details
            const programs = {
                'rhythmus': {
                    name: 'Rhythmus Fundament 1.0',
                    tag: '6,5 Wochen • 299 €',
                    desc: 'Der ideale Einstieg, um ein solides rhythmisches Fundament aufzubauen. Puls, Subdivisions, Handsatz – die Grundlagen, die alles andere ermöglichen.',
                    icon: '🎯',
                    href: '#rhythmus-fundament'
                },
                'path': {
                    name: 'The Handpan Path',
                    tag: '6 Monate • Hybrid',
                    desc: 'Die transformative Reise für alle, die ihren eigenen Stil entwickeln und tiefer in die Musik eintauchen wollen. 36 intensive Sessions.',
                    icon: '🌟',
                    href: '#handpan-path'
                },
                'mentoring': {
                    name: 'Mentoring',
                    tag: '1:1 • 149 €',
                    desc: 'Individuelle Begleitung für deine spezifischen Fragen und Blockaden. Persönlich und auf deine Situation zugeschnitten.',
                    icon: '🤝',
                    href: '#mentoring'
                },
                'retreat': {
                    name: 'Retreat',
                    tag: '3-4 Tage • Live',
                    desc: 'Intensives Eintauchen in natürlicher Umgebung. Tiefe Praxis, Durchbrüche und gemeinschaftliches Musizieren.',
                    icon: '🏔️',
                    href: '#retreats'
                },
                'community': {
                    name: 'Community',
                    tag: 'Kostenfrei',
                    desc: 'Verbinde dich mit Gleichgesinnten, tausche dich aus und wachse im Dialog. Der perfekte Einstieg ohne Risiko.',
                    icon: '👥',
                    href: '#community'
                }
            };
            
            const p = programs[primary];
            const s = programs[secondary];
            const t = programs[tertiary];
            
            let html = `
                <div class="quiz-result-icon">${p.icon}</div>
                <h3>${p.name}</h3>
                <p class="quiz-result-subtitle">Unsere Empfehlung für dich als ${levelName}</p>
                
                <div class="quiz-result-cards">
                    <a class="quiz-result-card primary" href="${p.href}" onclick="trackQuizClick('${primary}', 'primary')">
                        <span class="tag">✨ Beste Empfehlung • ${p.tag}</span>
                        <h4>${p.name}</h4>
                        <p>${p.desc}</p>
                    </a>
                    <a class="quiz-result-card secondary" href="${s.href}" onclick="trackQuizClick('${secondary}', 'secondary')">
                        <span class="tag">Auch passend • ${s.tag}</span>
                        <h4>${s.name}</h4>
                        <p>${s.desc}</p>
                    </a>
                    <a class="quiz-result-card tertiary" href="${t.href}" onclick="trackQuizClick('${tertiary}', 'tertiary')">
                        <span class="tag">Könnte dich auch interessieren • ${t.tag}</span>
                        <h4>${t.name}</h4>
                        <p>${t.desc}</p>
                    </a>
                </div>

                <button class="quiz-restart" onclick="restartQuiz()" style="margin-top: var(--spacing-lg);">Quiz wiederholen</button>
            `;
            
            return { html, primary, secondary, tertiary };
        }

        function trackQuizClick(program, rank) {
            if (window.gtag) {
                gtag('event', 'quiz_recommendation_click', {
                    quiz_program: program,
                    quiz_rank: rank
                });
            }
        }

        function restartQuiz() {
            quizAnswers = {};
            currentStep = 1;
            localStorage.removeItem('quiz-result');

            // Show teaser, hide quiz container
            document.getElementById('quiz-teaser').style.display = '';
            document.getElementById('quiz-container').style.display = 'none';

            // Reset all steps
            document.querySelectorAll('.quiz-step').forEach(step => step.classList.remove('active'));
            document.querySelector('.quiz-step[data-step="1"]').classList.add('active');

            // Reset progress dots
            document.querySelectorAll('.quiz-progress-dot').forEach(dot => {
                dot.classList.remove('active', 'completed');
            });
            document.querySelector('.quiz-progress-dot[data-step="1"]').classList.add('active');

            // Reset selected options
            document.querySelectorAll('.quiz-option').forEach(opt => opt.classList.remove('selected'));
        }

        // ============================================
        // PRICE CALCULATOR
        // ============================================

        function initPriceCalc() {
            const calc = document.getElementById('price-calc');
            if (!calc) return;

            // Preistabelle: [1er, ab3, ab5, ab10, ab15] für 60 Min
            const priceTable = {
                '1:1': [60, 55, 50, 45, 40],
                '1:2': [50, 45, 40, 35, 30],
                '1:3': [40, 35, 30, 25, 20]
            };

            // Dropdowns
            const selDuration = document.getElementById('pc-duration');
            const selFormat   = document.getElementById('pc-format');
            const selLocation = document.getElementById('pc-location');
            const selLevel    = document.getElementById('pc-level');
            const slider      = document.getElementById('pc-sessions');

            // 30min-Option merken
            const opt30 = selDuration.querySelector('option[value="30"]');

            function getState() {
                return {
                    duration: parseInt(selDuration.value),
                    format:   selFormat.value,
                    location: selLocation.value,
                    level:    selLevel.value,
                    sessions: parseInt(slider.value)
                };
            }

            // Format-Wechsel: 30 Min ein-/ausblenden
            selFormat.addEventListener('change', function() {
                if (this.value !== '1:1') {
                    opt30.disabled = true;
                    if (selDuration.value === '30') {
                        selDuration.value = '60';
                    }
                } else {
                    opt30.disabled = false;
                }
                updatePriceCalc();
            });

            // Alle Dropdowns
            selDuration.addEventListener('change', updatePriceCalc);
            selLocation.addEventListener('change', updatePriceCalc);
            selLevel.addEventListener('change', updatePriceCalc);
            slider.addEventListener('input', updatePriceCalc);

            function getStaffelIndex(n) {
                if (n >= 15) return 4;
                if (n >= 10) return 3;
                if (n >= 5) return 2;
                if (n >= 3) return 1;
                return 0;
            }

            function getStaffelLabel(n) {
                if (n >= 15) return 'ab 15 Sessions';
                if (n >= 10) return 'ab 10 Sessions';
                if (n >= 5) return 'ab 5 Sessions';
                if (n >= 3) return 'ab 3 Sessions';
                return '';
            }

            function updatePriceCalc() {
                const s = getState();
                let perSession, total;

                if (s.duration === 30) {
                    perSession = 30;
                    total = perSession * s.sessions;
                } else {
                    const idx = getStaffelIndex(s.sessions);
                    const base60 = priceTable[s.format][idx];
                    perSession = s.duration === 90 ? Math.round(base60 * 1.5) : base60;
                    total = perSession * s.sessions;
                }

                // Ersparnis
                let savings = 0;
                if (s.duration !== 30 && s.sessions > 1) {
                    const singlePrice = s.duration === 90
                        ? Math.round(priceTable[s.format][0] * 1.5)
                        : priceTable[s.format][0];
                    savings = (singlePrice - perSession) * s.sessions;
                }

                // Session-Label
                document.getElementById('pc-sessions-label').textContent =
                    s.sessions === 1 ? '1 Session' : s.sessions + ' Sessions';

                // Staffel-Hinweis
                const staffelLabel = getStaffelLabel(s.sessions);
                document.getElementById('pc-tier-hint').textContent =
                    staffelLabel ? staffelLabel + ': ' + perSession + ' € pro Session' : '';

                // Personenzahl aus Format ableiten
                const personCount = s.format === '1:1' ? 1 : s.format === '1:2' ? 2 : 3;

                // Ergebnis
                const perSessionEl = document.getElementById('pc-per-session');
                if (personCount > 1) {
                    perSessionEl.textContent = perSession + ' € pro Person / Session · ' + (perSession * personCount) + ' € pro Session gesamt';
                } else {
                    perSessionEl.textContent = 'Preis pro Session: ' + perSession + ' €';
                }

                // Gesamtpreis
                const totalEl = document.getElementById('pc-total');
                if (personCount > 1) {
                    totalEl.textContent = total + ' € pro Person';
                } else {
                    totalEl.textContent = total + ' €';
                }

                // Zusammenfassung
                const ortLabel = s.location === 'muenchen' ? 'München-Neuhausen' : 'Online';
                document.getElementById('pc-summary').textContent =
                    s.sessions + '× ' + s.duration + ' Min · ' + s.format + ' · ' + ortLabel + ' · ' + s.level;

                // Hinweis-Text anpassen
                const noteEl = document.getElementById('pc-note');
                if (personCount > 1) {
                    noteEl.textContent = 'Alle Preise pro Person (' + personCount + ' Personen) · Gesamtpreis für alle: ' + (total * personCount) + ' € · Keine Vertragsbindung';
                } else {
                    noteEl.textContent = 'Alle Preise pro Person · Keine Vertragsbindung';
                }

                // Ersparnis
                const savingsEl = document.getElementById('pc-savings');
                if (savings > 0) {
                    savingsEl.textContent = 'Du sparst ' + savings + ' € gegenüber Einzelbuchung';
                    savingsEl.classList.remove('hidden');
                } else {
                    savingsEl.classList.add('hidden');
                }

                // Anfrage-Text
                const anfrage = 'Hallo, ich interessiere mich für ' + s.sessions + ' Session' + (s.sessions > 1 ? 's' : '') +
                    ' à ' + s.duration + ' Min im ' + s.format + '-Format' +
                    (s.location === 'muenchen' ? ' vor Ort in München-Neuhausen' : ' online') +
                    '. Level: ' + s.level +
                    '. Gesamtpreis laut Website: ' + total + ' €.' +
                    ' Ich freue mich auf eine Rückmeldung!';

                document.getElementById('pc-wa').href = 'https://wa.me/4915122964922?text=' + encodeURIComponent(anfrage);
                document.getElementById('pc-email').href = 'mailto:kontakt@handpan.schule?subject=' +
                    encodeURIComponent('Anfrage Einzelunterricht – ' + s.sessions + '× ' + s.duration + ' Min ' + s.format) +
                    '&body=' + encodeURIComponent(anfrage);
            }

            // Initial
            updatePriceCalc();

            // "Online buchen" scrollt zum Kalender-Bereich
            document.getElementById('pc-book').addEventListener('click', function(e) {
                e.preventDefault();
                var target = document.getElementById('einzelunterricht-buchen');
                if (target) target.scrollIntoView({ behavior: 'smooth' });
            });
        }

        // ============================================
        // COOKIE CONSENT
        // ============================================

        // ═══ GOOGLE ANALYTICS ═══════════════════════════
        // So richtest du GA4 ein:
        // 1. Gehe zu https://analytics.google.com/ und erstelle ein Konto
        // 2. Erstelle eine neue Property für "handpan.schule"
        // 3. Unter Datenstreams → Web → neuen Stream anlegen
        // 4. Kopiere die Mess-ID (Format: G-XXXXXXXXXX)
        // 5. Ersetze den Platzhalter unten durch deine echte ID
        // ══════════════════════════════════════════════════
        const GA_MEASUREMENT_ID = 'G-4W4KKCH7TR';

        function cookieConsent(choice) {
            // Normalisieren: 'accept' oder 'accepted' sind beide akzeptiert
            const accepted = (choice === 'accept' || choice === 'accepted');
            const value = accepted ? 'accepted' : 'declined';

            // Save choice in localStorage
            localStorage.setItem('cookie-consent', value);
            localStorage.setItem('cookie-consent-date', new Date().toISOString());

            // Hide banner
            document.getElementById('cookie-banner').classList.remove('visible');

            // Load tracking if accepted
            if (accepted) {
                loadGoogleAnalytics();
                if (typeof window.hpsLoadFbPixel === 'function') window.hpsLoadFbPixel();
            }
        }

        // Widerruf: gespeicherte Auswahl + GA-/Google-Ads-/Meta-Cookies löschen, Seite neu laden → Banner erscheint wieder
        function hpsResetCookieConsent() {
            try {
                localStorage.removeItem('cookie-consent');
                localStorage.removeItem('cookie-consent-date');
            } catch (e) {}
            const host = location.hostname;
            document.cookie.split(';').forEach(function(c) {
                const name = c.split('=')[0].trim();
                if (!/^(_fbp|_fbc|_ga|_ga_.+|_gid|_gcl_.+)$/.test(name)) return;
                ['', '; domain=' + host, '; domain=.' + host].forEach(function(domain) {
                    document.cookie = name + '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/' + domain;
                });
            });
            location.reload();
        }
        window.hpsResetCookieConsent = hpsResetCookieConsent;

        function loadGoogleAnalytics() {
            // Don't load if already loaded
            if (window.gaLoaded) return;
            window.gaLoaded = true;

            // Load gtag.js script
            const script = document.createElement('script');
            script.async = true;
            script.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_MEASUREMENT_ID;
            document.head.appendChild(script);

            // Initialize gtag
            window.dataLayer = window.dataLayer || [];
            function gtag(){ dataLayer.push(arguments); }
            window.gtag = gtag;
            gtag('js', new Date());
            gtag('config', GA_MEASUREMENT_ID, {
                anonymize_ip: true
            });
            // Seiten mit Google-Ads-Conversion (z. B. /von-anfang-an-handpan-spielen/) setzen window.hpsGadsId = 'AW-…'
            if (window.hpsGadsId) gtag('config', window.hpsGadsId);
        }

        // On page load: check for existing consent
        document.addEventListener('DOMContentLoaded', function() {
            const consent = localStorage.getItem('cookie-consent');

            if (!consent) {
                // No choice yet → show banner after short delay
                setTimeout(function() {
                    document.getElementById('cookie-banner').classList.add('visible');
                }, 800);
            } else if (consent === 'accept' || consent === 'accepted') {
                // Already accepted → load analytics + FB Pixel
                loadGoogleAnalytics();
                if (typeof window.hpsLoadFbPixel === 'function') window.hpsLoadFbPixel();
            }
            // If 'decline'/'declined' → do nothing, no tracking
        });

        // ============================================
        // KLANGPROFIL-HINWEIS (Pop-up, Zusatztexte T5, Regeln E10)
        // Frühestens nach 30 s oder halber Seite, höchstens einmal in 30 Tagen,
        // erst nach der Cookie-Wahl und bei geschlossenem Menü, nicht auf Klangprofil-, Rechts-, Kauf- und fremdsprachigen Seiten.
        // localStorage merkt sich nur den Zeitpunkt (technisch notwendig, kein Tracking).
        // ============================================
        (function() {
            var SCHLUESSEL = 'hps-klangprofil-hinweis';
            var PAUSE_MS = 30 * 24 * 60 * 60 * 1000;
            var NICHT_AUF = [
                '/klangprofil/', '/datenschutz/', '/impressum/', '/quiz/', '/links/', '/dabei-sein/', '/geschenk/', '/feuer/',
                '/von-anfang-an-handpan-spielen/', '/rhythmus-fundament/', '/handpan-path/', '/mitgliedschaft/', '/retreats/',
                '/en/', '/es/', '/fr/', '/pt/', '/zh/', '/ja/'
            ];
            var pfad = location.pathname.replace(/\/?$/, '/'); // „/klangprofil“ wie „/klangprofil/“
            for (var i = 0; i < NICHT_AUF.length; i++) {
                if (pfad.indexOf(NICHT_AUF[i]) === 0) return;
            }

            function lesen() {
                try { return Number(localStorage.getItem(SCHLUESSEL)) || 0; } catch (e) { return Date.now(); }
            }
            function merken() {
                try { localStorage.setItem(SCHLUESSEL, String(Date.now())); } catch (e) { /* ohne Speicher: nur diese Seite */ }
            }
            function cookieWahlGetroffen() {
                try { return !!localStorage.getItem('cookie-consent'); } catch (e) { return false; }
            }
            function menueOffen() {
                var menue = document.getElementById('nav-menu');
                return !!(menue && menue.classList.contains('active')) || !!document.querySelector('.has-dropdown.open');
            }
            if (Date.now() - lesen() < PAUSE_MS) return;

            var gezeigt = false;
            var zeitgeber = null;

            function zeigen() {
                if (gezeigt) return;
                // Nicht über dem Cookie-Banner und nicht über dem offenen Menü: erst danach, sonst später nochmal prüfen.
                if (!cookieWahlGetroffen() || menueOffen()) { clearTimeout(zeitgeber); zeitgeber = setTimeout(zeigen, 5000); return; }
                gezeigt = true;
                window.removeEventListener('scroll', beimScrollen);
                merken();

                var stil = document.createElement('style');
                stil.textContent =
                    '.hps-kp-popup{position:fixed;right:16px;bottom:16px;z-index:190;max-width:360px;width:calc(100% - 32px);box-sizing:border-box;' +
                    'background:rgba(10,14,20,0.97);border:1px solid rgba(212,165,116,0.35);padding:1.25rem 1.25rem 1rem;' +
                    'color:var(--color-text);font-family:var(--font-sans);box-shadow:0 12px 40px rgba(0,0,0,0.45);' +
                    'opacity:0;transform:translateY(12px);transition:opacity .4s ease,transform .4s ease}' +
                    '.hps-kp-popup.sichtbar{opacity:1;transform:none}' +
                    '.hps-kp-popup h2{font-family:var(--font-serif);font-size:1.15rem;line-height:1.3;margin:0 1.5rem .5rem 0;color:var(--color-text)}' +
                    '.hps-kp-popup p{font-size:.95rem;line-height:1.5;margin:0 0 1rem;color:var(--color-text-muted)}' +
                    '.hps-kp-popup .hps-kp-popup-los{display:block;text-align:center;padding:.8rem 1rem;border:1px solid var(--color-accent);' +
                    'color:var(--color-bg);background:var(--color-accent);text-decoration:none;font-family:var(--font-nav);font-size:.85rem;letter-spacing:.08em}' +
                    '.hps-kp-popup .hps-kp-popup-nein{display:block;margin:.6rem auto 0;background:none;border:0;color:var(--color-text-muted);' +
                    'font-family:var(--font-nav);font-size:.8rem;cursor:pointer;padding:.4rem .8rem;min-height:44px}' +
                    '.hps-kp-popup .hps-kp-popup-x{position:absolute;top:.4rem;right:.4rem;background:none;border:0;color:var(--color-text-muted);' +
                    'font-size:1.4rem;line-height:1;cursor:pointer;width:44px;height:44px}' +
                    '@media (prefers-reduced-motion:reduce){.hps-kp-popup{transition:none}}';
                document.head.appendChild(stil);

                var kasten = document.createElement('aside');
                kasten.className = 'hps-kp-popup';
                kasten.setAttribute('role', 'dialog');
                kasten.setAttribute('aria-labelledby', 'hps-kp-popup-titel');
                kasten.innerHTML =
                    '<button type="button" class="hps-kp-popup-x" aria-label="Schließen">×</button>' +
                    '<h2 id="hps-kp-popup-titel">Wo stehst du gerade mit der Handpan?</h2>' +
                    '<p>Dein Klangprofil zeigt dir in etwa fünf Minuten, was dich schon trägt und wohin es dich gerade zieht.</p>' +
                    '<a class="hps-kp-popup-los" href="/klangprofil/?utm_source=website&amp;utm_content=popup">Zu meinem Klangprofil</a>' +
                    '<button type="button" class="hps-kp-popup-nein">Nicht jetzt</button>';

                function schliessen() {
                    kasten.classList.remove('sichtbar');
                    document.removeEventListener('keydown', beiTaste);
                    setTimeout(function() { if (kasten.parentNode) kasten.parentNode.removeChild(kasten); }, 400);
                }
                function beiTaste(e) { if (e.key === 'Escape') schliessen(); }
                kasten.querySelector('.hps-kp-popup-x').addEventListener('click', schliessen);
                kasten.querySelector('.hps-kp-popup-nein').addEventListener('click', schliessen);
                document.addEventListener('keydown', beiTaste);

                document.body.appendChild(kasten);
                requestAnimationFrame(function() { requestAnimationFrame(function() { kasten.classList.add('sichtbar'); }); });
            }

            function beimScrollen() {
                var hoehe = document.documentElement.scrollHeight - window.innerHeight;
                if (hoehe > 0 && window.scrollY / hoehe >= 0.5) { clearTimeout(zeitgeber); zeigen(); }
            }

            document.addEventListener('DOMContentLoaded', function() {
                zeitgeber = setTimeout(zeigen, 30000);
                window.addEventListener('scroll', beimScrollen, { passive: true });
            });
        })();

