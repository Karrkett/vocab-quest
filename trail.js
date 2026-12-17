// Original vector icon system: all glyph names are constants from this app.
function vIcon(name){
 return '<svg class="vq-icon" aria-hidden="true" focusable="false" viewBox="0 0 24 24"><use href="./art/icons.svg#'+name+'"></use></svg>';
}
function vReward(){
 const colors=['#72bc9c','#e996a4','#e8af59','#9b83c9','#e8af59','#69b6ad','#e996a4','#9b83c9'];
 const sparks=colors.map((color,n)=>{
  const angle=Math.PI*n/4;
  return '<i style="--spark:'+color+';--spark-x:'+Math.round(62*Math.cos(angle))+'px;--spark-y:'+Math.round(42*Math.sin(angle))+'px;--spark-r:'+(50+n*43)+'deg"></i>';
 }).join('');
 return '<div class="reward-wrap" aria-hidden="true">'+sparks+trailBadge+'</div>';
}
// Vocab Quest 2.1: starter tracks reference the original vocabulary records.
// The legacy tracks keep their original order, names, and saved progress keys.
const trailLevels = ['A1','A2','B1','B2','C1','C2'];
const trailWords = [
 'water rice milk egg bread|eat drink like want buy|book pen bag desk chair|cat dog bird fish horse',
 'travel weather invite visit arrive|patient vehicle corner bridge village|apply enter option method repair|accident medicine injury ill prevent',
 'develop suggest variety benefit strategy|invoice receipt deadline appointment budget|approve confirm renew inspect attend|predict preserve adapt decline obtain',
 'abundant significant sustainable scarce reliable|diverse inevitable temporary accurate beneficial|job shipment vacancy venue warranty|enhance contribute emerge negotiate justify',
 'autonomy correlation fragile lethal sovereignty|arbitrary constitute manipulation proposition successive|disclose exile monopoly testify tolerate|critique discourse dominance imagery inherent',
 'methodology predecessor premise remedy stimulus|surge unprecedented decisive epidemic apparatus|sovereignty synthesis inherent discourse critique|arbitrary correlation unprecedented autonomy methodology'
];
const trailTitles = [
 ['มื้อแรกของนักสำรวจ','สิ่งที่ฉันอยากทำ','ห้องเรียนเล็ก ๆ','สัตว์เพื่อนรัก'],
 ['ออกเดินทาง','รอบเมือง','ลงมือทำ','สุขภาพและการดูแล'],
 ['คิดและวางแผน','เรื่องงานและเวลา','จัดการงาน','โลกที่เปลี่ยนไป'],
 ['ทรัพยากรและอนาคต','อธิบายให้ชัด','ศัพท์ในที่ทำงาน','เสนอเหตุผล'],
 ['แนวคิดและสังคม','ภาษาของการโต้แย้ง','ข่าวและกฎหมาย','อ่านอย่างวิเคราะห์'],
 ['อ่านงานวิชาการ','การเปลี่ยนแปลงครั้งใหญ่','แนวคิดขั้นสูง','ทบทวนศัพท์ยาก']
];
const wordIndex = new Map(data.map(w=>[w[0],w]));
trailLevels.forEach((key,n)=>{
 const words=trailWords[n].split('|').flatMap(t=>t.split(' ').map(w=>wordIndex.get(w)));
 if(words.length!==20||words.some(w=>!w))throw new Error('Incomplete starter track: '+key);
 sets[key]=words;
 const opt=document.createElement('option');opt.value=key;opt.textContent=key;exam.append(opt);
});
training.TOEFL=[
 ['The lecture examines a hypothesis. What is a hypothesis?','A proposed explanation|A proven fact|A research laboratory|An unrelated opinion','hypothesis คือสมมติฐานที่นำไปทดสอบได้'],
 ['The second study replicated the first. What did it do?','Repeated its procedure|Rejected its funding|Avoided the topic|Changed the definition','replicate คือทำซ้ำเพื่อดูว่าผลสอดคล้องกันหรือไม่'],
 ['The temperature rose; consequently, ice melted faster. What does “consequently” signal?','A result|A contrast|A time limit|An example','consequently เชื่อมเหตุไปสู่ผล'],
 ['A plant grew faster in the light. The light was the only condition changed. What can we infer?','Light may have influenced growth|The plant cannot grow in the dark|All plants grow at the same rate|Temperature was changed','ข้อความรองรับข้อสรุปแบบเป็นไปได้ ไม่ได้พิสูจน์กับพืชทุกชนิด'],
 ['The speaker questions the sample size. What is the concern?','Too few observations|The topic is irrelevant|The lecture is too long|Too many definitions','sample size คือจำนวนหน่วยที่ใช้ศึกษา']
];
let trailOffset=0;
const trailSize=5;
const trail=document.getElementById('trail');
const trailDialog=document.getElementById('placement');
const trailBadge='<svg aria-hidden="true" viewBox="0 0 64 64" class="trail-badge"><path fill="#8160ca" d="m20 35-7 24 15-6 8 6 2-24z"/><path fill="#b08be5" d="m42 35 10 24-15-6-8 6-2-24z"/><circle cx="32" cy="25" r="21" fill="#ffd772" stroke="#86501f" stroke-width="3"/><path fill="#9b5920" d="m32 12 4 8 9 2-7 6 1 10-7-5-8 5 1-10-6-6 9-2z"/></svg>';
function safeSkipped(raw){
 return Object.fromEntries(Object.entries(sets).map(([key,words])=>[key,
  Array.isArray(raw?.[key])?[...new Set(raw[key].filter(v=>Number.isInteger(v)&&v>=0&&v<words.length/5))]:[]]));
}
function trailSetView(view){
 const on=view==='trail';
 trail.hidden=!on;game.hidden=on;el('modes').hidden=on;el('studyTools').hidden=on;
}
function trailHome(move=false){
 trailSetView('trail');
 const track=exam.value,total=pool().length/5,passed=passedCount();
 const tab=trailLevels.map(l=>'<button type="button" aria-pressed="'+(l===track)+'" onclick="trailCourse(\''+l+'\')">'+l+'</button>').join('');
 const legacy=['พื้นฐาน','TOEIC','IELTS'].map(l=>'<button type="button" aria-pressed="'+(l===track)+'" onclick="trailCourse(\''+l+'\')">'+l+'</button>').join('');
 trail.innerHTML=`<section class="trail-hero" aria-labelledby="trailHeading"><img src="./art/frog.svg" alt="" fetchpriority="high" width="470" height="360"><div><span>${vIcon("compass")} VOCAB QUEST</span><h1 id="trailHeading">แผนที่นักสำรวจ</h1><p>ตามเจ้ากบหมวกแดงไปเก็บศัพท์ทีละด่าน</p><button class="trail-jump" type="button" onclick="trailChoose()">${vIcon("compass")} เลือกระดับ</button></div></section>
 <section class="trail-card trail-tools" aria-label="เลือกระดับและหลักสูตร"><div><h2 id="trailChooseHeading" tabindex="-1">เลือกจุดเริ่มต้น</h2><p>เริ่มได้ทุกระดับ ไม่ต้องปลดล็อกก่อน</p><div class="trail-tabs">${tab}</div><details class="trail-legacy" ${trailLevels.includes(track)?'':'open'}><summary>คลังบทเรียนเดิม</summary><div class="trail-tabs">${legacy}</div></details></div><div class="trail-actions"><button type="button" onclick="placementStart()">${vIcon("compass")} ลองวัดระดับคำศัพท์</button><button type="button" onclick="activities()">${vIcon("game")} แนวข้อสอบ / เกมเสริม</button></div></section>
 <section class="trail-card trail-map" aria-label="เส้นทางบทเรียน"><div class="trail-title"><div><span class="trail-kicker">${vIcon("flag")} เส้นทางปัจจุบัน</span><h2 id="trailMapHeading" tabindex="-1">${track} · แผนที่บทเรียน</h2></div><span class="trail-pill">${vIcon("trophy")} ${passed} / ${total} ผ่าน</span></div>
 <progress class="trail-progress" aria-label="บทเรียนที่ผ่าน" value="${passed}" max="${total}"></progress><div id="trailPath"></div><div class="trail-controls"><button type="button" class="arrow-back" onclick="trailFlip(-1)" ${trailOffset<=0?'disabled':''}>${vIcon("arrow")} ช่วงก่อน</button><button type="button" onclick="openMapView()">${vIcon("search")} ค้นหาบท</button><button type="button" onclick="trailFlip(1)" ${trailOffset+trailSize>=total?'disabled':''}>ช่วงถัดไป ${vIcon("arrow")}</button></div></section>`;
 const area=el('trailPath');
 const rows=Math.min(trailSize,total-trailOffset);
 const xs=[27,72,33,70,45];
 const y=j=>46+j*114;
 const x=j=>xs[j]*4;
 const h=y(rows-1)+68;
 area.style.height=h+'px';
 const curve=Array.from({length:rows},(_,j)=>j===0?'M'+x(j)+' '+y(j):' C'+x(j-1)+' '+(y(j)-56)+' '+x(j)+' '+(y(j-1)+56)+' '+x(j)+' '+y(j)).join('');
 area.innerHTML='<svg aria-hidden="true" viewBox="0 0 400 '+h+'" preserveAspectRatio="none"><path class="trail-track" d="'+curve+'" vector-effect="non-scaling-stroke"/><path class="trail-stitch" d="'+curve+'" vector-effect="non-scaling-stroke"/></svg>';
 for(let j=0;j<rows;j++){
  const index=j+trailOffset,best=bestFor(index),pass=best>=4,skip=state.skipped[track].includes(index),current=index===unit;
  const node=document.createElement('button');
  node.type='button';node.className='trail-node '+(pass?'is-passed':skip?'is-skipped':current?'is-current':'');
  node.style.left=xs[j]+'%';node.style.top=y(j)+'px';
  const label=pass?'ผ่านแล้ว':skip?'ข้ามไว้':current?'เรียนต่อ':best!==undefined?'ลองอีกครั้ง':'เริ่มเรียน';
  node.setAttribute('aria-label','บท '+(index+1)+' '+lessonName(index)+' '+label);
  if(current)node.setAttribute('aria-current','step');
  node.innerHTML='<span class="trail-orb">'+(pass?vIcon('check'):index+1)+'</span><span class="trail-caption"><b></b><small></small></span>';
  node.querySelector('b').textContent=lessonName(index);node.querySelector('small').textContent=label;
  node.onclick=()=>trailLesson(index);area.append(node);
 }
 if(move)el('trailHeading').scrollIntoView({block:'start'});
}
function trailLesson(index){
 if(index===unit){learn(state.card||0,true);return}
 unit=index;learn();
}
function trailChoose(){el('trailChooseHeading').focus()}
function trailCourse(track){
 if(!Object.hasOwn(sets,track))return;
 if(track!==exam.value){exam.value=track;unit=0;Object.assign(state,{subject:track,unit,card:0});save()}
 trailOffset=Math.floor(unit/trailSize)*trailSize;
 points();trailHome();
 el('trailMapHeading').focus();
}
function trailBack(move=true){
 trailOffset=Math.floor(unit/trailSize)*trailSize;
 trailHome(move);
}
function trailFlip(dir){
 trailOffset=Math.max(0,Math.min(Math.floor((pool().length/5-1)/trailSize)*trailSize,trailOffset+dir*trailSize));
 trailHome();
 (dir>0?trail.querySelector('.trail-controls button:last-child:enabled'):trail.querySelector('.trail-controls button:first-child:enabled'))?.focus({preventScroll:true});
}
function trailSkip(){
 const skipped=state.skipped[exam.value];
 if((bestFor(unit)??0)<4&&!skipped.includes(unit))skipped.push(unit);
 if(unit+1<pool().length/5){unit++;learn()}else{save();trailBack()}
}
function placementStart(){
 let level=1,questionCount=0,pairCorrect=0;
 const answersByLevel=trailLevels.map(()=>[]);
 const used=new Set();
 if(!trailDialog.open)trailDialog.showModal();
 function showPlacement(){
  if(questionCount===20){
   const attempts=answersByLevel.map(a=>a.length),strong=answersByLevel.map(a=>a.length>=2&&a.filter(Boolean).length/a.length>=.7);
   const recommendation=Math.max(0,strong.lastIndexOf(true));
   const hits=answersByLevel.flat().filter(Boolean).length;
   trailDialog.innerHTML=`<div class="row"><span class="trail-kicker">ผลวัดระดับคำศัพท์</span><button type="button" aria-label="ปิด" onclick="placement.close()">×</button></div>${vReward()}<h2>แนะนำให้เริ่มที่ ${trailLevels[recommendation]}</h2><p>ตอบถูก ${hits}/20 ข้อ · แนะนำจากคำศัพท์ในชุดนี้เท่านั้น ไม่ใช่การรับรอง CEFR</p><div class="placement-count">${trailLevels.map((l,n)=>l+' '+attempts[n]).join(' · ')} ข้อที่พบตามระดับ</div><div class="trail-actions"><button class="gold" type="button" id="placementGo">เปิดแผนที่ ${trailLevels[recommendation]}</button><button type="button" onclick="placement.close()">เลือกเอง</button></div>`;
   el('placementGo').onclick=()=>{trailDialog.close();trailCourse(trailLevels[recommendation])};el('placementGo').focus();return;
  }
  if(questionCount%2===0){
   const available=trailLevels.map((_,n)=>n).filter(n=>sets[trailLevels[n]].filter(w=>!used.has(w[0])).length>=2);
   level=available.reduce((best,n)=>Math.abs(n-level)<Math.abs(best-level)?n:best,available[0]);
  }
  const bank=sets[trailLevels[level]];
  const correct=shuffle(bank.filter(w=>!used.has(w[0])))[0];used.add(correct[0]);
  const seen=new Set([correct[2]]);
  const choices=shuffle([correct,...shuffle(bank).filter(w=>!seen.has(w[2])&&seen.add(w[2])).slice(0,3)]);
  trailDialog.innerHTML=`<div class="row"><span class="trail-kicker">วัดระดับ · ข้อ ${questionCount+1}/20</span><button type="button" aria-label="ปิด" onclick="placement.close()">×</button></div><progress aria-label="วัดระดับ" max="20" value="${questionCount}"></progress><h2 tabindex="-1"></h2><p>คำนี้หมายถึงอะไร?</p><div class="stack"></div><button type="button" class="plain" id="placementSkip">ไม่แน่ใจ / ข้าม</button><p><small>ปรับความยากทุก 2 ข้อ ไม่เปลี่ยนคะแนน XP หรือความคืบหน้า</small></p>`;
  const title=trailDialog.querySelector('h2');title.textContent=correct[0];title.focus();
  let done=false;
  function answer(value){
   if(done)return;done=true;
   answersByLevel[level].push(value);pairCorrect+=Number(value);
   if(++questionCount%2===0){level=Math.max(0,Math.min(5,level+pairCorrect-1));pairCorrect=0}
   showPlacement();
  }
  for(const choice of choices){const b=document.createElement('button');b.type='button';b.textContent=choice[2];b.onclick=()=>answer(choice===correct);trailDialog.querySelector('.stack').append(b)}
  el('placementSkip').onclick=()=>answer(false);
 }
 showPlacement();
}
