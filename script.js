const PASSCODE = "2027";
const NEW_YEAR_2027 = new Date("2027-01-01T00:00:00").getTime();

const CARD_CONFIG = {
  coverTitle: "Happy New Year 2027",
  coverSubtitle: "Every season with you made the last one unforgettable.",
  greeting: "Dearest Olive,",
  date: "January 1, 2027",
  signatureLabel: "Always in your corner,",
  signatureName: "Kristal",
  songs: ["./newyear.mp3"],
  threadStackPhotos: [
    { src: "./1.jpeg"},
    { src: "./2.jpeg"},
    { src: "./3.jpeg"},
    { src: "./4.jpeg" },
    { src: "./5.jpeg" }
  ],
  poeticLines: [
    "Every wish, every promise, every dream...",
    "...and they all lead back to you.",
    "You are my 2027. You are my jigar ka tukda.",
    "— Kristal ❤"
  ],
  message: `Happy New Year 2027! As one chapter closes and another opens, I just want you to know how grateful I am for every conversation, every joke, and every quiet moment you stayed.

May this year bring you lighter mornings, calmer nights, and wins that make you proud. Whatever 2027 asks of you, you won't have to face it alone.`
};

const LETTER_PAGES = [
  { heading: " · Main Wish", body: "May 2027 clear out the noise that drained you last year and leave room for steady peace. May this new year be a new beginning for you to embrace.", signoff: "Celebrate with fun!" },
  { heading: " · Know Your Worth", body: "Keep chasing the goals that scare you a little, cause you've already survived every hard day up to now.", signoff: "Always cheering you on" },
  { heading: " · Additional Blessings", body: "New calendar, New you. I'm glad I get to watch you grow into this next year.  No matter what, i'll always be there by your side. You won't have to face any challenges alone.", signoff: "Happy 2027" }
];

const ALBUM_VIDEOS = [
  { tag: "Clip 1", src: "./clip1.mp4", caption: "Cute little girl with her new looks😍." },
  { tag: "Clip 2", src: "./clip2.mp4", caption: "Gangster aafnai para ma😎." },
  { tag: "Clip 3", src: "./clip3.mp4", caption: "Heroine ko act🫡." }
];

// --- DOM Refs ---
const bgMusic = document.getElementById("bgMusic");
const musicToggle = document.getElementById("musicToggle");
const gateScreen = document.getElementById("gateScreen");
const surpriseScreen = document.getElementById("surpriseScreen");
const gateForm = document.getElementById("gateForm");
const passcodeInput = document.getElementById("passcodeInput");
const gateHint = document.getElementById("gateHint");
const persistentCountdown = document.getElementById("persistentCountdown");

const stage = document.getElementById("stage");
const portal = document.getElementById("portal");
const portalStage = document.getElementById("portalStage");
const continueFromLetterBtn = document.getElementById("continueFromLetterBtn");
const mainCard = document.getElementById("mainCard");

const countdownStage = document.getElementById("countdownStage");
const typedGreeting = document.getElementById("typedGreeting");
const wishInput = document.getElementById("wishInput");
const releaseLanternBtn = document.getElementById("releaseLanternBtn");
const lanternStatus = document.getElementById("lanternStatus");
const celebrateNowBtn = document.getElementById("celebrateNowBtn");
const continueToMemoriesBtn = document.getElementById("continueToMemoriesBtn");

const threadStackStage = document.getElementById("threadStackStage");
const threadDeck = document.getElementById("threadDeck");
const playReelBtn = document.getElementById("playReelBtn");
const cycleDeckBtn = document.getElementById("cycleDeckBtn");
const threadDeckStatus = document.getElementById("threadDeckStatus");
const backToLanternsBtn = document.getElementById("backToLanternsBtn");
const openAlbumBtn = document.getElementById("openAlbumBtn");

const albumStage = document.getElementById("albumStage");
const albumIndicator = document.getElementById("albumIndicator");
const albumCurrentPage = document.getElementById("albumCurrentPage");
const albumFlipSheet = document.getElementById("albumFlipSheet");
const albumFlipFront = document.getElementById("albumFlipFront");
const albumFlipBack = document.getElementById("albumFlipBack");
const prevPageBtn = document.getElementById("prevPageBtn");
const nextPageBtn = document.getElementById("nextPageBtn");
const continueFromAlbumBtn = document.getElementById("continueFromAlbumBtn");

