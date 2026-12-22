const topBar = document.querySelector(".top-bar");
const scrollGlow = document.querySelector(".scroll-glow");
const topSearch = document.querySelector("#top-search");
const socialSwitcher = document.querySelector(".social-switcher");

document.querySelectorAll(".search-shell input, .mobile-search-shell input").forEach(input => {
    const shell = input.closest(".search-shell, .mobile-search-shell");
    const clearButton = shell?.querySelector(".search-clear");

    const syncClearButton = () => {
        clearButton?.classList.toggle("is-visible", input.value.length > 0);
    };

    input.addEventListener("input", syncClearButton);
    clearButton?.addEventListener("mousedown", event => event.preventDefault());
    clearButton?.addEventListener("click", () => {
        input.value = "";
        input.dispatchEvent(new Event("input", { bubbles: true }));
        syncClearButton();
        input.focus();
    });

    syncClearButton();
});

if (socialSwitcher) {
    let showHuggingFace = false;
    const services = [
        { key: "github", url: "https://github.com/", label: "Open GitHub" },
        { key: "huggingface", url: "https://huggingface.co/", label: "Open Hugging Face" }
    ];

    const updateSocialSwitcher = () => {
        showHuggingFace = !showHuggingFace;
        socialSwitcher.classList.toggle("show-huggingface", showHuggingFace);
        const service = showHuggingFace ? services[1] : services[0];
        socialSwitcher.href = service.url;
        socialSwitcher.setAttribute("aria-label", service.label);
    };

    window.setInterval(updateSocialSwitcher, 5000);
}

topSearch?.addEventListener("input", () => {
    topSearch.closest(".search-shell")?.classList.toggle("is-typing", topSearch.value.length > 0);
});

topSearch?.addEventListener("blur", () => {
    topSearch.closest(".search-shell")?.classList.remove("is-typing");
});

document.querySelectorAll(".mobile-search-shell input").forEach(input => {
    const shell = input.closest(".mobile-search-shell");
    input.addEventListener("input", () => shell?.classList.toggle("is-typing", input.value.length > 0));
    input.addEventListener("blur", () => shell?.classList.remove("is-typing"));
});

const mobileMediaQuery = window.matchMedia("(max-width: 620px)");
const topBarElement = document.querySelector(".top-bar");
const brandElement = topBarElement?.querySelector(".brand");
const mobileExpandedMenu = topBarElement?.querySelector(".mobile-expanded-menu");
const mobileSocialSlot = topBarElement?.querySelector(".mobile-social-slot");
const socialSwitcherElement = document.querySelector(".top-actions .social-switcher");

if (topBarElement && brandElement && mobileExpandedMenu && mobileSocialSlot && socialSwitcherElement) {
    let mobileMenuLocked = false;
    let mobileCollapseTimer = 0;

    const syncMobileSocial = () => {
        const mobileSocial = mobileSocialSlot.querySelector(".social-switcher");
        if (!mobileSocial) return;
        mobileSocial.href = socialSwitcherElement.href;
        mobileSocial.classList.toggle("show-huggingface", socialSwitcherElement.classList.contains("show-huggingface"));
    };

    const cloneMobileSocial = () => {
        if (mobileSocialSlot.querySelector(".social-switcher")) return;
        const socialClone = socialSwitcherElement.cloneNode(true);
        socialClone.removeAttribute("aria-label");
        mobileSocialSlot.appendChild(socialClone);
        syncMobileSocial();
    };

    const setMobileMenuOpen = (open) => {
        topBarElement.classList.toggle("mobile-menu-open", open);
        mobileExpandedMenu.setAttribute("aria-hidden", String(!open));
        document.body.classList.toggle("mobile-topbar-open", open && mobileMediaQuery.matches);
    };

    const scheduleMobileCollapse = () => {
        window.clearTimeout(mobileCollapseTimer);
        if (!mobileMediaQuery.matches || mobileMenuLocked) return;
        mobileCollapseTimer = window.setTimeout(() => {
            if (!mobileMenuLocked && !topBarElement.matches(":hover")) {
                setMobileMenuOpen(false);
            }
        }, 5000);
    };

    cloneMobileSocial();
    window.setInterval(syncMobileSocial, 250);

    brandElement.addEventListener("mouseenter", () => {
        if (mobileMediaQuery.matches) setMobileMenuOpen(true);
    });

    brandElement.addEventListener("click", (event) => {
        if (!mobileMediaQuery.matches) return;
        event.preventDefault();
        mobileMenuLocked = !mobileMenuLocked;
        setMobileMenuOpen(mobileMenuLocked);
        if (!mobileMenuLocked) scheduleMobileCollapse();
    });

    mobileExpandedMenu.addEventListener("click", (event) => {
        if (!mobileMediaQuery.matches) return;
        if (event.target.closest(".mobile-search-shell")) return;

        const menuAction = event.target.closest("a, button");
        if (!menuAction) return;

        mobileMenuLocked = false;
        setMobileMenuOpen(false);
        window.clearTimeout(mobileCollapseTimer);
    });

    const mobileTopbarMask = document.querySelector(".mobile-topbar-mask");
    mobileTopbarMask?.addEventListener("click", () => {
        if (!mobileMediaQuery.matches) return;
        mobileMenuLocked = false;
        setMobileMenuOpen(false);
        window.clearTimeout(mobileCollapseTimer);
    });

    topBarElement.addEventListener("mouseleave", scheduleMobileCollapse);
    topBarElement.addEventListener("mouseenter", () => window.clearTimeout(mobileCollapseTimer));
}

