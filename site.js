(() => {
  const preview = document.querySelector('#figure-preview')
  const img = document.querySelector('#preview-img')
  const video = document.querySelector('#preview-video')
  const zoom = document.querySelector('#zoom')
  const source = document.querySelector('#source')
  const copy = document.querySelector('[data-copy]')
  const status = document.querySelector('#copy-note')
  const thumb = document.querySelector('[data-preview-video]')
  let visible = false, current, enterTimer

  // Keep a still available for reduced motion and for browsers blocking playback.
  function release(player) {
    if (!player.hasAttribute('src')) return
    player.pause()
    player.hidden = true
    player.previousElementSibling.hidden = false
    player.removeAttribute('src')
    player.load()
  }
  for (const player of [thumb,video]) {
    player.addEventListener('playing', () => {
      if (!player.hasAttribute('src')) return
      player.previousElementSibling.hidden = true
      player.hidden = false
    })
    player.addEventListener('error', () => release(player))
  }
  function play(player,url) {
    if (player.hasAttribute('src')) return
    player.muted = true
    player.src = url
    player.play().catch(e => { if (e.name !== 'AbortError') release(player) })
  }
  function motion() {
    const animate = document.documentElement.dataset.motion === 'on' && !document.hidden
    clearTimeout(enterTimer)
    if (animate && visible && !document.querySelector('dialog[open]')) {
      // A quick scroll past a paper shouldn't start its video decoder.
      enterTimer = setTimeout(() => play(thumb,thumb.dataset.previewVideo),170)
    } else release(thumb)
    if (animate && preview.open && current?.dataset.animation) play(video,current.dataset.animation)
    else release(video)
  }
  const observer = new IntersectionObserver(entries => {
    visible = entries.at(-1).isIntersecting
    motion()
  })
  observer.observe(thumb.parentElement)
  const changes = new MutationObserver(motion)
  changes.observe(document.documentElement,{attributeFilter:['data-motion']})
  for (const dialog of document.querySelectorAll('dialog')) changes.observe(dialog,{attributeFilter:['open']})
  document.addEventListener('visibilitychange',motion)

  function magnify(on) {
    for (const element of [video,img]) element.classList.toggle('zoomed',on)
    zoom.setAttribute('aria-pressed',String(on))
    zoom.lastElementChild.textContent = on ? 'Fit figure' : 'Zoom in'
  }
  zoom.addEventListener('click',() => magnify(!img.classList.contains('zoomed')))
  for (const element of [img,video]) element.addEventListener('click',() => zoom.click())
  document.querySelectorAll('[data-preview]').forEach(button => {
    button.addEventListener('click',() => {
      current = button.querySelector('img')
      img.src = current.dataset.full
      img.alt = current.alt
      video.setAttribute('aria-label',current.alt)
      source.href = button.dataset.preview
      document.querySelector('#fig-title').textContent = button.closest('article').querySelector('h3').textContent
      magnify(false)
      preview.showModal()
    })
  })
  preview.addEventListener('close',() => {
    current = null
    release(video)
    img.removeAttribute('src')
  })

  // Fetch the geometry only when approaching the travel section. The portable
  // single-file build supplies the identical code as a local function.
  const map = document.querySelector('#travel-map')
  const mapObserver = new IntersectionObserver(entries => {
    if (entries.some(entry => entry.isIntersecting)) loadMap()
  },{rootMargin:'600px'})
  function loadMap() {
    mapObserver.disconnect()
    map.removeEventListener('focusin',loadMap)
    if (window.drawBundledMap) return window.drawBundledMap()
    for (const src of ['assets/world-map.js','assets/travel-map.js']) {
      const script = document.createElement('script')
      script.async = false
      script.src = src
      document.head.append(script)
    }
  }
  mapObserver.observe(map)
  map.addEventListener('focusin',loadMap)

  document.addEventListener('click', event => {
    const opener = event.target.closest('[data-dialog]')
    if (opener) {
      status.textContent = ''
      document.getElementById(opener.dataset.dialog).showModal()
    }
    if (event.target.closest('[data-close]')) event.target.closest('dialog').close()
    if (event.target instanceof HTMLDialogElement) {
      const box = event.target.getBoundingClientRect()
      if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) event.target.close()
    }
  })
  copy.addEventListener('click', async () => {
    let copied = false
    try {
      await navigator.clipboard.writeText(copy.dataset.copy)
      copied = true
    } catch {
      const range = document.createRange()
      range.selectNodeContents(copy.previousElementSibling)
      window.getSelection().removeAllRanges()
      window.getSelection().addRange(range)
      try { copied = document.execCommand('copy') } catch {}
      if (copied) window.getSelection().removeAllRanges()
    }
    status.textContent = copied ? 'Email address copied' : 'Select and copy the address above'
  })
})()