const wishesStage = document.getElementById("wishesStage");
const letterIndicator = document.getElementById("letterIndicator");
const vintageHeading = document.getElementById("vintageHeading");
const vintageLetterBody = document.getElementById("vintageLetterBody");
const vintageSignoff = document.getElementById("vintageSignoff");
const prevLetterBtn = document.getElementById("prevLetterBtn");
const nextLetterBtn = document.getElementById("nextLetterBtn");

const poeticStage = document.getElementById("poeticStage");
const poeticLines = document.getElementById("poeticLines");
const backToReelFromPoeticBtn = document.getElementById("backToReelFromPoeticBtn");
const replaySurpriseBtn = document.getElementById("replaySurpriseBtn");

const confettiCanvas = document.getElementById("confettiCanvas");
const splashCanvas = document.getElementById("splashCanvas");

let trackIndex = 0;
let musicEnabledByUser = true;
let userMuted = false;
let videoDucked = false;
let albumPageIndex = 0;
let isFlipping = false;
let letterPageIndex = 0;
let letterTimer = null;
let revealedCards = new Set();
let activeThreadIndex = 0;
let stackMode = false;
let reelTimer = null;
let isThreadTransitioning = false;

bgMusic.volume = 0.7;

function loadTrack(idx) {
  const songs = (CARD_CONFIG.songs || []).filter(Boolean);
  if (!songs.length) return;
  trackIndex = ((idx % songs.length) + songs.length) % songs.length;
  bgMusic.loop = songs.length === 1;
  bgMusic.src = songs[trackIndex];
}

function syncMusicButton() {
  if (videoDucked) {
    musicToggle.textContent = "Music: Muted";
    musicToggle.classList.remove("playing");
    musicToggle.setAttribute("aria-pressed", "false");
    return;
  }
  if (userMuted) {
    musicToggle.textContent = "Music: Off";
    musicToggle.classList.remove("playing");
    musicToggle.setAttribute("aria-pressed", "false");
    return;
  }
  const isOn = !bgMusic.paused && !bgMusic.muted;
  musicToggle.textContent = isOn ? "Music: On" : "Music: Off";
  musicToggle.classList.toggle("playing", isOn);
  musicToggle.setAttribute("aria-pressed", String(isOn));
}

function setMusicState(play, recordUserPreference = true) {
  if (recordUserPreference) {
    musicEnabledByUser = play;
    userMuted = !play;
  }
  if (!bgMusic.src) loadTrack(0);

  if (play) {
    userMuted = false;
    videoDucked = false;
    bgMusic.muted = false;
    bgMusic.play()
      .then(() => syncMusicButton())
      .catch(() => {
        musicToggle.textContent = "Music: On";
        musicToggle.classList.add("playing");
        musicToggle.setAttribute("aria-pressed", "true");
      });
  } else {
    bgMusic.pause();
    syncMusicButton();
  }
}

function isAnyVideoPlaying() {
  return Array.from(albumStage.querySelectorAll("video")).some(
    (v) => !v.paused && !v.ended
  );
}

function duckBackgroundForVideo(isVideoPlaying) {
  if (isVideoPlaying) {
    videoDucked = true;
    bgMusic.muted = true;
    bgMusic.pause();
    syncMusicButton();
  } else if (!isAnyVideoPlaying()) {
    videoDucked = false;
    if (!userMuted && musicEnabledByUser) {
      setMusicState(true, false);
    } else {
      bgMusic.pause();
      syncMusicButton();
    }
  }
}

function unlockAudioOnFirstGesture() {
  const onGesture = (e) => {
    if (e.target && e.target.closest && e.target.closest("#musicToggle")) return;
    if (userMuted || !musicEnabledByUser || videoDucked) return;
    if (bgMusic.paused) {
      setMusicState(true, false);
    }
    window.removeEventListener("pointerdown", onGesture, true);
    window.removeEventListener("keydown", onGesture, true);
  };
  window.addEventListener("pointerdown", onGesture, { capture: true, passive: true });
  window.addEventListener("keydown", onGesture, { capture: true });
}

