/* Scrollytelling für die zweite Grafik */
(() => {
    function setupDevelopmentScrollytelling() {
        const section = document.getElementById("ten-year-development");
        const intro = section?.querySelector(".development-intro");
        const buttons = Array.from(
            section?.querySelectorAll(".development-cluster-button") ?? []
        );

        if (!intro || !buttons.length ||
            section.classList.contains("voices-scroll-ready")) {
            return;
        }

        // Der vorhandene Text bleibt während der Kategorienwechsel derselbe.
        const explanation = document.createElement("div");
        explanation.className = "voices-scroll-explanation";
        explanation.append(...intro.childNodes);

        // Die unsichtbaren Schritte bestimmen, wann die Kategorie wechselt.
        const track = document.createElement("div");
        track.className = "voices-scroll-steps";
        track.setAttribute("aria-hidden", "true");

        const steps = buttons.map(() => {
            const step = document.createElement("div");
            step.className = "voices-scroll-step";
            track.appendChild(step);
            return step;
        });

        intro.append(explanation, track);
        section.classList.add("voices-scroll-ready");

        let activeIndex = 0;
        let framePending = false;
        let selectingFromScroll = false;

        const triggerPosition = () => window.innerHeight * 0.77;

        function updateFromScroll() {
            framePending = false;

            const trigger = triggerPosition();
            let index = 0;

            for (let next = 1; next < steps.length; next++) {
                if (steps[next].getBoundingClientRect().top > trigger) {
                    break;
                }

                index = next;
            }

            if (index === activeIndex) {
                return;
            }

            activeIndex = index;
            selectingFromScroll = true;

            // Der vorhandene Klick-Handler zeichnet die passende Kategorie.
            try {
                buttons[index].click();
            } finally {
                selectingFromScroll = false;
            }
        }

        function scheduleUpdate() {
            if (framePending) {
                return;
            }

            framePending = true;
            window.requestAnimationFrame(updateFromScroll);
        }

        buttons.forEach((button, index) => {
            button.addEventListener("click", () => {
                if (selectingFromScroll) {
                    return;
                }

                activeIndex = index;
                const stepTop = steps[index].getBoundingClientRect().top;

                window.scrollTo({
                    top: window.scrollY + stepTop - triggerPosition() + 8,
                    behavior: "instant"
                });
            });
        });

        window.addEventListener("scroll", scheduleUpdate, { passive: true });
        window.addEventListener("resize", scheduleUpdate);
        window.addEventListener("load", scheduleUpdate, { once: true });

        scheduleUpdate();
    }

    if (document.readyState === "loading") {
        document.addEventListener(
            "DOMContentLoaded",
            setupDevelopmentScrollytelling,
            { once: true }
        );
    } else {
        setupDevelopmentScrollytelling();
    }
})();