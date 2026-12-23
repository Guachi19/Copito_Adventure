/**
 * Copito Adventure: animaciones visuales. No modifica player ni las colisiones.
 * Llamar update(player, dt) después de updatePlayer(dt).
 * Llamar draw(ctx, player) desde drawPlayer tras su translate/scale actuales.
 */
const SPRITES = Object.freeze({
  idle: { filename: "copito_idle.png",  width: 80, height: 56, anchorX: 40, anchorY: 56, count: 1, frameTime: 1, loop: false },
  walk: { filename: "copito_walk.png",  width: 96, height: 80, anchorX: 48, anchorY: 72, count: 4, frameTime: 0.10, loop: true },
  jump: { filename: "copito_jump.png",  width: 96, height: 80, anchorX: 48, anchorY: 72, count: 2, frameTime: 0.09, loop: false },
  fall: { filename: "copito_fall.png",  width: 96, height: 80, anchorX: 48, anchorY: 72, count: 2, frameTime: 0.13, loop: false },
  attack: { filename: "copito_attack.png", width: 96, height: 80, anchorX: 48, anchorY: 72, count: 3, frameTime: 0.10, loop: false },
  hurt: { filename: "copito_hurt.png", width: 96, height: 80, anchorX: 48, anchorY: 72, count: 3, frameTime: 0.11, loop: false },
  dash: { filename: "copito_dash.png", width: 96, height: 80, anchorX: 48, anchorY: 72, count: 3, frameTime: 0.075, loop: false },
  pogo: { filename: "copito_pogo.png", width: 96, height: 80, anchorX: 48, anchorY: 72, count: 3, frameTime: 0.10, loop: false },
});

function loadSprite(filename) {
  const image = new Image();
  image.src = new URL("../assets/sprites/" + filename, import.meta.url).href;
  return image;
}

function ready(image, spec) {
  return image.complete && image.naturalWidth === spec.width * spec.count &&
    image.naturalHeight === spec.height;
}

function selectState(player) {
  if (player.invulnerable > 0) return "hurt";
  if (player.attackTimer > 0) return "attack";
  if (player.dashTimer > 0) return "dash";
  if (!player.grounded) return player.vy < 0 ? "jump" : "fall";
  return Math.abs(player.vx) > 12 ? "walk" : "idle";
}

export function createCopitoAnimator({ idleImage = null } = {}) {
  const images = Object.fromEntries(Object.entries(SPRITES).map(([name, spec]) =>
    [name, name === "idle" && idleImage ? idleImage : loadSprite(spec.filename)]
  ));
  let state = "idle";
  let elapsed = 0;

  function frameIndex(spec) {
    const raw = Math.floor(elapsed / spec.frameTime);
    return spec.loop ? raw % spec.count : Math.min(raw, spec.count - 1);
  }

  return {
    get state() { return state; },
    get frame() { return frameIndex(SPRITES[state]); },

    update(player, dt) {
      const next = selectState(player);
      if (next !== state) {
        state = next;
        elapsed = 0;
      } else {
        elapsed += Number.isFinite(dt) ? Math.max(0, dt) : 0;
      }
      const spec = SPRITES[state];
      if (spec.loop) elapsed %= spec.frameTime * spec.count;
      else elapsed = Math.min(elapsed, spec.frameTime * spec.count);
    },

    draw(ctx, player) {
      let spec = SPRITES[state];
      let image = images[state];
      let index = frameIndex(spec);
      if (!ready(image, spec)) {
        spec = SPRITES.idle;
        image = images.idle;
        index = 0;
      }
      if (!ready(image, spec)) return false;

      // Coordenadas locales: transformado ya por drawPlayer() original.
      // Misma escala que el sprite idle anterior, apoyado en player.height.
      const scale = player.height / 56;
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(
        image,
        index * spec.width, 0, spec.width, spec.height,
        -spec.anchorX * scale, player.height - spec.anchorY * scale,
        spec.width * scale, spec.height * scale
      );
      return true;
    },
  };
}