musicToggle.addEventListener("click", (e) => {
  e.stopPropagation();
  if (videoDucked && isAnyVideoPlaying()) {
    albumStage.querySelectorAll("video").forEach((v) => v.pause());
    duckBackgroundForVideo(false);
    return;
  }
  const currentlyOn = !userMuted && !bgMusic.paused && !bgMusic.muted;
  setMusicState(!currentlyOn, true);
});

bgMusic.addEventListener("play", () => {
  if (!userMuted && !videoDucked) syncMusicButton();
});
bgMusic.addEventListener("pause", syncMusicButton);

loadTrack(0);
musicToggle.textContent = "Music: On";
musicToggle.classList.add("playing");
musicToggle.setAttribute("aria-pressed", "true");
setMusicState(true, false);
unlockAudioOnFirstGesture();

function pauseAllAlbumVideos() {
  albumStage.querySelectorAll("video").forEach((v) => v.pause());
  duckBackgroundForVideo(false);
}

function showMainSubstage(targetStage) {
  clearTimeout(reelTimer);
  isThreadTransitioning = false;
  pauseAllAlbumVideos();
  duckBackgroundForVideo(false);
  portalStage.classList.add("hidden");
  mainCard.classList.remove("hidden");
  [countdownStage, threadStackStage, albumStage, wishesStage, poeticStage].forEach((el) => el.classList.add("hidden"));
  targetStage.classList.remove("hidden");
}

function renderThreadDeck(animMode = null) {
  const photos = CARD_CONFIG.threadStackPhotos || [];
  threadDeck.innerHTML = "";
  photos.forEach((photo, idx) => {
    const isRevealed = revealedCards.has(idx);
    const isActive = idx === activeThreadIndex;
    const card = document.createElement("article");
    card.className = `thread-card${isRevealed ? " revealed" : ""}${isActive ? " active-stage" : ""}${stackMode ? " stack-mode" : ""}`;
    card.style.setProperty("--tx", stackMode ? `${photo.tx ?? 0}px` : "0px");
    card.style.setProperty("--ty", stackMode ? `${photo.ty ?? 0}px` : "0px");
    card.style.setProperty("--rot", stackMode ? `${photo.rot ?? 0}deg` : "0deg");
    card.style.setProperty("--z", String(idx + 2));

    if (isActive && animMode === "pop") {
      card.classList.add("popping");
    } else if (isActive && animMode === "bounce-turn") {
      card.classList.add("bounce-turn-in");
    }

    const slot = document.createElement("div");
    slot.className = "thread-card-slot";
    const cover = document.createElement("div");
    cover.className = "thread-card-cover";
    cover.innerHTML = `<span>✦</span><span>Photo ${idx + 1} · Sealed</span>`;
    const img = document.createElement("img");
    img.className = "thread-card-media";
    img.src = photo.src;
    img.alt = photo.caption || "Photo memory";
    slot.appendChild(cover);
    slot.appendChild(img);

    const cap = document.createElement("p");
    cap.className = "thread-card-caption";
    cap.textContent = photo.caption || "";

    const rig = document.createElement("div");
    rig.className = "heart-thread-rig";
    const line = document.createElement("span");
    line.className = "heart-thread-line";
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "heart-thread-btn";
    btn.textContent = isRevealed ? "❤ Next Photo" : "❤ Tap Here";
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      if (isThreadTransitioning) return;

      if (!revealedCards.has(idx)) {
        revealedCards.add(idx);
        renderThreadDeck("pop");
      } else {
        isThreadTransitioning = true;
        card.classList.add("twisting-out");
        setTimeout(() => {
          activeThreadIndex = (idx + 1) % photos.length;
          renderThreadDeck("bounce-turn");
          isThreadTransitioning = false;
        }, 320);
      }
    });
    rig.appendChild(line);
    rig.appendChild(btn);

    card.appendChild(slot);
    card.appendChild(cap);
    card.appendChild(rig);
    threadDeck.appendChild(card);
  });

  threadDeckStatus.textContent = stackMode
    ? `Stacked photos (${revealedCards.size}/${photos.length} revealed)`
    : `Photo ${activeThreadIndex + 1} of ${photos.length} — tap the photo to reveal.`;
}

