"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Image from "next/image";

// Sections kept in code but hidden from the site
const SHOW_LIQUIDITY = false;
// Team test: full image as hero. Set to false to bring back the original hero.
const HERO_BANNER = true;
// Team test: banner image in the header instead of the logo + name. Set to false to restore.
const HEADER_BANNER = false;

const CONTRACT = "0x4583cE1d1C832dE46bC89869C16F73B49eF50F82";
const BUY_URL = "https://app.uniswap.org/swap";
const DEX_URL = "https://www.dextools.io/app/en/ether/pair-explorer/0x38eee8c4d07ab0250f30c1e7f9e3d8803500a380";
const TG_URL = "https://t.me/KILLERWHALEPORTAL";
const X_URL = "https://twitter.com/KillerWhaleKLW/";

const NAV = [
  { id: "home", label: "Home", icon: "home" },
  { id: "about", label: "About KLW", icon: "diamond" },
  { id: "tokenomics", label: "Tokenomics", icon: "rocket" },
  { id: "community", label: "Community", icon: "users" },
  { id: "how-to-buy", label: "How to Buy", icon: "chart" },
  { id: "security", label: "Security", icon: "shield" },
  { id: "contact", label: "Contact", icon: "globe" },
] as const;

type IconName = (typeof NAV)[number]["icon"] | "cart" | "fire" | "drop" | "check" | "copy" | "lock" | "wallet" | "swap" | "link";

function Icon({ name, size = 20 }: { name: IconName; size?: number }) {
  const p = {
    width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor",
    strokeWidth: 2, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, "aria-hidden": true,
  };
  switch (name) {
    case "home": return <svg {...p}><path d="M3 11l9-8 9 8" /><path d="M5 10v10h14V10" /><path d="M10 20v-6h4v6" /></svg>;
    case "diamond": return <svg {...p}><path d="M6 3h12l4 6-10 12L2 9z" /><path d="M2 9h20M12 21L8 9l4-6 4 6z" /></svg>;
    case "rocket": return <svg {...p}><path d="M5 15c-1.5 1.5-2 5-2 5s3.5-.5 5-2" /><path d="M9 15l-3-3c1-4 5-9 14-9 0 9-5 13-9 14z" /><circle cx="15" cy="9" r="1.5" /></svg>;
    case "users": return <svg {...p}><circle cx="9" cy="8" r="3.5" /><path d="M2 20c0-4 3-6 7-6s7 2 7 6" /><circle cx="17" cy="7" r="2.5" /><path d="M17 12c3 0 5 2 5 5" /></svg>;
    case "chart": return <svg {...p}><path d="M3 21h18" /><path d="M5 17l5-5 4 3 6-8" /><path d="M15 7h5v5" /></svg>;
    case "shield": return <svg {...p}><path d="M12 2l8 3v6c0 5-3.5 9-8 11-4.5-2-8-6-8-11V5z" /><path d="M8.5 12l2.5 2.5 4.5-5" /></svg>;
    case "globe": return <svg {...p}><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18" /></svg>;
    case "cart": return <svg {...p}><circle cx="9" cy="20" r="1.5" /><circle cx="18" cy="20" r="1.5" /><path d="M2 3h3l3 12h11l2-8H6.5" /></svg>;
    case "fire": return <svg {...p}><path d="M12 22c4 0 7-3 7-7 0-5-5-7-5-12-3 2-4 5-4 8-1-1-2-2-2-4-2 2-3 5-3 8 0 4 3 7 7 7z" /></svg>;
    case "drop": return <svg {...p}><path d="M12 2s7 8 7 13a7 7 0 01-14 0c0-5 7-13 7-13z" /></svg>;
    case "check": return <svg {...p}><path d="M5 12l5 5 9-10" /></svg>;
    case "copy": return <svg {...p}><rect x="8" y="8" width="13" height="13" rx="2" /><path d="M16 8V5a2 2 0 00-2-2H5a2 2 0 00-2 2v9a2 2 0 002 2h3" /></svg>;
    case "lock": return <svg {...p}><rect x="4" y="11" width="16" height="10" rx="2" /><path d="M8 11V7a4 4 0 018 0v4" /></svg>;
    case "wallet": return <svg {...p}><path d="M3 7h16a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h12v4" /><circle cx="16" cy="14" r="1.5" /></svg>;
    case "swap": return <svg {...p}><path d="M4 8h14l-4-4M20 16H6l4 4" /></svg>;
    case "link": return <svg {...p}><path d="M10 14a5 5 0 007 0l3-3a5 5 0 00-7-7l-1 1" /><path d="M14 10a5 5 0 00-7 0l-3 3a5 5 0 007 7l1-1" /></svg>;
  }
}

