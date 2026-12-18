function hasBreakfastTrack(){
 const breakfastWords=['water','rice','milk','egg','bread']
 return ['พื้นฐาน','A1'].includes(exam.value)&&breakfastWords.every(
  word=>pool().slice(0,5).some(w=>w[0]===word)
 )
}
function isBreakfastLesson(){return unit===0&&hasBreakfastTrack()}
function renderBreakfastWord(word,index){
 game.innerHTML=`<div class="breakfast-card">
  <h2 class="lesson-title">บทที่ 1 · มื้อเช้าที่คาเฟ่</h2>
  ${picture(word)}
  <div class="breakfast-word"><h1 lang="en">${word[0]}</h1><button onclick="say()">${vIcon('sound')} ฟังคำอ่าน</button></div>
  <p class="breakfast-meaning">${word[2]}</p>
  <div class="breakfast-example"><b lang="en">${word[0][0].toUpperCase()+word[0].slice(1)}, please.</b><span>ขอ${word[2]}ด้วยครับ / ค่ะ</span><button type="button" class="sentence-audio" onclick="playSentence('${word[0]}')">${vIcon('sound')} ฟังประโยค</button></div>
  <footer><button ${index?'':'disabled'} onclick="learn(${index-1})">← ย้อนกลับ</button><button class="gold" onclick="${index===4?'practice()':'learn('+ (index+1) +')'}">${index===4?'เล่นเกมท้ายบท':'คำถัดไป'} →</button></footer>
  <button class="plain" onclick="spellCurrentWord()">ฟังแล้วพิมพ์</button>
  <button class="plain" onclick="trailSkip()">ข้ามบทนี้</button>
 </div>`
}
function breakfastPractice(review=null){
 const words=group()
 const questions=review||shuffle(words)
 const track=exam.value
 const missed=new Set()
 let step=0
 function nextLesson(){unit=1;learn()}
 function finish(){
  const firstPass=questions.length-missed.size
  for(const word of questions){
   state.miss=state.miss.filter(item=>item!==word[0])
   if(missed.has(word))state.miss.push(word[0])
  }
  if(!review){
   state.best[track][0]=Math.max(state.best[track][0]??0,firstPass)
   if(firstPass>=4)state.skipped[track]=state.skipped[track].filter(index=>index!==0)
   state.xp+=10*firstPass
  }
  points()
  save()
  game.innerHTML=`<div class="breakfast-card breakfast-result">${vReward()}
   <h2>${review?'ทบทวนเสร็จแล้ว':'จบภารกิจมื้อเช้า'}</h2>
   <p>เลือกถูกครั้งแรก <strong>${firstPass} / ${questions.length}</strong></p>
   <div class="breakfast-review"></div>
   <footer><button class="gold" id="breakfastNext">บทถัดไป →</button><button onclick="trailBack()">ดูผังบทเรียน</button></footer></div>`
  const list=game.querySelector('.breakfast-review')
  if(missed.size){
   const retry=document.createElement('button')
   retry.textContent='ฝึกเฉพาะ '+missed.size+' คำที่พลาด'
   retry.onclick=()=>breakfastPractice([...missed])
   list.append(retry)
   const detail=document.createElement('details')
   detail.innerHTML='<summary>ดูคำที่พลาด</summary>'
   for(const word of missed){
    const row=document.createElement('p')
    row.textContent=word[0]+' · '+word[2]
    detail.append(row)
   }
   list.append(detail)
  }
  el('breakfastNext').onclick=nextLesson
  game.querySelector('h2').tabIndex=-1
  game.querySelector('h2').focus()
 }
 function render(){
  stopLessonAudio()
  bar.max=questions.length;bar.value=step
  if(step===questions.length){count.textContent='จบรอบแล้ว';finish();return}
  count.textContent='ข้อ '+(step+1)+' / '+questions.length
  const target=questions[step]
  const other=shuffle(words.filter(w=>w!==target))[0]
  const choices=shuffle([target,other])
  game.innerHTML=`<div class="breakfast-card">
   <h2>ฟังแล้วเลือกภาพ</h2>
   <button type="button" id="breakfastListen">${vIcon('sound')} ฟังคำศัพท์</button>
   <div class="breakfast-options"></div>
   <p class="breakfast-feedback" role="status">แตะฟัง แล้วเลือกภาพที่ตรงกับคำ</p>
   <button class="plain" id="breakfastHint">ดูคำใบ้</button>
  </div>`
  const feedback=game.querySelector('.breakfast-feedback')
  const listen=el('breakfastListen')
  listen.onclick=()=>playWord(target[0],'word',.85,()=>{
   feedback.textContent='เล่นเสียงไม่ได้ · คำศัพท์คือ '+target[0]
   missed.add(target)
  })
  el('breakfastHint').onclick=()=>{
   missed.add(target)
   feedback.textContent='คำใบ้ · '+target[0]+' แปลว่า '+target[2]
  }
  const options=game.querySelector('.breakfast-options')
  for(const word of choices){
   const button=document.createElement('button')
   button.type='button';button.setAttribute('aria-label',word[2]);button.innerHTML=picture(word)
   options.append(button)
   button.onclick=()=>{
    options.querySelectorAll('button').forEach(b=>b.classList.remove('wrong-choice'))
    if(word!==target){
     missed.add(target);button.classList.add('wrong-choice')
     feedback.textContent='✕ ยังไม่ตรง ลองฟังแล้วเลือกใหม่'
     return
    }
    button.classList.add('right-choice')
    options.querySelectorAll('button').forEach(b=>b.disabled=true)
    el('breakfastHint').disabled=true
    feedback.textContent='✓ ถูกต้อง · '+target[0]+' แปลว่า '+target[2]
    setTimeout(()=>{
     if(button.isConnected&&!game.hidden&&exam.value===track&&unit===0){step++;render()}
    },1600)
   }
  }
  listen.focus({preventScroll:true})
 }
 trailSetView('study')
 render()
}