function playVideoStyleReel() {
  const photos = CARD_CONFIG.threadStackPhotos || [];
  if (!photos.length) return;
  clearTimeout(reelTimer);
  isThreadTransitioning = false;
  stackMode = false;
  let step = 0;
  const showStep = () => {
    activeThreadIndex = step;
    revealedCards.add(step);
    renderThreadDeck("pop");
    reelTimer = setTimeout(() => {
      const currentCard = threadDeck.querySelector(".thread-card.active-stage");
      if (currentCard) currentCard.classList.add("recoiling");
      reelTimer = setTimeout(() => {
        step += 1;
        if (step < photos.length) showStep();
        else {
          stackMode = true;
          renderThreadDeck(null);
          threadDeckStatus.textContent = "All photos revealed — open the Video Album next.";
        }
      }, 380);
    }, 1550);
  };
  showStep();
}

playReelBtn.addEventListener("click", playVideoStyleReel);
cycleDeckBtn.addEventListener("click", () => {
  clearTimeout(reelTimer);
  isThreadTransitioning = false;
  stackMode = false;
  activeThreadIndex = (activeThreadIndex + 1) % Math.max(1, (CARD_CONFIG.threadStackPhotos || []).length);
  renderThreadDeck("bounce-turn");
});

continueFromLetterBtn.addEventListener("click", () => {
  showMainSubstage(countdownStage);
  typedGreeting.textContent = "Wishing you twelve months of gentle surprises.";
});

continueToMemoriesBtn.addEventListener("click", () => {
  showMainSubstage(threadStackStage);
  renderThreadDeck(null);
});

backToLanternsBtn.addEventListener("click", () => showMainSubstage(countdownStage));

openAlbumBtn.addEventListener("click", () => {
  showMainSubstage(albumStage);
  renderAlbumPage(0);
});

continueFromAlbumBtn.addEventListener("click", () => {
  pauseAllAlbumVideos();
  showMainSubstage(wishesStage);
  renderLetterPage(0);
});

function renderPoeticFinale() {
  poeticLines.innerHTML = "";
  (CARD_CONFIG.poeticLines || []).forEach((text, i) => {
    const p = document.createElement("p");
    p.className = `poetic-line${i === 2 ? " emphasis" : ""}`;
    p.textContent = text;
    poeticLines.appendChild(p);
    setTimeout(() => p.classList.add("show"), 260 + i * 650);
  });
}

backToReelFromPoeticBtn.addEventListener("click", () => {
  showMainSubstage(wishesStage);
  renderLetterPage(LETTER_PAGES.length - 1);
});

function applyCardContent() {
  document.getElementById("coverTitle").textContent = CARD_CONFIG.coverTitle;
  document.getElementById("coverSubtitle").textContent = CARD_CONFIG.coverSubtitle;
  document.getElementById("letterGreeting").textContent = CARD_CONFIG.greeting;
  document.getElementById("letterDate").textContent = CARD_CONFIG.date;
  document.getElementById("letterBody").textContent = CARD_CONFIG.message;
  document.getElementById("signatureLabel").textContent = CARD_CONFIG.signatureLabel;
  document.getElementById("signatureName").textContent = CARD_CONFIG.signatureName;
  renderThreadDeck(null);
}
applyCardContent();

// Gate & Celestial Portal
gateForm.addEventListener("submit", (e) => {
  e.preventDefault();
  e.stopPropagation();
  const entered = (passcodeInput.value || "").trim();
  if (entered === PASSCODE) {
    gateHint.textContent = "";
    gateScreen.classList.remove("active");
    gateScreen.classList.add("hidden");
    surpriseScreen.classList.remove("hidden");
    surpriseScreen.classList.add("active");
    persistentCountdown.classList.remove("hidden");
    if (!userMuted) {
      try { setMusicState(true, false); } catch {}
    }
    try { launchConfetti(); } catch {}
  } else {
    gateHint.textContent = `Try ${PASSCODE} to unlock.`;
    gateForm.classList.remove("shake");
    void gateForm.offsetWidth;
    gateForm.classList.add("shake");
  }
});

function ignitePortal() {
  if (portal.classList.contains("igniting")) return;
  if (!userMuted) {
    try { setMusicState(true, false); } catch {}
  }
  portal.classList.add("igniting");
  setTimeout(() => {
    stage.classList.add("opened");
    try { launchConfetti(); } catch {}
  }, 820);
}
portal.addEventListener("click", ignitePortal);
portal.addEventListener("keydown", (e) => {
  if (e.key === "Enter" || e.key === " ") {
    e.preventDefault();
    ignitePortal();
  }
});

