const {test}=require('node:test')
const assert=require('node:assert/strict')
const html=require('node:fs').readFileSync(__dirname+'/index.html','utf8')
const core=html.split('<script id="engine">')[1].split('</script>')[0]
const {Cycle,score,stats}=Function(core+';return {Cycle,score,stats}')()
function count(samples,frames=2){
  const counter=new Cycle()
  return samples.reduce((sum,[t,val])=>sum+Number(counter.sample(val,t,30,350,frames)),0)
}
const idle=[[0,5],[110,4]], down=[[200,50],[245,45]]
test('starting down never triggers',()=>assert.equal(count(down),0))
test('held down for seconds',()=>assert.equal(count([...idle,...down,[2900,60],[3100,55]]),1))
test('one frame noise filtered',()=>assert.equal(count([...idle,[200,50],[230,0]]),0))
test('short return cannot rearm',()=>assert.equal(count([...idle,...down,[300,0],[330,0],[620,50],[665,50]]),1))
test('two complete cycles',()=>assert.equal(count([...idle,...down,[300,0],[420,0],[650,50],[700,50]]),2))
test('cooldown consumes an early press even if held',()=>assert.equal(count([...idle,...down,[300,0],[420,0],[440,60],[490,70],[840,70],[900,70]]),1))
test('single flash and bounce',()=>assert.equal(count([...idle,[200,80],[225,0],[260,85]],1),1))
test('light ignores darkening',()=>assert.equal(score([100,110],[80,90],true),0))
test('motion sees darkening',()=>assert.equal(score([100,110],[80,90],false),20))
test('piece rate and speed',()=>assert.deepEqual(stats({count:1000,rate:100,ms:600000}),[100,100,6000]))
test('no elapsed time',()=>assert.deepEqual(stats({count:0,rate:100,ms:0}),[0,0,0]))
test('app integration with simulated DOM, camera, clock and storage',async()=>{
  const nodes=Object.fromEntries([...html.matchAll(/id="([^"]+)"/g)].map(m=>[m[1],{style:{},dataset:{}}]))
  let t=0, pixel=0, next, stored, visibility, stopped=false, csv
  const context={
    drawImage(){},
    getImageData(){return {data:new Uint8Array(24*24*4).fill(pixel)}}
  }
  Object.assign(nodes.video,{videoWidth:640,videoHeight:480,readyState:4,play:async()=>{},
    requestVideoFrameCallback(fn){next=fn;return 1},cancelVideoFrameCallback(){}})
  nodes.threshold.value=30;nodes.gap.value=350;nodes.mode.value='motion'
  const document={
    documentElement:{},createTreeWalker:()=>({nextNode:()=>false}),
    getElementById:id=>nodes[id],
    createElement:()=>({getContext:()=>context,click(){}}),
    addEventListener:(event,fn)=>{visibility=fn}
  }
  const track={stop(){stopped=true}}
  const sandbox={document,window:{addEventListener(){}},setInterval(){},setTimeout(){},confirm:()=>true,
    performance:{now:()=>t},navigator:{mediaDevices:{getUserMedia:async()=>({getVideoTracks:()=>[track],getTracks:()=>[track]})}},
    localStorage:{getItem:k=>k==='pc.lang'?null:stored,setItem:(k,v)=>{if(k!=='pc.lang')stored=v}},
    Blob,URL:{createObjectURL:data=>{csv=data}}
  }
  const execute=()=>require('node:vm').runInNewContext(core+'\n'+html.split('<script>')[1].split('</script>')[0],{...sandbox})
  execute()
  nodes.lang.onclick()
  assert.equal(document.documentElement.lang,'en')
  assert.equal(nodes.toggle.textContent,'Start')
  nodes.goal.valueAsNumber=2;nodes.goal.onchange({target:nodes.goal})
  nodes.plus.onclick();nodes.plus.onclick()
  assert.equal(nodes.remain.textContent,'Goal reached!')
  nodes.lang.onclick()
  assert.equal(nodes.remain.textContent,'लक्ष्य पूरा!')
  nodes.minus.onclick()
  assert.equal(nodes.pay.textContent,'₹0.10')
  execute()
  assert.equal(nodes.pieces.textContent,'1')
  nodes.clear.onclick();assert.equal(nodes.pieces.textContent,'0')
  await nodes.camera.onclick();nodes.calibrate.onclick();nodes.toggle.onclick()
  for(let i=0;i<3;i++){
    for(const gray of [0,0,0,0,100,100,100,100,100,100]){
      t+=100;pixel=gray;nodes.video.currentTime=t/1000;next()
    }
    assert.equal(nodes.pieces.textContent,String(i+1))
  }
  nodes.trial.onclick()
  for(const gray of [0,0,0,0,90,90,90]){
    t+=100;pixel=gray;nodes.video.currentTime=t/1000;next()
  }
  assert.equal(nodes.trialCount.textContent,'1 / 20')
  nodes.trial.onclick()
  assert.equal(nodes.pieces.textContent,'3')
  nodes.export.onclick()
  assert.match(await csv.text(),/,3,3,100,0.30/)
  document.hidden=true;visibility();assert.equal(stopped,true)
})

test('each Hindi label on the page has an English translation',()=>{
  const dict=JSON.parse(html.split('const words=')[1].split('\nlet english')[0])
  const labels=html.split('<script')[0].match(/[^<>'"\n]*[\u0900-\u097F]+[^<>'"\n]*/g)
  for(const label of labels)assert.ok(dict[label],label)
})
test('long run with flicker, brief noise and variable hold times',()=>{
  const samples=[]
  for(let i=0;i<500;i++){
    const t=i*1100
    samples.push([t,0],[t+100,3],[t+160,65],[t+190,2],[t+300,0],
      [t+400,55],[t+440,60],[t+480,0],[t+515,50],[t+600+i%300,60])
  }
  assert.equal(count(samples),500)
})
