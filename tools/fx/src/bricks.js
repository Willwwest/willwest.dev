// Rented tools and one owned app (12.2). The original SVG paints the first frame. Only the
// 900 ms merge needs a canvas and moving HTML labels. The held outline and calculator edits
// are vector drawings again, including on high-DPR screens.
import { BufferGeometry, EdgesGeometry, LineBasicMaterial, LineSegments, PlaneGeometry } from 'three';
import { BRICK_LABELS, MAX_BRICKS, brickLabels, brickLayout, brickPile } from '../../site/src/figs/bricks.mjs';
import { decimalUnits } from '../../site/src/lib/decimal-units.mjs';
import { animator, basic, clamp01, cssColor, easeInOut, lerp, mesh, onceVisible, orthoStage, ribbons } from './lib.js';

const DURATION = 0.9;
const fmt = new Intl.NumberFormat('en-US');
const list = new Intl.ListFormat('en-GB');

function validEstimate(tools, monthly) {
  return Number.isSafeInteger(tools) && tools > 0 && Number.isFinite(monthly)
    && decimalUnits(String(monthly), 2) !== null;
}

// Square mitres on the red outline. Thickness is in CSS pixels at every plate size.
function outline(block, width, geometry) {
  const { x, y, w, h } = block, right = x + w, bottom = y + h, half = width / 2;
  return ribbons([
    [{ x: x - half, y }, { x: right + half, y }],
    [{ x: right, y: y + half }, { x: right, y: bottom - half }],
    [{ x: x - half, y: bottom }, { x: right + half, y: bottom }],
    [{ x, y: y + half }, { x, y: bottom - half }],
  ], width, geometry);
}