// Persistent Countdown + Stage Countdown
function updateCountdown() {
  const diff = Math.max(0, NEW_YEAR_2027 - Date.now());
  const pad = (n) => String(Math.floor(n)).padStart(2, "0");
  const d = pad(diff / 86400000);
  const h = pad((diff % 86400000) / 3600000);
  const m = pad((diff % 3600000) / 60000);
  const s = pad((diff % 60000) / 1000);
  document.getElementById("cdDays").textContent = d;
  document.getElementById("cdHours").textContent = h;
  document.getElementById("cdMins").textContent = m;
  document.getElementById("cdSecs").textContent = s;
  document.getElementById("hudDays").textContent = d;
  document.getElementById("hudHours").textContent = h;
  document.getElementById("hudMins").textContent = m;
  document.getElementById("hudSecs").textContent = s;
}
updateCountdown();
setInterval(updateCountdown, 1000);

releaseLanternBtn.addEventListener("click", () => {
  const wish = wishInput.value.trim() || "Peace, health, and good company";
  lanternStatus.textContent = `Lantern sent upward: "${wish}"`;
  wishInput.value = "";
  const lantern = document.createElement("div");
  lantern.textContent = "🏮";
  Object.assign(lantern.style, {
    position: "fixed", left: `${20 + Math.random() * 60}vw`, bottom: "-40px",
    fontSize: "2.4rem", zIndex: "27", pointerEvents: "none"
  });
  document.body.appendChild(lantern);
  const anim = lantern.animate(
    [{ opacity: 0.95, transform: "translateY(0) scale(0.9)" }, { opacity: 0, transform: "translateY(-95vh) scale(1.25)" }],
    { duration: 3200, easing: "ease-out", fill: "forwards" }
  );
  anim.onfinish = () => lantern.remove();
});

celebrateNowBtn.addEventListener("click", () => {
  launchConfetti();
  const ctx = splashCanvas.getContext("2d");
  splashCanvas.width = innerWidth;
  splashCanvas.height = innerHeight;
  const sparks = Array.from({ length: 48 }, () => ({
    x: innerWidth / 2, y: innerHeight / 2,
    vx: (Math.random() - 0.5) * 16, vy: (Math.random() - 0.7) * 14,
    c: ["#facc15", "#ec4899", "#fde047", "#f472b6"][Math.floor(Math.random() * 4)]
  }));
  let f = 0;
  (function step() {
    ctx.clearRect(0, 0, splashCanvas.width, splashCanvas.height);
    sparks.forEach((s) => {
      s.x += s.vx; s.y += s.vy; s.vy += 0.35;
      ctx.fillStyle = s.c; ctx.beginPath(); ctx.arc(s.x, s.y, 4, 0, Math.PI * 2); ctx.fill();
    });
    if (++f < 55) requestAnimationFrame(step);
    else ctx.clearRect(0, 0, splashCanvas.width, splashCanvas.height);
  })();
});

// Video-only Album rendering + play/hover-pause overlays + audio isolation
function buildVideoAlbumMarkup(entry) {
  return `
    <div class="album-page-tag">${entry.tag}</div>
    <div class="album-media-card">
      <div class="album-video-wrap" role="button" tabindex="0" aria-label="Play or pause ${entry.tag}">
        <video class="album-video-player" src="${entry.src}" playsinline preload="metadata"></video>
        <div class="album-play-overlay" aria-hidden="true">
          <span class="album-play-icon">▶</span>
        </div>
      </div>
      <p class="album-caption">${entry.caption}</p>
      <p class="album-video-status" aria-live="polite"></p>
    </div>
  `;
}

