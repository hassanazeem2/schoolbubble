import React from "react";
export const BlobBackground: React.FC = () => (
  <div style={{position:'fixed',inset:0,overflow:'hidden',pointerEvents:'none',zIndex:0}}>
    <div style={{position:'absolute',width:700,height:700,borderRadius:'50%',background:'radial-gradient(circle,rgba(109,40,217,0.10) 0%,transparent 70%)',top:-220,left:-180,filter:'blur(40px)',animation:'blobDrift 16s ease-in-out infinite'}}/>
    <div style={{position:'absolute',width:500,height:500,borderRadius:'50%',background:'radial-gradient(circle,rgba(219,39,119,0.08) 0%,transparent 70%)',top:'38%',right:-120,filter:'blur(50px)',animation:'blobDrift 20s ease-in-out infinite reverse'}}/>
    <div style={{position:'absolute',width:600,height:600,borderRadius:'50%',background:'radial-gradient(circle,rgba(2,132,199,0.07) 0%,transparent 70%)',bottom:-180,left:'25%',filter:'blur(60px)',animation:'blobDrift 18s ease-in-out infinite',animationDelay:'-6s'}}/>
  </div>
);