// Plays the client's rotating-coin video on a canvas and keys out the black
// background per frame, so the coin stays fully opaque on any backdrop.
function Logo({ size = 64, className = "" }: { size?: number; className?: string }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return;
    const px = Math.round(size * Math.min(window.devicePixelRatio || 1, 1.5));
    canvas.width = canvas.height = px;
    let raf = 0;
    let last = 0;
    let visible = true;
    const ZOOM = 1.15; // crop away empty black margins
    const FRAME_MS = 1000 / 24; // video is ~24-30fps; no need to key at 60/120Hz

    // only work while the logo is actually on screen (and not inside the faded-out intro)
    const vio = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible) video.play().catch(() => {});
      else video.pause();
    });
    vio.observe(canvas);

    const draw = (now: number) => {
      raf = requestAnimationFrame(draw);
      if (!visible || document.hidden || now - last < FRAME_MS) return;
      if (canvas.closest(".intro-out")) {
        video.pause();
        cancelAnimationFrame(raf);
        return;
      }
      last = now;
      if (video.readyState >= 2 && video.videoWidth) {
        const vw = video.videoWidth, vh = video.videoHeight;
        const side = Math.min(vw, vh) / ZOOM;
        ctx.clearRect(0, 0, px, px);
        ctx.drawImage(video, (vw - side) / 2, (vh - side) / 2, side, side, 0, 0, px, px);
        const img = ctx.getImageData(0, 0, px, px);
        const d = img.data;
        for (let i = 0; i < d.length; i += 4) {
          const m = Math.max(d[i], d[i + 1], d[i + 2]);
          // pure black -> transparent, soft edge up to ~m=40
          if (m < 40) d[i + 3] = m < 14 ? 0 : Math.round(((m - 14) / 26) * 255);
        }
        ctx.putImageData(img, 0, 0);
      }
    };
    video.play().catch(() => {});
    raf = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(raf);
      vio.disconnect();
    };
  }, [size]);

  return (
    <span className={`logo-vid ${className}`} style={{ width: size, height: size }} aria-hidden>
      <video ref={videoRef} src="/kw/logo.mp4" autoPlay muted loop playsInline preload="auto" />
      <canvas ref={canvasRef} />
    </span>
  );
}

function Coin({ size = 64, className = "" }: { size?: number; className?: string }) {
  return <span className={`coin ${className}`} style={{ width: size, height: size }} aria-hidden />;
}

function SecHead({ title, sub }: { title?: string; sub?: string }) {
  return (
    <div className="sec-head reveal">
      {title && <h2 className="gold-text">{title}</h2>}
      {sub && <p className="sec-sub">{sub}</p>}
    </div>
  );
}

function Ext({ href, children, className = "" }: { href: string; children: ReactNode; className?: string }) {
  return <a href={href} target="_blank" rel="noopener noreferrer" className={className}>{children}</a>;
}

function CopyBox({ label = "KILLERWHALE BUY CONTRACT ADDRESS:" }: { label?: string }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(CONTRACT);
    } catch {
      const t = document.createElement("textarea");
      t.value = CONTRACT;
      document.body.appendChild(t);
      t.select();
      document.execCommand("copy");
      t.remove();
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };
  return (
    <div className="ca reveal">
      <div className="ca-text">
        <span className="ca-label">{label}</span>
        <code>{CONTRACT}</code>
      </div>
      <button className="ca-btn" onClick={copy}>
        <Icon name={copied ? "check" : "copy"} size={18} /> {copied ? "COPIED" : "COPY"}
      </button>
    </div>
  );
}

function CopyCapsule() {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try { await navigator.clipboard.writeText(CONTRACT); } catch {
      const t = document.createElement("textarea"); t.value = CONTRACT; document.body.appendChild(t); t.select(); document.execCommand("copy"); t.remove();
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };
  return (
    <div className="r-capsule">
      <div className="r-cinfo">
        <span className="r-clabel">KILLERWHALE BUY CONTRACT ADDRESS:</span>
        <span className="r-caddr">{CONTRACT}</span>
      </div>
      <button type="button" className={`r-copy ${copied ? "copied" : ""}`} onClick={copy}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" aria-hidden><rect x="9" y="9" width="13" height="13" rx="2" ry="2" /><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" /></svg>
        <span>{copied ? "COPIED" : "COPY"}</span>
      </button>
    </div>
  );
}

// Interactive contract address capsule positioned inside the hero image
function HeroCapsule() {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(CONTRACT);
    } catch {
      const t = document.createElement("textarea");
      t.value = CONTRACT;
      document.body.appendChild(t);
      t.select();
      document.execCommand("copy");
      t.remove();
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };
  return (
    <div
      className={`hb-capsule ${copied ? "copied" : ""}`}
      onClick={copy}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && copy()}
      aria-label="Copy contract address"
    >
      <div className="hb-cinfo">
        <span className="hb-clabel">KILLERWHALE BUY CONTRACT ADDRESS:</span>
        <span className="hb-caddr hb-caddr-full">{CONTRACT}</span>
        <span className="hb-caddr hb-caddr-short">{CONTRACT.slice(0, 6)}...{CONTRACT.slice(-4)}</span>
      </div>
      <button type="button" className={`hb-ccopy ${copied ? "copied" : ""}`} aria-label="Copy contract address" tabIndex={-1}>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" aria-hidden>
          {copied ? (
            <polyline points="20 6 9 17 4 12" />
          ) : (
            <>
              <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
              <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
            </>
          )}
        </svg>
        <span>{copied ? "COPIED" : "COPY"}</span>
      </button>
    </div>
  );
}

function Intro({ done }: { done: boolean }) {
  return (
    <div className={`intro ${done ? "intro-out" : ""}`} aria-hidden={done}>
      <div className="intro-rays" />
      <Logo size={180} className="intro-logo" />
      <div className="intro-title">KILLERWHALE.FUN</div>
      <div className="intro-sub">HOME OF THE WHALES</div>
      <div className="intro-bar"><span /></div>
    </div>
  );
}