const themeButton = document.querySelector(".theme-button");

const mobileThemeDock = document.querySelector(".mobile-theme-dock");
const mobileThemeTrigger = document.querySelector(".mobile-theme-trigger");
const mobileThemeMenu = document.querySelector(".mobile-theme-menu");

if (mobileThemeDock && mobileThemeTrigger && mobileThemeMenu) {
    mobileThemeTrigger.addEventListener("click", (event) => {
        event.stopPropagation();
        const open = mobileThemeDock.classList.toggle("is-open");
        mobileThemeTrigger.setAttribute("aria-expanded", String(open));
    });

    document.addEventListener("click", (event) => {
        if (!mobileThemeDock.contains(event.target)) {
            mobileThemeDock.classList.remove("is-open");
            mobileThemeTrigger.setAttribute("aria-expanded", "false");
        }
    });

    mobileThemeMenu.querySelectorAll("[data-mobile-theme-choice]").forEach(choice => {
        choice.addEventListener("click", () => {
            const themeChoice = choice.dataset.mobileThemeChoice;
            document.querySelector(`[data-theme-choice="${themeChoice}"]`)?.click();
            mobileThemeDock.classList.remove("is-open");
            mobileThemeTrigger.setAttribute("aria-expanded", "false");
        });
    });
}

if (themeButton) {
    const themeControl = themeButton.closest(".theme-control");
    const themeMenu = themeControl?.querySelector(".theme-menu");
    const themeChoices = [...(themeMenu?.querySelectorAll("[data-theme-choice]") || [])];
    const readCookie = (name) => {
        const match = document.cookie.split("; ").find(row => row.startsWith(`${name}=`));
        return match ? decodeURIComponent(match.slice(name.length + 1)) : null;
    };

    const getThemePreference = () => {
        const cookieTheme = readCookie("theme");
        if (cookieTheme === "light" || cookieTheme === "dark" || cookieTheme === "system") return cookieTheme;
        try {
            const storedTheme = localStorage.getItem("theme");
            if (storedTheme === "light" || storedTheme === "dark" || storedTheme === "system") return storedTheme;
        } catch (_) {}
        return "system";
    };

    const applyTheme = (theme) => {
        const lightTheme = theme === "light";
        document.documentElement.dataset.theme = theme;
        document.body.classList.toggle("light-theme", lightTheme);
        themeButton.classList.toggle("is-light-theme", lightTheme);
        themeButton.classList.toggle("is-dark-theme", !lightTheme);
        mobileThemeDock?.classList.toggle("is-light", lightTheme);
        mobileThemeDock?.classList.toggle("is-dark", !lightTheme);
        themeChoices.forEach(choice => {
            choice.classList.toggle("is-selected", choice.dataset.themeChoice === getThemePreference());
        });
        window.dispatchEvent(new Event("resize"));
    };

    const saveThemePreference = (preference) => {
        document.cookie = `theme=${encodeURIComponent(preference)}; Max-Age=31536000; Path=/; SameSite=Lax`;
        try {
            localStorage.setItem("theme", preference);
        } catch (_) {}
    };

    const systemThemeQuery = window.matchMedia("(prefers-color-scheme: light)");
    const systemTheme = () => systemThemeQuery.matches ? "light" : "dark";

    const applyCurrentPreference = () => {
        const preference = getThemePreference();
        applyTheme(preference === "system" ? systemTheme() : preference);
    };

    applyCurrentPreference();

    themeButton.addEventListener("click", (event) => {
        event.stopPropagation();
        if (window.matchMedia("(max-width: 620px)").matches) {
            const topBar = document.querySelector(".top-bar");
            const mobileMenu = topBar?.querySelector(".mobile-expanded-menu");
            const open = !topBar.classList.contains("mobile-menu-open");
            topBar.classList.toggle("mobile-menu-open", open);
            mobileMenu?.setAttribute("aria-hidden", String(!open));
            document.body.classList.toggle("mobile-topbar-open", open);
            themeButton.setAttribute("aria-expanded", String(open));
            return;
        }
        const open = themeControl.classList.toggle("is-open");
        themeButton.setAttribute("aria-expanded", String(open));
    });

    themeChoices.forEach(choice => {
        choice.addEventListener("click", () => {
            const preference = choice.dataset.themeChoice;
            saveThemePreference(preference);
            applyTheme(preference === "system" ? systemTheme() : preference);
            themeControl.classList.remove("is-open");
            themeButton.setAttribute("aria-expanded", "false");
        });
    });

    document.addEventListener("click", (event) => {
        if (!themeControl.contains(event.target)) {
            themeControl.classList.remove("is-open");
            themeButton.setAttribute("aria-expanded", "false");
        }
    });

    const followSystemTheme = (event) => {
        if (getThemePreference() === "system") applyTheme(event.matches ? "light" : "dark");
    };

    if (typeof systemThemeQuery.addEventListener === "function") {
        systemThemeQuery.addEventListener("change", followSystemTheme);
    } else {
        systemThemeQuery.addListener(followSystemTheme);
    }
}

