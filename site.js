const menu = document.querySelector('#menu')
const toggle = document.querySelector('.hamb')
const switcher = document.querySelector('.switcher')
function closeMenu() {
  toggle.setAttribute('aria-expanded', 'false')
  menu.classList.remove('open')
  switcher.open = false
}
toggle.onclick = () => {
  const open = menu.classList.toggle('open')
  toggle.setAttribute('aria-expanded', open)
  switcher.open = open
}
document.addEventListener('click', e => {
  if (!toggle.contains(e.target) && (!menu.contains(e.target) || e.target.closest('a'))) closeMenu()
})
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') closeMenu()
})
const tabs = document.querySelectorAll('[data-tab]')
tabs.forEach(tab => {
  tab.onclick = () => {
    tabs.forEach(btn => {
      btn.setAttribute('aria-pressed', btn === tab)
      document.getElementById(btn.getAttribute('aria-controls')).hidden = btn !== tab
    })
  }
})
const dialog = document.querySelector('#contact')
const statusLine = dialog.querySelector('[role="status"]')
const originalHint = statusLine.textContent
const message = document.querySelector('#message')
const wechat = document.querySelector('.wechat strong')
document.querySelectorAll('[data-contact]').forEach(btn => {
  btn.onclick = () => {
    statusLine.textContent = originalHint
    dialog.showModal()
    dialog.scrollTop = 0
  }
})
dialog.querySelector('.close').onclick = () => dialog.close()
dialog.addEventListener('click', e => {
  if (e.target !== dialog) return
  const r = dialog.getBoundingClientRect()
  if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dialog.close()
})
dialog.querySelectorAll('[data-copy]').forEach(btn => {
  btn.onclick = async () => {
    const isId = btn.dataset.copy === 'wechat'
    const text = isId ? wechat.textContent : message.value.trim()
    if (!text) {
      statusLine.textContent = '请先写下想咨询的内容。'
      message.focus()
      return
    }
    const selectText = () => {
      if (isId) window.getSelection().selectAllChildren(wechat)
      else message.select()
    }
    let copied = false
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text)
        copied = true
      } else {
        selectText()
        copied = document.execCommand?.('copy')
      }
    } catch {
      selectText()
    }
    if (!copied) {
      statusLine.textContent = isId ? '请长按微信号，选择复制。' : '请长按咨询内容，全选后复制。'
      return
    }
    statusLine.textContent = isId ? '微信号已复制。去微信搜索添加后，再回来复制咨询内容。' : '咨询内容已复制。请到微信粘贴，确认后再发送。'
  }
})

const viewer = document.createElement('dialog')
viewer.id = 'viewer'
viewer.setAttribute('aria-labelledby','work-title')
viewer.innerHTML = `
  <div class="scene"></div>
  <div class="tools">
    <span class="info" id="work-title" aria-live="polite"></span>
    <button class="previous" aria-label="上一个作品">←</button>
    <span class="count"></span>
    <button class="following" aria-label="下一个作品">→</button>
    <button class="larger">放大</button>
    <button class="exit" aria-label="关闭作品" autofocus>×</button>
  </div>`
document.body.append(viewer)
const scene = viewer.querySelector('.scene')
const zoom = viewer.querySelector('.larger')
const prev = viewer.querySelector('.previous')
const next = viewer.querySelector('.following')
let group, position
function openWork(item) {
  group = [...item.closest('figure').querySelectorAll('.work')]
  position = group.indexOf(item)
  const clip = item.classList.contains('clip')
  const media = document.createElement(clip ? 'video' : 'img')
  const caption = item.dataset.caption
  viewer.querySelector('.info').textContent = caption
  viewer.querySelector('.count').textContent = group.length > 1 ? (position + 1) + ' / ' + group.length : ''
  prev.hidden = next.hidden = group.length === 1
  zoom.hidden = clip
  zoom.textContent = '放大'
  if (clip) {
    media.controls = media.muted = media.playsInline = true
    media.poster = (item.querySelector('img') || item.closest('figure').querySelector('img')).src
    media.setAttribute('aria-label',caption)
  } else {
    media.alt = caption
    media.onclick = zoom.onclick = () => {
      zoom.textContent = media.classList.toggle('full') ? '适应屏幕' : '放大'
    }
  }
  scene.querySelector('video')?.pause()
  media.src = item.href
  scene.replaceChildren(media)
  scene.scrollTo(0,0)
  if (!viewer.open) viewer.showModal()
  if (clip) media.play().catch(() => {
    if (media.isConnected) viewer.querySelector('.info').textContent = caption + ' · 请点播放键'
  })
}
document.querySelectorAll('.work').forEach(item => {
  item.onclick = e => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    e.preventDefault()
    openWork(item)
  }
})
prev.onclick = () => openWork(group.at(position - 1))
next.onclick = () => openWork(group[(position + 1) % group.length])
viewer.onkeydown = e => {
  if (e.target.tagName === 'VIDEO' || group.length < 2) return
  if (e.key === 'ArrowLeft') prev.click()
  if (e.key === 'ArrowRight') next.click()
}
viewer.querySelector('.exit').onclick = () => viewer.close()
viewer.onclick = e => {
  if (e.target === viewer || e.target === scene) viewer.close()
}
viewer.onclose = () => {
  scene.querySelector('video')?.pause()
  scene.replaceChildren()
}
