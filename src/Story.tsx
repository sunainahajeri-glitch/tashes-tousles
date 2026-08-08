import { useEffect, useRef, useState } from 'react';

const CDN = 'https://cdn.jsdelivr.net/gh/maulikoff-bit/tt-frames@main';
const MAX_ZOOM_MOBILE = 2.2;

const SECTIONS = [
  { id:'arrival', desktop:96, mobile:64, vh:300, focus:[0.62,0.63], bg:'#0B0C0E',
    titleAt:0.10, line:'An evening\nbegins', service:null, copy:null },
  { id:'wash', desktop:96, mobile:64, vh:300, focus:[0.62,0.47], bg:'#14100C',
    titleAt:0.15, line:'Everything else\ncan wait', service:'Hair Spa & Scalp Ritual',
    copy:'Warm water, slow hands. Twenty minutes before anything else begins.' },
  { id:'tousle', desktop:96, mobile:64, vh:300, focus:[0.48,0.43], bg:'#17120D',
    titleAt:0.55, line:'Cut for how\nyour hair falls', service:'Cut, Colour & Blowout',
    copy:'Shaped to your hair, not a picture of someone else\u2019s.' },
  { id:'tash', desktop:96, mobile:64, vh:300, focus:[0.42,0.62], bg:'#100C08',
    titleAt:0.55, line:'One blade.\nNo rush.', service:'Hot Towel Shave & Beard Sculpt',
    copy:'The oldest ritual in the room, and still the sharpest.' },
  { id:'fade', desktop:96, mobile:64, vh:300, focus:[0.63,0.44], bg:'#120E09',
    titleAt:0.55, line:'Until the line\ndisappears', service:'Skin Fade & Styling',
    copy:'Tight at the neck, soft at the crown. Blended till you can\u2019t find the join.' },
  { id:'glow', desktop:96, mobile:64, vh:300, focus:[0.44,0.58], bg:'#0A0E14',
    blurWindow:[0.45,0.70], titleAt:0.78, line:'Results,\nnot theatrics',
    service:'Advanced Facials',
    copy:'Clinical-grade treatment. You\u2019ll see it before anyone compliments it.' },
  { id:'reveal', desktop:73, mobile:49, vh:240, focus:[0.58,0.45], bg:'#0F0D0C',
    titleAt:0.60, line:'You walked in.\nSomeone else\nwalks out.', service:null, copy:null },
];

const TOTAL_VH = SECTIONS.reduce((a,s)=>a+s.vh,0);
const BOUNDS = (()=>{ let a=0; return SECTIONS.map(s=>{ const lo=a/TOTAL_VH; a+=s.vh; return [lo,a/TOTAL_VH]; }); })();
const clamp=(v: number,a: number,b: number)=>Math.max(a,Math.min(b,v));

