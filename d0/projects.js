import {branches as itinerary} from './records.js'
export const UK='UK trip', reunion='Reunification', marriage='Marriage paths · Indonesia'
/** National scope is independent of the coordinates of individual tasks. */
/** @type {Record<string,string[]>} */
export const projectCountries = {
 [UK]:['UK'],
 [reunion]:['Indonesia','US','UK']
}
export const pathways={
 'US fiancé(e) · K-1':[marriage,'US fiancé(e) eligibility'],
 'US spouse':[marriage,'US spouse eligibility'],
 'US skilled-worker visa':['US employer sponsorship'],
 'UK relocation':['UK residence'],
 'Indonesia mobility':['Indonesia mobility research']
}
/** @type {Record<string,string[]>} */
export const projectMissions={
 [UK]:itinerary,
 [reunion]:[...new Set(Object.values(pathways).flat())]
}
export function researchTasks(afterId){
 const items=[
  ['fiance','Review K-1 eligibility','US fiancé(e) eligibility','US'],
  ['spouse','Review spouse route eligibility','US spouse eligibility','US'],
  ['residence','Assess UK residence options','UK residence','UK'],
  ['entry','Assess temporary entry options','Indonesia mobility research','Indonesia'],
  ['stay','Assess longer-term residence options','Indonesia mobility research','Indonesia'],
  ['sponsor','Identify potential research sponsors','US employer sponsorship','US'],
  ['worker','Review skilled-worker visa fit','US employer sponsorship','US']
 ]
 return items.map(([key,title,mission,country],i)=>({id:afterId+i+1,key:'research-'+key,title,mission,country,city:country,point:null,place:-1,deps:[],state:'Queued',choice:'Candidate',criterion:'Document the assessment and remaining questions.'}))
}

