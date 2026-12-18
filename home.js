function setLessonScene(){
 const title=lessonName(unit)
 const words=group().map(w=>w[0])
 const scene=/อาหาร|มื้อ|ครัว/.test(title)||words.filter(w=>['bread','egg','rice','milk','water','apple','cheese'].includes(w)).length>=2?'food':
 /ของใช้|ห้องเรียน|ครอบครัว/.test(title)||words.filter(w=>['bag','key','phone','door','book','table','chair'].includes(w)).length>=2?'home':
 /เดินทาง|รอบเมือง/.test(title)||words.filter(w=>['ticket','train','bus','station','visit','travel','journey'].includes(w)).length>=2?'travel':'path'
 document.body.dataset.scene=scene
}
const wordPictures = {
 water:'💧', bread:'🍞', rice:'🍚', milk:'🥛', egg:'🥚',
 apple:'🍎', banana:'🍌', orange:'🍊', cheese:'🧀', key:'🔑',
 bag:'👜', book:'📕', door:'🚪', phone:'📱', cat:'🐈', dog:'🐕',
 sun:'☀️', moon:'🌙', fish:'🐟', bird:'🐦', car:'🚗', bus:'🚌'
}
const illustratedWords = new Set(['apple','bread','cheese','egg','pear','water','rice','milk'])
const recordedWords = new Set([...illustratedWords,'eat'])
let lessonAudio
function stopLessonAudio(){
 const previous=lessonAudio
 lessonAudio=null
 previous?.pause()
}
function playWord(word,kind,rate,onUnavailable){
 const text=kind==='spell'?[...word.toUpperCase()].filter(letter=>/[A-Z]/.test(letter)).join(', '):word
 if(!recordedWords.has(word)){speakEnglish(text,rate,onUnavailable);return}
 stopLessonAudio()
 window.speechSynthesis?.cancel()
 const audio=new Audio('./media/food/'+word+'-'+kind+'.mp3?v=2.8.0')
 lessonAudio=audio
 let failed=false
 const fallback=()=>{
  if(failed||lessonAudio!==audio)return
  failed=true
  stopLessonAudio()
  speakEnglish(text,rate,onUnavailable)
 }
 audio.addEventListener('error',fallback,{once:true})
 audio.play().catch(fallback)
}
function playSentence(word){
 stopLessonAudio()
 window.speechSynthesis?.cancel()
 const sentence=word[0].toUpperCase()+word.slice(1)+', please.'
 const audio=new Audio('./media/food/'+word+'-sentence.mp3?v=2.8.0')
 lessonAudio=audio
 const fallback=()=>{
  if(lessonAudio!==audio)return
  stopLessonAudio()
  speakEnglish(sentence,.85,()=>{})
 }
 audio.addEventListener('error',fallback,{once:true})
 audio.play().catch(fallback)
}
function hasPicture(w){return illustratedWords.has(w[0])||Object.hasOwn(wordPictures,w[0])}
function picture(w){
 if(illustratedWords.has(w[0]))return '<img class="word-photo" src="./media/food/'+w[0]+'.jpg" alt="">'

 return wordPictures[w[0]] ? '<span class="word-picture" aria-hidden="true">'+wordPictures[w[0]]+'</span>' : ''
}
function homeLevels(){
 const levels=['พื้นฐาน',...trailLevels]
 const chips=levels.map(key=>{
  const active=key===exam.value
  return '<button data-home-level="'+key+'" aria-pressed="'+active+'">'+key+'</button>'
 }).join('')
 return '<section class="home-levels" aria-labelledby="home-level-title"><h2 id="home-level-title">เลือกระดับ</h2><div class="home-level-grid">'+chips+'</div></section>'
}
function showHomePage(view='home'){
 setLessonScene()
 trailSetView(view)
 const page=el('homePage')
 const tile=(icon,label,action)=>'<button onclick="'+action+'">'+vIcon(icon)+'<span>'+label+'</span></button>'
 const banner=(title)=>'<div class="quest-banner"><img src="./meadow.png" alt=""><h1>'+title+'</h1></div>'
 if(view==='home'){
  const card=state.card||0
  const featured=isBreakfastLesson()
  page.innerHTML=(featured?'<div class="breakfast-home"><span>บทที่ 1 · '+exam.value+'</span><h1>มื้อเช้าที่คาเฟ่</h1><p>ฝึกฟังและเลือกอาหารหรือเครื่องดื่ม 5 คำ</p></div>':banner('Vocab Quest'))+
   '<button class="quest-resume" onclick="learn(state.card||0)"><strong>'+ (Object.keys(state.positions).length>1||state.xp||unit||card?'เรียนต่อ':'เริ่มเรียน')+'</strong><span>บทที่ '+(unit+1)+' · '+lessonName(unit)+'</span><small>คำที่ '+(card+1)+ ' / 5 · '+exam.value+'</small></button>'+homeLevels()+
   '<button class="plain quest-link" onclick="trailBack(false)">ดูบทเรียนทั้งหมด ›</button>'+
   '<div class="quest-tiles">'+tile('game','เกมฝึกศัพท์',"showHomePage('games')")+tile('book','ฝึกข้อสอบ',"showHomePage('exams')")+'</div>'
 }else if(view==='games'){
  page.innerHTML=banner('เกมฝึกศัพท์')+'<div class="quest-tiles">'+
   tile('game','จับคู่',"miniGame('match')")+tile('book','เรียงประโยค',"miniGame('order')")+tile('flag','Crossword',"miniGame('cross')")+
   tile('arrow','ทบทวนคำที่พลาด','reviewWords()')+tile('sound','ไทย → อังกฤษ','activities();run(1)')+
   tile('book','สะกดคำอังกฤษ','activities();run(2)')+tile('game','อังกฤษ → ไทย','start()')+'</div>'
 }else if(view==='exams'){
  page.innerHTML=banner('ฝึกข้อสอบ')+'<div class="quest-tiles">'+['TOEIC','IELTS','TOEFL','KMITL-TEP','พื้นฐาน'].map(key=>tile('book',key,"openExam('"+key+"')")).join('')+'</div>'
 }else{
  const learned=new Set(state.seen)
  for(const [key,scores] of Object.entries(state.best)){
   for(const [index,score] of Object.entries(scores)){
    if(score>=4)sets[key].slice(Number(index)*5,Number(index)*5+5).forEach(word=>learned.add(word[0]))
   }
  }
  page.innerHTML=banner('ความคืบหน้า')+'<div class="quest-count"><div><b>'+learned.size.toLocaleString()+' / '+new Set(data.map(w=>w[0])).size.toLocaleString()+'</b><span>คำที่เรียนแล้ว</span></div><button onclick="reviewWords()"><b>'+state.miss.length+'</b><span>คำรอทบทวน</span></button></div><div class="quest-breakdown">'+['พื้นฐาน','TOEIC','IELTS'].map(key=>{
   const count=new Set(sets[key].filter(w=>learned.has(w[0])).map(w=>w[0])).size
   return '<button onclick="trailCourse(\''+key+'\')"><b>'+key+'</b><span>'+count+' / '+sets[key].length+' คำ</span></button>'
  }).join('')+'</div>'
 }
 for(const choice of page.querySelectorAll('[data-home-level]')){
  choice.onclick=()=>{
   const key=choice.dataset.homeLevel
   if(key===exam.value)return
   exam.value=key
   resumeTrack()
   save()
   showHomePage()
   page.querySelector('[aria-pressed="true"]').focus({preventScroll:true})
  }
 }
 window.scrollTo(0,0)
 page.querySelector('h1')?.setAttribute('tabindex','-1')
 page.querySelector('h1')?.focus({preventScroll:true})
}
function openExam(key){
 activities()
 examPart(key,Object.keys(training).indexOf(key))
}
function reviewWords(){
 const words=new Map(data.map(w=>[w[0],w]))
 deck=shuffle(state.miss.filter(w=>words.has(w)).map(w=>words.get(w))).slice(0,10)
 if(!deck.length){showHomePage('progress');return}
 lessonQuiz=false;i=score=0;question()
}
function miniGame(kind){
 activities()
 setLessonScene()
 lab.classList.add('scene-game')
 lab.innerHTML='<div class="row"><h2></h2><button onclick="lab.close()">ปิด</button></div><div id="miniBody"></div><p id="miniStatus" role="status"></p>'
 const body=el('miniBody'), status=el('miniStatus')
 lab.querySelector('h2').textContent={match:'จับคู่',order:'เรียงประโยค',cross:'Crossword'}[kind]
 function finish(message){
  status.textContent=message
  body.insertAdjacentHTML('beforeend','<button class="gold" onclick="miniGame(\''+kind+'\')">เล่นอีกครั้ง</button>')
 }
 if(kind==='match'){
  const used=new Set()
  const words=shuffle(group()).filter(w=>!used.has(w[2])&&used.add(w[2])).slice(0,4)
  let pick=null, remaining=words.length
  let reset=()=>{}
  const columns=[words,shuffle(words)]
  body.className='match-columns'
  columns.forEach((items,side)=>{
   const col=document.createElement('div');col.className='stack';body.append(col)
   items.forEach(w=>{
    const b=document.createElement('button');b.textContent=w[side?2:0];b.lang=side?'th':'en';b.setAttribute('aria-pressed','false');col.append(b)
    b.onclick=()=>{
     reset()
     if(!pick||pick.side===side){
      pick?.b.setAttribute('aria-pressed','false');pick={b,side,w};b.setAttribute('aria-pressed','true');return
     }
     if(pick.w===w){b.disabled=pick.b.disabled=true;b.classList.add('matched');pick.b.classList.add('matched');status.textContent='จับคู่ถูกแล้ว';if(!--remaining)finish('จับคู่ครบแล้ว')}
     else {
      const pair=[pick.b,b]
      pair.forEach(button=>button.classList.add('try-again'))
      status.textContent='✕ ยังไม่ตรงกัน ลองอีกครั้ง'
      const timer=setTimeout(()=>reset(),550)
      reset=()=>{
       clearTimeout(timer)
       pair.forEach(button=>button.classList.remove('try-again'))
       reset=()=>{}
      }
     }
     pick.b.setAttribute('aria-pressed','false');pick=null
    }
   })
  })
 }else if(kind==='order'){
  const examples=[['ฉันดื่มน้ำทุกวัน','I drink water every day.'],['กุญแจของฉันอยู่ไหน','Where is my key?'],['ฉันขอกาแฟหนึ่งแก้ว','I would like a coffee.'],['รถไฟออกตอนเก้าโมง','The train leaves at nine.']]
  const [thai,english]=examples[orderIndex++%examples.length]
  const words=english.split(' '), chosen=[]
  body.innerHTML='<p></p><div class="order-picked" aria-label="คำที่เลือก"></div><div class="order-bank"></div><button id="orderCheck" class="gold">ตรวจคำตอบ</button><button id="orderHint">ดูตัวอย่าง</button>'
  body.querySelector('p').textContent=thai
  const picked=body.querySelector('.order-picked')
  function render(){picked.classList.remove('try-again');picked.replaceChildren(...chosen.map(b=>{
   const undo=document.createElement('button');undo.textContent=b.textContent;undo.onclick=()=>{chosen.splice(chosen.indexOf(b),1);b.disabled=false;render()};return undo
  }))}
  shuffle(words).forEach(word=>{const b=document.createElement('button');b.textContent=word;b.onclick=()=>{chosen.push(b);b.disabled=true;render()};body.querySelector('.order-bank').append(b)})
  el('orderHint').onclick=()=>status.textContent=english
  el('orderCheck').onclick=()=>{if(chosen.map(b=>b.textContent).join(' ')===english){body.querySelectorAll('button').forEach(b=>b.disabled=true);status.textContent='✓ ถูกต้อง! · '+english
    status.className='answer-correct'
    setTimeout(()=>{if(lab.open&&status.isConnected)miniGame('order')},2200)}else {picked.classList.add('try-again');status.textContent='✕ ลองแตะคำที่เลือกเพื่อจัดลำดับใหม่'}}
 }else{
  const puzzles=[{across:'BAG',down:'BED',a:'กระเป๋า',d:'เตียง'}, {across:'PEN',down:'PET',a:'ปากกา',d:'สัตว์เลี้ยง'}, {across:'CAT',down:'CUP',a:'แมว',d:'ถ้วย'}]
  const q=puzzles[crossIndex++%puzzles.length]
  body.innerHTML='<p>แนวนอน · '+q.a+'<br>แนวตั้ง · '+q.d+'</p><div class="cross-grid"></div><button id="crossCheck" class="gold">ตรวจคำตอบ</button><button id="crossHint">ใบ้ตัวแรก</button>'
  const cells=[[0,0],[0,1],[0,2],[1,0],[2,0]].map(([row,col])=>{
   const input=document.createElement('input')
   input.setAttribute('aria-label','แถว '+(row+1)+' ช่อง '+(col+1))
   input.maxLength=1;input.lang='en';input.autocomplete='off';input.style.gridRow=row+1;input.style.gridColumn=col+1
   body.querySelector('.cross-grid').append(input);return input
  })
  // Type across first, then continue down from the shared first letter.
  cells.forEach((cell,index)=>{
   cell.spellcheck=false
   cell.autocapitalize='characters'
   cell.onfocus=()=>cell.select()
   cell.oninput=event=>{
    if(event.isComposing)return
    cell.classList.remove('try-again')
    cell.value=cell.value.replace(/[^a-z]/gi,'').toUpperCase()
    if(cell.value)cells[index+1]?.focus()
   }
   cell.onkeydown=event=>{
    if(event.key==='Backspace'&&!cell.value&&index>0){
     event.preventDefault()
     cells[index-1].focus()
    }
   }
  })
  el('crossHint').onclick=()=>{cells[0].value=q.across[0];cells[1].focus()}
  el('crossCheck').onclick=()=>{
   const letters=cells.map(c=>c.value.toUpperCase())
   if(letters.slice(0,3).join('')===q.across&&[letters[0],...letters.slice(3)].join('')===q.down){body.querySelectorAll('input,button').forEach(b=>b.disabled=true);finish('✓ ถูกต้อง! เฉลย · '+q.across+' = '+q.a+' · '+q.down+' = '+q.d);status.className='answer-correct';body.lastElementChild.textContent='ด่านถัดไป'}
   else {
    const expected=[...q.across,...q.down.slice(1)]
    cells.forEach((cell,j)=>cell.classList.toggle('try-again',letters[j]!==expected[j]))
    status.textContent='✕ แก้ช่องสีแดงแล้วลองอีกครั้ง'
   }
  }
 }
}
let orderIndex=0,crossIndex=0