export default function Story(){
  const wrapRef=useRef<HTMLDivElement>(null);
  const canvasRef=useRef<HTMLCanvasElement>(null);
  const cacheRef=useRef<Map<string, HTMLImageElement[]>>(new Map());
  const stRef=useRef({ sec:0, frame:-1, p:0, local:0 });
  const [fmt,setFmt]=useState<{folder: string; ext: string} | null>(null);
  const [ui,setUi]=useState({ sec:0, local:0 });

  const isMobile = typeof window!=='undefined' && window.innerWidth<768;
  const tier = isMobile?'mobile':'desktop';

  useEffect(()=>{
    let done=false;
    const finish=(ok: boolean)=>{ if(done) return; done=true;
      setFmt({ folder: ok?tier:`${tier}-webp`, ext: ok?'avif':'webp' }); };
    const i=new Image();
    i.onload=()=>finish(true);
    i.onerror=()=>finish(false);
    i.src='data:image/avif;base64,AAAAIGZ0eXBhdmlmAAAAAGF2aWZtaWYxbWlhZk1BMUIAAADybWV0YQAAAAAAAAAoaGRscgAAAAAAAAAAcGljdAAAAAAAAAAAAAAAAGxpYmF2aWYAAAAADnBpdG0AAAAAAAEAAAAeaWxvYwAAAABEAAABAAEAAAABAAABGgAAAB0AAAAoaWluZgAAAAAAAQAAABppbmZlAgAAAAABAABhdjAxQ29sb3IAAAAAamlwcnAAAABLaXBjbwAAABRpc3BlAAAAAAAAAAIAAAACAAAAEHBpeGkAAAAAAwgICAAAAAxhdjFDgQ0MAAAAABNjb2xybmNseAACAAIAAYAAAAAXaXBtYQAAAAAAAAABAAEEAQKDBAAAACVtZGF0EgAKCBgANogQEAwgMg8f8D///8WfhwB8+ErK42A=';
    const t=setTimeout(()=>finish(false),1500);
    return ()=>clearTimeout(t);
  },[tier]);

  const ensure=(idx: number,f: {folder: string; ext: string})=>{
    if(!f) return;
    const c=cacheRef.current;
    const want=new Set([idx,idx+1].filter(i=>i>=0&&i<SECTIONS.length).map(i=>SECTIONS[i].id));
    for(const [id,imgs] of Array.from(c.entries()) as [string, HTMLImageElement[]][]) if(!want.has(id)){
      imgs.forEach(im=>{ im.onload=null; im.onerror=null; im.removeAttribute('src'); });
      c.delete(id);
    }
    for(const i of [idx,idx+1]){
      if(i<0||i>=SECTIONS.length) continue;
      const s=SECTIONS[i]; if(c.has(s.id)) continue;
      const n=isMobile?s.mobile:s.desktop; const arr=new Array(n);
      for(let k=1;k<=n;k++){
        const im=new Image();
        im.decoding='async';
        im.onload=()=>{ stRef.current.frame=-1; };
        im.src=`${CDN}/${s.id}/${f.folder}/${String(k).padStart(4,'0')}.${f.ext}`;
        arr[k-1]=im;
      }
      c.set(s.id,arr);
    }
  };
  useEffect(()=>{ if(fmt) ensure(0,fmt); },[fmt]);

  useEffect(()=>{
    const on=()=>{
      const el=wrapRef.current; if(!el) return;
      const span=el.offsetHeight-window.innerHeight;
      stRef.current.p = span>0 ? clamp(-el.getBoundingClientRect().top/span,0,1) : 0;
    };
    on();
    window.addEventListener('scroll',on,{passive:true});
    window.addEventListener('resize',on);
    return()=>{window.removeEventListener('scroll',on);window.removeEventListener('resize',on);};
  },[]);

  useEffect(()=>{
    const cv=canvasRef.current; if(!cv||!fmt) return;
    const ctx=cv.getContext('2d',{alpha:false});
    if (!ctx) return;
    let raf=0;

    const size=()=>{
      const d=window.devicePixelRatio||1;
      const w=cv.clientWidth||window.innerWidth;
      const h=cv.clientHeight||window.innerHeight;
      if(cv.width!==Math.round(w*d)||cv.height!==Math.round(h*d)){
        cv.width=Math.round(w*d); cv.height=Math.round(h*d);
        ctx.setTransform(d,0,0,d,0,0);
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        stRef.current.frame=-1;
      }
      return [w,h];
    };

    const ro=new ResizeObserver(()=>size());
    ro.observe(cv);
    window.addEventListener('resize',size);

    const draw=()=>{
      raf=requestAnimationFrame(draw);
      const [cw,ch]=size();
      const p=stRef.current.p;

      let idx=BOUNDS.findIndex(([lo,hi])=>p>=lo&&p<hi);
      if(idx===-1) idx = p<=0?0:SECTIONS.length-1;
      const s=SECTIONS[idx]; const [lo,hi]=BOUNDS[idx];
      let local=clamp((p-lo)/(hi-lo),0,1);
      if(s.blurWindow){ const [a,b]=s.blurWindow, q=0.5;
        if(local>=a&&local<=b) local=a+(local-a)*q;
        else if(local>b) local=a+(b-a)*q+(local-b); }

      const n=isMobile?s.mobile:s.desktop;
      const f=clamp(Math.round(local*(n-1)),0,n-1);

      if(idx!==stRef.current.sec){ stRef.current.sec=idx; ensure(idx,fmt); }
      if(idx!==ui.sec || Math.abs(local-stRef.current.local)>0.005){
        stRef.current.local=local;
        setUi({sec:idx,local});
      }

      ctx.fillStyle=s.bg; ctx.fillRect(0,0,cw,ch);

      const imgs=cacheRef.current.get(s.id);
      const img=imgs&&imgs[f];
      if(img&&img.complete&&img.naturalWidth){
        stRef.current.frame=f;
        const ar=img.naturalWidth/img.naturalHeight;
        const fx=s.focus[0]+(s.focus[1]-s.focus[0])*local;
        const MAX=isMobile?MAX_ZOOM_MOBILE:Infinity;
        let dw,dh; const coverW=ch*ar;
        if(coverW<=cw){ dw=cw; dh=cw/ar; }
        else { const z=Math.min(coverW/cw,MAX); dw=cw*z; dh=dw/ar; }
        ctx.drawImage(img,(cw-dw)*fx,(ch-dh)*0.5,dw,dh);
      }
    };

    raf=requestAnimationFrame(draw);
    return()=>{ cancelAnimationFrame(raf); ro.disconnect(); window.removeEventListener('resize',size); };
  },[fmt,isMobile]);

  const s=SECTIONS[ui.sec], t=ui.local, at=s.titleAt??0.15;
  const inP=clamp((t-at)/0.12,0,1), outP=clamp((1-t)/0.06,0,1);
  const vis=inP*outP, rise=(1-inP)*28;
  const idxLabel=String(ui.sec+1).padStart(2,'0');

  return (
    <div ref={wrapRef} style={{height:`${TOTAL_VH}vh`,position:'relative',background:'#0A0908'}}>
      <div style={{position:'sticky',top:0,height:'100vh',width:'100%',overflow:'hidden'}}>
        <canvas ref={canvasRef} aria-hidden="true"
          style={{width:'100%',height:'100%',display:'block'}}/>

        <div style={{position:'absolute',inset:0,pointerEvents:'none',opacity:vis,
          background:'linear-gradient(to top, rgba(0,0,0,0.72) 0%, rgba(0,0,0,0.25) 26%, rgba(0,0,0,0) 46%)'}}/>

        <div style={{position:'absolute',left:'7vw',right:'7vw',bottom:'9vh',pointerEvents:'none',
          opacity:vis,transform:`translateY(${rise}px)`,willChange:'opacity, transform'}}>
          <div style={{display:'flex',alignItems:'center',gap:'0.9rem',marginBottom:'1rem'}}>
            <span style={{fontFamily:'Satoshi, system-ui, sans-serif',fontSize:'0.7rem',
              letterSpacing:'0.24em',color:'#C9873F'}}>{idxLabel}</span>
            <span style={{height:1,flex:'0 0 44px',background:'#C9873F',opacity:0.55}}/>
          </div>
          <h2 style={{fontFamily:'"Instrument Serif", serif',color:'#F4EFE8',fontWeight:400,
            fontSize:'clamp(2.4rem, 10vw, 6rem)',lineHeight:0.96,letterSpacing:'-0.02em',
            margin:0,whiteSpace:'pre-line'}}>{s.line}</h2>
          {s.service && <div style={{fontFamily:'Satoshi, system-ui, sans-serif',color:'#C9873F',
            fontSize:'clamp(0.68rem, 1.7vw, 0.8rem)',letterSpacing:'0.2em',
            textTransform:'uppercase',marginTop:'1.1rem'}}>{s.service}</div>}
          {s.copy && <p style={{fontFamily:'Satoshi, system-ui, sans-serif',color:'#F4EFE8',
            opacity:0.78,maxWidth:'32ch',margin:'0.7rem 0 0 0',lineHeight:1.5,
            fontSize:'clamp(0.9rem, 2.1vw, 1.05rem)'}}>{s.copy}</p>}
        </div>
      </div>
    </div>
  );
}
