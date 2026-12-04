import {useState} from 'react'
import {UK} from '../../projects.js'
import {allMissions,allPathways} from './missionScope'

export const workspaces=['Geospatial','Task board','Sequence','Project overview'] as const
export type Workspace=typeof workspaces[number]

export function useWorkspaceNavigation(saved:string|undefined, project:string,
  changeScope:(project:string,path:string,mission:string)=>void, dismissTransientUI:()=>void) {
  const [view,setView]=useState<Workspace>(()=>workspaces.find(name=>name===saved)||'Geospatial')
  function navigate(destination:Workspace) {
    setView(destination)
    dismissTransientUI()
  }
  function openProject(name:string) {
    if (name!==project) changeScope(name,allPathways,allMissions)
    navigate('Project overview')
  }
  function openOverviewItem(name:string) {
    if (project===UK) changeScope(project,allPathways,name)
    else changeScope(project,name,allMissions)
    navigate('Task board')
  }
  return {view,navigate,openProject,openOverviewItem}
}