export function mount(host, kind, { settled = false, onDown = () => {} } = {}) {
  const fig = host.closest('.bricks');
  const views = [...fig.querySelectorAll('.bricks__svg')].map((svg) => ({
    svg,
    kind: svg.classList.contains('bricks__svg--wide') ? 'wide' : 'tall',
    pile: svg.querySelector('.bk-pile'),
  }));
  if (views.length !== 2) throw new Error('bricks: missing wide or tall figure');
  const initialCount = Number(fig.dataset.count);
  const names = [...views[0].pile.querySelectorAll('.bk-brick text')].map((node) => node.textContent);
  const calculator = fig.closest('[data-saas-calculator]');
  const description = fig.querySelector('.bricks__description');
  const caption = fig.querySelector('.bricks__caption');
  const originalDescription = [...description.childNodes];
  const originalCaption = caption ? [...caption.childNodes] : [];
  let view = views[0], layout = brickLayout(view.kind, initialCount, names);
  const st = orthoStage(host, { fit: () => view.svg.getBoundingClientRect(), width: () => layout.W });

  const plane = new PlaneGeometry(1, 1);
  const edges = new EdgesGeometry(plane);
  plane.dispose();
  const ink = new LineBasicMaterial({ color: cssColor(host, '--bk-line'), transparent: true, depthTest: false, depthWrite: false });
  const bricks = names.map(() => {
    const edge = new LineSegments(edges, ink);
    edge.frustumCulled = false;
    st.scene.add(edge);
    return edge;
  });
  const owned = mesh(new BufferGeometry(), basic(cssColor(host, '--bk-own')), 1);
  st.scene.add(owned);

  let elapsed = settled ? DURATION : 0, running = false, stopped = false;
  let toolsEntered = null;
  let labels = [];

  function clearLabels() {
    for (const { element, animation } of labels) {
      animation.cancel();
      element.remove();
    }
    labels = [];
  }
  function positionLabels() {
    clearLabels();
    const b = layout.block, scale = st.s;
    const transform = (x, y, rot, width) =>
      `translate(${(x - st.camera.left) * scale}px, ${(y - st.camera.top) * scale}px) rotate(${rot}deg) translate(${(14 - width / 2) * scale}px, -50%)`;
    labels = layout.bricks.map((brick) => {
      const element = document.createElement('span');
      element.className = 'bricks__label';
      element.textContent = brick.label;
      host.append(element);
      const first = transform(brick.cx, brick.cy, brick.rot, brick.w);
      const last = transform(b.x + b.w / 2, b.y + b.h / 2, 0, b.w);
      // The paused effect follows the same clock as WebGL, including offscreen pauses, without
      // writing a style attribute. The labels leave before their outlines cross one another.
      const animation = element.animate([
        { transform: first, opacity: 1 },
        { offset: 0.3, opacity: 0 },
        { transform: last, opacity: 0 },
      ], { duration: 1000, fill: 'both' });
      animation.pause();
      return { element, animation };
    });
  }

  function draw(dt) {
    if (running) elapsed = Math.min(DURATION, elapsed + dt);
    if (!running || elapsed === DURATION) {
      running = false;
      clearLabels();
      fig.classList.remove('is-merging');
      const held = elapsed === DURATION && toolsEntered === null;
      fig.classList.toggle('is-merged', held);
      for (const entry of views) entry.pile.removeAttribute('opacity');
      st.renderer.clear();
      return false;
    }
    const t = easeInOut(elapsed / DURATION), b = layout.block;
    fig.classList.add('is-merging');
    if (!labels.length) positionLabels();
    layout.bricks.forEach((brick, i) => {
      const line = bricks[i];
      line.position.set(lerp(brick.cx, b.x + b.w / 2, t), lerp(brick.cy, b.y + b.h / 2, t), 0);
      line.scale.set(lerp(brick.w, b.w, t), lerp(brick.h, b.h, t), 1);
      line.rotation.z = brick.rot * (1 - t) * Math.PI / 180;
      labels[i].animation.currentTime = t * 1000;
    });
    ink.opacity = 1 - clamp01((t - 0.35) / 0.6);
    view.pile.setAttribute('opacity', String(clamp01((t - 0.3) / 0.6)));
    outline(b, lerp(1.8, 2.4, t) / st.s, owned.geometry);
    st.render();
    return true;
  }

  const anim = animator(host, draw, { onError: (err) => down('error', err) });
  function resize() {
    view = views.find(({ svg }) => svg.getClientRects().length);
    if (!view) return;
    layout = brickLayout(view.kind, initialCount, names);
    if (!st.resize()) return;
    clearLabels();
    if (!anim.now()) return;
    host.classList.add('is-live');
    fig.classList.add('is-live');
  }

  // A new tool count supersedes the editorial illustration. Show its pile long enough to read,
  // even after the intro has finished. A spend-only edit has no effect on the drawing.
  function update(tools, monthly) {
    if (!validEstimate(tools, monthly) || tools === toolsEntered) return;
    toolsEntered = tools;
    const count = Math.min(MAX_BRICKS, tools), capped = tools > count;
    const number = fmt.format(tools);
    const countText = capped ? `${count} of ${number} tools` : `${number} tool${tools === 1 ? '' : 's'}`;
    const examples = list.format(brickLabels(count, BRICK_LABELS));
    const pileNote = count === 1 ? 'Example category' : 'Example categories';
    running = false;
    for (const entry of views) {
      const pile = entry.pile.cloneNode(false);
      pile.innerHTML = String(brickPile(brickLayout(entry.kind, count), pileNote));
      (entry.editedPile || entry.pile).replaceWith(pile);
      entry.editedPile = pile;
      pile.removeAttribute('opacity');
    }
    fig.dataset.count = String(count);
    description.textContent = `Example categories for the ${count === 1 ? 'outline' : 'outlines'} shown include ${examples}. Your app uses your data, your workflow and your code.`;
    if (caption) caption.textContent = `${countText} ${capped ? 'shown' : 'entered'}. The quote covers one replacement app.`;
    anim.now();
  }
  const onUpdate = (event) => {
    if (event.target === calculator && event.detail) update(event.detail.tools, event.detail.monthly);
  };
  calculator?.addEventListener('saas:update', onUpdate);

  const ro = new ResizeObserver(resize);
  ro.observe(host);
  const stopWatch = onceVisible(host, () => {
    if (settled || stopped || toolsEntered !== null) return;
    running = true;
    anim.want();
  });
  const onLost = () => down('lost');
  st.canvas.addEventListener('webglcontextlost', onLost);

  function teardown() {
    if (stopped) return;
    stopped = true;
    anim.stop();
    stopWatch();
    ro.disconnect();
    calculator?.removeEventListener('saas:update', onUpdate);
    st.canvas.removeEventListener('webglcontextlost', onLost);
    clearLabels();
    for (const entry of views) {
      entry.editedPile?.replaceWith(entry.pile);
      entry.pile.removeAttribute('opacity');
    }
    fig.dataset.count = String(initialCount);
    description.replaceChildren(...originalDescription);
    caption?.replaceChildren(...originalCaption);
    fig.classList.remove('is-live', 'is-merging', 'is-merged');
    host.classList.remove('is-live');
    st.dispose();
  }
  function down(reason, err) {
    if (stopped) return;
    if (err) console.warn('fx: bricks', err);
    teardown();
    onDown(reason);
  }
  // Both empty inputs mean "no estimate". Zero spend explicitly entered is a valid amount.
  if (calculator?.dataset.tools?.trim() && calculator.dataset.monthly?.trim()) {
    update(Number(calculator.dataset.tools), Number(calculator.dataset.monthly));
  }
  resize();
  return { destroy: teardown };
}
