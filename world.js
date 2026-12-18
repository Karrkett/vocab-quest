// A1 path on the real word list. Progress lives on the quest save.
const worldScenes = [
 {id:'home', name:'บ้าน', lessons:[{index:4, name:'ครอบครัว'}, {index:3, name:'สัตว์ในบ้าน'}]},
 {id:'shop', name:'ร้านค้า', lessons:[{index:0, name:'ของกิน'}, {index:1, name:'ของซื้อ'}]},
 {id:'work', name:'ที่ทำงาน', lessons:[{index:2, name:'โต๊ะทำงาน'}, {index:5, name:'เวลา'}]}
]
const worldOrder = worldScenes.flatMap(scene => scene.lessons)
const worldGates = [
 ['A2','รอบเมือง','ยังไม่เปิดบนทางนี้'],
 ['B1','ที่ทำงานใหญ่','ปลดล็อก TOEIC และ KMITL-TEP'],
 ['B2','อธิบายเหตุผล','ปลดล็อก IELTS'],
 ['C1','ข่าวและความคิด','ปลดล็อก TOEFL'],
 ['C2','บทอ่านยาว','บทอ่านยาวอยู่ที่นี่']
]
function worldPack(){
 if(!state.world || !Array.isArray(state.world.met) || !Array.isArray(state.world.missed)){
  state.world = {met:[], missed:[], steps:null, index:0, queue:[], lessonKey:'', lessonTitle:'', reviewing:false, full:false}
 }
 return state.world
}
function worldLessonWords(index){ return sets.A1.slice(index * 5, index * 5 + 5) }
function worldById(id){ return sets.A1.find(word => word[0] === id) }
function worldIds(index){ return worldLessonWords(index).map(word => word[0]) }
function worldLessonDone(index){ return worldIds(index).every(id => worldPack().met.includes(id)) }
function worldEarlierDone(index){
 const at = worldOrder.findIndex(lesson => lesson.index === index)
 return worldOrder.slice(0, at).every(lesson => worldLessonDone(lesson.index))
}
function worldSceneDone(scene){ return scene.lessons.every(lesson => worldLessonDone(lesson.index)) }
function worldInRound(){
 const pack = worldPack()
 return Array.isArray(pack.steps) && pack.index < pack.steps.length
}
function worldBuild(ids, full){
 const missed = new Set(worldPack().missed)
 const steps = []
 ids.forEach((id, index) => {
  steps.push({kind:'listen', ids:[id]})
  steps.push({kind:'use', ids:[id]})
  if(full){
   steps.push({kind:'speak', ids:[id]})
   steps.push({kind:'write', ids:[id]})
  }else if(missed.has(id) || index % 4 === 3) steps.push({kind:'spell', ids:[id]})
  if((index + 1) % 3 === 0) steps.push({kind:'talk', ids:ids.slice(index - 2, index + 1)})
 })
 return steps
}
function worldStart(words, opts={}){
 const pack = worldPack()
 const ids = words.map(word => word[0])
 pack.reviewing = !!opts.reviewing
 pack.lessonKey = opts.key || ''
 pack.lessonTitle = opts.title || ('รอบ ' + ids.length + ' คำ')
 pack.queue = ids
 pack.steps = worldBuild(ids, pack.full)
 pack.index = 0
 save()
 worldShowStep()
}
function worldChime(){
 window.__vqChime = (window.__vqChime || 0) + 1
 const Ctx = window.AudioContext || window.webkitAudioContext
 if(!Ctx) return
 try{
 const audio = worldChime.audio || new Ctx()
 worldChime.audio = audio
 const now = audio.currentTime
 ;[523.25, 659.25, 783.99].forEach((freq, index) => {
  const osc = audio.createOscillator()
  const gain = audio.createGain()
  osc.type = 'sine'
  osc.frequency.value = freq
  gain.gain.setValueAtTime(0.0001, now)
  gain.gain.exponentialRampToValueAtTime(0.18, now + 0.02 + index * 0.07)
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.22 + index * 0.07)
  osc.connect(gain)
  gain.connect(audio.destination)
 osc.start(now + index * 0.07)
 osc.stop(now + 0.26 + index * 0.07)
 })
 }catch{}
}
function worldMiss(id){
 const pack = worldPack()
 if(!pack.missed.includes(id)) pack.missed.push(id)
 if(!state.miss.includes(id)) state.miss.push(id)
 save()
}
function worldMeet(id, clearMiss){
 const pack = worldPack()
 if(!pack.met.includes(id)) pack.met.push(id)
 if(!state.seen.includes(id)) state.seen.push(id)
 if(clearMiss && pack.reviewing) pack.missed = pack.missed.filter(item => item !== id)
 state.xp += 1
 points()
 save()
}
function worldArmBack(active){
 const button = document.querySelector('.study-back')
 if(!button) return
 button.onclick = active ? () => { save(); showHomePage() } : () => trailBack()
}
function worldShowStep(){
 const pack = worldPack()
 if(!worldInRound()){ showHomePage(); return }
 const step = pack.steps[pack.index]
 const main = worldById(step.ids[0])
 showMode(false)
 worldArmBack(true)
 game.onclick = null
 game.dataset.worldDone = ''
 const scene = worldScenes.find(item => item.lessons.some(lesson => worldIds(lesson.index).includes(main[0])))
 const head = '<p class="world-kicker">กิจกรรม ' + (pack.index + 1) + ' / ' + pack.steps.length + ' · ' + (scene ? scene.name : 'A1') + '</p>'
 const sentence = main[3] ? '<p class="world-note">' + main[3] + '</p>' : ''
 if(step.kind === 'listen'){
  game.innerHTML = head + '<h1>' + main[0] + '</h1><p>' + main[2] + '</p>' + sentence +
   '<div class="world-row"><button type="button" class="world-ghost" id="worldPause">พักก่อน</button><button type="button" class="world-go" id="worldNext">ใช้คำนี้</button></div>'
  el('worldPause').onclick = () => { save(); showHomePage() }
  el('worldNext').onclick = () => worldAdvance()
  return
 }
 if(step.kind === 'use'){
  const other = sets.A1.find(word => word[2] !== main[2])
  const choices = [main, other].sort(() => Math.random() - .5)
  game.innerHTML = head + '<h1>' + main[0] + '</h1><p class="world-note">คำนี้แปลว่าอะไร</p>' +
   choices.map(word => '<button type="button" class="world-ghost world-choice" data-pick="' + word[0] + '">' + word[2] + '</button>').join('') +
   '<p class="world-ok" id="worldStatus"></p>'
  game.onclick = event => {
   const pick = event.target.closest('[data-pick]')
   if(!pick || game.dataset.worldDone) return
   if(pick.dataset.pick === main[0]){
    game.dataset.worldDone = '1'
    pick.classList.add('is-right')
    worldChime()
    worldMeet(main[0], true)
    el('worldStatus').textContent = 'กบยิ้มแล้ว'
    setTimeout(worldAdvance, 500)
   }else{
    worldMiss(main[0])
    el('worldStatus').textContent = 'กบยังงงคำนี้ ลองอีกครั้งได้'
   }
  }
  return
 }
 if(step.kind === 'spell'){
  game.innerHTML = head + '<p class="world-note">เรียงตัวอักษรของ ' + main[2] + '</p><div class="world-bank" id="worldOut"></div><div class="world-bank" id="worldBank"></div><p class="world-ok" id="worldStatus"></p><button type="button" class="world-ghost" id="worldSoft">ยังไม่ถูก เก็บไว้ practice</button>'
  const extra = /x/i.test(main[0]) ? 'Q' : 'X'
  main[0].toUpperCase().split('').concat(extra).sort(() => Math.random() - .5).forEach(letter => {
   const button = document.createElement('button')
   button.type = 'button'
   button.className = 'world-chip'
   button.textContent = letter
   button.onclick = () => {
    button.disabled = true
    const chosen = document.createElement('button')
    chosen.type = 'button'
    chosen.className = 'world-chip'
    chosen.textContent = letter
    chosen.onclick = () => { chosen.remove(); button.disabled = false }
    el('worldOut').append(chosen)
    const built = [...el('worldOut').children].map(item => item.textContent).join('')
    if(built === main[0].toUpperCase()){
     worldChime()
     worldMeet(main[0], true)
     el('worldStatus').textContent = 'ครบแล้ว'
     setTimeout(worldAdvance, 400)
    }
   }
   el('worldBank').append(button)
  })
  el('worldSoft').onclick = () => { worldMiss(main[0]); worldAdvance() }
  return
 }
 if(step.kind === 'talk'){
  const trio = step.ids.map(worldById)
  game.innerHTML = head + '<div class="world-bubble">I like ' + trio[0][0] + '. Do you want ' + trio[1][0] + '?</div>' +
   '<button type="button" class="world-ghost world-choice" data-say="yes">Yes, I want ' + trio[1][0] + '.</button>' +
   '<button type="button" class="world-ghost world-choice" data-say="no">Yes, I want a desk.</button><p class="world-ok" id="worldStatus"></p>'
  game.onclick = event => {
   const choice = event.target.closest('[data-say]')
   if(!choice || game.dataset.worldDone) return
   if(choice.dataset.say === 'yes'){
    game.dataset.worldDone = '1'
    choice.classList.add('is-right')
    worldChime()
    trio.forEach(word => worldMeet(word[0], true))
    el('worldStatus').textContent = 'บทสนทนานี้ใช้ได้'
    setTimeout(worldAdvance, 500)
   }else{
    trio.forEach(word => worldMiss(word[0]))
    el('worldStatus').textContent = 'กบเอียงหัว ลองประโยคแรก'
   }
  }
  return
 }
 const parts = (main[3] || ('This is ' + main[0] + '.')).replace(/\.$/, '').split(' ').concat('.')
 game.innerHTML = head + '<p class="world-note">เรียงประโยคของ ' + main[2] + '</p><div class="world-bank" id="worldOut"></div><div class="world-bank" id="worldBank"></div><p class="world-ok" id="worldStatus"></p>'
 parts.slice().sort(() => Math.random() - .5).forEach(part => {
  const button = document.createElement('button')
  button.type = 'button'
  button.className = 'world-chip'
  button.textContent = part
  button.onclick = () => {
   button.disabled = true
   const chosen = document.createElement('button')
   chosen.type = 'button'
   chosen.className = 'world-chip'
   chosen.textContent = part
   chosen.onclick = () => { chosen.remove(); button.disabled = false }
   el('worldOut').append(chosen)
   if([...el('worldOut').children].map(item => item.textContent).join(' ') === parts.join(' ')){
    worldChime()
    worldMeet(main[0], true)
    el('worldStatus').textContent = parts.slice(0, -1).join(' ') + '.'
    setTimeout(worldAdvance, 400)
   }
  }
  el('worldBank').append(button)
 })
}
function worldAdvance(){
 const pack = worldPack()
 game.onclick = null
 game.dataset.worldDone = ''
 pack.index += 1
 if(!worldInRound()){
  pack.lastResult = {title:pack.lessonTitle, ids:pack.queue.slice()}
  pack.steps = null
  pack.index = 0
  pack.reviewing = false
  save()
  worldShowResult()
  return
 }
 save()
 worldShowStep()
}
function worldShowResult(){
 const result = worldPack().lastResult
 showMode(false)
 worldArmBack(true)
 if(!result){ showHomePage(); return }
 const words = result.ids.map(worldById).filter(Boolean)
 const missed = words.filter(word => worldPack().missed.includes(word[0]))
 const metCount = words.filter(word => worldPack().met.includes(word[0])).length
 game.innerHTML = '<div class="world-result"><p class="world-kicker">' + result.title + '</p><h1>' + (missed.length ? 'กบยังงง' : 'เก่งมาก!') + '</h1><p>' + metCount + '/' + words.length + ' คำที่เดินผ่าน</p>' +
  (missed.length ? '<p class="world-note">คำที่ชวนทวน ไม่ได้แปลว่าสอบตก</p><b>' + missed.map(word => word[0] + ' · ' + word[2]).join('<br>') + '</b><button type="button" class="world-ghost" id="worldReview">practice</button>' : '<p class="world-note">รอบนี้กบจำได้</p>') +
  '<button type="button" class="world-go" id="worldMap">กลับแผนที่</button></div>'
 el('worldMap').onclick = () => showHomePage()
 const review = el('worldReview')
 if(review) review.onclick = () => worldStart(missed, {reviewing:true, key:'review', title:'practice'})
}
function worldLayout(){
 return {
  scenes: worldScenes.map(scene => {
   const rows = [{type:'banner', scene, y:12}]
   let y = 88
   const nodes = [
    ...scene.lessons.map(lesson => ({type:'lesson', lesson})),
    {type:'chest'},
    {type:'trophy'}
   ]
   nodes.forEach((node, index) => {
    rows.push({...node, scene, y, side:['left','right','mid'][index % 3]})
    y += 88
   })
   return {scene, rows, height:y + 28}
  })
 }
}
function worldRenderHome(){
 const page = el('homePage')
 const pack = worldPack()
 const layout = worldLayout()
 const art = {home:'8% 68%', shop:'90% 58%', work:'100% 36%'}
 const spot = side => side === 'left' ? 22 : side === 'right' ? 78 : 50
 const activeKey = worldInRound() ? pack.lessonKey : (worldOrder.find(lesson => worldEarlierDone(lesson.index) && !worldLessonDone(lesson.index)) || {}).index
 const met = pack.met.length
 const library = data.length
 const trails = layout.scenes.map(panel => {
  const nodes = panel.rows.filter(row => row.type !== 'banner')
  let road = ''
  nodes.forEach((row, index) => {
   const x = spot(row.side)
   const y = row.y + 32
   if(!index) road = 'M' + x + ' ' + y
   else {
    const prev = nodes[index - 1]
    const mid = (prev.y + 32 + y) / 2
    road += ' C ' + spot(prev.side) + ' ' + mid + ', ' + x + ' ' + mid + ', ' + x + ' ' + y
   }
  })
  return '<div class="world-trail" style="height:' + panel.height + 'px;--art:' + art[panel.scene.id] + '"><svg viewBox="0 0 100 ' + panel.height + '" preserveAspectRatio="none" aria-hidden="true"><path d="' + road + '" transform="translate(0,4)" fill="none" stroke="#c4a574cc" stroke-width="14" stroke-linecap="round" vector-effect="non-scaling-stroke"/><path d="' + road + '" fill="none" stroke="#fffaf0ee" stroke-width="12" stroke-linecap="round" vector-effect="non-scaling-stroke"/><path d="' + road + '" fill="none" stroke="#f0d7a2" stroke-width="6" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg>' +
  panel.rows.map(row => {
   if(row.type === 'banner'){
    const all = row.scene.lessons.flatMap(lesson => worldIds(lesson.index))
    const seen = all.filter(id => pack.met.includes(id)).length
    const passed = row.scene.lessons.filter(lesson => worldLessonDone(lesson.index)).length
    const review = all.filter(id => pack.missed.includes(id))
    return '<div class="world-unit" style="top:' + row.y + 'px"><b>' + row.scene.name + '</b><small>ผ่านแล้ว ' + passed + ' จาก ' + row.scene.lessons.length + ' บท · มี ' + all.length + ' คำ · เจอ ' + seen + '</small>' +
     (review.length ? '<small>practice ' + review.join(', ') + '</small>' : '') + '</div>'
   }
   const open = row.type === 'lesson' ? worldEarlierDone(row.lesson.index) : row.type === 'chest' ? worldLessonDone(row.scene.lessons[0].index) : worldSceneDone(row.scene)
   const done = row.type === 'lesson' ? worldLessonDone(row.lesson.index) : row.type === 'trophy' && worldSceneDone(row.scene)
   const now = row.type === 'lesson' && String(activeKey) === String(row.lesson.index)
   const cls = done ? 'is-done' : now ? 'is-now' : open ? 'is-open' : 'is-lock'
   const label = row.type === 'lesson' ? row.lesson.name : 'practice'
   const icon = row.type === 'chest' ? '🎁' : row.type === 'trophy' ? '🏆' : done ? '★' : open ? (worldOrder.findIndex(lesson => lesson.index === row.lesson.index) + 1) : '🔒'
   const key = row.type + ':' + row.scene.id + (row.lesson ? ':' + row.lesson.index : '')
   return '<div class="world-node ' + row.side + '" style="top:' + row.y + 'px"><button type="button" class="world-orb ' + cls + '" data-world="' + key + '" aria-label="' + (row.type === 'trophy' ? 'จบ' + row.scene.name : label) + '">' + (now ? '<span class="world-frog">🐸</span>' : '') + icon + '</button><small>' + (row.type === 'trophy' ? 'จบ' + row.scene.name : label) + '</small></div>'
  }).join('') + '</div>'
 }).join('')
 page.innerHTML = '<section class="world-card"><p class="world-kicker">เดินในคลัง ' + library.toLocaleString() + ' คำ</p><b>เจอแล้ว ' + met + ' คำบนทาง A1</b><div class="world-meter"><span style="width:' + Math.max(4, Math.round(met / library * 100)) + '%"></span></div><p class="world-note">ทางนี้คือโลก A1 จากคลังจริง สามฉากไม่ได้ทำให้คลัง 5,000 คำจบ</p></section>' +
  trails +
  '<section class="world-card" id="worldReading"></section>' +
  '<section class="world-card"><p class="world-kicker">โลกถัดไป</p><div class="world-pins">' + worldGates.map(([level, name, gate]) => '<button type="button" class="world-pin" data-gate="' + level + '">' + level + ' ' + name + ' · ' + gate + '</button>').join('') + '</div><p class="world-note">ข้อความสั้นจากคำที่เคยเรียนโผล่ในฉากก่อน บทอ่านยาวเก็บบริบูรณ์ที่ C2</p></section>' +
  (worldInRound() ? '<button type="button" class="world-go" id="worldResume">กลับไปคำเดิม</button>' : '') +
  '<button type="button" class="plain quest-link" id="legacyMap">คลังบทเรียนเดิม</button>' +
  '<div class="quest-tiles"><button type="button" onclick="showHomePage(\'games\')">เกมฝึกศัพท์</button><button type="button" onclick="showHomePage(\'exams\')">ฝึกข้อสอบ</button></div>' +
  '<section class="world-sheet" id="worldSheet" hidden></section>'
 const homeWords = worldScenes[0].lessons.flatMap(lesson => worldIds(lesson.index)).filter(id => pack.met.includes(id)).map(worldById)
 el('worldReading').innerHTML = homeWords.length >= 2
  ? '<p class="world-kicker">ข้อความสั้นจากคำที่เจอที่บ้าน</p><div class="world-reading">' + homeWords.slice(0, 3).map(word => word[3] || word[0]).join(' ') + '<br>' + homeWords.slice(0, 3).map(word => word[2]).join(' · ') + '</div>'
  : '<p class="world-kicker">ข้อความสั้น</p><p class="world-note">เล่นอย่างน้อย 2 คำที่บ้าน แล้วข้อความสั้นจากคำเหล่านั้นจะอยู่ตรงนี้</p>'
 el('legacyMap').onclick = () => trailBack(false)
 const resume = el('worldResume')
 if(resume) resume.onclick = () => worldShowStep()
 page.onclick = event => {
  const gate = event.target.closest('[data-gate]')
  if(gate){ trailCourse(gate.dataset.gate); return }
  const node = event.target.closest('[data-world]')
  if(node) worldOpen(node.dataset.world)
 }
}
function worldOpen(key){
 const [kind, sceneId, indexText] = key.split(':')
 const scene = worldScenes.find(item => item.id === sceneId)
 const sheet = el('worldSheet')
 sheet.hidden = false
 const close = '<button type="button" class="world-ghost" id="worldClose">ปิด</button>'
 if(kind === 'trophy'){
  const done = worldSceneDone(scene)
  sheet.innerHTML = '<p class="world-kicker">' + scene.name + '</p><h2>' + (done ? 'เยี่ยมเลย' : 'ยังไม่ถึง') + '</h2><p class="world-note">' + (done ? 'คุณเดินผ่าน' + scene.name + 'ได้แล้ว คลังคำยังเดินต่อได้' : 'เรียนบทในฉากนี้ให้ครบก่อน') + '</p>' + close
 }else if(kind === 'chest'){
  const ids = scene.lessons.flatMap(lesson => worldIds(lesson.index))
  const missed = ids.filter(id => worldPack().missed.includes(id)).map(worldById)
  const open = worldLessonDone(scene.lessons[0].index)
  sheet.innerHTML = '<p class="world-kicker">' + scene.name + '</p><h2>practice</h2><p class="world-note">' + (!open ? 'เรียนบทแรกของฉากนี้ก่อน' : missed.length ? 'practice ' + missed.map(word => word[0]).join(', ') : 'ฉากนี้ยังไม่มีคำสำหรับ practice') + '</p>' +
   (open && missed.length ? '<button type="button" class="world-go" id="worldPractice">practice</button>' : '') + close
  const practice = el('worldPractice')
  if(practice) practice.onclick = () => { sheet.hidden = true; worldStart(missed, {reviewing:true, key:'chest:' + scene.id, title:'practice'}) }
 }else{
  const index = Number(indexText)
  const lesson = scene.lessons.find(item => item.index === index)
  const open = worldEarlierDone(index) || (worldInRound() && worldPack().lessonKey === 'lesson:' + index)
  if(!open){
   sheet.innerHTML = '<p class="world-kicker">' + scene.name + '</p><h2>' + lesson.name + '</h2><p class="world-note">ปุ่มนี้ยังล็อก เดินบทก่อนหน้าให้ครบก่อน</p>' + close
  }else{
   const resume = worldInRound() && worldPack().lessonKey === 'lesson:' + index
   const seen = worldIds(index).filter(id => worldPack().met.includes(id)).length
   const review = worldIds(index).filter(id => worldPack().missed.includes(id))
   sheet.innerHTML = '<p class="world-kicker">บทที่ ' + (worldOrder.findIndex(item => item.index === index) + 1) + ' · ' + scene.name + '</p><h2>' + lesson.name + '</h2><p>เจอแล้ว ' + seen + ' จาก 5 คำ</p><p class="world-note">' + worldIds(index).join(' · ') + '</p>' +
    (review.length ? '<p class="world-note">practice ' + review.join(', ') + '</p>' : '') +
    '<button type="button" class="world-go" id="worldBegin">' + (resume ? 'กลับไปคำเดิม' : 'เริ่มบทนี้') + '</button>' + close
   el('worldBegin').onclick = () => {
    sheet.hidden = true
    if(resume) worldShowStep()
    else worldStart(worldLessonWords(index), {key:'lesson:' + index, title:lesson.name})
   }
  }
 }
 const closer = el('worldClose')
 if(closer) closer.onclick = () => { sheet.hidden = true }
 sheet.scrollIntoView({block:'nearest'})
}
const showHomePageCore = showHomePage
showHomePage = function(view='home'){
 worldArmBack(false)
 showHomePageCore(view)
 if(view === 'home') worldRenderHome()
}
const learnCore = learn
learn = function(){
 worldArmBack(false)
 return learnCore.apply(this, arguments)
}
