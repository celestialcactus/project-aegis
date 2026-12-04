import {useState} from 'react'
import {pathways, projectMissions, reunion, UK} from '../../projects.js'
import {branches, travelTasks} from '../../travel.js'

export const allMissions = 'All missions'
export const allPathways = 'All pathways'
type Scope = {project:string; path:string; mission:string}
type SavedScope = {project?:string; path?:string; branch?:string; selected?:number}
type ScopedTask = {id:number; mission:string; key?:string}

function missionNames({project,path}:Scope):string[] {
  if (project===reunion && Object.hasOwn(pathways,path)) return pathways[path as keyof typeof pathways]
  return projectMissions[project] || projectMissions[UK]
}
function inScope<T extends ScopedTask>(tasks:T[],scope:Scope) {
  const groups=missionNames(scope)
  return tasks.filter(task=>groups.includes(task.mission) && (scope.mission===allMissions || task.mission===scope.mission))
}

export function useMissionScope<T extends ScopedTask>(tasks:T[],saved:SavedScope,onScopeChange:()=>void) {
  const [scope,setScope]=useState<Scope>(()=>({
    project:saved.project || (projectMissions[reunion].includes(saved.branch||'') ? reunion : UK),
    path:saved.path || allPathways,
    mission:saved.branch || branches[4]
  }))
  const [selectedId,selectId]=useState(()=>saved.selected || travelTasks.find(t=>t.key==='4-1')!.id)
  const projectGroups=projectMissions[scope.project] || projectMissions[UK]
  const projectTasks=tasks.filter(task=>projectGroups.includes(task.mission))
  const groups=missionNames(scope)
  const visible=inScope(projectTasks,scope)

  function changeScope(project:string,path:string,mission:string) {
    const next={project,path,mission}
    onScopeChange()
    setScope(next)
    selectId(inScope(tasks,next)[0]?.id || 0)
  }
  function revealTask(id:number) {
    const target=projectTasks.find(t=>t.id===id)
    if (target && !visible.some(t=>t.id===id)) {
      setScope({...scope,path:groups.includes(target.mission)?scope.path:allPathways,mission:target.mission})
    }
    selectId(id)
  }
  function selectCreatedTask(mission:string,id:number) {
    setScope({...scope,mission})
    selectId(id)
  }
  return { ...scope, selectedId,selectId,projectGroups,projectTasks,groups,visible,
    task:visible.find(t=>t.id===selectedId)||visible[0],changeScope,revealTask,selectCreatedTask,
    selectProject:(name:string)=>changeScope(name,allPathways,allMissions),
    selectPathway:(name:string)=>changeScope(scope.project,name,allMissions),
    selectMission:(name:string)=>changeScope(scope.project,scope.path,name) }
}

export function placesInScope<T extends {mission?:string;links:string[]}>(places:T[],mission:string,tasks:ScopedTask[]) {
  if (mission===allMissions) return places
  return places.filter(p=>p.mission===mission || tasks.some(t=>t.key && p.links.includes(t.key)))
}
export function eventsInScope<T extends {project:string;tasks:string[]}>(events:T[],project:string,tasks:ScopedTask[]) {
  return events.filter(e=>e.project===project && tasks.some(t=>t.key && e.tasks.includes(t.key)))
}