const updateScrollGlow = (scrollY) => {
    if (scrollGlow) {
        scrollGlow.classList.toggle("is-visible", scrollY > 24);
    }
};

if (topBar) {
    topBar.classList.remove("is-partial");
    topBar.classList.add("is-at-top");
    window.addEventListener("scroll", () => {
        topBar.classList.remove("is-partial");
        topBar.classList.add("is-at-top");
        updateScrollGlow(window.scrollY);
    }, { passive: true });
}

updateScrollGlow(window.scrollY);

const modelSwitch = document.querySelector(".switch");

if (modelSwitch) {
    const switchButtons = [...modelSwitch.querySelectorAll(".switch-button")];
    const modelCards = [...document.querySelectorAll(".model-card")];

    const positionSwitch = (button) => {
        const switchRect = modelSwitch.getBoundingClientRect();
        const buttonRect = button.getBoundingClientRect();
        modelSwitch.style.setProperty("--slide-width", `${buttonRect.width}px`);
        modelSwitch.style.setProperty("--slide-x", `${buttonRect.left - switchRect.left - 5}px`);
    };

    const selectCategory = (button) => {
        switchButtons.forEach(item => {
            const active = item === button;
            item.classList.toggle("active", active);
            item.setAttribute("aria-selected", String(active));
        });

        const category = button.dataset.category;
        modelCards.forEach(card => {
            card.hidden = card.dataset.category !== category;
        });
        positionSwitch(button);
    };

    switchButtons.forEach(button => {
        button.addEventListener("click", () => selectCategory(button));
    });

    window.addEventListener("resize", () => {
        positionSwitch(modelSwitch.querySelector(".switch-button.active"));
    });

    requestAnimationFrame(() => selectCategory(modelSwitch.querySelector(".switch-button.active")));
}

const pageScrollbar = document.querySelector(".page-scrollbar");
const pageScrollbarThumb = document.querySelector(".page-scrollbar-thumb");
const rightEdgeProbe = document.querySelector(".right-edge-probe");

