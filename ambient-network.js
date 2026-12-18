// Fixed, mouse-responsive network. One viewport-sized canvas, independent of page length.
(() => {
  const canvas = document.getElementById('ambient-network')
  const toggle = document.getElementById('motion-toggle')
  const ctx = canvas.getContext('2d')
  if (!ctx) { toggle.hidden = true; return }
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')
  const colors = getComputedStyle(document.documentElement)
  const blue = 'rgb(' + colors.getPropertyValue('--dots') + ')'
  const coral = 'rgb(' + colors.getPropertyValue('--warm') + ')'
  const points = []
  let width = 1, height = 1, interval, range, frame = 0, prev = 0, due = 0
  let gutter = 0
  let paused = false, scrolling = false, resume, pointer = false, x, y
  try { paused = localStorage.getItem('wenhao-background-paused') === 'true' } catch {}

  function resize() {
    if (canvas.hidden) return
    const w = canvas.clientWidth, h = canvas.clientHeight
    if (!w || !h) return
    // Bound pixel storage even on a large Retina display.
    const density = Math.min(devicePixelRatio || 1, 1.4, Math.sqrt(890000 / (w*h)))
    const pw = Math.round(w*density), ph = Math.round(h*density)
    if (width === w && height === h && canvas.width === pw && canvas.height === ph) return
    canvas.width = pw
    canvas.height = ph
    ctx.setTransform(pw/w,0,0,ph/h,0,0)
    ctx.strokeStyle = blue
    for (const p of points) { p.x *= w/width; p.y *= h/height }
    width = w
    height = h
    gutter = Math.max(w*.05, (w-1100)/2)
    interval = 1000 / (w < 760 ? 24 : 30)
    range = w < 760 ? 85 : 112
    const count = Math.min(99, Math.max(30, Math.round(w*h/12600)))
    if (points.length > count) points.length = count
    while (points.length < count) {
      points.push({x:Math.random()*w, y:Math.random()*h,
        vx:(Math.random() - .5)*1.3, vy:(Math.random() - .5)*1.3, warm:points.length%8 === 0})
    }
  }

  function line(p, u, v, strength, mouse) {
    ctx.globalAlpha = mouse ? .15 + .38*strength : p.opacity*(.055 + .21*strength)
    ctx.lineWidth = mouse ? .8 + .5*strength : .55 + .48*strength
    ctx.beginPath()
    ctx.moveTo(p.x,p.y)
    ctx.lineTo(u,v)
    ctx.stroke()
  }
  function draw(time) {
    frame = requestAnimationFrame(draw)
    if (time + .8 < due) return
    due = prev ? Math.max(due + interval, time + interval/2) : time + interval
    const dt = prev ? Math.min(3,(time-prev)*.06) : 1
    prev = time
    ctx.clearRect(0,0,width,height)
    const attraction = pointer ? 1-Math.pow(.968,dt) : 0
    for (const p of points) {
      p.x += p.vx*dt
      p.y += p.vy*dt
      if (p.x<0 || p.x>width) { p.vx *= -1; p.x = Math.min(width, Math.max(0,p.x)) }
      if (p.y<0 || p.y>height) { p.vy *= -1; p.y = Math.min(height,Math.max(0,p.y)) }
      // Keep text readable while preserving stronger constellations in the margins.
      const inset = Math.min(p.x - gutter, width - gutter - p.x, p.y - 86, height - p.y)
      p.opacity = 1 - .42 * Math.min(1, Math.max(0, inset / 74))
      if (pointer) {
        const dx=x-p.x, dy=y-p.y, d=dx*dx+dy*dy
        if (d<22500) {
          if (d>=11250) { p.x+=dx*attraction; p.y+=dy*attraction }
          line(p,x,y,1-d/22500,true)
        }
      }
    }
    for (let i=0;i<points.length;i++) {
      const p=points[i]
      for (let j=i+1;j<points.length;j++) {
        const q=points[j], dx=p.x-q.x
        if (Math.abs(dx)>range) continue
        const dy=p.y-q.y, d=dx*dx+dy*dy
        if (d<range*range) line(p,q.x,q.y,1-d/(range*range),false)
      }
      ctx.fillStyle = p.warm ? coral : blue
      ctx.globalAlpha = p.opacity * (p.warm ? .52 : .36)
      ctx.beginPath()
      ctx.arc(p.x,p.y,p.warm ? 1.95 : 1.58,0,Math.PI*2)
      ctx.fill()
    }
  }
  function schedule() {
    const enabled = !canvas.hidden && !scrolling && !document.hidden && !document.querySelector('dialog[open]')
    if (enabled && !frame) {
      prev = due = 0
      frame = requestAnimationFrame(draw)
    } else if (!enabled && frame) {
      cancelAnimationFrame(frame)
      frame = 0
      pointer = false
    }
  }
  function motion() {
    canvas.hidden = paused || reduce.matches
    toggle.hidden = reduce.matches
    toggle.setAttribute('aria-pressed', String(paused))
    toggle.querySelector('.motion-label').textContent = paused ? 'Resume motion' : 'Pause motion'
    document.documentElement.dataset.motion = canvas.hidden ? 'off' : 'on'
    if (canvas.hidden) canvas.width = canvas.height = 1
    else resize()
    schedule()
  }
  window.addEventListener('pointermove', event => {
    if (frame && event.pointerType !== 'touch') { pointer = true; x=event.clientX; y=event.clientY }
  },{passive:true})
  window.addEventListener('blur', () => { pointer = false })
  document.documentElement.addEventListener('pointerleave', () => { pointer = false })
  window.addEventListener('scroll', () => {
    if (canvas.hidden) return
    if (!scrolling) { scrolling = true; schedule() }
    clearTimeout(resume)
    resume = setTimeout(() => { scrolling = false; schedule() },140)
  },{passive:true})
  new ResizeObserver(resize).observe(canvas)
  const modal = new MutationObserver(schedule)
  for (const dialog of document.querySelectorAll('dialog')) modal.observe(dialog,{attributeFilter:['open']})
  document.addEventListener('visibilitychange', schedule)
  reduce.addEventListener('change', motion)
  toggle.addEventListener('click', () => {
    paused = !paused
    try { localStorage.setItem('wenhao-background-paused', String(paused)) } catch {}
    motion()
  })
  motion()
})()