function bindAlbumVideoIsolation(container) {
  container.querySelectorAll(".album-video-wrap").forEach((wrap) => {
    const card = wrap.closest(".album-media-card");
    const statusEl = card ? card.querySelector(".album-video-status") : null;
    const vid = wrap.querySelector("video");
    if (!vid) return;

    vid.muted = false;
    vid.volume = 1.0;

    const setStatus = (msg) => {
      if (statusEl) statusEl.textContent = msg;
    };

    const syncOverlay = () => {
      const playing = !vid.paused && !vid.ended;
      wrap.classList.toggle("is-playing", playing);
      wrap.setAttribute("aria-label", playing ? `Pause ${vid.currentSrc || "video"}` : `Play ${vid.currentSrc || "video"}`);
    };

    const togglePlay = (e) => {
      e.preventDefault();
      if (vid.paused) {
        container.querySelectorAll("video").forEach((other) => {
          if (other !== vid) other.pause();
        });
        duckBackgroundForVideo(true);
        vid.muted = false;
        vid.volume = 1.0;
        setStatus("Playing clip audio...");
        vid.play()
          .then(() => {
            syncOverlay();
            setStatus("Playing clip audio (background music muted).");
          })
          .catch((err) => {
            console.warn("Album video play failed:", err);
            duckBackgroundForVideo(false);
            syncOverlay();
            setStatus("Could not play clip — check file path or audio codec.");
          });
      } else {
        vid.pause();
        syncOverlay();
        setStatus("Paused.");
      }
    };

    wrap.addEventListener("click", togglePlay);
    wrap.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") togglePlay(e);
    });

    vid.addEventListener("error", () => {
      duckBackgroundForVideo(false);
      syncOverlay();
      setStatus(`Video error (code ${vid.error ? vid.error.code : "unknown"}). Check ${vid.currentSrc || vid.getAttribute("src")}.`);
    });
    vid.addEventListener("play", () => {
      vid.muted = false;
      vid.volume = 1.0;
      syncOverlay();
      duckBackgroundForVideo(true);
    });
    vid.addEventListener("pause", () => {
      syncOverlay();
      duckBackgroundForVideo(false);
    });
    vid.addEventListener("ended", () => {
      syncOverlay();
      duckBackgroundForVideo(false);
      setStatus("Finished.");
    });
  });
}

function renderAlbumPage(idx) {
  pauseAllAlbumVideos();
  albumPageIndex = idx;
  albumCurrentPage.innerHTML = buildVideoAlbumMarkup(ALBUM_VIDEOS[idx]);
  bindAlbumVideoIsolation(albumCurrentPage);
  albumIndicator.textContent = `Video ${idx + 1} of ${ALBUM_VIDEOS.length}`;
  prevPageBtn.disabled = idx === 0;
  nextPageBtn.disabled = idx === ALBUM_VIDEOS.length - 1;
}

function flipAlbumTo(target, dir) {
  if (isFlipping || target < 0 || target >= ALBUM_VIDEOS.length) return;
  pauseAllAlbumVideos();
  isFlipping = true;
  albumFlipFront.innerHTML = buildVideoAlbumMarkup(ALBUM_VIDEOS[albumPageIndex]);
  albumFlipBack.innerHTML = buildVideoAlbumMarkup(ALBUM_VIDEOS[target]);
  albumFlipSheet.classList.remove("hidden", "turn-next", "turn-prev");
  void albumFlipSheet.offsetWidth;
  albumFlipSheet.classList.add(dir === "next" ? "turn-next" : "turn-prev");
  setTimeout(() => {
    renderAlbumPage(target);
    albumFlipSheet.classList.add("hidden");
    albumFlipSheet.classList.remove("turn-next", "turn-prev");
    isFlipping = false;
  }, 640);
}
prevPageBtn.addEventListener("click", () => flipAlbumTo(albumPageIndex - 1, "prev"));
nextPageBtn.addEventListener("click", () => flipAlbumTo(albumPageIndex + 1, "next"));

function renderLetterPage(idx) {
  letterPageIndex = Math.max(0, Math.min(idx, LETTER_PAGES.length - 1));
  const p = LETTER_PAGES[letterPageIndex];
  const last = letterPageIndex === LETTER_PAGES.length - 1;
  vintageHeading.textContent = p.heading;
  vintageSignoff.textContent = p.signoff;
  letterIndicator.textContent = `Page ${letterPageIndex + 1} of ${LETTER_PAGES.length}`;
  prevLetterBtn.disabled = letterPageIndex === 0;
  nextLetterBtn.textContent = last ? "Grand Finale" : "Next Page";
  clearInterval(letterTimer);
  vintageLetterBody.textContent = "";
  let i = 0;
  letterTimer = setInterval(() => {
    vintageLetterBody.textContent += p.body[i++];
    if (i >= p.body.length) clearInterval(letterTimer);
  }, 18);
}
prevLetterBtn.addEventListener("click", () => renderLetterPage(letterPageIndex - 1));
nextLetterBtn.addEventListener("click", () => {
  if (letterPageIndex < LETTER_PAGES.length - 1) renderLetterPage(letterPageIndex + 1);
  else {
    clearInterval(letterTimer);
    showMainSubstage(poeticStage);
    renderPoeticFinale();
  }
});

