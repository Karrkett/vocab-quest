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
 'water rice milk egg bread|eat drink like want buy|book pen bag desk chair|cat dog bird fish horse|mother father sister brother baby|morning day night week year',
 'travel weather invite visit arrive|patient vehicle corner bridge village|apply enter option method repair|accident medicine injury ill prevent|bus train station road hotel|kitchen table spoon plate cup',
 'develop suggest variety benefit strategy|invoice receipt deadline appointment budget|approve confirm renew inspect attend|predict preserve adapt decline obtain|salary career employee interview manager|protect improve reduce prepare explain',
 'abundant significant sustainable scarce reliable|diverse inevitable temporary accurate beneficial|job shipment vacancy venue warranty|enhance contribute emerge negotiate justify|economy industry production demand supply|research analysis theory process evidence',
 'autonomy correlation fragile lethal sovereignty|arbitrary constitute manipulation proposition successive|disclose exile monopoly testify tolerate|critique discourse dominance imagery inherent|assumption implication perspective framework consensus|evaluate establish derive demonstrate clarify',
 'methodology predecessor premise remedy stimulus|surge unprecedented decisive epidemic apparatus|hypothesis synthesis integrity phenomenon perception|incentive convention irony advocate facilitate|prejudice justification instinct morality projection|assassination congregation injustice outrage reproduction'
];
const trailTitles = [
 ['มื้อแรกของนักสำรวจ','สิ่งที่ฉันอยากทำ','ห้องเรียนเล็ก ๆ','สัตว์เพื่อนรัก','ครอบครัว','เวลา'],
 ['ออกเดินทาง','รอบเมือง','ลงมือทำ','สุขภาพและการดูแล','การเดินทาง','ในครัว'],
 ['คิดและวางแผน','เรื่องงานและเวลา','จัดการงาน','โลกที่เปลี่ยนไป','ชีวิตการทำงาน','ลงมือพัฒนา'],
 ['ทรัพยากรและอนาคต','อธิบายให้ชัด','ศัพท์ในที่ทำงาน','เสนอเหตุผล','เศรษฐกิจ','งานวิจัย'],
 ['แนวคิดและสังคม','ภาษาของการโต้แย้ง','ข่าวและกฎหมาย','อ่านอย่างวิเคราะห์','แนวคิดและกรอบ','การวิเคราะห์'],
 ['อ่านงานวิชาการ','การเปลี่ยนแปลงครั้งใหญ่','แนวคิดขั้นสูง','ทบทวนศัพท์ยาก','ความคิดและเหตุผล','สังคมและชีวิต']
];
const reviewedMeanings={
 vehicle:'ยานพาหนะ',patient:'ผู้ป่วย',medicine:'ยา',injury:'การบาดเจ็บ',ill:'ป่วย',prevent:'ป้องกัน',option:'ตัวเลือก',apply:'สมัครหรือประยุกต์ใช้',
 premise:'ข้อสมมติที่ใช้เป็นฐานของเหตุผล',surge:'เพิ่มขึ้นอย่างรวดเร็ว',sovereignty:'อำนาจอธิปไตย',methodology:'ระเบียบวิธีวิจัย',predecessor:'ผู้ดำรงตำแหน่งก่อนหน้า',apparatus:'ชุดอุปกรณ์',discourse:'วาทกรรม',synthesis:'การสังเคราะห์',testify:'ให้การเป็นพยาน',imagery:'ภาพพจน์',constitute:'ประกอบขึ้นเป็น',dominance:'การครอบงำ',manipulation:'การชักใย',epidemic:'โรคระบาด',inherent:'ที่มีอยู่โดยธรรมชาติ',hypothesis:'สมมติฐาน',integrity:'ความซื่อสัตย์สุจริต',phenomenon:'ปรากฏการณ์',perception:'การรับรู้',incentive:'สิ่งจูงใจ',convention:'ธรรมเนียมปฏิบัติ',irony:'ความย้อนแย้ง',facilitate:'อำนวยความสะดวก',prejudice:'อคติ',justification:'เหตุผลสนับสนุน',projection:'การคาดการณ์',reproduction:'การสืบพันธุ์',instinct:'สัญชาตญาณ',morality:'ศีลธรรม',assassination:'การลอบสังหาร',congregation:'กลุ่มผู้ชุมนุมทางศาสนา',injustice:'ความอยุติธรรม',outrage:'ความโกรธเคืองอย่างรุนแรง'
}
for(const w of data)if(Object.hasOwn(reviewedMeanings,w[0]))w[2]=reviewedMeanings[w[0]]
const wordIndex = new Map(data.map(w=>[w[0],w]));
trailLevels.forEach((key,n)=>{
 const words=trailWords[n].split('|').flatMap(t=>t.split(' ').map(w=>wordIndex.get(w)));
 if(words.length!==30||new Set(words).size!==30||words.some(w=>!w))throw new Error('Incomplete starter track: '+key);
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
function trailPageSize(){
 return trailLevels.includes(exam.value)?pool().length/5:5
}
const trail=document.getElementById('trail');
const trailDialog=document.getElementById('placement');
const trailBadge='<svg aria-hidden="true" viewBox="0 0 64 64" class="trail-badge"><path fill="#8160ca" d="m20 35-7 24 15-6 8 6 2-24z"/><path fill="#b08be5" d="m42 35 10 24-15-6-8 6-2-24z"/><circle cx="32" cy="25" r="21" fill="#ffd772" stroke="#86501f" stroke-width="3"/><path fill="#9b5920" d="m32 12 4 8 9 2-7 6 1 10-7-5-8 5 1-10-6-6 9-2z"/></svg>';
function safeSkipped(raw){
 return Object.fromEntries(Object.entries(sets).map(([key,words])=>[key,
  Array.isArray(raw?.[key])?[...new Set(raw[key].filter(v=>Number.isInteger(v)&&v>=0&&v<words.length/5))]:[]]));
}
function trailSetView(view){
 const studying=view==='study'
 trail.hidden=view!=='trail';el('homePage').hidden=studying||view==='trail'
 game.hidden=!studying;el('modes').hidden=true;el('studyTools').hidden=!studying
 el('bottomNav').hidden=studying
 for(const [i,key] of ['home','trail','progress'].entries()){
  const button=el('bottomNav').children[i]
  if(view===key)button.setAttribute('aria-current','page')
  else button.removeAttribute('aria-current')
 }
}
function trailHome(move=false){
 setLessonScene()
 trailSetView('trail');
 const track=exam.value,total=pool().length/5,passed=passedCount();
 const tab=trailLevels.map(l=>'<button type="button" aria-pressed="'+(l===track)+'" onclick="trailCourse(\''+l+'\')">'+l+'</button>').join('');
 const legacy=['พื้นฐาน','TOEIC','IELTS'].map(l=>'<button type="button" aria-pressed="'+(l===track)+'" onclick="trailCourse(\''+l+'\')">'+l+'</button>').join('');
 trail.innerHTML=`<section class="trail-hero" aria-labelledby="trailHeading"><img src="./art/frog.svg" alt="" fetchpriority="high" width="470" height="360"><div><span>${vIcon("compass")} VOCAB QUEST</span><h1 id="trailHeading">แผนที่นักสำรวจ</h1><p>ตามเจ้ากบหมวกแดงไปเก็บศัพท์ทีละด่าน</p><button class="trail-jump" type="button" onclick="trailChoose()">${vIcon("compass")} เลือกระดับ</button></div></section>
 <section class="trail-card trail-tools" aria-label="เลือกระดับและหลักสูตร"><div><h2 id="trailChooseHeading" tabindex="-1">เลือกจุดเริ่มต้น</h2><p>ฝึกระดับละ 30 คำ · เลือกได้ทุกระดับ</p><div class="trail-tabs">${tab}</div><details class="trail-legacy" ${trailLevels.includes(track)?'':'open'}><summary>คลังบทเรียนเดิม</summary><div class="trail-tabs">${legacy}</div></details></div><div class="trail-actions"><button type="button" onclick="placementStart()">${vIcon("compass")} ลองวัดระดับคำศัพท์</button></div></section>
 <section class="trail-card trail-map" aria-label="เส้นทางบทเรียน"><div class="trail-title"><div><span class="trail-kicker">${vIcon("flag")} เส้นทางปัจจุบัน</span><h2 id="trailMapHeading" tabindex="-1">${track} · แผนที่บทเรียน</h2></div><span class="trail-pill">${vIcon("trophy")} ${passed} / ${total} ผ่าน</span></div>
 <progress class="trail-progress" aria-label="บทเรียนที่ผ่าน" value="${passed}" max="${total}"></progress><div id="trailPath"></div><div class="trail-controls"><button type="button" class="arrow-back" ${total<=trailPageSize()?'hidden':''} onclick="trailFlip(-1)" ${trailOffset<=0?'disabled':''}>${vIcon("arrow")} ช่วงก่อน</button><button type="button" onclick="openMapView()">${vIcon("search")} ค้นหาบท</button><button type="button" ${total<=trailPageSize()?'hidden':''} onclick="trailFlip(1)" ${trailOffset+trailPageSize()>=total?'disabled':''}>ช่วงถัดไป ${vIcon("arrow")}</button></div></section>`;
 const area=el('trailPath');
 const rows=Math.min(trailPageSize(),total-trailOffset);
 const xs=[27,72,33,70,45,66];
 const y=j=>46+j*114;
 const x=j=>xs[j]*4;
 const h=y(rows-1)+132;
 area.style.height=h+'px';
 area.style.setProperty('--path-height',h+'px');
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
 if(move)el('trailMapHeading').scrollIntoView({block:'start'});
}
function trailLesson(index){
 if(index===unit){learn(state.card||0,true);return}
 unit=index;learn();
}
function trailChoose(){el('trailChooseHeading').focus()}
function trailCourse(track){
 if(!Object.hasOwn(sets,track))return;
 if(track!==exam.value){exam.value=track;resumeTrack();save()}
 trailOffset=Math.floor(unit/trailPageSize())*trailPageSize();
 points();trailHome();
 el('trailMapHeading').focus();
}
function trailBack(move=true){
 trailOffset=Math.floor(unit/trailPageSize())*trailPageSize();
 trailHome(move);
}
function trailFlip(dir){
 trailOffset=Math.max(0,Math.min(Math.floor((pool().length/5-1)/trailPageSize())*trailPageSize(),trailOffset+dir*trailPageSize()));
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
const examLabels={'พื้นฐาน':'ภาษาอังกฤษทั่วไป',TOEIC:'ภาษาในที่ทำงาน',IELTS:'อ่านจับใจความ',TOEFL:'ศัพท์เชิงวิชาการ','KMITL-TEP':'ฟัง · ไวยากรณ์ · อ่าน'}
training['KMITL-TEP']=[
['Where will the class meet?','Room 204|Room 402|The library|The cafeteria','ห้อง 402 ปิดซ่อม จึงย้ายไปห้อง 204','Room four oh two is closed for repairs. Today we will meet in room two oh four instead.'],
['When must the form be submitted?','Thursday|Friday|Monday|Tuesday','เลื่อนกำหนดจากศุกร์มาเป็นพฤหัสบดี','The office will be closed on Friday, so please submit your form by Thursday.'],
['What must visitors bring?','Photo identification|A printed ticket|Cash|A notebook','ขอให้แสดงบัตรที่มีรูป ไม่ต้องพิมพ์บัตรเข้าชม','You do not need to print your ticket. Just show a photo ID at the entrance.'],
['Why was the field trip postponed?','Heavy rain|A broken bus|An exam|A public holiday','ฝนตกหนักทำให้เส้นทางไม่ปลอดภัย','Our bus is ready, but heavy rain has made the trail unsafe. We will travel next week.'],
['What does the student want to do?','Renew a library book|Pay a fine|Buy a dictionary|Book a study room','ขอยืมหนังสือต่ออีกหนึ่งสัปดาห์','My book is due tomorrow. Could I keep it for another week?'],
['Each of the samples ___ a unique code.','has|have|having|to have','ประธานหลัก Each เป็นเอกพจน์ จึงใช้ has'],
['The device ___ in our lab last year.','was developed|develops|has developed|is developing','อุปกรณ์ถูกพัฒนาในอดีต ใช้ was + กริยาช่อง 3'],
['Students must wear goggles ___ entering the laboratory.','before|because|despite of|until to','before ตามด้วยกริยาเติม ing หมายถึงก่อนเข้าห้องทดลอง'],
['The researcher ___ paper won the award teaches here.','whose|who|which|whom','whose แสดงความเป็นเจ้าของผลงาน'],
['If we had left earlier, we ___ the train.','would have caught|will catch|catch|are catching','เหตุการณ์สมมติในอดีต ใช้ would have ตามด้วยกริยาช่อง 3'],
['Library notice: During exams, the library closes at midnight instead of 8 p.m. How much longer is it open each evening?','Four hours|Two hours|Six hours|Eight hours','จากสองทุ่มถึงเที่ยงคืนเพิ่มขึ้น 4 ชั่วโมง'],
['An online workshop is free, but registration is mandatory. What must attendees do?','Sign up|Pay a fee|Visit campus|Buy equipment','mandatory หมายถึงจำเป็นต้องทำ ในที่นี้คือลงทะเบียน'],
['Researchers tested two coatings. Only coating B prevented rust. Which conclusion is supported?','B protected the metal|A worked better|Both prevented rust|Neither coating worked','Only coating B ระบุว่ามีเพียงสารเคลือบ B ที่ป้องกันสนิมได้'],
['The campus bus runs every 15 minutes from 8 a.m. The first bus leaves at 8. When does the third bus leave?','8:30 a.m.|8:15 a.m.|8:45 a.m.|9:00 a.m.','รถสามเที่ยวแรกออกเวลา 8.00, 8.15 และ 8.30 น.'],
['The pilot study involved only ten people. The authors recommend a larger trial. What limitation did they identify?','Small sample size|High cost|Poor equipment|Long travel times','ผู้เข้าร่วมเพียงสิบคนจึงควรเพิ่มขนาดกลุ่มตัวอย่าง']
]
training.TOEIC.push(
['The shipment was delayed ___ a storm.','because of|although|because|despite of','because of ตามด้วยกลุ่มคำนาม a storm'],
['The invoice is due in 30 days. What is expected?','Payment|An interview|A delivery address|A job offer','invoice คือใบแจ้งหนี้ที่ต้องชำระตามกำหนด'],
['Visitors should contact reception ___ arrival.','upon|between|throughout|during to','upon arrival หมายถึงเมื่อมาถึง'],
['The new policy takes effect on Monday. When does it begin?','Monday|Tuesday|Saturday|Sunday','take effect หมายถึงเริ่มมีผลบังคับใช้'],
['We look forward to ___ you.','meeting|meet|met|meets','to ในสำนวนนี้เป็นบุพบท จึงตามด้วยรูป ing'])
training.IELTS.push(
['A town reduced waste from 80 to 60 tonnes. What was the percentage decrease?','25%|20%|60%|75%','ลดลง 20 จากเดิม 80 จึงลดลง 25%'],
['Few participants withdrew. Which statement matches?','Most stayed|All left|None joined|Half left','มีเพียงส่วนน้อยที่ถอนตัว'],
['Only adults were interviewed. Statement: Children were interviewed.','False|True|Not Given','only adults ตัดกลุ่มเด็กออก'],
['The survey was anonymous. Statement: It was conducted online.','Not Given|False|True','การไม่ระบุชื่อไม่ได้บอกช่องทางการสำรวจ'],
['Demand rose whereas supply fell. What does whereas signal?','Contrast|Cause|Sequence|An example','whereas ใช้เปรียบเทียบสิ่งที่ต่างกัน'])
training.TOEFL.push(
['A course has a prerequisite. What must students do?','Meet a prior requirement|Change majors|Pay a fine|Skip the first class','prerequisite คือเงื่อนไขที่ต้องผ่านก่อน'],
['The results were inconclusive. What does that mean?','No firm conclusion was possible|The theory was proven|The study was canceled|All results were identical','inconclusive คือยังสรุปชัดเจนไม่ได้'],
['Freshwater is scarce in the region. What is scarce closest to?','In short supply|Polluted|Inexpensive|Frozen','scarce หมายถึงมีอยู่น้อย'],
['The professor cited earlier research to support her claim. Why mention it?','To provide evidence|To announce grades|To reject her claim|To assign homework','to support her claim บอกจุดประสงค์ของการอ้างอิง'],
['Some animals are nocturnal. They hunt after sunset. When are they active?','At night|Only at noon|Only at sunrise|Before lunch','nocturnal หมายถึงออกหากินกลางคืน'])
function examPart(key,index){
 if(key==='พื้นฐาน')return run(3,index)
 const titles=key==='KMITL-TEP'?['การฟัง','ไวยากรณ์','การอ่าน']:['ชุดที่ 1','ชุดที่ 2']
 lab.innerHTML='<div class=row><b>'+key+'</b><button onclick="activities()">ย้อนกลับ</button></div><p>แบบฝึกแต่งใหม่ · ชุดละ 5 ข้อ</p><small>ไม่ใช่ข้อสอบจริงหรือแบบจำลองอย่างเป็นทางการ</small><div class=stack></div><button onclick="lab.close()">ปิด</button>'
 titles.forEach((t,n)=>{const b=document.createElement('button');b.textContent=t;b.onclick=()=>run(3,index,n);lab.querySelector('.stack').append(b)})
 lab.scrollTop=0
}
function audioTask(text){
 const area=document.createElement('div')
 area.innerHTML='<button type="button">'+vIcon('sound')+' ฟังโจทย์</button><details><summary>อ่านบทพูด</summary><p></p></details>'
 area.querySelector('p').textContent=text
 area.querySelector('button').onclick=()=>{
 speakEnglish(text,.9,()=>{area.querySelector('details').open=true})

 }
 lab.querySelector('h3').after(area)
}
lab.addEventListener('close',()=>{stopLessonAudio();window.speechSynthesis?.cancel()})