if (pageScrollbar && pageScrollbarThumb) {
    let dragging = false;
    let dragOffset = 0;
    let hideTimer = 0;

    const showScrollbar = () => {
        window.clearTimeout(hideTimer);
        pageScrollbar.classList.add("is-visible");
    };

    const scheduleScrollbarHide = (delay = 700) => {
        if (dragging) return;
        window.clearTimeout(hideTimer);
        hideTimer = window.setTimeout(() => {
            if (!dragging && !pageScrollbar.matches(":hover") && !rightEdgeProbe?.matches(":hover")) {
                pageScrollbar.classList.remove("is-visible");
            }
        }, delay);
    };

    window.addEventListener("mousemove", (event) => {
        if (event.clientX >= window.innerWidth - 24) {
            showScrollbar();
        } else if (!pageScrollbar.matches(":hover")) {
            scheduleScrollbarHide();
        }
    }, { passive: true });

    rightEdgeProbe?.addEventListener("mouseenter", showScrollbar);
    rightEdgeProbe?.addEventListener("mouseleave", () => scheduleScrollbarHide());
    pageScrollbar.addEventListener("mouseenter", showScrollbar);
    pageScrollbar.addEventListener("mouseleave", () => scheduleScrollbarHide());

    const updateScrollbar = () => {
        const scrollableHeight = document.documentElement.scrollHeight - window.innerHeight;
        const trackHeight = pageScrollbar.clientHeight;

        if (scrollableHeight <= 0) {
            pageScrollbar.style.display = "none";
            return;
        }

        pageScrollbar.style.display = "";
        const thumbHeight = Math.max(28, trackHeight * window.innerHeight / document.documentElement.scrollHeight);
        const availableTravel = trackHeight - thumbHeight;
        const thumbTop = scrollableHeight > 0 ? (window.scrollY / scrollableHeight) * availableTravel : 0;

        pageScrollbarThumb.style.height = `${thumbHeight}px`;
        pageScrollbarThumb.style.transform = `translateY(${thumbTop}px)`;

        const thumbRect = pageScrollbarThumb.getBoundingClientRect();
        const lightTheme = document.body.classList.contains("light-theme");
        const targetSection = document.querySelector(lightTheme ? ".hero-image" : ".content");
        const targetRect = targetSection?.getBoundingClientRect();
        let targetOverlap = 0;

        if (targetRect) {
            const overlapTop = Math.max(thumbRect.top, targetRect.top);
            const overlapBottom = Math.min(thumbRect.bottom, targetRect.bottom);
            targetOverlap = Math.max(0, overlapBottom - overlapTop);
        }

        const shouldUseLightThumb = targetOverlap / thumbRect.height > 0.5;
        pageScrollbarThumb.classList.toggle("is-on-dark", shouldUseLightThumb);
    };

    window.addEventListener("scroll", updateScrollbar, { passive: true });
    window.addEventListener("resize", updateScrollbar);
    window.addEventListener("load", updateScrollbar);

    pageScrollbarThumb.addEventListener("pointerdown", (event) => {
        dragging = true;
        showScrollbar();
        dragOffset = event.clientY - pageScrollbarThumb.getBoundingClientRect().top;
        pageScrollbarThumb.setPointerCapture(event.pointerId);
    });

    pageScrollbarThumb.addEventListener("pointermove", (event) => {
        if (!dragging) return;

        const trackRect = pageScrollbar.getBoundingClientRect();
        const thumbHeight = pageScrollbarThumb.getBoundingClientRect().height;
        const y = event.clientY - trackRect.top - dragOffset;
        const availableTravel = pageScrollbar.clientHeight - thumbHeight;
        const ratio = Math.max(0, Math.min(1, y / availableTravel));
        window.scrollTo(0, ratio * (document.documentElement.scrollHeight - window.innerHeight));
    });

    const stopDragging = () => {
        dragging = false;
        scheduleScrollbarHide();
    };

    pageScrollbarThumb.addEventListener("pointerup", stopDragging);
    pageScrollbarThumb.addEventListener("pointercancel", stopDragging);

    updateScrollbar();
}

const typedText = document.querySelector("#typed-text");

if (typedText) {
    const phrases = [
        "The simplest but most powerful AI model zoo.",
        "Small models. Extraordinary possibilities.",
        "Discover AI models without the complexity.",
        "One place to explore, compare, and create."
    ];
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (reduceMotion) {
        typedText.textContent = phrases[0];
    } else {
        let phraseIndex = 0;
        let characterIndex = 0;
        let deleting = false;

        const wait = (milliseconds) => new Promise(resolve => window.setTimeout(resolve, milliseconds));

        const typeLoop = async () => {
            const phrase = phrases[phraseIndex];

            if (!deleting) {
                characterIndex += 1;
                typedText.textContent = phrase.slice(0, characterIndex);

                if (characterIndex === phrase.length) {
                    deleting = true;
                    await wait(1700);
                } else {
                    await wait(48);
                }
            } else {
                characterIndex -= 1;
                typedText.textContent = phrase.slice(0, characterIndex);

                if (characterIndex === 0) {
                    deleting = false;
                    phraseIndex = (phraseIndex + 1) % phrases.length;
                    await wait(320);
                } else {
                    await wait(28);
                }
            }

            window.requestAnimationFrame(typeLoop);
        };

        typeLoop();
    }
}