const fullReset = () => {
  clearTimeout(reelTimer);
  clearInterval(letterTimer);
  isThreadTransitioning = false;
  pauseAllAlbumVideos();
  duckBackgroundForVideo(false);
  stage.classList.remove("opened");
  mainCard.classList.add("hidden");
  portalStage.classList.remove("hidden");
  revealedCards.clear();
  activeThreadIndex = 0;
  stackMode = false;
  renderThreadDeck(null);
  setTimeout(() => portal.classList.remove("igniting"), 300);
};
replaySurpriseBtn.addEventListener("click", fullReset);

// Confetti, Hearts, Cosmos Stars & Tap Blooms
function launchConfetti() {
  const ctx = confettiCanvas.getContext("2d");
  confettiCanvas.width = innerWidth;
  confettiCanvas.height = innerHeight;
  const palette = ["#ec4899", "#f472b6", "#facc15", "#fde047", "#fb7185"];
  const pieces = Array.from({ length: 85 }, () => ({
    x: Math.random() * innerWidth, y: Math.random() * -innerHeight,
    w: Math.random() * 8 + 4, h: Math.random() * 5 + 3,
    vy: Math.random() * 3 + 1.5, vx: (Math.random() - 0.5) * 2,
    rot: Math.random() * Math.PI * 2, c: palette[Math.floor(Math.random() * palette.length)]
  }));
  let f = 0;
  (function tick() {
    ctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
    pieces.forEach((p) => {
      p.y += p.vy; p.x += p.vx; p.rot += 0.05;
      if (p.y > confettiCanvas.height) { p.y = -12; p.x = Math.random() * innerWidth; }
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.fillStyle = p.c; ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); ctx.restore();
    });
    if (++f < 220) requestAnimationFrame(tick);
    else ctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
  })();
}

const HEART_SVG = `<svg viewBox="0 0 24 24"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>`;

function initPetalsAndHearts(count = 28) {
  const petals = document.getElementById("ambientPetals");
  const colors = ["#e58ca0", "#f5c6c6", "#fde68a", "#fce5d8"];
  for (let i = 0; i < 16; i += 1) {
    const el = document.createElement("div"); el.className = "floating-petal";
    el.style.left = `${Math.random() * 100}vw`; el.style.animationDuration = `${9 + Math.random() * 10}s`;
    el.style.animationDelay = `${Math.random() * 10}s`; el.style.background = colors[i % colors.length];
    petals.appendChild(el);
  }
  const layer = document.createElement("div"); layer.className = "ambient-hearts"; layer.setAttribute("aria-hidden", "true");
  const palette = ["rgba(225,29,72,0.45)", "rgba(244,114,182,0.52)", "rgba(234,179,8,0.42)"];
  for (let i = 0; i < count; i += 1) {
    const h = document.createElement("span"); h.className = "ambient-heart"; h.innerHTML = HEART_SVG;
    h.style.setProperty("--x", `${(Math.random() * 96 + 2).toFixed(1)}%`);
    h.style.setProperty("--size", `${Math.round(13 + Math.random() * 20)}px`);
    h.style.setProperty("--color", palette[i % palette.length]);
    h.style.setProperty("--duration", `${(6 + Math.random() * 6).toFixed(2)}s`);
    h.style.setProperty("--delay", `${((i / count) * 6).toFixed(2)}s`);
    h.style.setProperty("--peak-opacity", `${(0.45 + Math.random() * 0.35).toFixed(2)}`);
    layer.appendChild(h);
  }
  document.body.prepend(layer);
}

