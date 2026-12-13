(function () {
  "use strict";

  const data = window.PORTFOLIO_DATA;
  if (!data) return;

  const $ = (sel) => document.querySelector(sel);
  const el = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  };

  /* ---------------------------
   * Helper: Custom SplitText into Words & Chars
   * --------------------------- */
  function splitTextToChars(element, useMask = true) {
    if (!element) return [];
    const raw = element.textContent.trim();
    element.textContent = "";
    const chars = [];

    raw.split(/(\s+)/).forEach((token) => {
      if (!token) return;
      if (/^\s+$/.test(token)) {
        element.appendChild(document.createTextNode(" "));
        return;
      }

      const wordSpan = el("span", "split-word");
      Array.from(token).forEach((ch) => {
        const charSpan = el("span", "split-char", ch);
        if (useMask) {
          const mask = el("span", "split-char-mask");
          mask.appendChild(charSpan);
          wordSpan.appendChild(mask);
        } else {
          wordSpan.appendChild(charSpan);
        }
        chars.push(charSpan);
      });
      element.appendChild(wordSpan);
    });

    return chars;
  }

  /* ---------------------------
   * Helper: Rolling Odometer Counter DOM
   * --------------------------- */
  function buildOdometer(container, valueStr) {
    container.innerHTML = "";
    const tracks = [];

    Array.from(String(valueStr)).forEach((ch) => {
      if (/\d/.test(ch)) {
        const targetDigit = Number(ch);
        const col = el("span", "odo-digit-col");
        const track = el("span", "odo-digit-track");

        // Build digit stack ending on targetDigit at top (or rolling upward to 0)
        // We place targetDigit at index 0, followed by descending loop digits so
        // animating translateY(-88% -> 0%) rolls cleanly onto targetDigit!
        const seq = [targetDigit];
        for (let i = 1; i <= 8; i++) {
          seq.push((targetDigit + 10 - i) % 10);
        }
        seq.forEach((d) => track.appendChild(el("span", "", String(d))));

        col.appendChild(track);
        container.appendChild(col);
        tracks.push(track);
      } else {
        container.appendChild(el("span", "odo-suffix", ch));
      }
    });

    return tracks;
  }

  /* ---------------------------
   * Helper: Staggered Split Section Header
   * --------------------------- */
  function renderSplitHeader(container, cfg) {
    container.innerHTML = "";

    const top = el("div", "split-header-top");
    const pill = el("div", "section-pill");
    pill.appendChild(el("span", "sparkle", "✦"));
    pill.appendChild(el("span", "", cfg.pill));
    top.appendChild(pill);
    top.appendChild(el("h2", "split-h2", cfg.headingLine1));

    const bottom = el("div", "split-header-bottom");
    const thumbWrap = el("div", "header-thumb");
    const img = el("img");
    img.src = cfg.thumbImage;
    img.alt = "";
    thumbWrap.appendChild(img);

    bottom.appendChild(thumbWrap);
    bottom.appendChild(el("h2", "split-h2", cfg.headingLine2));
    bottom.appendChild(el("p", "split-desc", cfg.description));

    container.appendChild(top);
    container.appendChild(bottom);
  }

  /* ---------------------------
   * 1. Meta, Demo Notice & Hero
   * --------------------------- */
  let heroOdoTracks = [];

  function hydrateHeroAndMeta() {
    document.title = `${data.meta.fullName} — Portfolio & Experience`;
    if ($("#brandName")) $("#brandName").textContent = data.meta.brandName;
    $("#footerWordmark").textContent = data.meta.footerWordmark;

    if (data.meta.isDemoMode) {
      $("#demoBannerText").textContent = data.meta.demoBannerText;
      $("#demoBar").hidden = false;
      $("#dismissDemoBtn").addEventListener("click", () => {
        $("#demoBar").hidden = true;
      });
    }

    $("#heroGreeting").textContent = data.hero.greeting;
    $("#heroTagline").textContent = data.hero.tagline;
    heroOdoTracks = buildOdometer($("#heroOdometer"), data.hero.yearsCount);
    $("#heroYearsLabel").textContent = data.hero.yearsLabel;

    const ctaEl = $("#heroCtaLabel");
    ctaEl.textContent = data.hero.ctaLabel;
    ctaEl.setAttribute("data-text", data.hero.ctaLabel);

    $("#heroPortrait").src = data.meta.portraitSrc;
    $("#heroWorkImg").src = data.hero.showcaseImage;
    $("#heroWorkTitle").textContent = data.hero.showcaseTitle;
    $("#heroWorkTitle").setAttribute("data-text", data.hero.showcaseTitle);
    $("#heroBioCard").textContent = data.hero.bioCard;
    $("#heroWatermark").textContent = data.meta.watermarkTitle;
  }

  /* ---------------------------
   * 2. Marquee
   * --------------------------- */
  function hydrateMarquee() {
    const track = $("#marqueeTrack");
    track.innerHTML = "";
    const items = [...data.marqueeItems, ...data.marqueeItems, ...data.marqueeItems];
    items.forEach((label) => {
      const pill = el("div", "marquee-pill");
      pill.appendChild(el("span", "marquee-dot"));
      pill.appendChild(el("span", "", label));
      track.appendChild(pill);
    });
  }

  /* ---------------------------
   * 3. Why Choose Me
   * --------------------------- */
  function hydrateWhyChoose() {
    renderSplitHeader($("#whyHeader"), data.whyChoose);
    const grid = $("#whyGrid");
    grid.innerHTML = "";

    data.whyChoose.cards.forEach((item) => {
      const card = el("article", "why-card");
      card.appendChild(el("span", "num-badge", item.num));
      card.appendChild(el("h3", "", item.title));
      card.appendChild(el("p", "", item.text));
      grid.appendChild(card);
    });
  }

  /* ---------------------------
   * 4. Experience & Services Interactive Tabs
   * --------------------------- */
  let activeServiceIdx = 0;

  function hydrateServices() {
    renderSplitHeader($("#servicesHeader"), data.experienceServices);
    $("#servicePreviewImg").src = data.experienceServices.previewImage;
    renderServiceTabs();
    renderServiceDetail();
  }

  function renderServiceTabs() {
    const list = $("#servicesTabs");
    list.innerHTML = "";

    data.experienceServices.items.forEach((item, idx) => {
      const btn = el("button", `service-tab ${idx === activeServiceIdx ? "active" : ""}`);
      btn.type = "button";
      btn.setAttribute("role", "tab");
      btn.setAttribute("aria-selected", String(idx === activeServiceIdx));

      const left = el("span", "service-tab-left");
      left.appendChild(el("span", "service-tab-num", item.num));
      left.appendChild(el("span", "service-tab-title", item.title));

      const plus = el("span", "service-tab-plus", idx === activeServiceIdx ? "−" : "+");
      btn.appendChild(left);
      btn.appendChild(plus);

      btn.addEventListener("click", () => {
        activeServiceIdx = idx;
        renderServiceTabs();
        renderServiceDetail(true);
      });

      list.appendChild(btn);
    });
  }

  function renderServiceDetail(animateSwap = false) {
    const active = data.experienceServices.items[activeServiceIdx];
    $("#serviceMeta").textContent = active.meta;
    $("#serviceSummary").textContent = active.summary;

    const ul = $("#serviceIncludes");
    ul.innerHTML = "";
    active.includes.forEach((point) => ul.appendChild(el("li", "", point)));

    if (animateSwap && window.gsap) {
      window.gsap.fromTo(
        ".service-detail-panel",
        { y: 12, opacity: 0.5 },
        { y: 0, opacity: 1, duration: 0.35, ease: "power2.out" }
      );
    }
  }

  /* ---------------------------
   * 5. Work Process
   * --------------------------- */
  function hydrateProcess() {
    renderSplitHeader($("#processHeader"), data.process);
    $("#processCenterImg").src = data.meta.portraitSrc;
    $("#processCenterName").textContent = data.hero.greeting;
    $("#processCenterBadge").textContent = data.process.centerBadge;

    const grid = $("#processGrid");
    grid.innerHTML = "";
    data.process.steps.forEach((step) => {
      const card = el("article", "process-card anim-flip-card");
      card.appendChild(el("span", "num-badge", step.num));
      card.appendChild(el("h3", "", step.title));
      card.appendChild(el("p", "", step.text));
      grid.appendChild(card);
    });
  }

  /* ---------------------------
   * 6. About Me
   * --------------------------- */
  let aboutOdoTracks = [];

  function hydrateAbout() {
    renderSplitHeader($("#aboutHeader"), data.about);
    $("#aboutPortraitImg").src = data.meta.portraitSrc;
    $("#aboutLeadWhite").textContent = data.about.leadWhite + " ";
    $("#aboutLeadMuted").textContent = data.about.leadMuted;

    const pWrap = $("#aboutParagraphs");
    pWrap.innerHTML = "";
    data.about.paragraphs.forEach((text) => pWrap.appendChild(el("p", "about-scrub-p", text)));

    const statsBar = $("#aboutStatsBar");
    statsBar.innerHTML = "";
    aboutOdoTracks = [];
    data.about.stats.forEach((s) => {
      const stat = el("div", "about-stat");
      const odo = el("div", "odometer-value");
      aboutOdoTracks.push(...buildOdometer(odo, s.value));
      stat.appendChild(odo);
      stat.appendChild(el("span", "about-stat-label", s.label));
      statsBar.appendChild(stat);
    });
  }

  /* ---------------------------
   * 7. Projects (#Project) & Case Study Modal
   * --------------------------- */
  function hydrateProjects() {
    renderSplitHeader($("#projectsHeader"), data.projects);
    const grid = $("#projectGrid");
    grid.innerHTML = "";

    data.projects.items.forEach((project) => {
      const card = el("article", "project-card");
      card.tabIndex = 0;
      card.setAttribute("role", "button");
      card.setAttribute("aria-label", `Open case study for ${project.title}`);

      const frame = el("div", "project-frame");
      const inner = el("div", "project-frame-inner");
      const img = el("img");
      img.src = project.image;
      img.alt = project.title;
      inner.appendChild(img);
      frame.appendChild(inner);

      const bar = el("div", "project-footer-bar");
      bar.appendChild(el("h3", "", project.title));
      bar.appendChild(el("span", "project-arrow-btn", "↳"));

      card.appendChild(frame);
      card.appendChild(bar);

      card.addEventListener("click", () => openProjectModal(project));
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openProjectModal(project);
        }
      });

      // Subtle 3D tilt hover
      if (window.matchMedia("(pointer: fine)").matches) {
        card.addEventListener("pointermove", (e) => {
          const rect = card.getBoundingClientRect();
          const x = (e.clientX - rect.left) / rect.width - 0.5;
          const y = (e.clientY - rect.top) / rect.height - 0.5;
          card.style.transform = `perspective(950px) rotateY(${x * 5}deg) rotateX(${-y * 5}deg) translateY(-4px)`;
        });
        card.addEventListener("pointerleave", () => {
          card.style.transform = "";
        });
      }

      grid.appendChild(card);
    });
  }

  function openProjectModal(project) {
    $("#modalImage").src = project.image;
    $("#modalImage").alt = project.title;
    $("#modalCategory").textContent = `✦ ${project.category}`;
    $("#modalYear").textContent = project.year;
    $("#modalImpact").textContent = project.impact;
    $("#modalTitle").textContent = project.title;
    $("#modalOverview").textContent = project.overview;

    const list = $("#modalOutcomes");
    list.innerHTML = "";
    project.outcomes.forEach((o) => list.appendChild(el("li", "", o)));

    const stack = $("#modalStack");
    stack.innerHTML = "";
    project.stack.forEach((tag) => stack.appendChild(el("span", "stack-pill", tag)));

    const linksWrap = $("#modalLinks");
    linksWrap.innerHTML = "";
    if (project.liveLinks?.length) {
      project.liveLinks.forEach((linkObj) => {
        const a = el("a", "modal-live-btn", linkObj.label);
        a.href = linkObj.url;
        a.target = "_blank";
        a.rel = "noopener noreferrer";
        linksWrap.appendChild(a);
      });
    }

    $("#projectModal").hidden = false;
    document.body.style.overflow = "hidden";
  }

  function closeProjectModal() {
    $("#projectModal").hidden = true;
    document.body.style.overflow = "";
  }

  /* ---------------------------
   * 8. Credentials, Skills & References Bento
   * --------------------------- */
  function hydrateCredentials() {
    renderSplitHeader($("#credentialsHeader"), data.credentials);
    const bento = $("#credentialsBento");
    bento.innerHTML = "";

    data.credentials.cards.forEach((item) => {
      const card = el("article", `t-card ${item.slot}`);
      const top = el("div");
      top.appendChild(el("span", "cred-badge", item.badge));
      top.appendChild(el("h3", "cred-title", item.title));
      top.appendChild(el("p", "t-quote", item.body));

      const author = el("div", "t-author");
      author.appendChild(el("div", "t-avatar", item.initials));
      const meta = el("div");
      meta.appendChild(el("strong", "", item.tag));
      meta.appendChild(el("span", "", item.sub));
      author.appendChild(meta);

      card.appendChild(top);
      card.appendChild(author);
      bento.appendChild(card);
    });
  }

  /* ---------------------------
   * 9. FAQ Accordion
   * --------------------------- */
  function hydrateFaq() {
    $("#faqPill").textContent = data.faq.pill;
    $("#faqLine1").textContent = data.faq.headingLine1;
    $("#faqLine2").textContent = data.faq.headingLine2;
    $("#faqDesc").textContent = data.faq.description;

    const list = $("#faqList");
    list.innerHTML = "";

    data.faq.items.forEach((item, idx) => {
      const box = el("div", "faq-item");
      const btn = el("button", "faq-trigger");
      btn.type = "button";
      btn.setAttribute("aria-expanded", idx === 0 ? "true" : "false");

      const left = el("span", "faq-trigger-left");
      left.appendChild(el("span", "faq-badge", idx === 0 ? "↴" : "↳"));
      left.appendChild(el("span", "", item.q));

      const plus = el("span", "faq-plus", idx === 0 ? "−" : "+");
      btn.appendChild(left);
      btn.appendChild(plus);

      const ans = el("div", "faq-answer", item.a);
      ans.hidden = idx !== 0;

      btn.addEventListener("click", () => {
        const isOpen = !ans.hidden;
        ans.hidden = isOpen;
        btn.setAttribute("aria-expanded", String(!isOpen));
        plus.textContent = isOpen ? "+" : "−";
        left.querySelector(".faq-badge").textContent = isOpen ? "↳" : "↴";
      });

      box.appendChild(btn);
      box.appendChild(ans);
      list.appendChild(box);
    });
  }

  /* ---------------------------
   * 10. Contact & Footer
   * --------------------------- */
  function hydrateContactAndFooter() {
    renderSplitHeader($("#contactHeader"), data.contact);
    $("#contactVisualImg").src = data.meta.portraitSrc;
    $("#contactLocation").textContent = data.meta.location;

    const interests = $("#interestGrid");
    interests.innerHTML = "";
    data.contact.interests.forEach((label) => {
      const pill = el("button", "interest-pill");
      pill.type = "button";
      pill.appendChild(el("span", "interest-check", ""));
      pill.appendChild(el("span", "", label));
      pill.addEventListener("click", () => {
        pill.classList.toggle("selected");
        pill.querySelector(".interest-check").textContent = pill.classList.contains("selected") ? "✓" : "";
      });
      interests.appendChild(pill);
    });

    $("#copyEmailBtn").addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(data.meta.email);
        showToast(`Copied ${data.meta.email}`);
      } catch {
        showToast(data.meta.email);
      }
    });

    async function sendEmailPayload(payload) {
      const endpoint = `https://formsubmit.co/ajax/${encodeURIComponent(data.meta.email)}`;
      const res = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json"
        },
        body: JSON.stringify(payload)
      });
      const result = await res.json().catch(() => ({}));
      if (!res.ok || result.success === false || result.success === "false") {
        throw new Error(result.message || "Delivery failed");
      }
      return result;
    }

    $("#contactForm").addEventListener("submit", async (e) => {
      e.preventDefault();
      if ($("#contactHoney")?.value) return;

      const name = $("#contactName").value.trim();
      const email = $("#contactEmail").value.trim();
      const phone = $("#contactPhone").value.trim();
      const message = $("#contactMessage").value.trim();
      const selectedInterests = Array.from(document.querySelectorAll(".interest-pill.selected"))
        .map((pill) => pill.querySelector("span:last-child")?.textContent?.trim())
        .filter(Boolean);

      const submitBtn = $("#contactSubmitBtn");
      const statusEl = $("#formStatus");
      statusEl.classList.remove("error");
      statusEl.textContent = "Sending your message...";
      submitBtn.disabled = true;
      submitBtn.textContent = "Sending...";

      try {
        await sendEmailPayload({
          name,
          email,
          phone: phone || "Not provided",
          scope: selectedInterests.length ? selectedInterests.join(", ") : "General Inquiry",
          message,
          _replyto: email,
          _subject: `New Portfolio Message from ${name}`,
          _template: "table",
          _captcha: "false"
        });

        statusEl.textContent = `Thanks${name ? `, ${name}` : ""}! Your message has been sent to ${data.meta.email}.`;
        e.target.reset();
        document.querySelectorAll(".interest-pill.selected").forEach((p) => {
          p.classList.remove("selected");
          p.querySelector(".interest-check").textContent = "";
        });
        showToast("Message sent successfully");
      } catch {
        statusEl.classList.add("error");
        statusEl.textContent = `Could not send automatically right now. Please email ${data.meta.email} directly.`;
        showToast("Please try again or email directly");
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = "Send Message";
      }
    });

    // Footer
    $("#footerAvatar").src = data.meta.portraitSrc;
    $("#footerAuthorTag").textContent = `Hey, I’m ${data.meta.fullName}`;
    $("#footerHeadline").textContent = data.footer.bioHeadline;
    $("#newsletterEmail").placeholder = data.footer.newsletterPlaceholder;
    $("#footerEmailLink").textContent = data.meta.email;
    $("#footerPhone").textContent = data.meta.phone;
    $("#footerLocation").textContent = data.meta.location;
    $("#footerCopyright").textContent = data.footer.copyright;

    const socialUl = $("#footerSocialList");
    const circleWrap = $("#footerSocialCircles");
    socialUl.innerHTML = "";
    circleWrap.innerHTML = "";

    data.footer.socials.forEach((s) => {
      const isExternal = s.url.startsWith("http") || s.url.startsWith("mailto:");
      const li = el("li");
      const a = el("a", "footer-link", s.label);
      a.href = s.url;
      if (isExternal) {
        a.target = "_blank";
        a.rel = "noopener noreferrer";
      }
      li.appendChild(a);
      socialUl.appendChild(li);

      const circle = el("a", "social-circle", s.short);
      circle.href = s.url;
      if (isExternal) {
        circle.target = "_blank";
        circle.rel = "noopener noreferrer";
      }
      circle.setAttribute("aria-label", s.label);
      circleWrap.appendChild(circle);
    });

    $("#newsletterForm").addEventListener("submit", async (e) => {
      e.preventDefault();
      const subscriberEmail = $("#newsletterEmail").value.trim();
      const btn = e.target.querySelector("button[type='submit']");
      if (btn) btn.disabled = true;
      try {
        await sendEmailPayload({
          email: subscriberEmail,
          message: `New visitor update/contact request from ${subscriberEmail}`,
          _replyto: subscriberEmail,
          _subject: `Portfolio Update Request from ${subscriberEmail}`,
          _template: "table",
          _captcha: "false"
        });
        e.target.reset();
        showToast("Subscribed! Arif has been notified.");
      } catch {
        showToast(`Could not send — email ${data.meta.email}`);
      } finally {
        if (btn) btn.disabled = false;
      }
    });
  }

  /* ---------------------------
   * 11. Menu Drawer, Navbar Scroll & Modal
   * --------------------------- */
  function initMenuAndModal() {
    const btn = $("#menuToggleBtn");
    const menu = $("#navMenu");
    const navbar = $("#siteNavbar");

    window.addEventListener("scroll", () => {
      navbar.classList.toggle("scrolled", window.scrollY > 40);
    });

    btn.addEventListener("click", () => {
      const isHidden = menu.hidden;
      menu.hidden = !isHidden;
      btn.setAttribute("aria-expanded", String(isHidden));
    });

    menu.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        menu.hidden = true;
        btn.setAttribute("aria-expanded", "false");
      });
    });

    $("#closeModalBtn").addEventListener("click", closeProjectModal);
    $("#projectModal").addEventListener("click", (e) => {
      if (e.target.id === "projectModal") closeProjectModal();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        if (!$("#projectModal").hidden) closeProjectModal();
        if (!menu.hidden) {
          menu.hidden = true;
          btn.setAttribute("aria-expanded", "false");
        }
      }
    });
  }

  /* ---------------------------
   * 12. NexUI GSAP + ScrollTrigger Motion Engine
   * --------------------------- */
  function initNexUiAnimations() {
    const gsap = window.gsap;
    const ScrollTrigger = window.ScrollTrigger;
    if (!gsap || !ScrollTrigger) return;

    gsap.registerPlugin(ScrollTrigger);

    // 1. Hero Watermark SplitText Center-Out Reveal
    const watermarkChars = splitTextToChars($("#heroWatermark"), true);
    gsap.fromTo(
      watermarkChars,
      { yPercent: 105 },
      {
        yPercent: 0,
        duration: 0.75,
        delay: 0.25,
        stagger: { each: 0.045, from: "center" },
        ease: "power3.out"
      }
    );

    // 2. Hero Entrance Items + Portrait + Pulsing Corner Shape
    gsap.from(".anim-hero-left", { x: -48, opacity: 0, duration: 0.8, ease: "power3.out" });
    gsap.from(".anim-hero-up", {
      y: 36,
      opacity: 0,
      duration: 0.85,
      stagger: 0.14,
      delay: 0.15,
      ease: "power3.out"
    });
    gsap.from(".anim-hero-right", {
      y: 28,
      opacity: 0,
      duration: 0.85,
      stagger: 0.16,
      delay: 0.22,
      ease: "power3.out"
    });
    gsap.from(".anim-hero-portrait", {
      y: 40,
      opacity: 0,
      duration: 1.0,
      delay: 0.1,
      ease: "power3.out"
    });
    gsap.to(".hero-left-bottom", {
      opacity: 0.32,
      duration: 1.8,
      repeat: -1,
      yoyo: true,
      ease: "sine.inOut"
    });

    // 3. Hero Rolling Odometer Counter
    if (heroOdoTracks.length) {
      gsap.fromTo(
        heroOdoTracks,
        { yPercent: -88 },
        { yPercent: 0, duration: 2.0, delay: 0.35, stagger: 0.12, ease: "power4.out" }
      );
    }

    // 4. Section Headings SplitText 3D Char Reveal
    document.querySelectorAll(".split-h2, .anim-faq-heading").forEach((heading) => {
      const chars = splitTextToChars(heading, false);
      gsap.fromTo(
        chars,
        { yPercent: 35, rotationY: 90, opacity: 0 },
        {
          yPercent: 0,
          rotationY: 0,
          opacity: 1,
          duration: 0.5,
          stagger: 0.025,
          ease: "power2.out",
          scrollTrigger: {
            trigger: heading,
            start: "top 88%",
            once: true
          }
        }
      );
    });

    // 5. Why Choose Us — Sticky 3D Card Scroll Flip (Desktop)
    const mm = gsap.matchMedia();
    mm.add("(min-width: 1025px)", () => {
      const cards = gsap.utils.toArray(".why-card");
      if (cards.length === 4) {
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: "#whyScrollStage",
            start: "top 18%",
            end: "bottom 85%",
            scrub: 0.9
          }
        });

        cards.forEach((card, i) => {
          tl.fromTo(
            card,
            { yPercent: 55 + i * 25, rotateY: -180, opacity: 0 },
            { yPercent: 0, rotateY: 0, opacity: 1, duration: 1, ease: "power2.out" },
            i * 0.75
          );
        });
      }
    });

    mm.add("(max-width: 1024px)", () => {
      gsap.from(".why-card", {
        y: 35,
        opacity: 0,
        duration: 0.65,
        stagger: 0.12,
        scrollTrigger: { trigger: "#whyGrid", start: "top 85%", once: true }
      });
    });

    // 6. Services Tabs Staggered Entrance
    gsap.from(".service-tab", {
      x: -24,
      opacity: 0,
      duration: 0.55,
      stagger: 0.08,
      ease: "power2.out",
      scrollTrigger: { trigger: "#servicesTabs", start: "top 84%", once: true }
    });

    // 7. Work Process 3D Flip-In + SVG Line Draw
    gsap.from(".anim-flip-card", {
      rotateY: -75,
      y: 28,
      opacity: 0,
      duration: 0.85,
      stagger: 0.14,
      ease: "power3.out",
      scrollTrigger: { trigger: ".process-stage", start: "top 78%", once: true }
    });

    document.querySelectorAll(".process-line").forEach((line) => {
      const len = 220;
      gsap.set(line, { strokeDasharray: len, strokeDashoffset: len });
      gsap.to(line, {
        strokeDashoffset: 0,
        duration: 1.1,
        ease: "power2.out",
        scrollTrigger: { trigger: ".process-stage", start: "top 75%", once: true }
      });
    });

    // 8. About Me Scrubbed Character Color Illumination + Odometer Counters
    document.querySelectorAll(".about-scrub-p").forEach((p) => {
      const chars = splitTextToChars(p, false);
      gsap.fromTo(
        chars,
        { color: "#6f7384", y: 6 },
        {
          color: "#ffffff",
          y: 0,
          stagger: 0.02,
          ease: "none",
          scrollTrigger: {
            trigger: p,
            start: "top 85%",
            end: "top 42%",
            scrub: 0.7
          }
        }
      );
    });

    if (aboutOdoTracks.length) {
      gsap.fromTo(
        aboutOdoTracks,
        { yPercent: -88 },
        {
          yPercent: 0,
          duration: 1.8,
          stagger: 0.1,
          ease: "power4.out",
          scrollTrigger: { trigger: "#aboutStatsBar", start: "top 88%", once: true }
        }
      );
    }

    // 9. Project Cards Entrance + Subtle Scroll Lift
    gsap.from(".project-card", {
      y: 48,
      opacity: 0,
      duration: 0.75,
      stagger: 0.14,
      ease: "power3.out",
      scrollTrigger: { trigger: "#projectGrid", start: "top 84%", once: true }
    });

    // 10. Credentials & FAQ Staggered Entrances
    gsap.from(".t-card", {
      y: 36,
      opacity: 0,
      duration: 0.7,
      stagger: 0.1,
      ease: "power2.out",
      scrollTrigger: { trigger: "#credentialsBento", start: "top 84%", once: true }
    });

    gsap.from(".faq-item", {
      y: 24,
      opacity: 0,
      duration: 0.55,
      stagger: 0.08,
      ease: "power2.out",
      scrollTrigger: { trigger: "#faqList", start: "top 84%", once: true }
    });

    // 11. Divider Beam Sweep
    gsap.to(".divider-line.left", {
      xPercent: -120,
      opacity: 0.25,
      duration: 3.4,
      repeat: -1,
      yoyo: true,
      ease: "sine.inOut"
    });
    gsap.to(".divider-line.right", {
      xPercent: 120,
      opacity: 0.25,
      duration: 3.4,
      repeat: -1,
      yoyo: true,
      ease: "sine.inOut"
    });

    // 12. Footer Links Character Spin Hover
    document.querySelectorAll(".footer-link").forEach((link) => {
      const chars = splitTextToChars(link, false);
      link.addEventListener("mouseenter", () => {
        gsap.fromTo(
          chars,
          { rotationY: 0, color: "#b3b8c4" },
          { rotationY: 360, color: "#ffffff", duration: 0.35, stagger: 0.03, ease: "power2.out" }
        );
      });
    });
  }

  let toastTimer;
  function showToast(msg) {
    const toast = $("#toast");
    toast.textContent = msg;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 2600);
  }

  /* Init */
  hydrateHeroAndMeta();
  hydrateMarquee();
  hydrateWhyChoose();
  hydrateServices();
  hydrateProcess();
  hydrateAbout();
  hydrateProjects();
  hydrateCredentials();
  hydrateFaq();
  hydrateContactAndFooter();
  initMenuAndModal();
  initNexUiAnimations();
})();
