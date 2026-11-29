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
      if (visible) video.play().catch(() => { });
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
    video.play().catch(() => { });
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
        <span className="hb-clabel">$KLW Contract Address</span>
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


// "KILLER WHALE – A Decentralized Community Token" section
function RocketLines() {
  return (
    <svg className="rocket-lines" viewBox="0 0 1000 1000" preserveAspectRatio="none" aria-hidden="true">
      {Array.from({ length: 7 }, (_, i) => {
        const x = [120, 380, 640, 880, 250, 510, 770][i];
        const b = (i % 2 ? -1 : 1) * (160 + (i % 3) * 50);
        return (
          <path
            key={i}
            d={`M${x} 1050 C ${x} 650, ${x + b * 0.25} 250, ${x + b} -50`}
            pathLength={100}
            style={{ animationDelay: `${i < 4 ? i * 0.25 : 2.2 + (i - 4) * 0.25}s` }}
          />
        );
      })}
    </svg>
  );
}

function IntroSection({ className, titleId }: { className: string; titleId: string }) {
  return (
    <section className={`klw-intro ${className}`} aria-labelledby={titleId}>
      <RocketLines />
      <div className="wrap">
        <div className="klw-intro-card reveal tilt">
          <h2 id={titleId} className="klw-intro-title">
            KILLER WHALE <span className="gold-text">A Decentralized Community Token</span>
          </h2>
          <div className="klw-intro-cols">
            <p>
              <b>KILLER WHALE (KLW)</b> is a groundbreaking cryptocurrency that aims to revolutionize the token landscape on the <b>Ethereum blockchain</b>. It is fully dedicated to creating a community centered around crypto whales, individuals who hold substantial amounts of cryptocurrencies. With <b>zero pre-sale</b> and <b>no allocated team tokens</b>, KLW emphasizes transparency and decentralization, ensuring that the community plays a crucial role in its governance and direction. A significant feature of KILLER WHALE is its deflationary mechanism, which utilizes a <b>1% burning tax</b> on transactions, thereby gradually reducing the total supply while enhancing liquidity.
            </p>
            <div className="klw-divider" aria-hidden>
              <span className="klw-divider-line" />
              <i className="klw-divider-dot" />
              <Image className="klw-divider-coin" src="/kw/coin.webp" alt="" width={40} height={40} />
              <i className="klw-divider-dot" />
              <span className="klw-divider-line" />
            </div>
            <p>
              The token is designed to promote a vibrant ecosystem known as the <b>Bullrun</b>, where community members can thrive together. Liquidity is a key element of this ecosystem, as <b>100% of the KLW token supply</b> is locked in the liquidity pool, providing a stable foundation for trading while allowing participants peace of mind. The liquidity pool is <b>secured for 100 years</b>, ensuring the ecosystem remains robust and self-sufficient, a vital aspect for investors and traders alike. This innovative approach underscores KILLER WHALE&apos;s commitment to fostering a sustainable environment for all community members.
            </p>
          </div>
        </div>
      </div>
    </section>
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
              src="/kw/hero-banner-v5.webp"
              alt="Welcome to KILLERWHALE.FUN – Home of the Whales. Think big, ride with the whales, build generational wealth."
              width={1672}
              height={941}
              sizes="100vw"
              className="hb-img-desk"
              priority
            />
            <Image
              src="/kw/hero-mobile-banner-v2.webp"
              alt="Welcome to KILLERWHALE.FUN – Home of the Whales. Deep liquidity, true burn (1%), strong community, long-term wealth. Think big, ride the whale, build generational wealth."
              width={941}
              height={1672}
              sizes="100vw"
              className="hb-img-mob"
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
              <div className="hero-slogan"><span className="shine">THINK BIG. RIDE THE WHALE. BUILD GENERATIONAL WEALTH</span></div>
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
                ].map((t) => (
                  <span key={t}><i className="tdot" />{t}</span>
                ))}
              </div>
            ))}
          </div>
        </div>

        {/* INTRO: DECENTRALIZED COMMUNITY TOKEN */}
        <IntroSection className="" titleId="klw-intro-title" />

        {/* WELCOME BANNER */}
        <section className="about-img banner-titled" aria-labelledby="first-token-title">
          <div className="banner-title">
            <h2 id="first-token-title" className="gold-text">KILLERWHALE</h2>
            <p className="first-token-sub">FIRST TOKEN DEDICATED TO CRYPTO WHALES</p>
          </div>
          <Image className="img-desk" src="/kw/welcome-desktop-v2.webp" alt="KillerWhale, the first token ever dedicated to crypto whales: a healthy mix of making money while having fun, and a movement to bring the top predators of the industry to the Bullrun ecosystem" width={1600} height={900} sizes="100vw" />
          <Image className="img-mob" src="/kw/welcome-mobile-v2.webp" alt="KillerWhale, the first token ever dedicated to crypto whales: a healthy mix of making money while having fun, and a movement to bring the top predators of the industry to the Bullrun ecosystem" width={941} height={1672} sizes="100vw" />
        </section>

        {/* MISSION: TOP 1% */}
        <section className="klw-intro klw-mission" aria-labelledby="klw-mission-title">
          <RocketLines />
          <div className="wrap">
            <div className="klw-intro-card reveal tilt">
              <h2 id="klw-mission-title" className="klw-intro-title">
                OUR MISSION <span className="gold-text">Uniting the Top 1% of Crypto Investors</span>
              </h2>
              <p>
                <b>KILLER WHALE</b> takes pride in its mission to gather the <b>top 1% of crypto investors</b> and create a dedicated collective that influences market trends and drives prices upward. The whales, often regarded as the <b>silent force</b> in the cryptocurrency realm, wield the power to influence market movements, making their collective actions crucial to the stability and growth of the cryptocurrency market. Overall, <b>KILLER WHALE (KLW)</b> represents not just a token but a <b>movement</b> that seeks to unify its holders under the principles of shared responsibility and strategic investment, carving a significant niche within the ever-evolving crypto landscape.
              </p>
            </div>
          </div>
        </section>

        {/* ABOUT BANNER */}
        <section id="about" className="about-img" aria-label="Our mission: uniting the top 1% of crypto investors">
          <Image src="/kw/our-mission-banner.webp" alt="Our Mission: uniting the top 1% of crypto investors. A golden $KLW Killer Whale coin between two orcas in a deep-sea treasure scene" width={1672} height={941} sizes="100vw" className="img-desk" />
          <Image src="/kw/our-mission-banner-mobile.webp" alt="Our Mission: uniting the top 1% of crypto investors. A golden $KLW Killer Whale coin between two orcas in a deep-sea treasure scene" width={941} height={1672} sizes="100vw" className="img-mob" />
        </section>

        {/* WHO ARE CRYPTO WHALES BANNER */}
        <section className="about-img banner-titled" aria-labelledby="crypto-whales-title">
          <div className="banner-title">
            <h2 id="crypto-whales-title" className="gold-text">WHO ARE CRYPTO WHALES</h2>
          </div>
          <Image src="/kw/ride-whales-banner-v2.webp" alt="Whales are the silent celebrities of the crypto world. They are not without their own paparazzi, called whale-watchers. We do not follow the market. We are the market. We move the market. Long term holding, strong community. Crypto whales in suits and evening gowns celebrate around KLW coins and champagne beside a yacht, with photographers and the KILLERWHALE.FUN sign behind them." width={1672} height={941} sizes="100vw" className="img-desk" />
          <Image src="/kw/ride-whales-banner-mobile-v3.webp" alt="KILLERWHALE.FUN: we do not follow the candles, we create candles. Come ride with the whales. Crypto whales in tuxedos and evening gowns celebrating with champagne, gold coins and diamonds beside a KillerWhale superyacht, a private jet and a leaping whale" width={941} height={1672} sizes="100vw" className="img-mob" />
        </section>

        {/* IMPACT LINE */}
        <section className="impact-sec impact-v2">
          <RocketLines />
          <div className="wrap">
            <SecHead title="WHALES NAVIGATE THE SEA" />
            <div className="impact-grid reveal tilt">
              <div className="impact-ripple" aria-hidden="true">
                <span /><span /><span />
                <svg viewBox="0 0 64 64"><path d="M6 38c8-14 30-20 46-8 3 2 6 1 7-2-1 9-9 14-18 13l-2 7-5-6c-9 1-20-1-28-4Z" fill="currentColor" /></svg>
              </div>
              <h3 className="impact-statement">
                As these crypto whales navigate the <em>crypto seas</em>, their actions create <em>impact cascades</em>, resonating far beyond their holdings.
              </h3>
            </div>
          </div>
        </section>

        {/* JOURNEY BANNER */}
        <section className="journey-banner" role="img" aria-label="We don't follow the market – we are the market. KLW whales riding jet skis." />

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
          <RocketLines />
          <div className="wrap">
            <SecHead title="WHALES IMPACT LIQUIDITY" />
            <div className="impact-grid reveal tilt">
              <div className="impact-ripple" aria-hidden="true">
                <span /><span /><span />
                <svg viewBox="0 0 64 64"><path d="M6 38c8-14 30-20 46-8 3 2 6 1 7-2-1 9-9 14-18 13l-2 7-5-6c-9 1-20-1-28-4Z" fill="currentColor" /></svg>
              </div>
              <p className="impact-statement">
                The whales significantly impact <em>liquidity</em> and <em>price stability</em> within the cryptocurrency realm. Their <em>substantial holdings</em> give them power over the amount of liquidity available.
              </p>
            </div>
          </div>
          <h2 className="foot-quote whales-quote">
            <span>WHALES ACCUMULATE IN SILENCE</span>
            <b>HOLD THROUGH STORMS · LONG HORIZONS · DEEP POCKETS</b>
          </h2>
          <div className="orn-frame">
            <Image className="whales-banner reveal img-desk" src="/kw/whales-banner-v7.webp" alt="KILLERWHALE.FUN – we do not chase the candles; we create candles. We build the floor when they panic sell. Crypto whales in evening wear celebrating among gold bars and diamonds beside a private jet, a superyacht and a leaping whale" width={1672} height={941} sizes="100vw" />
            <Image className="whales-banner whales-mob-v2 reveal img-mob" src="/kw/whales-banner-mobile-v5.webp" alt="We do not chase the candles; we create candles. We build the floor when they panic sell. Crypto whales in evening wear celebrating among gold bars and diamonds beside a private jet, a superyacht and a leaping whale" width={941} height={1672} sizes="100vw" />
          </div>
        </section>

        {/* LIQUIDITY — hidden for now. Set SHOW_LIQUIDITY = true (top of file) to bring it back. */}
        {SHOW_LIQUIDITY && (
          <section id="liquidity" className="block liquidity">
            <div className="wrap">
              <p className="kicker reveal">WE BRING AWARENESS TO THE IMPORTANCE OF LIQUIDITY AND SUSTAINABLE FUNDAMENTALS</p>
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

        {/* COMMUNITY / SOCIAL NETWORK: title + journey text */}
        <section id="community-head" className="block alt comm-head">
          <RocketLines />
          <div className="wrap">
            <SecHead title="SOCIAL NETWORK" sub="COMMUNITY" />
            <h2 className="journey-text reveal tilt glow-box">
              <span className="jw">ENJOY THE JOURNEY ON OUR WAY TO </span><span className="jy">THE TOP</span>
              <span className="jw">, AS WE MAKE HISTORY OF BUILDING THE </span>
              <span className="jy">LARGEST WHALE COMMUNITY</span>
              <span className="jw"> IN THE CRYPTO SPACE</span>
            </h2>
          </div>
        </section>

        {/* SOCIAL NETWORK BANNER */}
        <section id="community" className="about-img" aria-label="KillerWhale social network">
          <Image src="/kw/social-network-banner-v2.webp" alt="KillerWhale Network Mission: KillerWhale social network, roles and participation in the community: contributor, moderator, leader, content creator, social media influencer and community ambassador" width={1672} height={941} sizes="100vw" className="img-desk" />
          <Image src="/kw/social-network-banner-mobile-v2.webp" alt="KillerWhale Network Mission: KillerWhale social network, roles and participation in the community: contributor, moderator, leader, content creator, social media influencer and community ambassador. KillerWhale Bullrun community is a movement." width={941} height={1672} sizes="100vw" className="img-mob" />
        </section>
        {/* ECOSYSTEM BANNER: BullRun.life, Survivor.ws, KillerWhale.fun */}
        <section className="about-img eco-banner banner-titled" aria-labelledby="eco-banner-title">
          <div className="banner-title">
            <h2 id="eco-banner-title" className="gold-text">BULLRUN ECOSYSTEM TOKENS &amp; PROJECTS</h2>
          </div>
          <Image src="/kw/ecosystem-banner.webp" alt="The BullRun ecosystem: a golden bull, a crowned queen and a killer whale surrounded by KLW coins, with the sites BULLRUN.LIFE, SURVIVOR.WS and KILLERWHALE.FUN" width={1672} height={941} sizes="100vw" className="img-desk" />
          <Image src="/kw/ecosystem-banner-mobile.webp" alt="The BullRun ecosystem: a golden bull, a crowned queen and a killer whale surrounded by KLW coins, with the sites BULLRUN.LIFE, SURVIVOR.WS and KILLERWHALE.FUN" width={941} height={1672} sizes="100vw" className="img-mob" />
        </section>

        {/* ECOSYSTEM */}
        <section id="ecosystem" className="block eco-section">
          <RocketLines />
          <div className="wrap">
            <div className="eco-grid">
              {[
                { name: "BULLRUN", ticker: "BRL", img: "/images/bull.webp", site: "https://bullrun.life/", tg: "https://t.me/BullrunLife", x: "https://twitter.com/BullrunLife/", desc: "Pioneering the BullRun ecosystem — the undisputed liquidity king of utility tokens." },
                { name: "SURVIVOR", ticker: "SRV", img: "/images/surv.webp", site: "http://Survivor.ws", tg: "", x: "https://twitter.com/SURVIVOR_ws/", yt: "https://www.youtube.com/live/J3DjsYrE1dE?si=BpVLhNgSUcFzRVBi", desc: "Empowering resilience and sustainable decentralization across the cryptocurrency realm." },
                { name: "KILLER WHALE", ticker: "KLW", img: "/images/wha.webp", site: "https://killerwhale.fun/", tg: TG_URL, x: X_URL, desc: "The premier token dedicated to crypto whales, deep liquidity, and sustainable tokenomics." },
              ].map((e, i) => (
                <div className="eco-card reveal tilt" key={e.name} style={{ transitionDelay: `${i * 0.12}s` }}>
                  <div className="eco-coin-showcase">
                    <div className="eco-coin-glow" />
                    <Image src={e.img} alt={e.name} width={260} height={260} unoptimized loading="lazy" className={`eco-coin-img eco-coin-${e.ticker.toLowerCase()}`} />
                  </div>
                  <div className="eco-card-body">
                    <span className="eco-ticker-badge">{e.ticker}</span>
                    <h3 className="eco-card-title">{e.name}</h3>
                    <p className="eco-card-desc">{e.desc}</p>
                    <div className="eco-card-actions">
                      <Ext href={e.site} className="eco-btn eco-btn-main">Website</Ext>
                      {e.tg && <Ext href={e.tg} className="eco-btn eco-btn-sub">Telegram</Ext>}
                      <Ext href={e.x} className="eco-btn eco-btn-sub">Twitter / X</Ext>
                      {"yt" in e && e.yt && <Ext href={e.yt} className="eco-btn eco-btn-sub">YouTube</Ext>}
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div className="eco-intro-box reveal tilt">
              <p>
                There are many challenges, but also opportunities within blockchain technology. Those who will come up with
                effective and proven solutions will benefit the most and stand strong as market leaders.
              </p>
            </div>
            <div className="eco-media reveal">
              <span className="eco-media-label">Official Channels</span>
              <div className="eco-media-links">
                <Ext href="https://youtube.com/@SteveBullRun?si=3gwdJSYpxow7qd-a" className="eco-yt-btn">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" /></svg>
                  <span>Steve BullRun</span>
                </Ext>
                <Ext href="https://www.youtube.com/live/J3DjsYrE1dE?si=BpVLhNgSUcFzRVBi" className="eco-yt-btn">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" /></svg>
                  <span>SURVIVOR BULLRUN WOMEN</span>
                </Ext>
              </div>
            </div>
          </div>
        </section>


        {/* HOW TO BUY BANNER */}
        <section className="about-img htb-banner banner-titled" aria-labelledby="simple-methods-title">
          <div className="banner-title">
            <h2 id="simple-methods-title" className="gold-text">SIMPLE METHODS TO BUY KILLERWHALE</h2>
          </div>
          <Image src="/kw/how-to-buy-banner-6.webp" alt="How to buy KillerWhale token: 1) get a wallet such as MetaMask, 2) fund it with ETH, 3) connect to Uniswap and buy KILLERWHALE, 4) swap ETH for KLW. 1% transaction tax, set slippage to 2%. Always verify the contract address and slippage before swapping, and never share your seed phrase." width={1675} height={939} sizes="100vw" className="img-desk" />
          <Image src="/kw/how-to-buy-banner-mobile.webp" alt="How to buy KillerWhale token: 1) get a wallet such as MetaMask, 2) fund it with ETH, 3) connect to Uniswap and buy KILLERWHALE, 4) swap ETH for KLW. 1% transaction tax, set slippage to 2%. Always verify the contract address and slippage before swapping, and never share your seed phrase." width={941} height={1672} sizes="100vw" className="img-mob" />
        </section>

        {/* HOW TO BUY */}
        <section id="how-to-buy" className="block alt">
          <div className="wrap">
            <SecHead title="HOW TO BUY KILLERWHALE TOKEN" />
            <ol className="htb reveal">
              {([
                ["wallet", "Get a wallet", <>Download <b>MetaMask</b> (or your wallet of choice) free from the App Store or Google Play. On desktop, add the Chrome extension.</>, "metamask.io", "https://metamask.io/download/"],
                ["diamond", "Fund it with ETH", <>Buy <b>ETH</b> directly in MetaMask, transfer from another wallet, or buy on an exchange and send it to your wallet.</>, null, null],
                ["link", "Connect to Uniswap", <>Open <b>app.uniswap.org</b> in Chrome or the MetaMask browser, connect your wallet, paste the <b>KILLERWHALE contract address</b> and sign when prompted.</>, "app.uniswap.org", BUY_URL],
                ["swap", "Swap for KLW", <>Swap ETH for <b>KILLERWHALE</b>. There is a <b>1% tax</b>, so set your slippage to <b>2%</b>.</>, "Slippage 2%", null],
              ] as const).map(([ic, t, d, tag, href], i) => (
                <li className="htb-step" key={t} style={{ transitionDelay: `${i * 0.12}s` }}>
                  <span className="htb-node" aria-hidden>{i + 1}</span>
                  <div className="htb-card tilt">
                    <span className="htb-ic"><Icon name={ic} size={24} /></span>
                    <span className="htb-kicker">Step 0{i + 1}</span>
                    <h3>{t}</h3>
                    <p>{d}</p>
                    {tag && (href
                      ? <Ext className="htb-tag" href={href}>{tag} <span aria-hidden>&rarr;</span></Ext>
                      : <span className="htb-tag">{tag}</span>)}
                  </div>
                </li>
              ))}
            </ol>
            <CopyBox label="KLW CONTRACT ADDRESS:" />
            <div className="center reveal">
              <Ext className="btn-buy small" href={BUY_URL}><Icon name="cart" size={28} /><span><b>BUY KILLERWHALE</b></span></Ext>
            </div>
          </div>
        </section>

        {/* TOKENOMICS INFOGRAPHICS (desktop only) */}
        <section className="about-img tok-info" aria-label="KillerWhale tokenomics and security overview">
          <Image className="img-desk" src="/kw/tokenomics-info-6.webp" alt="KILLERWHALE.FUN tokenomics: total supply 44,440,000,000. The tax wallet has been blacklisted and the contract renounced. No team tokens, no presale, no whitelist, 100% of tokens went to the liquidity pool, 100% community driven, decentralized and transparent, LP locked for 100 years, 1% true burn on every buy and sell, contract renounced" width={1672} height={941} sizes="100vw" />
          <Image className="img-mob" src="/kw/tokenomics-info-mobile-2.webp" alt="KillerWhale tokenomics: 44,440,000,000 KLW total supply, liquidity locked for 100 years, 100% liquidity-pool allocation, 1% true burn on every buy and sell, 0% team tokens, 0% presale, tax wallet blacklisted, contract renounced, 100% community driven and decentralized" width={1024} height={1536} sizes="100vw" />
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
                <li><i className="hollow" /><b>0%</b><span>Team tokens · Presale · Whitelist</span></li>
                <li><i style={{ background: "#2a5bd7" }} /><b>100Y</b><span>LP locked for 100 years</span></li>
              </ul>
            </div>
            {/* DESIGNED TITLE TO MATCH THE SECTIONS ABOVE */}
            <div className="tok-sec-head reveal">
              <span className="tok-sec-pill">100% FAIR &amp; VERIFIED</span>
              <h3 className="tok-sec-title">
                <span>Contract Security</span> <b className="gold-text">&amp; Transparency</b>
              </h3>
            </div>

            {/* SECURITY ANNOUNCEMENT BANNER */}
            <div className="tok-renounced-bar reveal">
              <span className="tok-shield-ic"><Icon name="shield" size={24} /></span>
              <p>The Tax Wallet Has Been Blacklisted And The Contract Has Been Renounced, Preventing Anyone From Rescuing The Tax Wallet From The Blacklist.</p>
            </div>

            {/* HIGH QUALITY LUXURY CARDS */}
            <div className="tok-fair-grid">
              <div className="tok-fair-card reveal tilt">
                <span className="tok-card-ic"><Icon name="lock" size={24} /></span>
                <span className="tok-card-kicker">FAIR LAUNCH GUARANTEE</span>
                <h4>NO TEAM TOKENS · NO PRESALE · NO WHITELIST</h4>
                <p className="tok-card-desc">Developers received zero free token allocations. There was no private sale or whitelist advantage prior to launch, ensuring complete fairness for every investor from day one.</p>
              </div>

              <div className="tok-fair-card reveal tilt" style={{ transitionDelay: ".12s" }}>
                <span className="tok-card-ic"><Icon name="drop" size={24} /></span>
                <span className="tok-card-kicker">LIQUIDITY ALLOCATION</span>
                <h4>100% OF TOKENS TO LIQUIDITY POOL</h4>
                <p className="tok-card-desc">100% of all tokens were paired directly into the public Liquidity Pool at launch, creating the deepest possible trading floor and empowering holders to exit or enter freely.</p>
              </div>

              <div className="tok-fair-card reveal tilt" style={{ transitionDelay: ".24s" }}>
                <span className="tok-card-ic"><Icon name="globe" size={24} /></span>
                <span className="tok-card-kicker">DECENTRALIZED MOVEMENT</span>
                <h4>100% COMMUNITY DRIVEN · 100% TRANSPARENT</h4>
                <p className="tok-card-desc">Ownership is permanently renounced with zero administrative backdoor control. The community leads the charge in true decentralized spirit — no minting, no tax hikes, no blacklisting.</p>
              </div>
            </div>
          </div>
        </section>

        {/* SECURITY BANNER (desktop only until a mobile version exists) */}
        <section className="about-img sec-banner" aria-label="KillerWhale security overview">
          <Image src="/kw/security-banner.webp" alt="KillerWhale security: safe and secure; LP locked for 100 years with a time lock; tax wallet renounced, blacklisted and locked in perpetuity (no tax, no blacklist, no freezes); 1% true burn on every buy and sell; smart contract renounced; a fully decentralized platform driven by the community" width={1672} height={941} sizes="100vw" className="img-desk" />
        </section>

        {/* SECURITY */}
        <section id="security" className="block alt">
          <div className="wrap">
            <SecHead title="SECURITY" sub="SAFE AND SECURE" />
            <div className="stats">
              {[
                ["lock", "LP LOCKED FOR 100 YEARS", "The Tax Wallet Has Been Blacklisted and locked for 100 years, preventing anyone from rescuing the liquidity tax wallet, making the BULLRUN Ecosystem SAFE AND SECURE"],
                ["fire", "1% TRUE BURN", "The True Burn feature burns tokens, with every 1% buy and 1% sell, from the total supply. Burning reduces the supply and increases the Token Value. Scarcity in token supply causes Hyper-Deflation."],
                ["shield", "CONTRACT RENOUNCED", "Renouncing a smart contract means that the contract creator will no longer have control over it. So no one can mint new tokens, raise taxes, blacklist wallets, or use other dangerous contract functions for investors and holders."],
              ].map(([ic, t, d], i) => (
                <div className="stat reveal tilt" key={t} style={{ transitionDelay: `${i * 0.12}s` }}>
                  <span className="feat-ic"><Icon name={ic as IconName} size={28} /></span><h3>{t}</h3><span>{d}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* RUGS TO RICHES */}
        {/* EDUCATED COMMUNITY BANNER (replaces From Rugs to Riches) */}
        <section id="educated" className="about-img banner-titled" aria-labelledby="educated-title">
          <div className="banner-title">
            <h2 id="educated-title" className="gold-text">AN EDUCATED COMMUNITY IS AN INFORMED COMMUNITY</h2>
            <p className="first-token-sub">WE EDUCATE. INFORM. EMPOWER</p>
          </div>
          <Image src="/kw/educated-community-banner.webp" alt="An educated community is an informed community. We educate, inform, empower. An educated, informed and empowered individual understands that blockchain technology can take full control of their digital assets, verify information independently and build decentralized solutions without relying on middlemen. Financial independence and wealth building: understanding how blockchain networks operate shifts power from traditional institutions back to the individual. Knowledge is power." width={1672} height={941} sizes="100vw" className="img-desk" />
          <Image src="/kw/educated-community-banner-mobile.webp" alt="An educated community is an informed community. We educate, inform, empower. Knowledge is power." width={941} height={1672} sizes="100vw" className="img-mob" />
        </section>

        {/* CONTACT / FOOTER */}
        <h2 className="foot-quote">
          <span>WHEN WHALES SHIFT, CHARTS FOLLOW</span>
          <b>WHALES MOVE THE TIDE, NOT THE NOISE</b>
        </h2>
        {/* "THE DEEP HAS POWER" banner (between the quote strip and the footer) */}
        <section className="about-img deep-power" aria-label="The deep has power">
          <Image src="/kw/deep-has-power-v2.webp" alt="The deep has power – a muscular killer whale bursting from a stormy sea holding a gold KillerWhale coin" width={1672} height={941} sizes="100vw" className="img-desk" />
          <Image src="/kw/deep-has-power-mobile-v2.webp" alt="The deep has power – a muscular killer whale bursting from a stormy sea holding a gold KillerWhale coin" width={941} height={1672} sizes="100vw" className="img-mob" />
        </section>
        <h2 className="foot-quote">
          <span>THINK BIG · RIDE WITH THE WHALES</span>
          <b>BUILD GENERATIONAL WEALTH</b>
        </h2>
        <footer id="contact" className="foot">
          <div className="wrap">
            <Logo size={150} className="foot-logo" />
            <div className="socials">
              <Ext href={TG_URL} className="btn-small">Telegram</Ext>
              <Ext href={X_URL} className="btn-small">Twitter / X</Ext>
              <Ext href={DEX_URL} className="btn-small">Chart</Ext>
            </div>
            <Ext className="btn-buy small" href={BUY_URL}><Icon name="cart" size={28} /><span><b>BUY NOW</b></span></Ext>
            <div className="disc">
              <h3 className="disc-title">Disclaimer</h3>
              <p>The content provided on the KILLERWHALE.FUN website is intended solely for educational purposes. It is not to be construed as financial or investment advice. We strongly advise all users to conduct their own thorough research and due diligence before making any investment decisions in cryptocurrency projects. The responsibility for any financial actions taken based on the information provided on this website rests entirely with the individual user.</p>
            </div>
            <p className="foot-finale"><span>THINK BIG</span><i>✦</i><span>RIDE WITH THE WHALES</span><i>✦</i><span>BUILD GENERATIONAL WEALTH</span></p>
            <p className="copy">© {new Date().getFullYear()} KILLERWHALE.FUN</p>
          </div>
        </footer>
      </main>
    </>
  );
}
