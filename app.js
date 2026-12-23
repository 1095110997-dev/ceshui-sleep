(()=>{
const wx=undefined;

const pictures={"/images/sleep.png":"./images/sleep.png","/images/back.png":"./images/back.png","/images/side.png":"./images/side.png","/images/layers.png":"./images/layers.png","/images/mark.png":"./images/mark.png","/images/share.png":"./images/share.png"}
const module={exports:{}}

const opt = (id,label,sub='') => ({id,label,sub})
const poses = {back:'仰睡',side:'侧睡'}
const observations = {
  back: [
    opt('ok','下巴自然，头颈放松'),
    opt('high','下巴被推向胸口，像在低头'),
    opt('low','下巴上扬，头往后仰'),
    opt('pressure','头没明显偏，但颈下悬空或顶得慌'),
    opt('unknown','还没试躺，或判断不清')
  ],
  side: [
    opt('ok','头颈和躯干大致成一直线，感觉放松'),
    opt('low','头向床面歪，下侧耳朵靠近肩膀'),
    opt('high','头被顶离床面，向上侧肩膀歪'),
    opt('pressure','头没明显偏，但耳朵或肩膀受压'),
    opt('unknown','还没试躺，或判断不清')
  ]
}
const questions = {
  habit: {
    label:'睡姿习惯',title:'最近一周，你通常怎么睡？',
    tip:'回想入睡和醒来时的姿势。如果经常不一样，选“两种都睡”。',
    options:[opt('back','仰睡为主','脸朝上，也叫正睡'),opt('side','侧睡为主','左侧或右侧都算'),opt('both','仰睡、侧睡两种都睡'),opt('unsure','说不准，想两种都试试'),opt('front','趴睡为主')]
  },
  type:{
    label:'调节方式',title:'这次打算怎么调枕头？',tip:'两种都能调的话，先选一种。每次只改一个地方，才知道哪一步有用。',
    options:[opt('pad','加减垫片','可以抽出或放入整片垫层'),opt('fill','增减填充物','可以取放枕芯里的散装填充物'),opt('fixed','不能调，或还不清楚','先看目前的支撑情况')]
  },
  zones:{
    label:'枕头结构',title:'两个睡姿能分开调高度吗？',tip:'想一想你翻身后头落在哪里。即使枕面有高低，抽掉一片时两边一起变，也算整枕联动。',
    options:[opt('split','可以，各有独立的调节区','实际睡的位置不同，也能单独改高度'),opt('whole','不行，两个姿势会一起变'),opt('unknown','不清楚，先按整枕处理')]
  },
  back:{
    label:'仰睡试躺',title:'仰躺放松后，下巴在哪里？',
    tip:'躺在常睡的床上，肩膀留在床面。等枕头压稳，别主动收下巴。可以请人从侧面看。',
    options:observations.back
  },
  side:{
    label:'侧睡试躺',title:'侧躺时，头往哪边歪？',
    tip:'按常睡的一侧躺好，别把手垫在头下。等肩膀沉稳，请人从背后看头颈和上背是否对齐。看不清时选最后一项。',
    options:observations.side
  },
  feedback:{
    label:'调整后复测',title:'做完这一步，感觉怎么样？',tip:'在同一张床上比较。若调整后疼痛、麻木或无力，立即停止试躺。',
    options:[opt('better','更放松了，再看看姿势'),opt('same','没改善'),opt('worse','比之前更不舒服'),opt('stop','出现疼痛、麻木或无力')]
  }
}
const exits={
  safe:{title:'先暂停试枕',tip:'这份测试只用于成年人的日常舒适度比较。未成年人不适用。近期颈部受伤、术后、症状持续或有医嘱时，请先咨询医生。',extra:'若颈痛剧烈或迅速加重，或新出现、加重的肢体无力或明显麻木，请尽快就医。'},
  front:{title:'暂不推荐趴睡枕高',tip:'这套试躺方法只比较仰睡和侧睡。趴睡时头颈的位置不同，无法套用这两套规则。',extra:'如果平常也会仰睡或侧睡，可以返回，单独测试那个姿势。结果只适用于实际试过的姿势。'},
  restore:{title:'先恢复上一次的设置',tip:'这一步没有改善舒适度。把刚才的垫片或填充物放回原来的位置与用量，先别继续同向调节。',extra:'重新检查头落的位置、颈部承托和接触面的软硬。若不适持续，暂停试枕并咨询医生。'}
}
function route(a) {
  const keys=['habit']
  if(!a.habit || a.habit==='front') return keys
  keys.push('type')
  const both=a.habit==='both'||a.habit==='unsure'
  if (both && a.type!=='fixed') keys.push('zones')
  if (a.retry) keys.push('feedback')
  return keys.concat(both?['back','side']:[a.habit])
}
function question(a,key) {
  const src=questions[key]
  const test=key==='side'||key==='back'
  const all=route(a)
  const list=a.retry?all.slice(all.indexOf('feedback')):all
  const i=list.indexOf(key)
  const tag=(a.retry && test?'复测 · ':'')+src.label
  return {key,title:src.title,tip:src.tip,tag,options:src.options,test,
    count:'第 '+(i+1)+' 题',percent:Math.round(100*(i+1)/list.length),
    art:test?key:(key==='habit'?'sleep':'layers')}
}
function next(a){
  if (a.habit==='front') return {exit:'front'}
  if (a.feedback==='stop') return {exit:'safe'}
  if (a.feedback==='same'||a.feedback==='worse') return {exit:'restore'}
  const id=route(a).find(k=>!a[k])
  return id ? {q:question(a,id)} : {report:report(a)}
}
function observation(k,v) {
  return observations[k].find(o=>o.id===v).label
}
const label={ok:'先保持',low:'可能偏低',high:'可能偏高',pressure:'先查承托',unknown:'等试躺确认'}
function makeAction(type,dir) {
  const up=dir==='low'
  if(type==='pad') return up?'试加最薄的 1 片垫片':'试取出最薄的 1 片垫片'
  return up?'试加一小份填充物':'试取出一小份填充物'
}
function block(zone,v,a,canChange,reason){
  const tested=(a.trials||[]).find(t=>t.zone===zone)
  const hold=v==='ok', adjust=canChange&&!tested&&(v==='low'||v==='high')
  let note=reason
  if (hold) note='现在的姿势自然，也觉得舒服。可以记录这次躺稳后的高度，方便下次对照。'
  else if(v==='unknown') note='等在常睡的床上试过再判断。看不清方向时，可以请旁人帮忙观察。'
  else if(v==='pressure') note=zone==='侧睡'?'先检查耳朵接触处的软硬和肩膀是否压上了枕头。暂不根据压迫感增减高度。':'先检查颈下是否贴合、枕边是否顶住脖子。只凭这个感觉，不能判断头下枕高。'
  else if(adjust) note=a.type==='pad'?'只用配套的细调垫片。没有合适的片、已到调节极限或单片变化很大时，保留原设置。':'先记下这一小份的重量或用同一量杯计量，铺匀后复测。取出的填充请留好，方便恢复。'
  else if(a.type==='fixed') note='先确认产品能否调节，别拆开封闭枕芯。可在同一张床上对比稍'+(v==='low'?'高':'低')+'的一档。'
  else if(tested) note='这次还没找到放松的位置，先停在这里，别连续调整同一区域。若更不适就恢复原设置。'
  else if(!a.retry) note=zone==='仰睡'?'把肩膀留在床面，确认后脑勺落在平常的位置，再看下巴是否仍然'+(v==='high'?'被推向胸口。':'明显上扬。'):'不把手垫在头下，等肩膀在床上沉稳，再看头是否仍然'+(v==='low'?'往床面歪。':'被顶向上侧肩膀。')
  return {zone,dir:v,title:adjust?makeAction(a.type,v):label[v],note,adjust,
    form:hold?'height':adjust?a.type:'',verb:v==='low'?'加':'减'}
}
function report(a){
  const keys=route(a).filter(k=>poses[k])
  const rows=keys.map(k=>({key:k,name:poses[k],value:observation(k,a[k]),status:label[a[k]],ok:a[k]==='ok'}))
  const both=keys.length===2, split=a.zones==='split'&&a.type!=='fixed'
  const same=both&&a.back===a.side, okay=keys.filter(k=>a[k]==='ok')
  const opposite=both&&((a.back==='high'&&a.side==='low')||(a.back==='low'&&a.side==='high'))
  const blocked=both&&!same&&!split
  const agree=same&&(a.back==='low'||a.back==='high')&&!split
  const can=a.type!=='fixed'&&!blocked&&(!a.retry||split)
  const reason=a.retry?'这次还没找到放松的位置，先停在这里，别继续叠加调整。若更不适就恢复原设置。':'先不调整整只枕头，避免影响另一种睡姿。'
  let cards=agree?[block('整枕',a.back,a,can,reason)]:keys.map(k=>block(poses[k],a[k],a,can,reason))
  const changes=cards.filter(c=>c.adjust)
  let title='先看试躺结果',desc=''
  if(okay.length===keys.length){
    title=both?'两种姿势都放松':'这次'+poses[keys[0]]+'很放松'
    desc='保留目前的设置。再留意明早醒来时，头颈是否仍然舒服。'
  }else if(okay.length){
    title='这次'+poses[okay[0]]+'更放松'
    desc='另一种姿势'+(a[keys.find(k=>a[k]!=='ok')]==='unknown'?'还没确认，暂不能比较。':'还需要检查。无需因此强迫自己整晚保持同一睡姿。')
  }else if(opposite&&!a.retry){
    title=split?'两个区域分开试':'两种睡姿需要相反的调整'
  }else if(changes.length){
    title=changes.length===2?'两个区域逐个试':(agree?'两种姿势都':'这次'+changes[0].zone)+label[changes[0].dir]
  }else if(keys.some(k=>a[k]==='unknown')){
    title='先试躺，再定高度'
    desc='仅凭睡姿习惯无法算出合适的厘米数。'
  }else if(keys.some(k=>a[k]==='pressure')){
    title='先检查接触和承托'
  }else if(a.retry){
    title='先停一下，别连续加减'
  }else{
    title='先确认枕头能否调整'
  }
  if (blocked) desc+=(opposite?'整枕加高或降低，都会让另一种姿势更偏。':'两种姿势的反馈不一致。')+'保留原设置，分别复查。'+(opposite?'如果反复如此，可以试试能分区调节的枕头。':'')
  if(changes.length) desc+=split?'只动要调整的区域，每次先试一个区，再复测两种姿势。':'每次只改一小步，调完回到同一张床上复测。'
  if(!desc)desc='先不改高度。如果持续不适，请暂停试枕并咨询医生。'
  if (both && okay.length===1 && keys.some(k=>a[k]==='unknown')) title=poses[okay[0]]+'放松，另一种待确认'
  return {rows,cards,title,desc,canRetry:changes.length>0,both,split,trials:a.trials||[],
    noTrial:keys.some(k=>a[k]==='unknown'),again:!both&&!a.retry,
    retry:a.retry||false}
}

function calculation(card,x,y){
  const isH=card.form==='height',pad=card.form==='pad'
  if(!x&&(!y||isH))return ''
  const valid=t=>/^\d{1,4}(\.\d{1,2})?$/.test(t)&&Number(t)>0
  if(!valid(x)||(!isH&&!valid(y)))return isH?'请填写正数，最多两位小数。':'请填全两项正数，最多两位小数。'
  const unit=pad||isH?' cm':' g'
  const n=Number(x),delta=Number(y)
  if((pad||isH)&&(n>50||delta>50))return '请核对数字是否以厘米为单位。'
  if(isH)return card.zone+' · 本次舒适时约 '+n+unit+'（自测）'
  const total=Math.round((n+(card.verb==='加'?delta:-delta))*100)/100
  if(total<=0)return '请核对当前总量和这次减少的数值。'
  if(pad&&total>50)return '请核对数字是否以厘米为单位。'
  return {output:(pad?'下一次试躺的标称高度约 ':'调整后的填充净重约 ')+total+unit,
    record:(pad?'标称约 ':'填充净重约 ')+total+unit}
}
function calculate(card,x,y){
  const c=calculation(card,x,y)
  return typeof c==='string'?c:c.output
}
function trial(card,entry){
  const c=calculation(card,entry.x,entry.y)
  return {zone:card.zone,setting:typeof c==='string'?card.title.replace('试',''):c.record}
}
module.exports={questions,exits,route,next,report,calculate,trial}

const esc=v=>String(v==null?'':v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const render=({page,q,exit,report,forms,entries,outputs,form,beds,choices,expanded,error,prediction,scale,ticks,nav,help,details})=>"<div"+" class=\""+"shell "+esc(nav.native ? 'native' : 'web')+" state-"+esc(page)+"\""+">"+"<div"+" class=\""+"navFrame"+"\""+" style=\""+"padding-top:"+esc(nav.offset)+"px"+"\""+">"+"<div"+" class=\""+"mast"+"\""+">"+"<div"+" class=\""+"signature"+"\""+" aria-label=\""+"测睡sleep"+"\""+">"+"<img"+" class=\""+"mark"+"\""+" src=\""+pictures["/images/mark.png"]+"\""+">"+"<div"+" class=\""+"brand"+"\""+">"+"测睡"+"<span"+">"+"sleep"+"</span>"+"</div>"+"</div>"+((page === 'home')?("<button"+" class=\""+"quiet mastEnd"+"\""+" data-click=\""+"reset"+"\""+">"+"清空输入"+"</button>"):"")+((page !== 'home')?("<button"+" class=\""+"quiet mastEnd"+"\""+" data-click=\""+"reset"+"\""+">"+"回到首页"+"</button>"):"")+"</div>"+"</div>"+((page === 'home')?("<div"+" class=\""+"home"+"\""+">"+"<div"+" class=\""+"leadArea"+"\""+">"+"<div"+" class=\""+"intro"+"\""+">"+"<div"+" class=\""+"introcopy"+"\""+">"+"<div"+" class=\""+"headline"+"\""+">"+"枕高测算"+"</div>"+"<div"+" class=\""+"blurb"+"\""+">"+"分别估算仰睡和侧睡的枕高"+"</div>"+"</div>"+"<img"+" class=\""+"layerpic"+"\""+" src=\""+pictures["/images/layers.png"]+"\""+" alt=\""+"仿生曲面枕分层结构图"+"\""+">"+"</div>"+"</div>"+"<div"+" class=\""+"instruments"+"\""+">"+"<div"+" class=\""+"groupbar"+"\""+">"+"<div"+" class=\""+"groupname"+"\""+">"+"<span"+" class=\""+"number"+"\""+">"+"01"+"</span>"+"身体尺寸"+"</div>"+"<button"+" class=\""+"quiet how"+"\""+" data-click=\""+"toggleHelp"+"\""+" aria-expanded=\""+esc(help)+"\""+">"+"<div"+" class=\""+"ruler"+"\""+">"+"</div>"+esc(help ? '收起说明' : '测量方法')+"</button>"+"</div>"+((help)?("<div"+" class=\""+"guidance"+"\""+">"+"<div"+">"+"请人帮忙，双肩放松，保持自然站姿。"+"</div>"+"<div"+">"+"<span"+">"+"肩宽"+"</span>"+"　从左肩最外侧直量到右肩最外侧。"+"</div>"+"<div"+">"+"<span"+">"+"后颈长"+"</span>"+"　从颈根凸骨直量到后脑勺的骨性凸点，仅作交叉核对。量不准可留空。"+"</div>"+"</div>"):"")+"<div"+" class=\""+"fields"+"\""+">"+"<div"+" class=\""+"field vital"+"\""+">"+"<div"+" class=\""+"fLabel"+"\""+">"+"身高"+"<span"+" class=\""+"required"+"\""+">"+"*"+"</span>"+"</div>"+"<div"+" class=\""+"entry"+"\""+">"+"<input"+" inputmode=\""+"decimal"+"\""+" aria-label=\""+"身高"+"\""+" placeholder=\""+"100–220"+"\""+" placeholder-class=\""+"ghost"+"\""+" value=\""+esc(form.height)+"\""+" data-field=\""+"height"+"\""+" data-input=\""+"fill"+"\""+" maxlength=\""+"5"+"\""+">"+"<span"+">"+"cm"+"</span>"+"</div>"+"<div"+" class=\""+"scale"+"\""+">"+((ticks).map((item,index)=>"<div"+" class=\""+"tick "+esc(item % 5 === 0 ? 'long' : '')+"\""+">"+"</div>").join(""))+"<div"+" id=\""+"needle-height"+"\""+" class=\""+"needle"+"\""+" style=\""+"left:"+esc(scale.height === -1 ? 0 : scale.height)+"%;opacity:"+esc(scale.height === -1 ? 0 : 1)+"\""+">"+"</div>"+"</div>"+"</div>"+"<div"+" class=\""+"field vital"+"\""+">"+"<div"+" class=\""+"fLabel"+"\""+">"+"体重"+"<span"+" class=\""+"required"+"\""+">"+"*"+"</span>"+"</div>"+"<div"+" class=\""+"entry"+"\""+">"+"<input"+" inputmode=\""+"decimal"+"\""+" aria-label=\""+"体重"+"\""+" placeholder=\""+"20–200"+"\""+" placeholder-class=\""+"ghost"+"\""+" value=\""+esc(form.weight)+"\""+" data-field=\""+"weight"+"\""+" data-input=\""+"fill"+"\""+" maxlength=\""+"5"+"\""+">"+"<span"+">"+"kg"+"</span>"+"</div>"+"<div"+" class=\""+"scale"+"\""+">"+((ticks).map((item,index)=>"<div"+" class=\""+"tick "+esc(item % 5 === 0 ? 'long' : '')+"\""+">"+"</div>").join(""))+"<div"+" id=\""+"needle-weight"+"\""+" class=\""+"needle"+"\""+" style=\""+"left:"+esc(scale.weight === -1 ? 0 : scale.weight)+"%;opacity:"+esc(scale.weight === -1 ? 0 : 1)+"\""+">"+"</div>"+"</div>"+"</div>"+"</div>"+"<div"+" class=\""+"fields"+"\""+">"+"<div"+" class=\""+"field"+"\""+">"+"<div"+" class=\""+"fLabel"+"\""+">"+"肩宽"+"</div>"+"<div"+" class=\""+"entry"+"\""+">"+"<input"+" inputmode=\""+"decimal"+"\""+" aria-label=\""+"肩宽"+"\""+" placeholder=\""+"选填"+"\""+" placeholder-class=\""+"ghost"+"\""+" value=\""+esc(form.shoulder)+"\""+" data-field=\""+"shoulder"+"\""+" data-input=\""+"fill"+"\""+" maxlength=\""+"5"+"\""+">"+"<span"+">"+"cm"+"</span>"+"</div>"+"</div>"+"<div"+" class=\""+"field"+"\""+">"+"<div"+" class=\""+"fLabel"+"\""+">"+"后颈长"+"</div>"+"<div"+" class=\""+"entry"+"\""+">"+"<input"+" inputmode=\""+"decimal"+"\""+" aria-label=\""+"后颈长"+"\""+" placeholder=\""+"选填"+"\""+" placeholder-class=\""+"ghost"+"\""+" value=\""+esc(form.neck)+"\""+" data-field=\""+"neck"+"\""+" data-input=\""+"fill"+"\""+" maxlength=\""+"5"+"\""+">"+"<span"+">"+"cm"+"</span>"+"</div>"+"</div>"+"</div>"+"<div"+" class=\""+"groupbar secondbar"+"\""+">"+"<div"+" class=\""+"groupname"+"\""+">"+"<span"+" class=\""+"number"+"\""+">"+"02"+"</span>"+"床垫与枕头"+"</div>"+"<div"+" class=\""+"minor"+"\""+">"+"选填"+"</div>"+"</div>"+"<div"+" class=\""+"setting"+"\""+">"+"<div"+" class=\""+"pickerlabel"+"\""+">"+"床垫硬度"+"</div>"+"<div"+" class=\""+"seg"+"\""+">"+((beds).map((item,index)=>"<button"+" class=\""+"pill "+esc(form.bed === item.key ? 'active' : '')+"\""+" aria-pressed=\""+esc(form.bed === item.key)+"\""+" data-click=\""+"select"+"\""+" data-group=\""+"bed"+"\""+" data-id=\""+esc(item.key)+"\""+">"+esc(item.label)+"</button>").join(""))+"</div>"+"</div>"+"<div"+" class=\""+"setting"+"\""+">"+"<div"+" class=\""+"pickerlabel"+"\""+">"+"枕芯材质"+"</div>"+"<div"+" class=\""+"seg"+"\""+">"+((choices).map((item,index)=>"<button"+" class=\""+"pill "+esc(form.material === item.key ? 'active' : '')+"\""+" aria-pressed=\""+esc(form.material === item.key)+"\""+" data-click=\""+"select"+"\""+" data-group=\""+"material"+"\""+" data-id=\""+esc(item.key)+"\""+">"+esc(item.label)+"</button>").join(""))+"</div>"+"</div>"+"<button"+" class=\""+"disclose"+"\""+" data-click=\""+"expand"+"\""+" aria-expanded=\""+esc(expanded)+"\""+">"+"<div"+">"+esc(expanded ? '收起实测数据' : '补充实测数据')+"<span"+" class=\""+"minor"+"\""+">"+"选填"+"</span>"+"</div>"+"<div"+" class=\""+"cross "+esc(expanded ? 'open' : '')+"\""+">"+"</div>"+"</button>"+((expanded)?("<div"+" class=\""+"extra"+"\""+">"+"<div"+" class=\""+"smallhead"+"\""+">"+"舒适时的枕头高度"+"</div>"+"<div"+" class=\""+"hint"+"\""+">"+"在常睡的床上躺稳，量头下枕面到枕底的厚度。填写后直接按这个高度计算，切换床垫会清空。"+"</div>"+"<div"+" class=\""+"fields"+"\""+">"+"<div"+" class=\""+"field"+"\""+">"+"<div"+" class=\""+"fLabel"+"\""+">"+"仰睡躺高"+"</div>"+"<div"+" class=\""+"entry"+"\""+">"+"<input"+" inputmode=\""+"decimal"+"\""+" aria-label=\""+"仰睡躺高"+"\""+" placeholder=\""+"选填"+"\""+" placeholder-class=\""+"ghost"+"\""+" value=\""+esc(form.backTarget)+"\""+" data-field=\""+"backTarget"+"\""+" data-input=\""+"fill"+"\""+" maxlength=\""+"5"+"\""+">"+"<span"+">"+"cm"+"</span>"+"</div>"+"</div>"+"<div"+" class=\""+"field"+"\""+">"+"<div"+" class=\""+"fLabel"+"\""+">"+"侧睡躺高"+"</div>"+"<div"+" class=\""+"entry"+"\""+">"+"<input"+" inputmode=\""+"decimal"+"\""+" aria-label=\""+"侧睡躺高"+"\""+" placeholder=\""+"选填"+"\""+" placeholder-class=\""+"ghost"+"\""+" value=\""+esc(form.sideTarget)+"\""+" data-field=\""+"sideTarget"+"\""+" data-input=\""+"fill"+"\""+" maxlength=\""+"5"+"\""+">"+"<span"+">"+"cm"+"</span>"+"</div>"+"</div>"+"</div>"+"<div"+" class=\""+"smallhead second"+"\""+">"+"候选枕头的下沉量"+"</div>"+((form.material === 'both')?("<div"+" class=\""+"hint"+"\""+">"+"请先选记忆棉或乳胶，再填写对应款式的下沉量。"+"</div>"):"")+((form.material !== 'both')?("<div"+">"+"<div"+" class=\""+"hint"+"\""+">"+"在同一位置，用空载高度减去躺稳后的厚度。切换材质会清空下沉量。"+"</div>"+"<div"+" class=\""+"fields"+"\""+">"+"<div"+" class=\""+"field"+"\""+">"+"<div"+" class=\""+"fLabel"+"\""+">"+"仰睡下沉"+"</div>"+"<div"+" class=\""+"entry"+"\""+">"+"<input"+" inputmode=\""+"decimal"+"\""+" aria-label=\""+"仰睡下沉"+"\""+" placeholder=\""+"选填"+"\""+" placeholder-class=\""+"ghost"+"\""+" value=\""+esc(form.backDrop)+"\""+" data-field=\""+"backDrop"+"\""+" data-input=\""+"fill"+"\""+" maxlength=\""+"5"+"\""+">"+"<span"+">"+"cm"+"</span>"+"</div>"+"</div>"+"<div"+" class=\""+"field"+"\""+">"+"<div"+" class=\""+"fLabel"+"\""+">"+"侧睡下沉"+"</div>"+"<div"+" class=\""+"entry"+"\""+">"+"<input"+" inputmode=\""+"decimal"+"\""+" aria-label=\""+"侧睡下沉"+"\""+" placeholder=\""+"选填"+"\""+" placeholder-class=\""+"ghost"+"\""+" value=\""+esc(form.sideDrop)+"\""+" data-field=\""+"sideDrop"+"\""+" data-input=\""+"fill"+"\""+" maxlength=\""+"5"+"\""+">"+"<span"+">"+"cm"+"</span>"+"</div>"+"</div>"+"</div>"+"</div>"):"")+"</div>"):"")+((error)?("<div"+" class=\""+"alert"+"\""+" role=\""+"alert"+"\""+">"+esc(error)+"</div>"):"")+"<button"+" class=\""+"primary calculate"+"\""+" data-click=\""+"compute"+"\""+">"+"我已成年，计算枕高"+"<div"+" class=\""+"forward"+"\""+">"+"</div>"+"</button>"+"<div"+" class=\""+"notice"+"\""+">"+"下沉量未填时按样品估算。数据仅本次使用。"+"</div>"+"<div"+" class=\""+"alt"+"\""+">"+"<button"+" class=\""+"textbtn"+"\""+" data-click=\""+"begin"+"\""+">"+"直接试躺调枕"+"<div"+" class=\""+"smallArrow"+"\""+">"+"</div>"+"</button>"+"<button"+" class=\""+"quiet"+"\""+" data-click=\""+"safety"+"\""+">"+"适用范围"+"</button>"+"<button"+" class=\""+"quiet nativeReset"+"\""+" data-click=\""+"reset"+"\""+">"+"清空输入"+"</button>"+"</div>"+"<div"+" class=\""+"caption contraindications"+"\""+">"+"仅适合成人日常试枕。近期颈部受伤、术后或持续颈痛、手麻无力者，请先咨询医生。"+"</div>"+"</div>"+"</div>"):"")+((page === 'estimate')?("<div"+" class=\""+"prediction"+"\""+">"+"<div"+" class=\""+"top"+"\""+">"+"<button"+" class=\""+"back"+"\""+" data-click=\""+"revise"+"\""+">"+"<div"+" class=\""+"backmark"+"\""+">"+"</div>"+"修改输入"+"</button>"+"<div"+" class=\""+"kicker"+"\""+">"+"枕高测算"+"</div>"+"</div>"+"<div"+" class=\""+"estimateTitle"+"\""+">"+"<div"+" class=\""+"heading"+"\""+">"+esc(prediction.hasData ? '静态枕高参考' : '需要实测高度')+"</div>"+((prediction.hasData)?("<button"+" class=\""+"quiet mathToggle"+"\""+" aria-expanded=\""+esc(details)+"\""+" data-click=\""+"toggleDetails"+"\""+">"+esc(details ? '收起过程' : '查看换算')+"<div"+" class=\""+"cross "+esc(details ? 'open' : '')+"\""+">"+"</div>"+"</button>"):"")+"</div>"+"<div"+" class=\""+"info profile"+"\""+">"+esc(prediction.about)+"<div"+">"+esc(prediction.bed)+"</div>"+"</div>"+((prediction.needsMeasure)?("<div"+" class=\""+"warn"+"\""+">"+esc(prediction.limited)+"</div>"):"")+((prediction.hasDemo)?("<div"+" class=\""+"warn"+"\""+">"+"标有“示例”的结果用样品下沉量估算，未经实物校准。相同材质的不同款式也会有差异。"+"</div>"):"")+((details)?("<div"+" class=\""+"scope"+"\""+">"+"<div"+" class=\""+"smallhead"+"\""+">"+"空载高度 − 下沉量 = 躺稳后的高度"+"</div>"+"静态枕高指无人使用时头部落点的高度。下列区间取中点演示，实际使用时请核对具体枕头的下沉量。"+"</div>"):"")+"<div"+" class=\""+"poses"+"\""+">"+((prediction.rows).map((item,index)=>"<div"+" class=\""+"posebox"+"\""+">"+"<div"+" class=\""+"posehead"+"\""+">"+"<div"+">"+"<div"+" class=\""+"poseTitle"+"\""+">"+esc(item.name)+"</div>"+"<div"+" class=\""+"target"+"\""+">"+"目标躺高 "+"<span"+">"+esc(item.target)+" cm"+"</span>"+"</div>"+"<div"+" class=\""+"hint"+"\""+">"+esc(item.source)+"</div>"+"</div>"+"<img"+" class=\""+"posepic"+"\""+" src=\""+pictures["/images/"+esc(item.pose)+".png"]+"\""+" alt=\""+esc(item.name)+"示意图"+"\""+">"+"</div>"+((item.options).map((item,index)=>"<div"+" class=\""+"choiceResult"+"\""+">"+"<div"+" class=\""+"resultline"+"\""+">"+"<div"+">"+esc(item.name)+"<span"+" class=\""+"descriptor"+"\""+">"+esc(item.real ? '空载' : '空载示例')+"</span>"+"</div>"+"<div"+" class=\""+"focusnum"+"\""+">"+esc(item.height)+" "+"<span"+">"+"cm"+"</span>"+"</div>"+"</div>"+((details)?("<div"+" class=\""+"sideinfo"+"\""+">"+"<div"+">"+esc(item.source)+"</div>"+"<div"+">"+"下沉 "+esc(item.drop)+" cm"+"</div>"+"</div>"):"")+((details)?("<div"+" class=\""+"equation"+"\""+">"+esc(item.real ? '高度验算' : '中点示例')+"　"+esc(item.example)+"</div>"):"")+"</div>").join(""))+"</div>").join(""))+"</div>"+"<div"+" class=\""+"endcopy"+"\""+">"+((details ? prediction.neckCheck : false)?("<div"+" class=\""+"scope"+"\""+">"+"<div"+" class=\""+"smallhead"+"\""+">"+"后颈长交叉核对"+"</div>"+"\n        小样本实验枕的仰睡空载参考为 "+esc(prediction.neckCheck)+" cm。枕型和测量条件不同，该值不与上面的高度相加，也不用于侧睡。\n      "+"</div>"):"")+((prediction.hasData)?("<div"+" class=\""+"note"+"\""+">"+"空载高度量头部落点，避开枕边和颈托最高点。换厚度后请重新试躺。整枕联动时，不要把两种睡姿的高度直接平均。"+"</div>"):"")+((prediction.hasData)?("<button"+" class=\""+"primary"+"\""+" data-click=\""+"begin"+"\""+">"+"用现有枕头复核睡姿"+"<div"+" class=\""+"forward"+"\""+">"+"</div>"+"</button>"):"")+"<button"+" class=\""+"outline"+"\""+" data-click=\""+"measure"+"\""+">"+"填写实测值再算"+"</button>"+"<button"+" class=\""+"textbtn share"+"\""+" data-click=\""+"explainShare"+"\""+">"+"邀请朋友测一测"+"<div"+" class=\""+"smallArrow"+"\""+">"+"</div>"+"</button>"+"<div"+" class=\""+"caption"+"\""+">"+"只分享入口，不包含身高、体重或结果。"+"</div>"+"<button"+" class=\""+"quiet clear"+"\""+" data-click=\""+"reset"+"\""+">"+"清空本次数据"+"</button>"+"</div>"+"</div>"):"")+((page === 'question' || page === 'report' || page === 'exit')?("<div"+" class=\""+"top"+"\""+">"+"<button"+" class=\""+"back"+"\""+" data-click=\""+"previous"+"\""+">"+"<div"+" class=\""+"backmark"+"\""+">"+"</div>"+"返回"+"</button>"+((page === 'question')?("<div"+" class=\""+"kicker"+"\""+">"+esc(q.count)+" · "+esc(q.tag)+"</div>"):"")+((page === 'report')?("<div"+" class=\""+"kicker"+"\""+">"+esc(report.retry ? '复测结果' : '试枕结果')+"</div>"):"")+((page === 'exit')?("<div"+" class=\""+"kicker"+"\""+">"+"使用范围"+"</div>"):"")+"</div>"):"")+((page === 'question')?("<div"+">"+"<div"+" class=\""+"track"+"\""+">"+"<div"+" class=\""+"meter"+"\""+" style=\""+"width:"+esc(q.percent)+"%"+"\""+">"+"</div>"+"</div>"+"<img"+" class=\""+"figure"+"\""+" src=\""+pictures["/images/"+esc(q.art)+".png"]+"\""+" alt=\""+esc(q.tag)+"示意图"+"\""+">"+"<div"+" class=\""+"heading"+"\""+">"+esc(q.title)+"</div>"+"<div"+" class=\""+"info"+"\""+">"+esc(q.tip)+"</div>"+"<div"+" class=\""+"options"+"\""+">"+((q.options).map((item,index)=>"<button"+" class=\""+"option"+"\""+" data-click=\""+"choose"+"\""+" data-id=\""+esc(item.id)+"\""+" data-key=\""+esc(q.key)+"\""+">"+"<div"+" class=\""+"copy"+"\""+">"+"<div"+">"+esc(item.label)+"</div>"+((item.sub)?("<div"+" class=\""+"sub"+"\""+">"+esc(item.sub)+"</div>"):"")+"</div>"+"<div"+" class=\""+"chev"+"\""+">"+"</div>"+"</button>").join(""))+"</div>"+((q.test)?("<button"+" class=\""+"quiet stop"+"\""+" data-click=\""+"safety"+"\""+">"+"出现疼痛、麻木或无力，停止试躺"+"</button>"):"")+"</div>"):"")+((page === 'exit')?("<div"+" class=\""+"pause"+"\""+">"+"<img"+" class=\""+"figure"+"\""+" src=\""+pictures["/images/sleep.png"]+"\""+" alt=\""+"试枕提示"+"\""+">"+"<div"+" class=\""+"heading"+"\""+">"+esc(exit.title)+"</div>"+"<div"+" class=\""+"info"+"\""+">"+esc(exit.tip)+"</div>"+"<div"+" class=\""+"scope"+"\""+">"+esc(exit.extra)+"</div>"+"<button"+" class=\""+"primary"+"\""+" data-click=\""+"reset"+"\""+">"+"回到首页"+"</button>"+"</div>"):"")+((page === 'report')?("<div"+" class=\""+"result"+"\""+">"+"<div"+" class=\""+"heading"+"\""+">"+esc(report.title)+"</div>"+"<div"+" class=\""+"info"+"\""+">"+esc(report.desc)+"</div>"+((report.trials).map((item,index)=>"<div"+" class=\""+"record"+"\""+">"+"本次试用 · "+esc(item.zone)+esc(report.split ? '区' : '')+" · "+esc(item.setting)+"</div>").join(""))+"<div"+" class=\""+"observations"+"\""+">"+((report.rows).map((item,index)=>"<div"+" class=\""+"row"+"\""+">"+"<div"+" class=\""+"position"+"\""+">"+esc(item.name)+"</div>"+"<div"+" class=\""+"observed"+"\""+">"+esc(item.value)+"</div>"+"<div"+" class=\""+"status"+"\""+">"+esc(item.status)+"</div>"+"</div>").join(""))+"</div>"+((report.cards).map((item,index)=>"<div"+" class=\""+"section"+"\""+">"+"<div"+" class=\""+"sectionLabel"+"\""+">"+esc(item.zone)+esc(report.split ? '区' : '')+"</div>"+"<div"+" class=\""+"action"+"\""+">"+esc(item.title)+"</div>"+"<div"+" class=\""+"explain"+"\""+">"+esc(item.note)+"</div>"+((item.form)?("<div"+" class=\""+"calc"+"\""+">"+"<div"+" class=\""+"smallhead"+"\""+">"+esc(forms[index].title)+"</div>"+"<div"+" class=\""+"explain"+"\""+">"+esc(forms[index].help)+"</div>"+"<div"+" class=\""+"fields"+"\""+">"+"<div"+" class=\""+"field"+"\""+">"+"<div"+" class=\""+"fLabel"+"\""+">"+esc(forms[index].x)+"</div>"+"<div"+" class=\""+"entry"+"\""+">"+"<input"+" inputmode=\""+"decimal"+"\""+" placeholder-class=\""+"ghost"+"\""+" aria-label=\""+esc(forms[index].x)+"\""+" placeholder=\""+"选填"+"\""+" data-index=\""+esc(index)+"\""+" data-field=\""+"x"+"\""+" value=\""+esc(entries[index].x)+"\""+" data-input=\""+"edit"+"\""+" maxlength=\""+"7"+"\""+">"+"<span"+">"+esc(forms[index].unit)+"</span>"+"</div>"+"</div>"+((forms[index].y)?("<div"+" class=\""+"field"+"\""+">"+"<div"+" class=\""+"fLabel"+"\""+">"+esc(forms[index].y)+"</div>"+"<div"+" class=\""+"entry"+"\""+">"+"<input"+" inputmode=\""+"decimal"+"\""+" placeholder-class=\""+"ghost"+"\""+" aria-label=\""+esc(forms[index].y)+"\""+" placeholder=\""+"选填"+"\""+" data-index=\""+esc(index)+"\""+" data-field=\""+"y"+"\""+" value=\""+esc(entries[index].y)+"\""+" data-input=\""+"edit"+"\""+" maxlength=\""+"7"+"\""+">"+"<span"+">"+esc(forms[index].unit)+"</span>"+"</div>"+"</div>"):"")+"</div>"+"<div"+" class=\""+"output"+"\""+" id=\""+"output-"+esc(index)+"\""+">"+esc(outputs[index])+"</div>"+"</div>"):"")+((item.adjust)?("<button"+" class=\""+"primary"+"\""+" data-click=\""+"retry"+"\""+" data-index=\""+esc(index)+"\""+">"+"已调整"+esc(report.split ? item.zone + '区' : '')+"，开始复测"+"<div"+" class=\""+"forward"+"\""+">"+"</div>"+"</button>"):"")+"</div>").join(""))+"<div"+" class=\""+"note"+"\""+">"+"若不适加重，停止试躺并恢复原设置。持续不适请咨询医生。本次结果仅供选枕参考。"+"</div>"+((report.noTrial)?("<button"+" class=\""+"outline"+"\""+" data-click=\""+"reobserve"+"\""+">"+"准备好了，重新观察"+"</button>"):"")+((report.again)?("<button"+" class=\""+"outline"+"\""+" data-click=\""+"addPose"+"\""+">"+"两种睡姿一起测"+"</button>"):"")+"<button"+" class=\""+"textbtn share"+"\""+" data-click=\""+"explainShare"+"\""+">"+"邀请朋友测一测"+"<div"+" class=\""+"smallArrow"+"\""+">"+"</div>"+"</button>"+"<div"+" class=\""+"caption"+"\""+">"+"邀请只含测试入口，不附带你的答案。关闭前可截图留存。"+"</div>"+"<button"+" class=\""+"quiet clear"+"\""+" data-click=\""+"reset"+"\""+">"+"清空本次答案，重新开始"+"</button>"+"</div>"):"")+"</div>"
const app=document.getElementById('app')
const invite=document.getElementById('invite')
function Page(p){
 p.setData=function(delta){
   p.data=Object.assign({},p.data,delta)
   if(Object.keys(delta).join()==='scale'){
     for(const [key,val] of Object.entries(delta.scale)){
       const needle=document.getElementById('needle-'+key)
       if(needle){needle.style.left=Math.max(0,val)+'%';needle.style.opacity=val===-1?'0':'1'}
     }
     return
   }
   if(Object.keys(delta).join()==='outputs'){
     p.data.outputs.forEach((v,i)=>{const e=document.getElementById('output-'+i);if(e)e.textContent=v})
     return
   }
   const y=window.scrollY
   app.innerHTML=render(p.data);attachShare()
   if(delta.page)window.scrollTo(0,0)
   else window.scrollTo(0,y)
   if(delta.error)document.querySelector('.alert')?.scrollIntoView({block:'nearest'})
 }
 p.onLoad()
 p.setData({})
 app.addEventListener('click',event=>{
   const el=event.target.closest('[data-click]')
   if(!el)return
   if(el.dataset.click==='explainShare'){openShare();return}
   p[el.dataset.click]({currentTarget:el})
 })
 app.addEventListener('input',e=>{
   const el=e.target
   if(el.dataset.input)p[el.dataset.input]({currentTarget:el,detail:{value:el.value}})
 })
 app.addEventListener('keydown',e=>{
   if(e.key==='Enter'&&e.target.tagName==='INPUT'&&p.data.page==='home'){e.preventDefault();p.compute()}
 })
}
const quiz = module.exports
const heightModel = (()=>{const module={};// All lengths in cm, mass in kg. Model coefficients reconstructed in 开发/复算.py.

const calibrated=(()=>{const module={};// 仅放经独立验证的模型参数。原始试睡数据不进小程序。
module.exports={targets:[],products:[]}
;return module.exports})()
const materials={memory:'记忆棉',latex:'乳胶'}
const positions={back:'仰睡',side:'侧睡'}
const bedNames={na:'未选床垫，暂按中等',hard:'硬床垫',medium:'中等床垫',soft:'软床垫'}
const shifts={na:0,hard:0.75,medium:0,soft:-0.85}
const demos={memory:[3,4],latex:[2,3]}
const poseDelta={back:-1.5,side:1.5}
const ranges={height:['身高',100,220],weight:['体重',20,200],neck:['后颈长',5,25],shoulder:['肩宽',20,80],
  backDrop:['仰睡下沉量',0,20],sideDrop:['侧睡下沉量',0,20],
  backTarget:['仰睡实测舒适高度',0.5,30],sideTarget:['侧睡实测舒适高度',0.5,30]}
const present=x=>x!==null&&x!==undefined&&String(x).trim()!==''
const round=x=>Math.round((x+1e-9)*10)/10
const display=x=>String(round(x))
const showRange=(a,b)=>display(a)+'–'+display(b)
function numeric(k,v){
  const [name,lo,hi]=ranges[k]
  const s=String(v).trim()
  if(!/^\d{1,3}(\.\d)?$/.test(s)||+s<lo||+s>hi) throw Error(name+'请输入 '+lo+' 至 '+hi+' 之间的数值，最多一位小数。')
  return +s
}
function normalize(raw){
  const out={bed:raw.bed||'na',material:raw.material||'both'}
  if(!Object.keys(bedNames).includes(out.bed))throw Error('请重新选择床垫。')
  if(!['both','memory','latex'].includes(out.material))throw Error('请重新选择枕芯材质。')
  for(const k of Object.keys(ranges)){
    if(!present(raw[k])){
      if(['height','weight'].includes(k))throw Error('请先填写身高和体重。')
      continue
    }
    if(out.material==='both'&&k.endsWith('Drop'))continue
    out[k]=numeric(k,raw[k])
  }
  return out
}

function within(x){
  const h=x.height,w=x.weight,s=x.shoulder
  const inGroup=(h1,h2,w1,w2,s1,s2)=>h>=h1&&h<=h2&&w>=w1&&w<=w2&&
      (s===undefined||(s>=s1&&s<=s2))
  return inGroup(156,186,50,115,39,50.5)||inGroup(140,175,32,90,34.5,46)
}
function base(x){
  return x.shoulder===undefined?
    -3.991265486+0.05228651*x.height+0.02796541*x.weight:
    -5.042632505+0.03477292*x.height+0.01661549*x.weight+0.11005778*x.shoulder
}


function interpolate(points,force){
  if(!Array.isArray(points)||!points.length||!Number.isFinite(force)||force<0)return null
  for(let i=0;i<points.length;i++){
    const pt=points[i],prev=points[i-1]
    if(!Array.isArray(pt)||pt.length!==2||!pt.every(Number.isFinite)||pt[0]<0||pt[1]<=0||
       (prev&&(pt[0]<=prev[0]||pt[1]>prev[1])))return null
  }
  if(force<points[0][0]||force>points[points.length-1][0])return null
  for(let i=0;i<points.length;i++){
    const [f,y]=points[i]
    if(f===force)return y
    if(force<f){
      const [g,z]=points[i-1]
      return z+(y-z)*(force-g)/(f-g)
    }
  }
  return null
}
function match(rows,material,pose,target,force){
  if(!Number.isFinite(target)||target<=0)return []
  const result=[]
  for(const row of rows){
    if(row.material!==material||row.pose!==pose||!row.id||!Number.isFinite(row.empty)||row.empty<=0)continue
    const actual=interpolate(row.points,force)
    if(actual===null||row.points[0][1]>row.empty)continue
    result.push({id:row.id,empty:row.empty,actual,drop:row.empty-actual,error:Math.abs(actual-target)})
  }
  return result.sort((a,b)=>a.error-b.error||a.empty-b.empty)
}
function applyModel(x,m){
  if(!Number.isFinite(m.intercept)||!Array.isArray(m.features))return null
  let v=m.intercept
  for(let j=0;j<m.features.length;j++){
    const t=x[m.features[j]]
    if(!Number.isFinite(t)||t<m.low[j]||t>m.high[j])return null
    v+=t*m.coef[j]
  }
  return Number.isFinite(v)?v:null
}
function residual(x,pose){
  for(const m of calibrated.targets){
    if(m.pose!==pose||m.features.includes('shoulder')!==(x.shoulder!==undefined))continue
    const value=applyModel(x,m)
    if(value!==null)return value
  }
  return null
}
function rankProducts(x,pose,material,target){
  const list=[]
  if(!within(x))return list
  for(const m of calibrated.products){
    if(m.pose!==pose||m.material!==material)continue
    const drop=applyModel(x,m)
    if(drop===null||drop<0||drop>=m.empty)continue
    const actual=m.empty-drop
    list.push({sku:m.sku,empty:m.empty,actual,drop,error:Math.abs(actual-target)})
  }
  return list.sort((a,b)=>a.error-b.error||a.empty-b.empty)
}
function scenario(x,pose,material,target){
  const value=x[pose+'Drop']
  const real=value!==undefined
  if(!real){
    const best=rankProducts(x,pose,material,target)[0]
    if(best){
      const h=round(best.empty),d=round(best.drop)
      return {key:material,name:materials[material],real:true,
        source:best.sku+' · 库内最近档，偏差约 '+display(best.error)+' cm',
        height:display(h),drop:display(d),example:display(h)+' − '+display(d)+' = '+display(h-d)+' cm',
        empty:h,minEmpty:h,maxEmpty:h}
    }
  }
  const [lo,hi]=real?[value,value]:demos[material]
  const mid=(lo+hi)/2
  const valueAtMid=round(target+mid)
  return {key:material,name:materials[material],real,
    source:real?'按你填写的下沉量':'按压示例 · 未校准',
    drop:real?display(lo):showRange(lo,hi),
    height:real?display(target+lo):showRange(target+lo,target+hi),
    example:display(valueAtMid)+' − '+display(mid)+' = '+display(target)+' cm',
    empty:round(target+mid),minEmpty:round(target+lo),maxEmpty:round(target+hi)}
}
function estimate(raw,personal=residual){
  const x=normalize(raw)
  const eligible=within(x)
  const catalog=x.material==='both'?['memory','latex']:[x.material]
  const center=eligible?base(x):null
  const rows=[]
  let modelUsed=false
  for(const pose of ['back','side']){
    const measured=x[pose+'Target']!==undefined
    if(!eligible&&!measured)continue
    let t=measured?x[pose+'Target']:center+poseDelta[pose]+shifts[x.bed]
    let adjusted=false

    if(!measured&&typeof personal==='function'){
      const p=personal(x,pose)
      if(Number.isFinite(p)&&t+p>0){t+=p;adjusted=true;modelUsed=true}
    }
    t=round(t)
    rows.push({pose,name:positions[pose],target:t,measured,
      source:measured?'采用实测，不再扣床垫下沉':adjusted?'已按试睡数据修正':'体型估算 · 试躺起点',
      options:catalog.map(m=>scenario(x,pose,m,t))})
  }
  const dataUsed=rows.some(r=>!r.measured)
  const neckCheck=x.neck!==undefined&&rows.some(r=>r.pose==='back'&&!r.measured)?round(2.213+0.34*x.neck):null
  return {eligible,rows,modelUsed,needsMeasure:!eligible,center:eligible?round(center):null,
    bed:dataUsed?bedNames[x.bed]:'按同床实测换算',
    about:x.height+' cm · '+x.weight+' kg'+(x.shoulder!==undefined?' · 肩宽 '+x.shoulder+' cm':'')+(x.neck!==undefined?' · 后颈长 '+x.neck+' cm':''),
    neckCheck,hasDemo:rows.some(r=>r.options.some(o=>!o.real)),
    limited:!eligible?'超出当前成人资料的组合范围。请核对单位和肩宽。可以回到实测换算，填写同一张床上已经试过的舒适高度。':'',
    directOnly:!dataUsed,hasData:rows.length>0}
}
module.exports={estimate,base,within,normalize,interpolate,match,shifts,poseDelta,rankProducts}
;return module.exports})()
const fresh=()=>({height:'',weight:'',neck:'',shoulder:'',bed:'na',material:'both',sideDrop:'',backDrop:'',backTarget:'',sideTarget:''})
const emptyScale=()=>({height:-1,weight:-1})
const start={form:fresh(),expanded:false,error:'',prediction:null,help:false,details:false,
  scale:emptyScale(),ticks:Array.from({length:21},(_,i)=>i),nav:{offset:0,native:false},
  beds:[{key:'na',label:'不确定'},{key:'hard',label:'硬'},{key:'medium',label:'中等'},{key:'soft',label:'软'}],
  choices:[{key:'both',label:'两款对比'},{key:'memory',label:'记忆棉'},{key:'latex',label:'乳胶'}]}
const shareCard = {
  title:'测睡sleep · 仰睡和侧睡，枕头选多高？',
  path:'/pages/index/index',
  imageUrl:'/images/share.png'
}
const blank = {page:'home',q:null,report:null,exit:null,forms:[],outputs:[],entries:[]}
function fields(c) {
  if(c.form==='height')return {title:'记录躺稳后的高度（选填）',help:'请旁人在头部接触处旁边，用尺从床垫表面量到压稳的枕面。只记近似值，量不准就留空。',unit:'cm',x:'头下实际高度',y:''}
  if(c.form==='pad')return {title:'试算标称高度（选填）',help:'仅适用于标称高度可相加的平垫片。填调整前该处的总高，结果不能当成躺下后的高度。',unit:'cm',x:'调整前标称总高',y:'这次'+c.verb+'的片厚'}
  if(c.form==='fill')return {title:'试算填充重量（选填）',help:'只算对应区域的填充净重。松紧和材质会影响高度，克数不能换算成厘米。',unit:'g',x:'调整前净重',y:'这次'+c.verb+'的重量'}
  return null
}
Page({
  data:Object.assign({},blank,start),
  onLoad(){
    this.draft=fresh()
    this.history=[]
    this.answers={}
    this.values=[]
    if(typeof wx!=='undefined'){
      let offset=32
      try{
        const menu=wx.getMenuButtonBoundingClientRect()
        if(menu&&menu.height>0&&menu.top>0)offset=menu.top
        else if(wx.getWindowInfo)offset=wx.getWindowInfo().statusBarHeight+6
      }catch(e){
        if(wx.getWindowInfo)offset=wx.getWindowInfo().statusBarHeight+6
      }
      this.setData({nav:{offset,native:true}})
    }
  },
  fill(e){
    const field=e.currentTarget.dataset.field
    if(!Object.keys(this.draft).includes(field))return
    const raw=e.detail.value.trim()
    this.draft[field]=raw
    if(field==='height'||field==='weight'){
      const lo=field==='height'?100:20,hi=field==='height'?220:200
      const pos=Number(raw)>=lo&&Number(raw)<=hi ? Math.round((Number(raw)-lo)*100/(hi-lo)) : -1
      this.setData({scale:Object.assign({},this.data.scale,{[field]:pos})})
    }
  },
  toggleHelp(){
    this.setData({form:Object.assign({},this.draft),help:!this.data.help})
  },
  toggleDetails(){this.setData({details:!this.data.details})},
  select(e){
    const {group,id}=e.currentTarget.dataset
    if(group==='material'&&this.draft.material!==id){
      this.draft.backDrop=''
      this.draft.sideDrop=''
    }
    if(group==='bed'&&this.draft.bed!==id){
      this.draft.backTarget=''
      this.draft.sideTarget=''
    }
    this.draft[group]=id
    this.setData({form:Object.assign({},this.draft),error:''})
  },
  expand(){
    this.setData({form:Object.assign({},this.draft),expanded:!this.data.expanded,error:''})
  },
  compute(){
    try{
      const prediction=heightModel.estimate(this.draft)
      this.display({page:'estimate',form:Object.assign({},this.draft),error:'',prediction,details:false})
    }catch(e){
      this.setData({form:Object.assign({},this.draft),error:e.message})
    }
  },
  revise(){
    this.display({page:'home',error:'',form:Object.assign({},this.draft),prediction:null})
  },
  measure(){
    this.display({page:'home',error:'',form:Object.assign({},this.draft),expanded:true,prediction:null})
  },
  display(view){
    this.setData(Object.assign({},blank,view))
    if(typeof wx!=='undefined' && wx.pageScrollTo)wx.pageScrollTo({scrollTop:0,duration:0})
  },
  showState(state){
    this.answers=state.answers
    if(state.screen==='home'||state.screen==='estimate'){this.display({page:state.screen,error:'',form:Object.assign({},this.draft)});return}
    const vm=state.screen==='safe'?{exit:'safe'}:quiz.next(state.answers)
    if(vm.exit){this.display({page:'exit',exit:quiz.exits[vm.exit]});return}
    if(vm.q){this.display({page:'question',q:vm.q});return}
    const forms=vm.report.cards.map(fields)
    this.values=state.values || forms.map(()=>({x:'',y:''}))
    const outputs=this.values.map((v,i)=>quiz.calculate(vm.report.cards[i],v.x,v.y))
    this.display({page:'report',report:vm.report,forms,outputs,entries:this.values.map(v=>Object.assign({},v))})
  },
  go(answers,screen=''){
    this.history.push({answers:this.answers,screen:this.data.page,values:this.data.page==='report'?this.values:null})
    this.showState({answers,screen})
  },
  begin(){this.go({})},
  safety(){this.go({},'safe')},
  choose(e){
    const {id,key}=e.currentTarget.dataset
    if(!this.data.q || key!==this.data.q.key || !this.data.q.options.some(o=>o.id===id))return
    this.go(Object.assign({},this.answers,{[key]:id}))
  },
  previous(){
    if(this.history.length)this.showState(this.history.pop())
    else this.reset()
  },
  reset(){
    this.history=[]
    this.values=[]
    this.draft=fresh()
    this.answers={}
    this.display({page:'home',form:fresh(),expanded:false,prediction:null,error:'',help:false,details:false,scale:emptyScale()})
  },
  retry(e){
    if(!this.data.report)return
    const index=e.currentTarget.dataset.index
    const card=this.data.report.cards[index]
    if(!card||!card.adjust)return
    const {habit,type,zones,trials}=this.answers
    const record=quiz.trial(card,this.values[index])
    this.go({habit,type,zones,retry:true,trials:(trials||[]).concat(record)})
  },
  addPose(){
    const {type}=this.answers
    this.go({habit:'both',type})
  },
  reobserve(){
    const {habit,type,zones,retry,feedback,trials}=this.answers
    this.go({habit,type,zones,retry,feedback,trials})
  },
  edit(e){
    const {index,field}=e.currentTarget.dataset
    const entry=this.values[index]
    if(!entry || !['x','y'].includes(field))return
    entry[field]=e.detail.value.trim()
    const outputs=this.data.outputs.slice()
    outputs[index]=quiz.calculate(this.data.report.cards[index],entry.x,entry.y)
    this.setData({outputs})
  },
  onShareAppMessage(){return Object.assign({},shareCard)}
})


// 分享入口只使用构建时确定的公开网址。
function attachShare(){
  const mast=app.querySelector('.mast')
  if(!mast)return
  mast.insertAdjacentHTML('beforeend','<button type="button" class="quiet openShare" data-click="explainShare" aria-haspopup="dialog"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 15V3m-4.5 4.5L12 3l4.5 4.5M7 10H4v11h16V10h-3"/></svg>分享</button>')
  app.querySelectorAll('input').forEach(el=>el.setAttribute('autocomplete','off'))
}
const address=document.getElementById('address')
const publicUrl=document.querySelector('link[rel=canonical]').href
const note=document.getElementById('copyNote')
const nativeButton=document.getElementById('shareNative')
const closeButton=document.getElementById('closeInvite')
function openShare(){
  note.textContent=''
  if(typeof invite.showModal==='function') invite.showModal()
  else {invite.setAttribute('open','');invite.classList.add('legacy')}
  closeButton.focus()
}
function closeShare(){
  if(typeof invite.close==='function')invite.close()
  else invite.removeAttribute('open')
}
closeButton.onclick=closeShare
invite.addEventListener('click',e=>{
  if(e.target!==invite)return
  const rect=invite.getBoundingClientRect()
  if(e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom)closeShare()
})
address.onclick=()=>address.select()
document.getElementById('copyLink').onclick=async()=>{
  let ok=false
  try{await navigator.clipboard.writeText(publicUrl);ok=true}catch(e){
    address.focus()
    address.select()
    address.setSelectionRange(0,publicUrl.length)
    try{ok=document.execCommand('copy')}catch(e){}
  }
  note.textContent=ok?'链接已复制，可以粘贴给朋友了。':'请长按选中的网址，选择复制。'
}
if(typeof navigator.share==='function'){
  nativeButton.hidden=false
  nativeButton.onclick=async()=>{
    try{await navigator.share({title:document.title,url:publicUrl})}
    catch(e){if(e.name!=='AbortError')note.textContent='请复制链接或保存二维码分享。'}
  }
}

})();
