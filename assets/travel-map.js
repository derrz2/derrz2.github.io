(() => {
  const root = document.getElementById('travel-map');
  if (!root) return;

  const svg = root.querySelector('.travel-map-svg');
  const stage = root.querySelector('.travel-map-stage');
  const tooltip = root.querySelector('.travel-map-tooltip');
  const viewBtns = [...root.querySelectorAll('[data-map-view]')];
  const SVG_NS = 'http://www.w3.org/2000/svg';

  const PLACES = [
    // Home base
    { name: 'Guangdong & Hong Kong', country: 'China', lat: 22.5431, lon: 114.0579, visits: 0, base: true, labelRegion: 'asia', label: 'Guangdong & HK', dx: 11, dy: 3.5 },

    // China (22 visited cities)
    { name: 'Nanjing', country: 'China', lat: 32.0603, lon: 118.7969, visits: 5, labelRegion: 'asia', label: 'Nanjing ×5', dx: 0, dy: -11, anchor: 'middle' },
    { name: 'Wuhan', country: 'China', lat: 30.5928, lon: 114.3055, visits: 4, labelRegion: 'asia', label: 'Wuhan ×4', dx: -9, dy: -9, anchor: 'end' },
    { name: 'Shanghai', country: 'China', lat: 31.2304, lon: 121.4737, visits: 2, labelRegion: 'asia', label: 'Shanghai ×2', dx: 10, dy: 2 },
    { name: 'Hangzhou', country: 'China', lat: 30.2741, lon: 120.1551, visits: 2 },
    { name: 'Xiamen', country: 'China', lat: 24.4798, lon: 118.0894, visits: 1 },
    { name: "Xi'an", country: 'China', lat: 34.3416, lon: 108.9398, visits: 1, labelRegion: 'asia', label: "Xi'an", dx: -6, dy: -4, anchor: 'end' },
    { name: 'Suzhou', country: 'China', lat: 31.2989, lon: 120.5853, visits: 1 },
    { name: 'Yangzhou', country: 'China', lat: 32.3942, lon: 119.4129, visits: 1 },
    { name: 'Zhangjiajie', country: 'China', lat: 29.1171, lon: 110.4792, visits: 1 },
    { name: 'Changde', country: 'China', lat: 29.0317, lon: 111.6985, visits: 1 },
    { name: 'Kunming', country: 'China', lat: 24.8801, lon: 102.8329, visits: 1 },
    { name: 'Dali', country: 'China', lat: 25.6065, lon: 100.2676, visits: 1 },
    { name: 'Lijiang', country: 'China', lat: 26.8721, lon: 100.2299, visits: 1 },
    { name: 'Chengdu', country: 'China', lat: 30.5728, lon: 104.0668, visits: 1, labelRegion: 'asia', label: 'Chengdu', dx: -7, dy: 2, anchor: 'end' },
    { name: 'Chongqing', country: 'China', lat: 29.5630, lon: 106.5516, visits: 1 },
    { name: 'Guiyang', country: 'China', lat: 26.6470, lon: 106.6302, visits: 1 },
    { name: 'Kaili', country: 'China', lat: 26.5669, lon: 107.9810, visits: 1 },
    { name: 'Guilin', country: 'China', lat: 25.2736, lon: 110.2900, visits: 1 },
    { name: 'Nanning', country: 'China', lat: 22.8170, lon: 108.3665, visits: 1 },
    { name: 'Yichang', country: 'China', lat: 30.6919, lon: 111.2865, visits: 1 },
    { name: 'Hefei', country: 'China', lat: 31.8206, lon: 117.2272, visits: 1 },
    { name: 'Qingdao', country: 'China', lat: 36.0671, lon: 120.3826, visits: 1 },

    // Thailand
    { name: 'Bangkok', country: 'Thailand', lat: 13.7563, lon: 100.5018, visits: 3, labelRegion: 'asia', label: 'Bangkok ×3', dx: 10, dy: 3 },
    { name: 'Chiang Mai', country: 'Thailand', lat: 18.7883, lon: 98.9853, visits: 3, labelRegion: 'asia', label: 'Chiang Mai ×3', dx: -10, dy: 3, anchor: 'end' },
    { name: 'Krabi', country: 'Thailand', lat: 8.0863, lon: 98.9063, visits: 1 },
    { name: 'Chiang Rai', country: 'Thailand', lat: 19.9105, lon: 99.8406, visits: 1 },

    // Singapore & Malaysia
    { name: 'Singapore', country: 'Singapore', lat: 1.3521, lon: 103.8198, visits: 1, labelRegion: 'asia', label: 'Singapore', dx: 7, dy: 4 },
    { name: 'Kuala Lumpur', country: 'Malaysia', lat: 3.1390, lon: 101.6869, visits: 1 },
    { name: 'Malacca', country: 'Malaysia', lat: 2.1896, lon: 102.2501, visits: 1 },
    { name: 'Johor Bahru', country: 'Malaysia', lat: 1.4927, lon: 103.7414, visits: 1 },

    // Japan
    { name: 'Tokyo', country: 'Japan', lat: 35.6762, lon: 139.6503, visits: 2, labelRegion: 'asia', label: 'Tokyo ×2', dx: 7, dy: -2 },
    { name: 'Hakone', country: 'Japan', lat: 35.2324, lon: 139.1069, visits: 1 },
    { name: 'Kyoto', country: 'Japan', lat: 35.0116, lon: 135.7681, visits: 1 },
    { name: 'Nara', country: 'Japan', lat: 34.6851, lon: 135.8048, visits: 1 },

    // Middle East
    { name: 'Dubai', country: 'United Arab Emirates', lat: 25.2048, lon: 55.2708, visits: 1 },

    // United Kingdom
    { name: 'London', country: 'United Kingdom', lat: 51.5072, lon: -0.1276, visits: 2, labelRegion: 'europe', label: 'London ×2', dx: 8, dy: 10, anchor: 'start' },
    { name: 'Cambridge', country: 'United Kingdom', lat: 52.2053, lon: 0.1218, visits: 1 },
    { name: 'Oxford', country: 'United Kingdom', lat: 51.7520, lon: -1.2577, visits: 1 },
    { name: 'Edinburgh', country: 'United Kingdom', lat: 55.9533, lon: -3.1883, visits: 1, labelRegion: 'europe', label: 'Edinburgh', dx: -8, dy: -3, anchor: 'end' },

    // Continental Europe & Turkey
    { name: 'Milan', country: 'Italy', lat: 45.4642, lon: 9.1900, visits: 1, labelRegion: 'europe', label: 'Milan', dx: -7, dy: 9, anchor: 'end' },
    { name: 'Venice', country: 'Italy', lat: 45.4408, lon: 12.3155, visits: 1, labelRegion: 'europe', label: 'Venice', dx: 8, dy: 5 },
    { name: 'Gallarate', country: 'Italy', lat: 45.6615, lon: 8.7916, visits: 1 },
    { name: 'Prague', country: 'Czech Republic', lat: 50.0755, lon: 14.4378, visits: 1, labelRegion: 'europe', label: 'Prague', dx: 8, dy: -3 },
    { name: 'Warsaw', country: 'Poland', lat: 52.2297, lon: 21.0122, visits: 1, labelRegion: 'europe', label: 'Warsaw', dx: 8, dy: -3 },
    { name: 'Zurich', country: 'Switzerland', lat: 47.3769, lon: 8.5417, visits: 1, labelRegion: 'europe', label: 'Zurich', dx: -7, dy: -7, anchor: 'end' },
    { name: 'Schaffhausen', country: 'Switzerland', lat: 47.6959, lon: 8.6380, visits: 1 },
    { name: 'Baar', country: 'Switzerland', lat: 47.1963, lon: 8.5295, visits: 1 },
    { name: 'Interlaken', country: 'Switzerland', lat: 46.6863, lon: 7.8632, visits: 1 },
    { name: 'Bern', country: 'Switzerland', lat: 46.9480, lon: 7.4474, visits: 1 },
    { name: 'Grindelwald', country: 'Switzerland', lat: 46.6242, lon: 8.0414, visits: 1 },
    { name: 'Helsinki', country: 'Finland', lat: 60.1699, lon: 24.9384, visits: 1, labelRegion: 'europe', label: 'Helsinki', dx: 8, dy: 3 },
    { name: 'Istanbul', country: 'Turkey', lat: 41.0082, lon: 28.9784, visits: 1, labelRegion: 'europe', label: 'Istanbul', dx: 5, dy: 4 }
  ];

  const VIEWS = {
    overview: [424, 56, 508, 226],
    asia: [656, 122, 326, 145],
    europe: [440, 60, 186, 83]
  };

  function el(tag, attrs = {}) {
    const node = document.createElementNS(SVG_NS, tag);
    for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, String(v));
    return node;
  }

  // Natural Earth I projection matching assets/world-map.js
  const L0 = 0.8707, L1 = -0.131979, L2 = -0.013791, L3 = 0.003971, L4 = -0.001529;
  const D0 = 1.007226, D1 = 0.015085, D2 = -0.044475, D3 = 0.028874, D4 = -0.005916;

  function makeProjector(p) {
    return (lat, lon) => {
      const phi = Math.max(-56, Math.min(83.5, lat)) * Math.PI / 180;
      const lam = lon * Math.PI / 180;
      const p2 = phi * phi;
      const p4 = p2 * p2;
      const x = lam * (L0 + p2 * (L1 + p2 * (L2 + p4 * (L3 + p2 * L4))));
      const y = phi * (D0 + p2 * (D1 + p4 * (D2 + p2 * (D3 + p2 * D4))));
      return [p.padX + (x - p.xmin) * p.scale, p.padY + (p.ymax - y) * p.scale];
    };
  }

  function baseRadius(place) {
    if (place.base) return 4.9;
    if (place.visits >= 5) return 6.2;
    if (place.visits === 4) return 5.4;
    if (place.visits === 3) return 4.6;
    if (place.visits === 2) return 3.8;
    return 2.65;
  }

  function dotTier(place) {
    if (place.base) return 'base';
    if (place.visits >= 4) return 'high';
    if (place.visits >= 2) return 'mid';
    return 'single';
  }

  let currentView = 'overview';
  let currentVB = [...VIEWS.overview];
  let animRaf = 0;
  let activeDot = null;
  const markerItems = [];
  const labelItems = [];
  let visible = [];
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  // One Tab stop for the map. Arrow keys travel between the visible cities.
  function updateTabStop(item) {
    for (const marker of markerItems) {
      marker.group.tabIndex = marker === item ? 0 : -1;
    }
  }

  function updateVisibleMarkers() {
    const [left, top, width, height] = currentVB;
    visible = markerItems.filter(({ x, y, group }) => {
      const inView = x >= left && x <= left + width && y >= top && y <= top + height;
      group.style.display = inView ? '' : 'none';
      return inView;
    });
    // Prefer the home base or most visited city in the region.
    updateTabStop(visible.at(-1));
  }

  function scaleForView(vbWidth) {
    return Math.pow(vbWidth / 508, 0.78);
  }

  function applyMarkerScale(vbWidth) {
    const k = scaleForView(vbWidth);
    const hitR = Math.max(2.6, 5.2 * (vbWidth / 508));
    for (const item of markerItems) {
      const r = item.baseR * k;
      item.core.setAttribute('r', r.toFixed(2));
      item.core.setAttribute('stroke-width', (Math.max(0.35, 0.95 * k)).toFixed(2));
      if (item.halo) {
        item.halo.setAttribute('r', (r + (item.place.base ? 2.6 : 1.9) * k).toFixed(2));
      }
      item.hit.setAttribute('r', Math.max(r + 1.2 * k, hitR).toFixed(2));
    }
    const fontSize = (10.5 * (vbWidth / 1000)).toFixed(2);
    const strokeW = (2.6 * (vbWidth / 1000)).toFixed(2);
    const labelK = Math.pow(vbWidth / 1000, 0.72) * 1.18;
    for (const lbl of labelItems) {
      const show = lbl.region === currentView;
      lbl.node.style.opacity = show ? '1' : '0';
      lbl.node.setAttribute('font-size', fontSize);
      lbl.node.setAttribute('stroke-width', strokeW);
      lbl.node.setAttribute('x', (lbl.x + (lbl.dx || 0) * labelK).toFixed(2));
      lbl.node.setAttribute('y', (lbl.y + (lbl.dy || 0) * labelK).toFixed(2));
    }
  }

  function showTooltip(item) {
    if (!item || animRaf) return hideTooltip();
    if (activeDot === item) return;
    activeDot?.group.classList.remove('is-hovered');
    activeDot = item;
    item.group.classList.add('is-hovered');
    const { place } = item;
    const badgeText = place.base
      ? 'Home base'
      : `${place.visits} visit${place.visits === 1 ? '' : 's'}`;
    tooltip.innerHTML =
      `<div class="tm-tip-head"><strong>${place.name}</strong><span class="tm-tip-badge ${place.base ? 'is-base' : ''}">${badgeText}</span></div>` +
      `<div class="tm-tip-country">${place.country}</div>`;
    tooltip.hidden = false;
    positionTooltip();
  }

  function positionTooltip() {
    if (!activeDot) return;
    const rect = activeDot.core.getBoundingClientRect();
    const stageRect = stage.getBoundingClientRect();
    const relX = rect.left + rect.width / 2 - stageRect.left;
    const relY = rect.top + rect.height / 2 - stageRect.top;
    const tw = tooltip.offsetWidth;
    const th = tooltip.offsetHeight;
    const pad = 6;
    const left = Math.max(pad, Math.min(stageRect.width - tw - pad, relX - tw / 2));
    const above = relY - th - 14;
    const top = above >= pad ? above : Math.max(pad, Math.min(stageRect.height - th - pad, relY + 14));

    tooltip.style.left = `${left.toFixed(1)}px`;
    tooltip.style.top = `${top.toFixed(1)}px`;
  }

  function hideTooltip() {
    tooltip.hidden = true;
    if (activeDot) {
      activeDot.group.classList.remove('is-hovered');
      activeDot = null;
    }
  }

  function animateToView(viewKey) {
    if (viewKey === currentView) return;
    const target = VIEWS[viewKey] || VIEWS.overview;
    currentView = viewKey;
    hideTooltip();

    viewBtns.forEach(btn => {
      const on = btn.dataset.mapView === viewKey;
      btn.classList.toggle('is-active', on);
    });

    if (animRaf) cancelAnimationFrame(animRaf);
    function finish() {
      animRaf = 0;
      currentVB = [...target];
      svg.setAttribute('viewBox', currentVB.join(' '));
      applyMarkerScale(currentVB[2]);
      updateVisibleMarkers();
    }
    if (reducedMotion.matches || document.documentElement.dataset.motion === 'off') return finish();

    updateTabStop(null);
    for (const item of markerItems) item.group.style.display = '';
    const start = [...currentVB];
    const t0 = performance.now();
    const duration = 380;

    function tick(now) {
      const raw = Math.min(1, (now - t0) / duration);
      if (raw === 1) return finish();
      const ease = 1 - Math.pow(1 - raw, 3);
      currentVB = start.map((s, i) => s + (target[i] - s) * ease);
      svg.setAttribute('viewBox', currentVB.map(v => v.toFixed(2)).join(' '));
      applyMarkerScale(currentVB[2]);
      animRaf = requestAnimationFrame(tick);
    }
    animRaf = requestAnimationFrame(tick);
  }

  viewBtns.forEach(btn => {
    btn.addEventListener('click', () => animateToView(btn.dataset.mapView));
  });

  // Cities can be closer than their touch targets. Pick the nearest centre,
  // regardless of paint order, and leave the SVG's focus order intact.
  function nearest(event) {
    const matrix = svg.getScreenCTM();
    if (!matrix || animRaf) return;
    let result;
    let distance = event.pointerType === 'touch' ? 21 : 12;
    for (const item of visible) {
      const dx = matrix.a * item.x + matrix.e - event.clientX;
      const dy = matrix.d * item.y + matrix.f - event.clientY;
      const d = Math.hypot(dx, dy);
      if (d <= distance) {
        distance = d;
        result = item;
      }
    }
    return result;
  }

  svg.addEventListener('pointermove', event => {
    if (event.pointerType === 'mouse') showTooltip(nearest(event));
  });
  svg.addEventListener('pointerleave', event => {
    if (event.pointerType === 'mouse') hideTooltip();
  });
  svg.addEventListener('click', event => {
    // Assistive technologies may send a click with no pointer coordinates.
    const item = event.detail === 0
      ? visible.find(marker => marker.group.contains(event.target))
      : nearest(event);
    if (item) item.group.focus({ preventScroll: true });
    showTooltip(item);
  });
  document.addEventListener('pointerdown', event => {
    if (!svg.contains(event.target)) hideTooltip();
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') hideTooltip();
  });
  window.addEventListener('resize', positionTooltip);

  function drawMap(data) {
    const project = makeProjector(data.projection);
    svg.setAttribute('viewBox', VIEWS.overview.join(' '));
    svg.innerHTML = '';

    // 1. Subtle globe backdrop & clip
    const defs = el('defs');
    const clip = el('clipPath', { id: 'tm-globe-clip' });
    clip.appendChild(el('path', { d: data.frame }));
    defs.appendChild(clip);
    svg.appendChild(defs);

    svg.appendChild(el('path', { d: data.frame, class: 'tm-ocean' }));

    // 2. Delicate graticule
    const gratGroup = el('g', { class: 'tm-graticule', 'clip-path': 'url(#tm-globe-clip)' });
    for (const d of data.graticule) {
      gratGroup.appendChild(el('path', { d }));
    }
    svg.appendChild(gratGroup);

    // 3. Land polygons
    const landGroup = el('g', { class: 'tm-land', 'clip-path': 'url(#tm-globe-clip)' });
    for (const d of data.paths) {
      landGroup.appendChild(el('path', { d, 'fill-rule': 'evenodd' }));
    }
    svg.appendChild(landGroup);

    // Globe outline on top of ocean/land edges
    svg.appendChild(el('path', { d: data.frame, class: 'tm-frame' }));

    // 4. City markers (draw smallest first, highest visits and Home Base on top)
    const ordered = [...PLACES].sort((a, b) => {
      if (a.base !== b.base) return a.base ? 1 : -1;
      return a.visits - b.visits;
    });

    const markersGroup = el('g', { class: 'tm-markers' });
    const labelsGroup = el('g', { class: 'tm-labels', 'aria-hidden': 'true' });

    for (const place of ordered) {
      const [x, y] = project(place.lat, place.lon);
      const tier = dotTier(place);
      const r = baseRadius(place);
      const ariaLabel = place.base
        ? `${place.name}, ${place.country} — Home base`
        : `${place.name}, ${place.country} — ${place.visits} visit${place.visits === 1 ? '' : 's'}`;

      const g = el('g', {
        class: `tm-marker tm-marker--${tier}`,
        tabindex: '-1',
        role: 'button',
        'aria-keyshortcuts': 'ArrowLeft ArrowRight ArrowUp ArrowDown',
        'aria-label': ariaLabel
      });

      let halo = null;
      if (place.base || place.visits >= 2) {
        halo = el('circle', { cx: x.toFixed(2), cy: y.toFixed(2), r: (r + 2.4).toFixed(2), class: 'tm-halo' });
        g.appendChild(halo);
      }

      const core = el('circle', { cx: x.toFixed(2), cy: y.toFixed(2), r: r.toFixed(2), class: 'tm-core' });
      g.appendChild(core);

      const hit = el('circle', { cx: x.toFixed(2), cy: y.toFixed(2), r: Math.max(r + 1.5, 6.5).toFixed(2), class: 'tm-hit' });
      g.appendChild(hit);

      const item = { place, x, y, baseR: r, group: g, core, halo, hit };
      markerItems.push(item);

      g.addEventListener('focus', () => {
        if (animRaf) return;
        updateTabStop(item);
        showTooltip(item);
      });
      g.addEventListener('blur', hideTooltip);
      g.addEventListener('keydown', event => {
        if (animRaf) return;
        const index = visible.indexOf(item);
        let next;
        switch (event.key) {
          case 'ArrowLeft': case 'ArrowUp': next = index - 1; break;
          case 'ArrowRight': case 'ArrowDown': next = (index + 1) % visible.length; break;
          case 'Home': next = 0; break;
          case 'End': next = visible.length - 1; break;
          case 'Enter': case ' ': next = index; break;
          default: return;
        }
        event.preventDefault();
        const target = visible.at(next);
        target.group.focus({ preventScroll: true });
        showTooltip(target);
      });

      markersGroup.appendChild(g);

      if (place.labelRegion && place.label) {
        const text = el('text', {
          x: x.toFixed(2),
          y: y.toFixed(2),
          class: place.base ? 'tm-label tm-label--base' : 'tm-label',
          'text-anchor': place.anchor || 'start'
        });
        text.textContent = place.label;
        labelsGroup.appendChild(text);
        labelItems.push({
          node: text,
          region: place.labelRegion,
          x,
          y,
          dx: place.dx || 0,
          dy: place.dy || 0
        });
      }
    }

    svg.appendChild(markersGroup);
    svg.appendChild(labelsGroup);
    applyMarkerScale(VIEWS.overview[2]);
    updateVisibleMarkers();
    root.classList.add('is-ready');
  }

  if (typeof travelMapGeometry !== 'undefined') {
    drawMap(travelMapGeometry);
    // A keyboard selection can arrive while the deferred geometry is loading.
    const selected = viewBtns.find(btn => btn.getAttribute('aria-checked') === 'true');
    if (selected) animateToView(selected.dataset.mapView);
  } else {
    stage.innerHTML = '<p class="tm-fallback">World travel map preview unavailable.</p>';
  }
})();
