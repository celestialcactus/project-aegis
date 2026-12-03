const $ = id => document.getElementById(id);
const views = ['Task Manager','Geo Map','Dependency Graph'];
const key = 'aegis.uk.exploration.v1';
let state = {id:'4-1',view:views[0],departure:'11:30',done:{},choices:{}};
let storageOK = true;
try {Object.assign(state, JSON.parse(localStorage.getItem(key)) || {})} catch {storageOK=false}
const record = id => records.find(r=>r.id===id);
const actual = r => state.done[r.id] ?? (r.kind==='reported');
const choice = r => state.choices[r.id] ?? (['alternative','candidate'].includes(r.kind)?'Candidate':'Included');
const prerequisites = {'0-2':'0-1','5-2':'5-1'};
const blocked = r => prerequisites[r.id] && !actual(record(prerequisites[r.id]));
const names = {'4-0':'Hanger Lane','4-6':'Hanger Lane'};
const points = [
 [[70,65],[110,158],[445,165]],
 [[470,117],[410,70],[62,166],[214,62],[224,138],[360,212],[470,117]],
 [[80,60],[340,145],[380,198],[380,198],[380,198]],
 [[60,112],[190,142],[273,162],[365,76],[302,210],[454,178],[60,112]],
 [[58,120],[465,167],[494,207],[400,127],[308,62],[248,36],[58,120]],
 [[416,125],[210,161],[84,70]]
];
function save(){
 try{localStorage.setItem(key,JSON.stringify(state));storageOK=true}catch{storageOK=false}
 render();
}
function select(id){state.id=id;save()}
function btn(r){return '<button class="row" data-id="'+r.id+'" aria-pressed="'+(state.id===r.id)+'"><b>'+r.name+'</b><small>'+ (actual(r)?'Completed':blocked(r)?'Prerequisite open':r.kind==='pinned'?'Pinned':choice(r))+'</small></button>'}
function geo(rows){
 const path = points[rows[0].branch];
 const pins = new Map();
 rows.forEach((r,i)=>{const k=path[i].join(',');pins.set(k,[...(pins.get(k)||[]),r])});
 let svg='<svg viewBox="0 0 560 255" role="img" aria-label="Branch location schematic, north up where locations are known"><defs><pattern id="grid" width="32" height="32" patternUnits="userSpaceOnUse"><path d="M32 0H0V32" fill="none" stroke="#29404a"/></pattern></defs><rect width="100%" height="100%" fill="url(#grid)"/>';
 if(rows[0].branch===4){
 const route=rows.filter(r=>choice(r)!=='Dropped').map(r=>path[rows.indexOf(r)].join(',')).join(' ');
 svg+='<polyline points="'+route+'" fill="none" stroke="#9ba896" stroke-dasharray="5 6"/>';
 }
 for(const [pos,items] of pins){
 const r=items.find(x=>x.id===state.id)||items[0], [x,y]=pos.split(',');
 svg+='<g data-id="'+r.id+'"><title>'+items.map(x=>x.name).join(' / ')+'</title><circle cx="'+x+'" cy="'+y+'" r="14" class="'+(state.id===r.id?'picked':'')+'"/><text x="'+x+'" y="'+(+y+5)+'" text-anchor="middle">'+(rows.indexOf(r)+1)+'</text></g>';
 }
 return svg+'</svg><p>Approximate location schematic · overlapping records share a marker. Dashed lines show the proposed photo sequence. Unknown venues use area-level placeholders.</p>'+rows.map((r,i)=>btn({...r,name:(i+1)+'　'+(names[r.id]||r.name)})).join('');
}
function render(){
 const r=record(state.id)||record('4-1'), rows=records.filter(x=>x.branch===r.branch);
 const [h,m]=state.departure.split(':').map(Number);
 const budget=1020-h*60-m;
 $('budget').textContent=budget+' minutes available';
 $('depart').value=state.departure;
 $('branch').innerHTML=branches.map((v,i)=>'<option value="'+i+'" '+(r.branch===i?'selected':'')+'>'+v+'</option>').join('');
 document.querySelector('nav').innerHTML=views.map(v=>'<button data-view="'+v+'" aria-pressed="'+(v===state.view)+'">'+v+'</button>').join('');
 $('heading').textContent=branches[r.branch]+(r.branch===4?' · '+budget+' min':'');
 const graphNode=x=>'<div class="node"><small>'+ (x.kind==='alternative'?'Exclusive dinner choice':x.kind==='candidate'||x.kind==='optional'?'Optional branch':x.kind==='pinned'?'Pinned objective':'Objective')+'</small>'+btn(x)+records.filter(y=>prerequisites[y.id]===x.id).map(y=>'<div class="hard"><small>↓ Requires '+x.name+' complete</small>'+btn(y)+'</div>').join('')+'</div>';
 const tree=()=>'<b>◇ '+branches[r.branch]+'</b><div class="tree">'+rows.filter(x=>!prerequisites[x.id]).map(graphNode).join('')+'</div><p>Branches can be completed in any order unless a prerequisite is named. The photo itinerary follows a preferred sequence.</p>';
 $('view').innerHTML=state.view===views[1]?geo(rows):state.view===views[2]?tree():rows.map(btn).join('');
 const fields={'Planning window':r.id==='4-0'?state.departure+' GMT':r.window,'Historical evidence':r.evidence,'Readiness':blocked(r)?'Requires completion of '+record(prerequisites[r.id]).name:'No open hard prerequisite','Plan choice':r.kind==='pinned'?'Pinned':choice(r),'Actual completion':actual(r)?'Recorded complete':state.done[r.id]===false?'Marked incomplete':'Unknown'};
 if(r.branch===4)fields['Day constraint']=state.departure+'–17:00 GMT · '+budget+' minutes door to door. Travel and dwell times missing. Feasibility unresolved.';
 const child=records.find(x=>prerequisites[x.id]===r.id && actual(x));
 $('detail').innerHTML='<small>RECORD INSPECTOR</small><h2>'+r.name+'</h2><dl>'+Object.entries(fields).map(([k,v])=>'<dt>'+k+'</dt><dd>'+v+'</dd>').join('')+'</dl><button id="complete" '+(blocked(r)||child?'disabled':'')+'>'+ (actual(r)?'Mark incomplete':'Record completion')+'</button>'+(child?'<p>Reopen '+child.name+' first.</p>':'')+(['alternative','candidate','optional'].includes(r.kind)?'<button id="choice">'+(choice(r)==='Included'?'Drop from plan':'Include in plan')+'</button>':'');
 $('status').textContent=storageOK?'Local replay · edits saved in this browser':'Browser storage unavailable · edits last for this session';
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-id],[data-view],#complete,#choice');if(!b)return;
 if(b.dataset.id)return select(b.dataset.id);
 if(b.dataset.view)state.view=b.dataset.view;
 const r=record(state.id);
 if(b.id==='complete'&&!b.disabled)state.done[r.id]=!actual(r);
 if(b.id==='choice'){
 const next=choice(r)==='Included'?'Dropped':'Included';
 if(r.kind==='alternative'&&next==='Included')records.filter(x=>x.kind==='alternative').forEach(x=>state.choices[x.id]='Candidate');
 state.choices[r.id]=next;
 }
 save();
});
$('branch').onchange=e=>select(e.target.value+'-0');
$('depart').onchange=e=>{if(e.target.reportValidity()){state.departure=e.target.value;save()}else e.target.value=state.departure};
render();

