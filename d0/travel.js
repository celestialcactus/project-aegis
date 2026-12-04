import {researchTasks,marriage as marriageMission} from './projects.js'
import photoLandmarks from './photo-landmarks.json'
import {records,branches as travelBranches} from './records.js';
/* Travel extension for the exported D0 React workspace. Coordinates are approximate
   public landmarks. Uncertain activities and transfers have no point geometry. */
const travelKey = 'aegis.uk.d0.v2';

const branches=[...travelBranches,marriageMission];
function marriageTasks(afterId){
 return ['annulment','divorce'].map((path,i)=>({
  id:afterId+i+1,key:'id-marriage-'+path,title:'Assess the '+path+' path',mission:marriageMission,
  country:'Indonesia',city:'Indonesia',point:null,place:-1,deps:[],state:'Queued',choice:'Candidate',
  criterion:'Record the outcome of an independent review of the '+path+' option. Feasibility is unassessed.'
 }));
}
function withCountryScenario(saved){
 if(saved.projectsVersion===2||!Array.isArray(saved.tasks))return saved;
 if(saved.projectsVersion===1){
  const start=Math.max(0,...saved.tasks.map(t=>t.id));
  const added=researchTasks(start).filter(t=>t.mission==='US employer sponsorship'&&!saved.tasks.some(old=>old.key===t.key));
  return {...saved,tasks:[...saved.tasks,...added]};
 }
 const tasks=[...saved.tasks];
 if(!saved.countryScenario)tasks.push(...marriageTasks(Math.max(0,...tasks.map(t=>t.id))));
 tasks.push(...researchTasks(Math.max(0,...tasks.map(t=>t.id))));
 return {...saved,tasks};
}
function readReplay() {
  try {
    const saved=JSON.parse(localStorage.getItem(travelKey));
    if(saved)return withCountryScenario(saved);
    const legacy=JSON.parse(localStorage.getItem('aegis.uk.exploration.v1'));
    if(!legacy)return {};
    const tasks=travelTasks.map(task=>({...task,
      state:legacy.done?.[task.key]===undefined?task.state:legacy.done[task.key]?'Done':'Queued',
      choice:legacy.choices?.[task.key]??task.choice
    }));
    const selected=tasks.find(task=>task.key===legacy.id);
    return {tasks,branch:selected?.mission,selected:selected?.id,departure:legacy.departure,
      view:{'Task Manager':'Task board','Geo Map':'Geospatial','Dependency Graph':'Sequence'}[legacy.view]};
  }
  catch { return {}; }
}
const travelPoints = {
 '1-2':null,'1-3':[-3.83,53.28],'1-4':[-3.8,53.09],'1-5':[-3.17,52.97],
 '3-1':[-0.1608,51.5135],'3-5':[-0.123,51.512],
 ...Object.fromEntries(photoLandmarks.map(t=>[t.key,t.point]))
};
const itineraryTasks = records.map((r,index)=>({
 id:index+1, key:r.id,title:r.name,mission:branches[r.branch],city:r.id==='0-0'||r.id==='5-2'?'US':'UK',
 place:-1, point:travelPoints[r.id],criterion:r.evidence,window:r.window,kind:r.kind,
 state:r.kind==='reported'?'Done':'Queued',deps:r.id==='0-2'?[2]:r.id==='5-2'?[index]:[],
 choice:['candidate','alternative'].includes(r.kind)?'Candidate':'Included'
}));
const travelTasks=[...itineraryTasks,...marriageTasks(itineraryTasks.length),...researchTasks(itineraryTasks.length+2)];
function travelControls(jsx, task, tasks, update, departure, setDeparture) {
 const el=(type,props,...children)=>jsx(type,{...props,children:children.length===0?undefined:children.length===1?children[0]:children});
 const [h,m]=departure.split(':').map(Number);
 const photo=task.mission===branches[4];
 const fields=[['Historical evidence',task.criterion],['Time window',task.key==='4-0'?departure+' GMT':task.mission===branches[4]?'14 Nov · GMT':task.window||'Unknown'],
 ['Choice',task.kind==='pinned'?'Pinned':task.choice||'Included'],
 ['Execution',task.state==='Done'?'Recorded complete':'Unconfirmed']];
 const setChoice=()=>{
  const next=task.choice==='Included'?'Dropped':'Included';
  update(tasks.map(t=>t.id===task.id?{...t,choice:next}:
   next==='Included'&&t.kind==='alternative'&&task.kind==='alternative'?{...t,choice:'Candidate'}:t));
 };
 return el('section',{className:'travelDetail'},
  photo&&el('div',{className:'photoWindow'},el('small',{},'14 NOV · PHOTO DAY'),
  el('h3',{},(1020-h*60-m)+' minutes available'),
  el('label',{},'Depart · GMT ',el('input',{type:'time',value:departure,max:'17:00',onChange:e=>{
   if(e.target.value && e.target.validity.valid)setDeparture(e.target.value);
  }})),el('p',{},'Return by 17:00 GMT. Travel and dwell durations unknown.')),
  el('dl',{},...fields.flatMap(([k,v])=>[jsx('dt',{children:k},k),jsx('dd',{children:v},k+'v')])),
  ['candidate','optional','alternative'].includes(task.kind)&&el('button',{onClick:setChoice},task.choice==='Included'?'Drop from plan':'Include in plan'));
}
function travelPosition(task,visible,depth){
 const photo=visible.every(t=>t.mission===branches[4]);
 if(photo && task.key){
  const stages=[[0,1],[1,1],[2,0],[3,1],[4,1],[5,1],[6,1]];
  const position=stages[Number(task.key.split('-')[1])];
  if(position)return {x:20+position[0]*248,y:20+position[1]*100};
 }
 return {x:20+depth(task)*258,y:22+visible.filter(t=>depth(t)===depth(task)).indexOf(task)*90};
}
function travelEdges(jsx,tasks,positions){
 if(!tasks.every(t=>t.mission===branches[4]))return [];
 return [[0,1],[1,2],[2,3],[1,3],[3,4],[4,5],[5,6]].flatMap(([a,b])=>{
  const source=tasks.find(t=>t.key==='4-'+a),target=tasks.find(t=>t.key==='4-'+b);
  if(!source||!target||source.choice==='Dropped'||target.choice==='Dropped')return [];
  const start=positions.get(source.id),end=positions.get(target.id);
  return jsx('path',{d:'M'+(start.x+198)+' '+(start.y+31)+' L'+end.x+' '+(end.y+31),stroke:'#bda778',strokeDasharray:'5 4',fill:'none'},a+'-'+b);
 });
}



export {branches,readReplay,travelKey,travelTasks,travelControls,travelPosition,travelEdges};



