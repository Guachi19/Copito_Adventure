import definition from "../data/xamanthaAnimations.json" with { type: "json" };
export const xamanthaAnimation = definition;

function segmentsFor(clip) {
  return definition.sequences?.[clip]?.flatMap(name => definition.clips[name]) || definition.clips[clip];
}

export function clipDuration(clip) {
  return (segmentsFor(clip) || []).reduce((duration, segment) => duration + segment.durationMs, 0);
}

export function sampleFlashback(clip, milliseconds) {
  const segments = segmentsFor(clip);
  if (!segments?.length) throw new RangeError("Cinemática desconocida: " + clip);
  const total = clipDuration(clip);
  let time = Math.max(0, Math.min(total, Number(milliseconds) || 0));
  let segment = segments[0];
  for (let i = 0; i < segments.length; i++) {
    segment = segments[i];
    if (time < segment.durationMs || i === segments.length - 1) break;
    time -= segment.durationMs;
  }
  const progress = Math.min(1, time / segment.durationMs);
  // A fade at the midpoint is a time cut, not a magical clothing swap.
  const animationName = segment.transition === "outfit" && progress < .5 ? "labIdle" : segment.animation;
  const animation = definition.animations[animationName];
  const index = Math.floor(time / animation.frameMs);
  const frame = animation.frames[animation.loop ? index % animation.frames.length : Math.min(index, animation.frames.length - 1)];
  return {
    animation: animationName,
    atlas: animation.atlas,
    frame,
    x: segment.fromX + (segment.toX - segment.fromX) * progress,
    backpack: Boolean(segment.backpack || (segment.showBackpackAfterMs !== undefined && time >= segment.showBackpackAfterMs)),
    flash: segment.transition === "outfit" ? Math.sin(progress * Math.PI) * .96 : 0,
    end: milliseconds >= total
  };
}

export function drawFlashbackFrame(ctx, images, clip, milliseconds) {
  const state = sampleFlashback(clip, milliseconds);
  const { stage, frame, atlases, props } = definition;
  ctx.imageSmoothingEnabled = false;
  ctx.fillStyle = "#b3c8b9";
  ctx.fillRect(0, 0, stage.width, stage.height);
  if (images.background) ctx.drawImage(images.background, ...stage.background.crop, 0, 0, stage.width, stage.height);
  ctx.fillStyle = "rgba(91,60,90,.12)";
  ctx.fillRect(0, 0, stage.width, stage.height);
  if (state.x >= -frame.width && state.x < stage.width + frame.width / 2) {
    const atlas = atlases[state.atlas];
    const sx = (state.frame % atlas.columns) * frame.width;
    const sy = Math.floor(state.frame / atlas.columns) * frame.height;
    ctx.fillStyle = "rgba(38,23,25,.22)";
    ctx.beginPath(); ctx.ellipse(state.x, stage.groundY - 1, 19, 3, 0, 0, Math.PI * 2);ctx.fill();
    if(images[state.atlas]) ctx.drawImage(images[state.atlas], sx, sy, frame.width, frame.height,
      Math.round(state.x - frame.anchor[0]), stage.groundY - frame.anchor[1], frame.width, frame.height);
  }
  if (state.backpack && images.backpack) {
    const bag = props.backpack;
    ctx.fillStyle = "rgba(40,22,42,.24)";
    ctx.beginPath();ctx.ellipse(bag.x, bag.y, 13, 3, 0, 0, Math.PI * 2);ctx.fill();
    ctx.drawImage(images.backpack, Math.round(bag.x - bag.width / 2), bag.y - bag.height, bag.width, bag.height);
  }
  if (state.flash > 0) {
    ctx.fillStyle = "rgba(245,231,255," + state.flash + ")";
    ctx.fillRect(0, 0, stage.width, stage.height);
  }
  return state;
}

let imagePromise;
export function flashbackImageSources() {
  return { background: definition.stage.background.src, lab: definition.atlases.lab.src, casual: definition.atlases.casual.src, backpack: definition.props.backpack.src };
}

function loadImages() {
  if (!imagePromise) {
    imagePromise = Promise.all(Object.entries(flashbackImageSources()).map(async ([id, src]) => {
      const img = new Image();
      img.src = src;
      await img.decode();
      return [id, img];
    })).then(Object.fromEntries).catch(error => {
      imagePromise = undefined;
      throw error;
    });
  }
  return imagePromise;
}

export function preloadXamanthaFlashback() {
  return loadImages().then(() => true).catch(() => false);
}

// A visible-time clock: neither loading, an obscured frame, nor a suspended tab
// may consume part of the cinematic. Limit long frame gaps to avoid skipping poses.
export function createFlashbackClock(total) {
  let elapsed = 0, previous = null;
  return {
    tick(now, visible = true) {
      if (!visible) previous = null;
      else {
        if (previous !== null) elapsed = Math.min(total, elapsed + Math.max(0, Math.min(100, now - previous)));
        previous = now;
      }
      return elapsed;
    },
    pause() { previous = null; }
  };
}

export function playXamanthaFlashback(canvas, clip, {isVisible = () => true, onProgress, onComplete, onError} = {}) {
  const ctx = canvas?.getContext?.("2d");
  if (!ctx) { onError?.(); return () => {}; }
  let active = true, frameId = null;
  const total = clipDuration(clip);
  const clock = createFlashbackClock(total);
  const pause = () => clock.pause();
  document.addEventListener?.("visibilitychange", pause);
  loadImages().then(images => {
    if (!active) return;
    const tick = (now) => {
      if (!active) return;
      const visible = !document.hidden && isVisible();
      const elapsed = clock.tick(now, visible);
      if (visible) {
        const state = drawFlashbackFrame(ctx, images, clip, elapsed);
        onProgress?.(elapsed, state);
        if (elapsed >= total) { onComplete?.(); return; }
      }
      frameId = requestAnimationFrame(tick);
    };
    // The first visible rAF renders time zero, even if decoding was slow.
    frameId = requestAnimationFrame(tick);
  }).catch(error => {
    if (!active) return;
    ctx.fillStyle = "#372f45";ctx.fillRect(0,0,canvas.width,canvas.height);
    ctx.fillStyle = "#f4e9ff";ctx.font = "16px sans-serif";ctx.textAlign = "center";
    ctx.fillText("Recuerdo no disponible",canvas.width/2,canvas.height/2);
    onError?.(error);
  });
  return () => {
    active = false;
    document.removeEventListener?.("visibilitychange", pause);
    if (frameId !== null) globalThis.cancelAnimationFrame?.(frameId);
  };
}
