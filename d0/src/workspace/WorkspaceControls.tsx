import {pathways,projectMissions,reunion} from '../../projects.js'
import {allMissions,allPathways} from './missionScope'
import {workspaces,type Workspace} from './navigation'

export function WorkspaceNav({view,navigate}:{view:Workspace;navigate:(view:Workspace)=>void}) {
  const icons:Record<Workspace,string>={'Geospatial':'◎','Task board':'▦','Sequence':'⑂','Project overview':'▤'}
  return <nav aria-label="Workspaces">{workspaces.map(name=>
    <button key={name} aria-current={view===name?'page':undefined} onClick={()=>navigate(name)}>
      <i>{icons[name]}</i>{name}
    </button>
  )}</nav>
}

type Filters={view:Workspace;project:string;path:string;mission:string;groups:string[];
  onProject:(name:string)=>void;onPathway:(name:string)=>void;onMission:(name:string)=>void}

export function WorkspaceHeading({view,project,path,mission,groups,onProject,onPathway,onMission}:Filters) {
  const titles:Record<Workspace,string>={'Geospatial':'Geospatial atlas','Task board':'Task board','Sequence':'Task sequence','Project overview':project}
  return <div className="heading">
    <div><small>MISSION OPERATIONS　/　{view.toUpperCase()}</small><h1>{titles[view]}</h1></div>
    <label>Project <select aria-label="Project" value={project} onChange={e=>onProject(e.target.value)}>
      {Object.keys(projectMissions).map(name=><option key={name}>{name}</option>)}
    </select></label>
    {view!=='Project overview'&&project===reunion&&<label>Pathway <select aria-label="Pathway" value={path} onChange={e=>onPathway(e.target.value)}>
      {[allPathways,...Object.keys(pathways)].map(name=><option key={name}>{name}</option>)}
    </select></label>}
    {view!=='Project overview'&&<label>Mission <select aria-label="Mission" value={mission} onChange={e=>onMission(e.target.value)}>
      {[allMissions,...groups].map(name=><option key={name}>{name}</option>)}
    </select></label>}
  </div>
}
