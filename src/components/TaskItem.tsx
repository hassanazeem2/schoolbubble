import React from "react";
import { Task } from "../types";
import { getTaskTypeIcon } from "../utils";
interface Props { task:Task; }
export const TaskItem: React.FC<Props> = ({ task }) => {
  const s={
    completed:{c:'#4ade80',bg:'rgba(74,222,128,0.07)',border:'rgba(74,222,128,0.18)',label:'Done',   dim:true},
    pending:  {c:'#fbbf24',bg:'rgba(251,191,36,0.07)', border:'rgba(251,191,36,0.18)', label:'Due',    dim:false},
    overdue:  {c:'#fb7185',bg:'rgba(251,113,133,0.08)',border:'rgba(251,113,133,0.22)',label:'Overdue',dim:false},
  }[task.status];
  return (
    <div style={{display:'flex',alignItems:'center',gap:10,padding:'10px 14px',borderRadius:'0.9rem',background:s.bg,border:`1px solid ${s.border}`,transition:'all 0.15s'}}>
      <span style={{fontSize:'1rem',flexShrink:0,opacity:0.7}}>{getTaskTypeIcon(task.type)}</span>
      <span style={{flex:1,fontFamily:'Nunito',fontWeight:700,fontSize:'0.82rem',color:s.dim?'var(--muted)':'#e8e8f0',textDecoration:s.dim?'line-through':'none'}}>{task.name}</span>
      {task.points&&<span style={{fontFamily:'Nunito',fontWeight:700,fontSize:'0.68rem',color:'var(--dim)',flexShrink:0}}>{task.status==='completed'&&task.pointsEarned!=null?`${task.pointsEarned}/${task.points}`:`${task.points}pts`}</span>}
      <span style={{fontFamily:'Nunito',fontWeight:700,fontSize:'0.68rem',color:'var(--muted)',flexShrink:0}}>{task.dueDate}</span>
      <span style={{fontFamily:'Nunito',fontWeight:800,fontSize:'0.65rem',padding:'2px 9px',borderRadius:999,background:`${s.c}12`,border:`1px solid ${s.c}25`,color:s.c,flexShrink:0}}>{s.label}</span>
    </div>
  );
};
