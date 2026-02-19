import React from "react";
interface Props { icon:string; value:string|number; label:string; accent:string; delay?:number; }
export const StatBubble: React.FC<Props> = ({ icon, value, label, accent, delay=0 }) => (
  <div style={{background:'rgba(255,255,255,0.04)',borderRadius:'1.5rem',padding:'20px 18px',position:'relative',overflow:'hidden',border:'1px solid rgba(255,255,255,0.07)',animation:`popIn 0.5s cubic-bezier(0.22,1,0.36,1) ${delay}s both`,transition:'all 0.25s cubic-bezier(0.22,1,0.36,1)'}}>
    <div style={{position:'absolute',top:-20,right:-20,width:70,height:70,borderRadius:'50%',background:accent,opacity:0.12,filter:'blur(18px)'}}/>
    <div style={{position:'absolute',bottom:0,left:0,right:0,height:2,background:`linear-gradient(90deg,transparent,${accent}55,transparent)`,borderRadius:999}}/>
    <div style={{fontSize:'1.4rem',marginBottom:6}}>{icon}</div>
    <div style={{fontFamily:'Fredoka One',fontSize:'1.9rem',color:'#f1f5f9',letterSpacing:'0.01em',lineHeight:1}}>{value}</div>
    <div style={{fontFamily:'Nunito',fontWeight:800,fontSize:'0.65rem',color:'var(--muted)',letterSpacing:'0.1em',textTransform:'uppercase',marginTop:6}}>{label}</div>
  </div>
);