function spellCurrentWord(){
 const [word,,meaning]=deck[i]
 lab.classList.remove('scene-game')
 lab.innerHTML='<div class="row"><h2>ฟังแล้วพิมพ์</h2><button type="button">ปิด</button></div><p class="spell-meaning"></p><button class="spell-audio" type="button">'+vIcon('sound')+' ฟังแล้วลองพูดตาม</button><button class="spell-letters" type="button">ฟังวิธีสะกด</button><form class="stack"><input aria-label="คำตอบภาษาอังกฤษ" lang="en" autocomplete="off" autocapitalize="none" spellcheck="false" required><button class="gold">ตรวจคำตอบ</button></form><p class="spell-feedback" role="status"></p><button class="spell-hint" type="button">ใบ้ตัวแรก</button> <button class="spell-reveal" type="button">ดูเฉลย</button>'
 const input=lab.querySelector('input')
 const feedback=lab.querySelector('.spell-feedback')
 lab.querySelector('.spell-meaning').textContent=meaning
 lab.querySelector('.row button').onclick=()=>lab.close()
 lab.querySelector('.spell-audio').onclick=()=>playWord(word,'word',.8,()=>{
  feedback.textContent='เล่นเสียงไม่ได้ตอนนี้ ลองสะกดจากความหมายหรือเปิดคำใบ้'
 })
 lab.querySelector('.spell-letters').onclick=()=>{
  playWord(word,'spell',.65,()=>{
   feedback.textContent='เล่นเสียงสะกดไม่ได้ตอนนี้ ลองเปิดคำใบ้หรือดูเฉลย'
  })
 }
 lab.querySelector('.spell-hint').onclick=()=>{
  feedback.textContent='ขึ้นต้นด้วย '+word[0]
  input.focus()
 }
 lab.querySelector('.spell-reveal').onclick=()=>{feedback.textContent='เฉลย · '+word}
 input.oninput=()=>input.removeAttribute('aria-invalid')
 lab.querySelector('form').onsubmit=event=>{
  event.preventDefault()
  const correct=input.value.trim().toLowerCase()===word.toLowerCase()
  input.setAttribute('aria-invalid',String(!correct))
  feedback.textContent=correct?'✓ ถูกต้อง · '+word:'✕ ยังไม่ตรง ลองพิมพ์ใหม่ได้เลย'
  if(!correct){input.focus();input.select()}
 }
 lab.showModal()
 lab.scrollTop=0
}