export default function Site() {
  const [introDone, setIntroDone] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [menu, setMenu] = useState(false);
  const [active, setActive] = useState("home");

  useEffect(() => {
    document.documentElement.classList.toggle("menu-lock", menu);
  }, [menu]);


  // highlight the nav item for the section in view
  useEffect(() => {
    const ids = NAV.map((n) => n.id);
    const so = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: "-45% 0px -50% 0px" }
    );
    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) so.observe(el);
    });
    return () => so.disconnect();
  }, []);

  useEffect(() => {
    const t = setTimeout(() => setIntroDone(true), 2800);
    document.body.style.overflow = "hidden";
    const t2 = setTimeout(() => (document.body.style.overflow = ""), 2800);

    const bar = document.querySelector<HTMLElement>(".progress");
    const heroEl = document.getElementById("home");
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        ticking = false;
        setScrolled(window.scrollY > 30);
        const h = document.documentElement.scrollHeight - innerHeight;
        if (bar) bar.style.transform = `scaleX(${h > 0 ? scrollY / h : 0})`;
        // scoped to the hero (not :root) so the whole page isn't restyled on every scroll
        if (heroEl && scrollY < innerHeight * 1.2) heroEl.style.setProperty("--sy", String(Math.round(scrollY)));
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });

    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && e.target.classList.add("in")),
      { threshold: 0.15 }
    );
    document.querySelectorAll(".reveal").forEach((el) => io.observe(el));

    const glow = document.querySelector<HTMLElement>(".cursor-glow");
    let mt = false;
    const onMove = (e: PointerEvent) => {
      if (mt) return;
      mt = true;
      requestAnimationFrame(() => {
        mt = false;
        if (heroEl && scrollY < innerHeight) {
          heroEl.style.setProperty("--mx", (e.clientX / innerWidth - 0.5).toFixed(2));
          heroEl.style.setProperty("--my", (e.clientY / innerHeight - 0.5).toFixed(2));
        }
        if (glow) glow.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`;
      });
    };
    window.addEventListener("pointermove", onMove, { passive: true });

    const tilts = Array.from(document.querySelectorAll<HTMLElement>(".tilt"));
    const tiltMove = (e: PointerEvent) => {
      const el = e.currentTarget as HTMLElement;
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      el.style.transform = `perspective(900px) rotateY(${x * 10}deg) rotateX(${-y * 10}deg) translateY(-6px)`;
      el.style.setProperty("--gx", `${(x + 0.5) * 100}%`);
      el.style.setProperty("--gy", `${(y + 0.5) * 100}%`);
    };
    const tiltLeave = (e: PointerEvent) => ((e.currentTarget as HTMLElement).style.transform = "");
    tilts.forEach((el) => {
      el.addEventListener("pointermove", tiltMove);
      el.addEventListener("pointerleave", tiltLeave);
    });

    const cio = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          const el = e.target as HTMLElement;
          cio.unobserve(el);
          const end = Number(el.dataset.count);
          const fmt = (n: number) => n.toLocaleString("en-US") + (el.dataset.suffix ?? "");
          const t0 = performance.now();
          const step = (now: number) => {
            const p = Math.min((now - t0) / 1800, 1);
            el.textContent = fmt(Math.round(end * (1 - Math.pow(1 - p, 3))));
            if (p < 1) requestAnimationFrame(step);
          };
          requestAnimationFrame(step);
        }),
      { threshold: 0.5 }
    );
    document.querySelectorAll("[data-count]").forEach((el) => cio.observe(el));

    return () => {
      clearTimeout(t);
      clearTimeout(t2);
      document.body.style.overflow = "";
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointermove", onMove);
      tilts.forEach((el) => {
        el.removeEventListener("pointermove", tiltMove);
        el.removeEventListener("pointerleave", tiltLeave);
      });
      io.disconnect();
      cio.disconnect();
    };
  }, []);

  return (
    <>
      <Intro done={introDone} />
      <div className="progress" aria-hidden />
      <div className="cursor-glow" aria-hidden />

      {/* HEADER */}
      <header className={`hdr ${scrolled ? "hdr-solid" : ""}`}>
        <a href="#home" className="brand" onClick={() => setMenu(false)}>
          {HEADER_BANNER ? (
            <Image className="brand-banner" src="/kw/hero-banner.webp" alt="KILLERWHALE.FUN – Home of the Whales" width={1600} height={900} sizes="160px" preload />
          ) : (
            <>
              <Logo size={96} />
              <span><b>KILLERWHALE.FUN</b><small>HOME OF THE WHALES</small></span>
            </>
          )}
        </a>
        <nav className="mnav" aria-label="Main">
          {NAV.map((n) => (
            <a key={n.id} href={`#${n.id}`} className={active === n.id ? "on" : ""}>{n.label}</a>
          ))}
        </nav>
        <div className="hdr-right">
          <Ext href={TG_URL} className="soc" aria-label="Telegram">
            <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden><path fill="currentColor" d="M21.9 4.3 18.7 19.4c-.2 1-.9 1.3-1.8.8l-4.9-3.6-2.4 2.3c-.3.3-.5.5-1 .5l.3-5 9.1-8.2c.4-.4-.1-.6-.6-.2L6.2 13.1l-4.8-1.5c-1-.3-1.1-1 .2-1.5L20.5 2.9c.9-.3 1.6.2 1.4 1.4z" /></svg>
          </Ext>
          <Ext href={X_URL} className="soc" aria-label="X / Twitter">
            <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden><path fill="currentColor" d="M17.8 2h3.4l-7.4 8.5L22.5 22h-6.8l-5.3-7-6.1 7H.9l7.9-9L.5 2h7l4.8 6.4zm-1.2 18h1.9L6.5 3.9H4.5z" /></svg>
          </Ext>
          <Ext href={BUY_URL} className="hdr-buy">
            <Icon name="cart" size={16} /> BUY $KLW
          </Ext>
        </div>
        <button className={`mburger ${menu ? "x" : ""}`} aria-label={menu ? "Close menu" : "Open menu"} aria-expanded={menu} onClick={() => setMenu(!menu)}>
          <span /><span />
        </button>
      </header>
      {/* outside <header>: its backdrop-filter would trap a position:fixed child inside the header box */}
      <div className={`moverlay ${menu ? "open" : ""}`} onClick={() => setMenu(false)}>
        <nav aria-label="Mobile">
          {NAV.map((n, i) => (
            <a key={n.id} href={`#${n.id}`} className={active === n.id ? "on" : ""} style={{ transitionDelay: menu ? `${0.08 + i * 0.05}s` : "0s" }}>
              <em>0{i + 1}</em>{n.label}
            </a>
          ))}
        </nav>
      </div>

      <main>
        {/* HERO */}
        {HERO_BANNER ? (
        <section id="home" className="hero-banner">
          <Image
            src="/kw/hero-banner-v4.webp"
            alt="Welcome to KILLERWHALE.FUN – Home of the Whales. Think big, ride with the whales, build generational wealth."
            width={1672}
            height={941}
            sizes="100vw"
            priority
          />
          <Ext className="hb-btn hb-buy" href={BUY_URL}>
            <span className="hb-buy-txt"><small>BUY</small>KILLERWHALE</span>
          </Ext>
          <Ext className="hb-btn hb-chart" href={DEX_URL}>
            <span>DEXTOOLS</span>
          </Ext>
          <HeroCapsule />
        </section>
        ) : (
        <section id="home" className={`hero ${introDone ? "go" : ""}`}>
          <div className="hero-bg" />
          <div className="hero-shade" />
          <div className="sparkles" aria-hidden>
            {Array.from({ length: 18 }).map((_, i) => <i key={i} style={{ left: `${(i * 53) % 100}%`, animationDelay: `${(i % 6) * 0.8}s` }} />)}
          </div>
          <div className="hero-inner">
            <h1 className="sr-only">Welcome to KILLERWHALE.FUN – Home of the Whales</h1>
            <Image className="hero-title" src="/kw/title.webp" alt="Welcome to KILLERWHALE.FUN – Home of the Whales" width={1800} height={563} sizes="(max-width: 960px) 96vw, 920px" preload />
            <div className="r-bar">
              <div className="r-side">
                <div className="r-badge"><span className="r-disc"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#ffd700" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="20" x2="18" y2="10" /><line x1="12" y1="20" x2="12" y2="4" /><line x1="6" y1="20" x2="6" y2="14" /><polyline points="4 8 10 3 16 7 22 2" /></svg></span><span className="r-lbl"><span>DEEP</span><span>LIQUIDITY</span></span></div>
                <div className="r-badge"><span className="r-disc"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#ffd700" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /><polyline points="9 12 11 14 15 10" /></svg></span><span className="r-lbl"><span>TRUE</span><span>BURN (1%)</span></span></div>
              </div>
              <div className="r-center">
                <div className="r-cta">
                  <Ext className="r-gold" href={BUY_URL}>
                    <span className="r-lg">BUY</span>
                  </Ext>
                  <Ext className="r-dex" href={DEX_URL}>
                    <span className="r-lg">CHART</span>
                  </Ext>
                </div>
                <CopyCapsule />
              </div>
              <div className="r-side">
                <div className="r-badge"><span className="r-disc"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#ffd700" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /></svg></span><span className="r-lbl"><span>STRONG</span><span>COMMUNITY</span></span></div>
                <div className="r-badge"><span className="r-disc"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#ffd700" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round"><path d="M6 3h12l4 6-10 13L2 9z" /><path d="M2 9h20M12 22 8 9l4-6 4 6z" /></svg></span><span className="r-lbl"><span>LONG-TERM</span><span>WEALTH</span></span></div>
              </div>
            </div>
            <div className="hero-slogan"><span className="shine">THINK BIG. RIDE THE WHALE. BUILD GENERATIONAL WEALTH.</span></div>
          </div>
          <a href="#about" className="scroll-cue" aria-label="Scroll down"><span /></a>
        </section>
        )}

        {/* TICKER */}
        <div className="ticker" aria-hidden>
          <div className="ticker-track">
            {Array.from({ length: 2 }).map((_, k) => (
              <div key={k} className="ticker-set">
                {[
                  "TOTAL SUPPLY: 44,440,000,000 $KLW",
                  "100% IN LIQUIDITY POOL",
                  "LP LOCKED FOR 100 YEARS",
                  "CONTRACT RENOUNCED",
                  "1% HYPER TRUE BURN",
                  "ZERO TEAM TOKENS • ZERO PRESALE",
                  "THE UNDISPUTED LIQUIDITY KING",
                ].map((t) => (
                  <span key={t}><i className="tdot" />{t}</span>
                ))}
              </div>
            ))}
          </div>
        </div>

        {/* JOURNEY */}
        <section className="journey-sec">
          <h2 className="journey-text">
            <span className="jw">ENJOY THE JOURNEY ON OUR WAY TO </span><span className="jy">THE TOP</span>
            <span className="jw">, AS WE MAKE HISTORY OF BUILDING THE </span>
            <span className="jy">LARGEST WHALE COMMUNITY</span>
            <span className="jw"> IN THE CRYPTO SPACE.</span>
          </h2>
        </section>
        <section className="journey-banner" role="img" aria-label="We don't follow the market – we are the market. KLW whales riding jet skis." />

        {/* IMPACT LINE */}
        <section className="impact-sec">
          <h2 className="journey-text">
            <span className="jw">AS THESE CRYPTO WHALES NAVIGATE THE </span><span className="jy">CRYPTO SEAS</span>
            <span className="jw">, THEIR ACTIONS CREATE </span><span className="jy">IMPACT CASCADES</span>
            <span className="jw">, RESONATING FAR BEYOND THEIR HOLDINGS.</span>
          </h2>
        </section>

        {/* ABOUT */}
        {/* OLD ABOUT BANNER (kept, hidden)
        <section id="about" className="about">
          <div className="bubbles" aria-hidden>
            {Array.from({ length: 14 }).map((_, i) => (
              <i key={i} style={{ left: `${(i * 37) % 100}%`, width: 6 + (i % 5) * 5, height: 6 + (i % 5) * 5, animationDelay: `${i * 0.7}s`, animationDuration: `${8 + (i % 4) * 3}s` }} />
            ))}
          </div>
          <div className="wrap">
            <SecHead sub="THE FIRST FULLY DEDICATED TOKEN FOR CRYPTO WHALES" />
            <div className="about-grid about-solo">
              <div className="about-banner reveal">
                <Image src="/kw/about.webp" alt="A whale swimming underwater surrounded by gold $KLW coins" width={1600} height={900} sizes="(max-width: 1180px) 94vw, 1100px" />
              </div>
              <div className="about-copy reveal">
                <p>
                  <em>KillerWhale</em> stands out as the first, fully dedicated token to the whales, on the{" "}
                  <em>Ethereum blockchain</em>. It&rsquo;s about the healthy mix of <em>working hard</em>, while{" "}
                  <em>having fun</em>.
                </p>
              </div>
            </div>
          </div>
        </section>
        */}
        <section id="about" className="about-img" aria-label="About KillerWhale">
          <Image src="/kw/about-banner.webp" alt="KillerWhale, the first token dedicated to crypto whales: working hard while having fun, building the largest whale community, 100% of supply in the liquidity pool with a 1% burn tax, and a movement bringing the top predators to the Bullrun ecosystem" width={1600} height={600} sizes="100vw" />
        </section>

        {/* JOURNEY (kept, hidden)
        <section id="journey" className="journey" aria-label="We are the market">
          <div className="wrap">
            <div className="journey-copy reveal">
              <p>
                Enjoy the journey on our way to the top, as we make history, of building the <em>largest whale
                community</em> in the crypto space.
              </p>
            </div>
          </div>
        </section>
        */}

        {/* WHO ARE WHALES */}
        <section id="whales" className="block split-bg">
          <div className="wrap">
            <SecHead title="WHO ARE WHALES" sub="THE SILENT CELEBRITIES OF THE CRYPTO WORLD" />
            <div className="two">
              <div className="panel reveal tilt">
                <p className="quote">The whales are the silent celebrities of the crypto world, and they are not without their own paparazzi, called &ldquo;whale-watchers,&rdquo;</p>
                <p>Crypto <b>WHALES</b> are <b>PIVOTAL</b> driving <b>BULL-RUN</b> in the crypto market. When whales start buying a specific coin, their massive investments create a surge in demand, leading retail investors to follow suit.</p>
                <p>This collective action drives prices upward, resulting in what is commonly referred to as a <b>BULL-RUN</b>. Whales serve as pioneers, carving the path for smaller investors to navigate.</p>
                <p className="p-bold">As these crypto whales navigate the crypto seas, their actions create impact cascades, resonating far beyond their holdings.</p>
              </div>
              <div className="panel reveal tilt">
                <p>To understand the importance of crypto whales, we need to have a deeper understanding of the crypto market. Even though more and more retail investors are coming in, the crypto market is still hugely impacted by the actions of the whales.</p>
                <p>It is important to monitor the market moves of crypto whales as their actions can cause increased liquidity in the market or, suddenly, a reduction in the trade volumes.</p>
                <p>They are significant because following whales&rsquo; profitable moves can also prove to be great for other investors. They can orchestrate a bull run at their convenience.</p>
                <p className="quote">When whales start buying a specific coin, their massive investments create a surge in demand.</p>
              </div>
            </div>
          </div>
        </section>

        {/* LIQUIDITY — hidden for now. Set SHOW_LIQUIDITY = true (top of file) to bring it back. */}
        {SHOW_LIQUIDITY && (
        <section id="liquidity" className="block liquidity">
          <div className="wrap">
            <p className="kicker reveal">WE BRING AWARENESS TO THE IMPORTANCE OF LIQUIDITY AND SUSTAINABLE FUNDAMENTALS.</p>
            <SecHead title="LIQUIDITY" />
            <div className="liq-grid">
              {[
                "LIQUIDITY is the engine behind any ecosystem and is the element that dictates boom and bust cycles or better known as bull markets or bear markets.",
                "We have developed an ecosystem that organically retains and sustains liquidity in a way that is scalable and self-sufficient.",
                "This is our claim to fame that will forever change how the world views crypto again!",
                "Our mission is to accumulate the deepest liquidity pool for the holders.",
              ].map((t, i) => (
                <div className="liq reveal tilt" key={i} style={{ transitionDelay: `${i * 0.1}s` }}>
                  <span className="num">0{i + 1}</span><p>{t}</p>
                </div>
              ))}
            </div>
            <div className="king reveal">
              <p><b>BULLRUN ECOSYSTEM</b> - Aims to be the most <b>LIQUID UTILITY TOKENS</b>.</p>
              <p className="gold-text big">It is time for BULLRUN to reign supreme, as the undisputed LIQUIDITY KING.</p>
            </div>
          </div>
        </section>
        )}

        {/* SIGNIFICANCE / MOVEMENT */}
        <section id="movement" className="block alt">
          <div className="wrap">
            <SecHead title="THE SIGNIFICANCE OF WHALES" sub="THE WHALES MOVEMENT" />
            <div className="two">
              <div className="panel reveal tilt">
                <h3><Icon name="chart" size={22} /> THE WHALES MOVEMENT</h3>
                <p>The whales significantly impact liquidity and price stability within the cryptocurrency realm. Their substantial holdings give them power over the amount of liquidity available.</p>
                <p>Through their strategic trading tactics, crypto whales influence price stability, fostering an environment conducive to trading and investment.</p>
              </div>
              <div className="panel reveal tilt">
                <p>The world of cryptocurrencies has captivated millions with its promises of decentralization, financial sovereignty, and boundless possibilities. As we venture into this exciting realm, we encounter challenges and triumphs that shape our understanding and approach.</p>
                <p>In the vast world of the cryptocurrency market, crypto whales emerge as the guardians and trailblazers, reminiscent of the iconic blue whales. As these crypto whales navigate the crypto seas, their actions create impact cascades, resonating far beyond their holdings.</p>
                <p>Much like the legacy of blue whales shaping the oceans, crypto whales leave an enduring mark on digital currencies&apos; dynamic and evolving landscape.</p>
              </div>
            </div>
          </div>
        </section>

        {/* MISSION */}
        <section id="mission" className="block mission">
          <div className="wrap">
            <SecHead title="MISSION & PURPOSE" sub="KILLERWHALE NETWORK MISSION" />
            <div className="mission-card reveal tilt">
              <Logo size={130} className="mission-coin" />
              <p className="m-lead">
                <span className="m-one">ONE</span> community with a purpose, sustainable utility from day one and a mission to
                accumulate the <span className="m-hl">deepest liquidity pool</span> for its holders.
              </p>
              <p className="m-pill">WE BRING AWARENESS TO THE IMPORTANCE OF LIQUIDITY AND SUSTAINABLE FUNDAMENTALS.</p>
              <div className="m-grid">
                <div className="m-item">
                  <span className="m-ic"><Icon name="rocket" size={22} /></span>
                  <p>This is our claim to fame that will forever change how the world views crypto again! Our mission is to accumulate the deepest liquidity pool for the holders.</p>
                </div>
                <div className="m-item">
                  <span className="m-ic"><Icon name="drop" size={22} /></span>
                  <p><b>BULLRUN ECOSYSTEM</b> - Aims to be the most <b>LIQUID UTILITY TOKENS</b>.</p>
                </div>
                <div className="m-item">
                  <span className="m-ic"><Icon name="diamond" size={22} /></span>
                  <p>It is time for <b>BULLRUN</b> to reign supreme, as the undisputed <b>LIQUIDITY KING</b>.</p>
                </div>
              </div>
              <p className="m-close"><span>Finally, an ecosystem that works for you, and not against you.</span></p>
            </div>
          </div>
        </section>

        {/* COMMUNITY / SOCIAL NETWORK */}
        <section id="community" className="block alt">
          <div className="wrap">
            <SecHead title="SOCIAL NETWORK" sub="COMMUNITY" />
            <div className="social-one reveal">
              <p><b>Roles and Participation in the Community</b> Being a part of a BULLRUN Community means more than being a silent observer. Members can take on roles like contributor, moderator, or leader. It&rsquo;s about active participation, sharing insights, asking questions, or leading a subgroup. There&rsquo;s a place for everyone, and every role adds value to the community.</p>
              <p>We freely give out our personal data to large centralised institutions and social media platforms, which in turn monetise that in their best interest. We are strategically targeted by customised ads that are eager to relieve us of our hard earned income.</p>
              <p>Whether you are a content creator, a community leader, a social media influencer, or a positive individual who enjoys sharing and educating on their experiences, all these in the spirit of decentralisation.</p>
            </div>
            <div className="socials reveal">
              <Ext href={TG_URL} className="btn-small">Telegram</Ext>
              <Ext href={X_URL} className="btn-small">Twitter / X</Ext>
              <Ext href={DEX_URL} className="btn-small">DEX TOOLS</Ext>
            </div>
          </div>
        </section>

        {/* ECOSYSTEM */}
        <section id="ecosystem" className="block">
          <div className="wrap">
            <SecHead title="BULLRUN ECOSYSTEM PROJECTS" sub="BULLRUN ECOSYSTEM TOKENS" />
            <p className="lead reveal">
              There are many challenges, but also opportunities within blockchain technology. Those who will come up with
              effective and proven solutions will benefit the most and stand strong as market leaders.
            </p>
            <div className="eco">
              {[
                { name: "KILLER WHALE", img: "/images/wha.webp", site: "https://killerwhale.fun/", tg: TG_URL, x: X_URL },
                { name: "BULLRUN", img: "/images/bull.webp", site: "https://bullrun.life/", tg: "https://t.me/BullrunLife", x: "https://twitter.com/BullrunLife/" },
                { name: "SURVIVOR", img: "/images/surv.webp", site: "http://Survivor.ws", tg: "", x: "https://twitter.com/SURVIVOR_ws/" },
              ].map((e, i) => (
                <div className="eco-item reveal tilt" key={e.name} style={{ transitionDelay: `${i * 0.12}s` }}>
                  <div className="eco-img"><Image src={e.img} alt={e.name} width={420} height={420} unoptimized loading="lazy" /></div>
                  <Ext href={e.site} className="eco-name gold-text">{e.name}</Ext>
                  <div className="eco-links">
                    {e.tg && <Ext href={e.tg}>Telegram</Ext>}
                    <Ext href={e.x}>Twitter</Ext>
                  </div>
                </div>
              ))}
            </div>
            <div className="socials reveal">
              <Ext href="https://youtube.com/@SteveBullRun?si=3gwdJSYpxow7qd-a" className="btn-small">YouTube · Steve BullRun</Ext>
              <Ext href="https://youtube.com/@BullRunLifeWomen?si=7G-dYjToXF4cdCIG" className="btn-small">YouTube · BullRun Life Women</Ext>
            </div>
          </div>
        </section>

        {/* HOW TO BUY */}
        <section id="how-to-buy" className="block alt">
          <div className="wrap">
            <SecHead title="HOW TO BUY KILLERWHALE TOKEN" />
            <div className="road reveal">
              {[
                ["wallet", "Download Metamask or your wallet of choice from the app store or google Play Store for free.", "Desktop user app download the google Chrome extension by going to metamask.io"],
                ["diamond", "Make sure you have ETH in your wallet to swap to.", "If you don't have any ETH, you can buy directly on metamask, transfer from another wallet, or buy on another exchange and send it to your wallet."],
                ["link", "Connect to Uniswap.", "Go to app uniswap.org in google Chrome or on the browser inside your Metamask app. Connect your wallet. Paste the KILLER WHALE token address into Uniswap, select KILLERWHALE , and confirm. When Metamask prompts you for a wallet signature, sign."],
                ["swap", "Swap ETH for KILLERWHALE.", "We have 1% taxes, so be sure to place your slippage at 2%"],
              ].map(([ic, t, d], i) => (
                <div className="phase reveal tilt" key={i} style={{ transitionDelay: `${i * 0.12}s` }}>
                  <span className="ph">STEP {i + 1}</span>
                  <span className="step-ic"><Icon name={ic as IconName} size={26} /></span>
                  <h3>{t}</h3><p>{d}</p>
                </div>
              ))}
            </div>
            <CopyBox label="KLW CONTRACT ADDRESS:" />
            <div className="center reveal">
              <Ext className="btn-buy small" href={BUY_URL}><Icon name="cart" size={28} /><span><b>BUY KILLERWHALE</b></span></Ext>
            </div>
          </div>
        </section>

        {/* BURN */}
        <section id="burn" className="block burn">
          <div className="embers" aria-hidden>
            {Array.from({ length: 16 }).map((_, i) => <i key={i} style={{ left: `${(i * 41) % 100}%`, animationDelay: `${(i % 8) * 0.5}s` }} />)}
          </div>
          <div className="wrap">
            <SecHead title="KILLERWHALE TRUE BURN MECHANISM" sub="KILLERWHALE BURNING MECHANISM" />
            <div className="burn-card reveal tilt">
              <span className="burn-ic"><Icon name="fire" size={56} /></span>
              <p>
                Let&apos;s have fun with it! Our Killer Whale wallet accumulates and burns <strong>1%</strong> KLW Tokens on
                every buy and sell with the sole mission of amassing the largest wallet and claiming the number one spot on
                Etherscan
              </p>
              <p>This wallet will retain and keep KLW tokens out of the circulating supply, creating scarcity and demand for the KLW tokens.</p>
              <p className="gold-text big">THIS IS A WIN-WIN FOR EVERYONE.</p>
            </div>
          </div>
        </section>

        {/* TOKENOMICS */}
        <section id="tokenomics" className="block">
          <div className="wrap">
            <SecHead title="TOKENOMICS" sub="TOTAL SUPPLY" />
            <div className="tok reveal">
              <div className="donut">
                <svg viewBox="0 0 220 220" role="img" aria-label="Token allocation: 100% liquidity pool. 1% true burn on every buy and sell.">
                  <defs>
                    <linearGradient id="gGold" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0" stopColor="#fff3a8" /><stop offset=".5" stopColor="#ffc629" /><stop offset="1" stopColor="#b8860b" />
                    </linearGradient>
                    <linearGradient id="gFire" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0" stopColor="#ffd36b" /><stop offset="1" stopColor="#ff5a00" />
                    </linearGradient>
                  </defs>
                  <circle className="d-track" cx="110" cy="110" r="96" />
                  <circle className="d-ring d-lp" cx="110" cy="110" r="96" pathLength="100" />
                  <circle className="d-track" cx="110" cy="110" r="72" />
                  <circle className="d-ring d-hold" cx="110" cy="110" r="72" pathLength="100" />
                  <circle className="d-ring d-burn" cx="110" cy="110" r="72" pathLength="100" />
                </svg>
                <div className="donut-center">
                  <b className="gold-text" data-count="44440000000">0</b>
                  <span>TOTAL SUPPLY</span>
                </div>
              </div>
              <ul className="legend">
                <li><i style={{ background: "linear-gradient(135deg,#fff3a8,#ffc629,#b8860b)" }} /><b data-count="100" data-suffix="%">0%</b><span>Token supply in the Liquidity Pool</span></li>
                <li><i style={{ background: "linear-gradient(135deg,#ffd36b,#ff5a00)" }} /><b data-count="1" data-suffix="%">0%</b><span>True Burn on every buy &amp; sell</span></li>
                <li><i className="hollow" /><b>0%</b><span>Team tokens · Presale · White list</span></li>
                <li><i style={{ background: "#2a5bd7" }} /><b>100Y</b><span>LP locked for 100 years</span></li>
              </ul>
            </div>
            <p className="lead reveal">The Tax Wallet Has Been Blacklisted, And The Contract Has Been Renounced. Preventing anyone From Rescuing the tax wallet From the Blacklist.</p>
            <div className="stats">
              <div className="stat reveal tilt">
                <h3>NO TEAM TOKENS<br />NO PRESALE<br />NO WHITE LIST</h3>
                <span>Meaning that Developers did not share Tokens among themselves for free.</span>
                <span>There was NO pre-sale before the launch. There was no White list whatsoever</span>
              </div>
              <div className="stat reveal tilt" style={{ transitionDelay: ".12s" }}>
                <b className="gold-text" data-count="100" data-suffix="%">0%</b>
                <h3>OF KILLER WHALE TOKEN WENT TOWARDS LIQUIDITY POOL</h3>
                <span>The KILLER WHALE Team Sent 100% Tokens into LIQUIDITY POOL, Enabling investors to have enough funds to Exit as they wish</span>
              </div>
              <div className="stat reveal tilt" style={{ transitionDelay: ".24s" }}>
                <h3>100% COMMUNITY DRIVEN<br />100% DECENTRALIZED<br />100% TRANSPARENT</h3>
                <span>Meaning that Developers did not share Tokens among themselves for free.</span>
                <span>There was NO pre-sale before the launch. There was no White list whatsoever</span>
              </div>
            </div>
          </div>
        </section>

        {/* SECURITY */}
        <section id="security" className="block alt">
          <div className="wrap">
            <SecHead title="SECURITY" sub="SAFE AND SECURE" />
            <div className="stats">
              {[
                ["lock", "LP LOCKED FOR 100 YEARS", "The Tax Wallet Has Been Blacklisted and locked for 100 years, preventing anyone from rescuing the liquidity tax wallet, making BULLRUN Ecosystem SAFE, AND SECURE"],
                ["fire", "1% TRUE BURN", "The True Burn feature burns tokens, with every 1% buy and 1% sell, from the total supply. Burning reduces the supply and increases the Token Value. Scarcity in token supply causes Hyper-Deflation."],
                ["shield", "CONTRACT RENOUNCED", "Renouncing a smart contract means that the contract creator will no longer have control over it. So no one can mint new tokens, rise taxes, blacklist wallets, or other dangerous contract functions for investors and holders."],
              ].map(([ic, t, d], i) => (
                <div className="stat reveal tilt" key={t} style={{ transitionDelay: `${i * 0.12}s` }}>
                  <span className="feat-ic"><Icon name={ic as IconName} size={28} /></span><h3>{t}</h3><span>{d}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* RUGS TO RICHES */}
        <section id="rugs" className="block riches">
          <div className="wrap">
            <SecHead title="FROM RUGS TO RICHES" sub="SUCCESS IS ALL WE KNOW" />
            <div className="riches-card reveal tilt">
              <p>serving as a symbol of &rdquo;from rugs to riches&rdquo;, we follow the journey of our killer whale, starting from zero to becoming the top wallet in the community!</p>
              <p>The community will benefit from the rise of the killer whale, as these tokens accumulated will forever be taken out from the <b>CIRCULATING</b> supply.</p>
            </div>
          </div>
        </section>

        {/* CONTACT / FOOTER */}
        <footer id="contact" className="foot">
          <div className="wrap">
            <Logo size={110} />
            <h2 className="gold-text">KILLERWHALE.FUN</h2>
            <p className="sec-sub">HOME OF THE WHALES</p>
            <div className="socials">
              <Ext href={TG_URL} className="btn-small">Telegram</Ext>
              <Ext href={X_URL} className="btn-small">Twitter / X</Ext>
              <Ext href={DEX_URL} className="btn-small">Chart</Ext>
            </div>
            <Ext className="btn-buy small" href={BUY_URL}><Icon name="cart" size={28} /><span><b>BUY NOW</b></span></Ext>
            <div className="disc">
              <p>The only function of the KLW KILLER WHALES or BULLRUN token, or BULLRUN NFTs, is to grant holders access to all future tokens and NFT collections.</p>
              <p>Holding BRL should not be considered an investment. No statements made in this document, nor any BULLRUN communication channels, nor by any BULLRUN &ldquo;community members&rdquo; or holders, should be considered financial advice.</p>
              <p>BRL holders should not expect any &ldquo;return on investment&rdquo;, nor that the &ldquo;BULLRUN team&rdquo; will work to provide value to their holdings.</p>
            </div>
            <p className="copy">© {new Date().getFullYear()} KILLERWHALE.FUN</p>
          </div>
        </footer>
      </main>
    </>
  );
}
