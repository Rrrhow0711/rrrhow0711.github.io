(() => {
  const config = {"apiKey":"AIzaSyCHGGNIPIXXwNWwB_zhEcsRFJKjHJ-sEN0","authDomain":"haos-room.firebaseapp.com","projectId":"haos-room","appId":"1:965587954654:web:e809a5483a0691a1040b4f"}
  const menu = document.querySelector('#menu')
  const open = document.createElement('button')
  open.textContent = '★　私人捷徑'
  open.setAttribute('aria-haspopup', 'dialog')
  menu.append(open)
  const panel = document.createElement('dialog')
  panel.id = 'private-links'
  panel.setAttribute('aria-labelledby', 'private-title')
  panel.innerHTML = `
    <div><strong id="private-title">★ 私人捷徑</strong><button id="logout" hidden>登出</button><button id="dismiss" aria-label="關閉">×</button></div>
    <p role="status"></p>
    <button id="login" hidden>使用 Google 登入</button>
    <section hidden>
      <form>
        <label>名稱<input name="titleText" required maxlength="60" placeholder="常用網站"></label>
        <label>網址<input type="url" name="address" required maxlength="2048" placeholder="https://" autocomplete="off"></label>
        <button type="submit">新增捷徑</button>
        <button type="button" hidden>取消編輯</button>
      </form>
      <ul></ul>
    </section>`
  document.body.append(panel)
  const find = s => panel.querySelector(s)
  const status = message => { find('p').textContent = message }
  const login = find('#login'), logout = find('#logout'), list = find('ul')
  const form = find('form'), submit = find('[type=submit]'), cancel = find('[type=button]')
  let ready, editing, links, unsubscribe, busy = false
  const reset = () => {
    editing = null
    form.reset()
    cancel.hidden = true
    submit.textContent = '新增捷徑'
  }
  cancel.onclick = reset
  find('#dismiss').onclick = () => panel.close()
  panel.onclose = () => document.querySelector('#menubtn').focus()
  panel.onkeydown = e => e.stopPropagation()
  const rails = ['.media','.ai'].map(selector => document.querySelector('.shortcuts ' + selector))
  const add = document.createElement('button')
  add.className = 'add-link'
  add.setAttribute('aria-haspopup','dialog')
  add.innerHTML = '<i aria-hidden="true">＋</i>新增捷徑'
  add.onclick = () => {
    open.click()
    if (links && !busy) {
      reset()
      form.elements.titleText.focus()
    }
  }
  function paintRails() {
    document.querySelectorAll('.shortcuts .mine').forEach(el => el.remove())
    add.remove()
    const shorter = () => rails[0].childElementCount <= rails[1].childElementCount ? rails[0] : rails[1]
    const colors = ['#98ebd1','#ffb796','#9cdcff','#ffadd1']
    list.querySelectorAll('a').forEach((link, index) => {
      const tile = link.cloneNode(false)
      tile.className = 'mine'
      tile.title = link.textContent
      const icon = document.createElement('i')
      icon.setAttribute('aria-hidden','true')
      icon.textContent = Array.from(link.textContent.trim())[0]?.toUpperCase() || '★'
      icon.style.setProperty('--accent', colors[index % colors.length])
      const label = document.createElement('span')
      label.textContent = link.textContent
      tile.append(icon,label)
      shorter().append(tile)
    })
    shorter().append(add)
  }
  paintRails()
  open.onclick = () => {
    panel.showModal()
    start()
  }
  async function start() {
    if (ready) return
    status('連線中…')
    try {
      ready = connect()
      await ready
    } catch {
      ready = null
      status('連線失敗，請關閉後再試。')
    }
  }
  function safeUrl(value) {
    try {
      const url = new URL(value)
      if (['https:', 'http:'].includes(url.protocol) && !url.username && !url.password && url.href.length <= 2048) return url.href
    } catch {}
  }
  async function connect() {
    const sdk = name => import('https://www.gstatic.com/firebasejs/11.10.0/firebase-' + name + '.js')
    const [app, auth, db] = await Promise.all(['app','auth','firestore'].map(sdk))
    const client = app.initializeApp(config, 'shortcuts')
    const session = auth.getAuth(client)
    const store = db.getFirestore(client)
    await auth.setPersistence(session, auth.browserSessionPersistence)
    login.onclick = async () => {
      login.disabled = true
      try {
        await auth.signInWithPopup(session, new auth.GoogleAuthProvider())
      } catch (error) {
        status(error.code === 'auth/popup-blocked' ? '請允許彈出視窗後再試。' : '尚未完成登入，請再試一次。')
      } finally { login.disabled = false }
    }
    logout.onclick = () => auth.signOut(session).catch(() => status('登出失敗，請再試。'))
    auth.onAuthStateChanged(session, user => {
      unsubscribe?.()
      reset()
      list.replaceChildren()
      paintRails()
      links = null
      login.hidden = !!user
      logout.hidden = !user
      find('section').hidden = true
      if (!user) return status('限站主使用。登入後可跨裝置同步，關閉分頁後需重新登入。')
      status('正在確認權限…')
      const collection = db.collection(store, 'users', user.uid, 'shortcuts')
      unsubscribe = db.onSnapshot(db.query(collection, db.orderBy('created')), {includeMetadataChanges:true}, snap => {
        if (snap.metadata.fromCache && !links) return
        links = collection
        find('section').hidden = false
        status(snap.metadata.hasPendingWrites ? '等待上傳…' : snap.metadata.fromCache ? '離線中' : snap.empty ? '新增第一個私人捷徑吧！' : '已同步')
        list.replaceChildren()
        snap.forEach(item => {
          const {name, url} = item.data()
          const href = safeUrl(url)
          if (!href) return
          const row = document.createElement('li'), a = document.createElement('a')
          a.href = href
          a.textContent = name
          a.title = href
          a.target = '_blank'
          a.rel = 'noopener noreferrer'
          const edit = document.createElement('button'), remove = document.createElement('button')
          edit.textContent = '編輯'
          edit.onclick = () => {
            if (busy) return
            editing = item.ref
            form.elements.titleText.value = name
            form.elements.address.value = href
            cancel.hidden = false
            submit.textContent = '儲存修改'
            form.elements.titleText.focus()
          }
          remove.textContent = '刪除'
          remove.onclick = async () => {
            if (busy || !confirm('刪除「' + name + '」？')) return
            try {
              await db.deleteDoc(item.ref)
              if (editing?.path === item.ref.path) reset()
            } catch { status('刪除失敗，請再試。') }
          }
          row.append(a, edit, remove)
          list.append(row)
        })
        paintRails()
      }, error => {
        list.replaceChildren()
        paintRails()
        links = null
        find('section').hidden = true
        status(error.code === 'permission-denied' ? '這個帳號沒有權限，請登出後改用站主帳號。' : '無法同步，請重新登入。')
      })
    })
    form.onsubmit = async e => {
      e.preventDefault()
      if (!links || busy) return
      const name = form.elements.titleText.value.trim()
      const url = safeUrl(form.elements.address.value.trim())
      if (!name || !url) return status('請填名稱及完整的 HTTP 或 HTTPS 網址，網址不可含帳密。')
      busy = true
      for (const field of form.elements) field.disabled = true
      try {
        if (editing) await db.updateDoc(editing, {name, url})
        else await db.addDoc(links, {name, url, created:db.serverTimestamp()})
        reset()
      } catch { status('無法儲存，請確認連線及權限。') }
      finally {
        busy = false
        for (const field of form.elements) field.disabled = false
      }
    }
  }
  start()
})()