function initCosmosStars(count = 42) {
  const container = document.getElementById("cosmosStars");
  if (!container) return;
  container.innerHTML = "";
  for (let i = 0; i < count; i += 1) {
    const star = document.createElement("span"); star.className = "cosmos-star";
    const size = (1.5 + Math.random() * 2.6).toFixed(1);
    star.style.width = `${size}px`; star.style.height = `${size}px`;
    star.style.left = `${(Math.random() * 100).toFixed(2)}%`; star.style.top = `${(Math.random() * 100).toFixed(2)}%`;
    star.style.setProperty("--twinkle-dur", `${(3 + Math.random() * 4.5).toFixed(2)}s`);
    star.style.setProperty("--twinkle-delay", `${(Math.random() * 4).toFixed(2)}s`);
    star.style.setProperty("--star-peak", `${(0.45 + Math.random() * 0.5).toFixed(2)}`);
    container.appendChild(star);
  }
}

function initButtonHeartBloom(perPress = 9) {
  const layer = document.createElement("div"); layer.className = "tap-hearts-layer"; layer.setAttribute("aria-hidden", "true");
  document.body.appendChild(layer);
  const colors = ["#fb7185", "#ec4899", "#f59e0b", "#f472b6", "#fde047"];
  let last = 0;
  window.addEventListener("pointerdown", (e) => {
    const btn = e.target && e.target.closest ? e.target.closest("button") : null;
    if (!btn || btn.disabled || Date.now() - last < 90) return;
    last = Date.now();
    const rect = btn.getBoundingClientRect();
    const x = e.clientX || rect.left + rect.width / 2; const y = e.clientY || rect.top + rect.height / 2;
    for (let i = 0; i < perPress; i += 1) {
      const h = document.createElement("span"); h.className = "tap-heart"; h.innerHTML = HEART_SVG;
      const size = Math.round(13 + Math.random() * 10);
      h.style.width = `${size}px`; h.style.height = `${size}px`; h.style.color = colors[i % colors.length];
      layer.appendChild(h);
      const angle = (i / perPress) * Math.PI * 2 + (Math.random() - 0.5) * 0.4;
      const dist = 36 + Math.random() * 50;
      const anim = h.animate([
        { opacity: 0.98, transform: `translate3d(${x}px,${y}px,0) translate(-50%,-50%) scale(0.35)` },
        { opacity: 0, transform: `translate3d(${x + Math.cos(angle) * dist}px,${y + Math.sin(angle) * dist - 18}px,0) translate(-50%,-50%) scale(1.15)` }
      ], { duration: 680, easing: "cubic-bezier(0.16, 0.88, 0.32, 1)", fill: "forwards" });
      anim.onfinish = () => h.remove();
    }
  }, { passive: true, capture: true });
}

initPetalsAndHearts(28);
initCosmosStars(42);
initButtonHeartBloom(9);

const finalSurpriseBtn = document.getElementById("finalSurpriseBtn");

if (finalSurpriseBtn) {
  finalSurpriseBtn.addEventListener("click", () => {
    const overlay = document.createElement("div");
    overlay.style.cssText = [
      "position:fixed",
      "inset:0",
      "background:#000",
      "display:flex",
      "align-items:center",
      "justify-content:center",
      "z-index:99999"
    ].join(";");

    const video = document.createElement("video");
    video.src = "./clip4.mp4";
    video.controls = true;
    video.autoplay = true;
    video.playsInline = true;
    video.style.cssText = "width:100%;height:100%;object-fit:contain;background:#000;";

    const closeBtn = document.createElement("button");
    closeBtn.type = "button";
    closeBtn.textContent = "×";
    closeBtn.setAttribute("aria-label", "Close video");
    closeBtn.style.cssText = [
      "position:fixed",
      "top:16px",
      "right:20px",
      "background:rgba(255,255,255,0.15)",
      "color:#fff",
      "border:none",
      "border-radius:999px",
      "width:40px",
      "height:40px",
      "font-size:24px",
      "cursor:pointer",
      "z-index:100000"
    ].join(";");

    const cleanup = () => {
      video.pause();
      video.removeAttribute("src");
      video.load();
      document.removeEventListener("keydown", onKeyDown);
      overlay.remove();
    };

    const onKeyDown = (e) => {
      if (e.key === "Escape") cleanup();
    };

    closeBtn.addEventListener("click", cleanup);
    document.addEventListener("keydown", onKeyDown);

    overlay.append(video, closeBtn);
    document.body.appendChild(overlay);
    video.play().catch(() => {});
  });
}
