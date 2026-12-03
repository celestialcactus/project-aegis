type LinkedTask={id:number;title:string;mission:string}
const reports=[
 {task:1,time:'09:40',source:'District transport bulletin',title:'Transfer timetable enters review',impact:'Verify the service window before setting the departure buffer.',goal:'Complete the trip with reliable transfers.'},
 {task:6,time:'08:50',source:'Research desk',title:'Recognition guidance needs clarification',impact:'Request jurisdiction-specific review before revising the residence plan.',goal:'Establish durable shared residence and retain safe mobility.'},
 {task:2,time:'08:15',source:'Accessibility bulletin',title:'Alternative service lists step-free access',impact:'Check operating hours and accessibility for the planned travel window.',goal:'Maintain an accessible fallback for the trip.'},
 {task:5,time:'07:30',source:'Professional services digest',title:'Advice clinic opens a review slot',impact:'Check availability for a case-specific filing comparison. Eligibility remains unknown.',goal:'Identify a feasible route to shared residence.'}
]
export function NewsFeed({tasks,reviewed,toggle,inspect}:{tasks:LinkedTask[];reviewed:number[];toggle:(n:number)=>void;inspect:(n:number)=>void}){
 return <section className="newsDock" aria-label="Mission news"><div className="newsTitle"><h2>Mission news</h2><small>Synthetic bulletins · 03 Dec 2026 UTC</small></div><div className="newsItems">{reports.map(r=>{const t=tasks.find(v=>v.id===r.task);if(!t)return null;return <article key={r.task}><small>{r.time} · {r.source}</small><h3>{r.title}</h3><p>{r.impact}</p><div><b>{t.mission}</b> · {r.goal}</div><div className="newsActions"><button onClick={()=>inspect(t.id)}>{t.title}</button><button aria-pressed={reviewed.includes(t.id)} onClick={()=>toggle(t.id)}>{reviewed.includes(t.id)?'Reviewed':'Mark reviewed'}</button></div></article>})}</div></section>
}
