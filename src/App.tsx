import { useEffect, useRef, useState } from 'react';
import Story from './Story';

const CREST_URL = 'https://cdn.jsdelivr.net/gh/maulikoff-bit/tt-frames@main/crest.svg';
const WHATSAPP = 'https://wa.me/919624766646';
const PHONE = 'tel:+919624766646';
const INSTAGRAM = 'https://www.instagram.com/tashes_tousles_salon';

const C = { ink:'#0A0908', bone:'#F4EFE8', gold:'#C9A04E', copper:'#C9873F' };
const serif = '"Instrument Serif", serif';
const sans = 'Satoshi, system-ui, sans-serif';
const cinzel = 'Cinzel, serif';

const SERVICES = [
  ['Hair Spa & Scalp Ritual', 'Deep cleanse, steam, and a twenty-minute scalp massage.'],
  ['Cut, Colour & Blowout', 'Shaped to your hair. Global, balayage, or something nobody else here is wearing.'],
  ['Hot Towel Shave & Beard Sculpt', 'Single blade, hot towel, sharp lines.'],
  ['Skin Fade & Styling', 'Tight at the neck, soft at the crown, blended till the join disappears.'],
  ['Advanced Facials', 'Clinical-grade treatment. Visible results, no theatrics.'],
  ['Bridal & Occasion', 'One day, rehearsed twice. Trial always included.'],
];

// ---------- crest: fetch once, extract both paths ----------
function useCrest(){
  const [d,setD]=useState<{orn:string,mono:string}|null>(null);
  useEffect(()=>{
    let alive=true;
    fetch(CREST_URL).then(r=>r.text()).then(txt=>{
      if(!alive) return;
      const doc=new DOMParser().parseFromString(txt,'image/svg+xml');
      setD({
        orn: doc.querySelector('[data-slot="crest-ornament"]')?.getAttribute('d') || '',
        mono: doc.querySelector('[data-slot="crest-monogram"]')?.getAttribute('d') || '',
      });
    }).catch(()=>{});
    return ()=>{ alive=false; };
  },[]);
  return d;
}

function Crest({ d, size, color, maskR, monoOpacity=1, style }: any){
  if(!d) return <div style={{width:size,height:size,...style}}/>;
  const mid = maskR!==undefined ? `m${Math.round(maskR)}` : null;
  return (
    <svg viewBox="0 0 1000 1000" width={size} height={size}
      style={{color,display:'block',...style}} aria-hidden="true">
      {mid && <defs><mask id={mid}>
        <circle cx="500" cy="500" r={maskR} fill="#fff"/>
      </mask></defs>}
      <path d={d.orn} fill="currentColor" fillRule="evenodd"
        mask={mid?`url(#${mid})`:undefined}/>
      <path d={d.mono} fill="currentColor" fillRule="evenodd"
        style={{opacity:monoOpacity}}/>
    </svg>
  );
}

// ---------- nav ----------
function Nav({ d }: any){
  const [solid,setSolid]=useState(false);
  const [open,setOpen]=useState(false);
  useEffect(()=>{
    const on=()=>setSolid(window.scrollY>window.innerHeight*0.6);
    on(); window.addEventListener('scroll',on,{passive:true});
    return()=>window.removeEventListener('scroll',on);
  },[]);
  const go=(id: string)=>{ setOpen(false);
    document.getElementById(id)?.scrollIntoView({behavior:'smooth'}); };
  const link={background:'none',border:0,cursor:'pointer',font:`500 0.72rem ${sans}`,
    letterSpacing:'0.18em',textTransform:'uppercase' as const,color:C.bone,padding:'0.6rem 0'};

  return (
    <>
      <header style={{position:'fixed',top:0,left:0,right:0,zIndex:60,
        display:'flex',alignItems:'center',justifyContent:'space-between',
        padding:'0.9rem 5vw',
        background: solid?'rgba(10,9,8,0.86)':'transparent',
        backdropFilter: solid?'blur(10px)':'none',
        borderBottom: solid?'1px solid rgba(201,135,63,0.18)':'1px solid transparent',
        transition:'background .35s ease, border-color .35s ease'}}>
        <button onClick={()=>window.scrollTo({top:0,behavior:'smooth'})}
          aria-label="Tashes & Tousles — home"
          style={{background:'none',border:0,cursor:'pointer',display:'flex',
            alignItems:'center',gap:'0.6rem',padding:0}}>
          <Crest d={d} size={30} color={C.gold}/>
          <span style={{font:`400 0.7rem ${cinzel}`,letterSpacing:'0.16em',
            color:C.bone,fontVariant:'small-caps'}}>Tashes &amp; Tousles</span>
        </button>

        <nav style={{display:'none',gap:'2rem'}} className="tt-desktop-nav">
          <button style={link} onClick={()=>go('services')}>Services</button>
          <button style={link} onClick={()=>go('about')}>About</button>
          <button style={link} onClick={()=>go('book')}>Book</button>
        </nav>

        <button onClick={()=>setOpen(o=>!o)} aria-label="Menu"
          className="tt-burger"
          style={{background:'none',border:`1px solid ${C.copper}`,cursor:'pointer',
            padding:'0.45rem 0.75rem',color:C.gold,font:`500 0.68rem ${sans}`,
            letterSpacing:'0.16em',textTransform:'uppercase' as const}}>
          {open?'Close':'Menu'}
        </button>
      </header>

      {open && (
        <div style={{position:'fixed',inset:0,zIndex:59,background:'rgba(10,9,8,0.97)',
          display:'flex',flexDirection:'column',alignItems:'center',
          justifyContent:'center',gap:'1.6rem'}}>
          {['services','about','book'].map(id=>(
            <button key={id} onClick={()=>go(id)}
              style={{...link,font:`400 2rem ${serif}`,letterSpacing:'-0.01em',
                textTransform:'none' as const}}>
              {id[0].toUpperCase()+id.slice(1)}
            </button>
          ))}
        </div>
      )}

      <style>{`
        @media (min-width: 768px){
          .tt-desktop-nav{ display:flex !important; }
          .tt-burger{ display:none !important; }
        }
      `}</style>
    </>
  );
}

// ---------- crest reveal ----------
function CrestReveal({ d }: any){
  const ref=useRef<HTMLDivElement>(null);
  const [p,setP]=useState(0);
  useEffect(()=>{
    const on=()=>{ const el=ref.current; if(!el) return;
      const span=el.offsetHeight-window.innerHeight;
      const v=span>0? -el.getBoundingClientRect().top/span : 0;
      setP(Math.max(0,Math.min(1,v))); };
    on(); window.addEventListener('scroll',on,{passive:true});
    return()=>window.removeEventListener('scroll',on);
  },[]);
  const cl=(v: number,a: number,b: number)=>Math.max(0,Math.min(1,(v-a)/(b-a)));
  const maskR = cl(p,0.15,0.60)*760;
  const mono = cl(p,0.55,0.75);
  const word = cl(p,0.75,1);

  return (
    <section ref={ref} style={{height:'200vh',position:'relative',background:C.ink}}>
      <div style={{position:'sticky',top:0,height:'100vh',display:'flex',
        flexDirection:'column',alignItems:'center',justifyContent:'center',gap:'2rem'}}>
        <Crest d={d} size="min(58vmin, 520px)" color={C.gold}
          maskR={maskR} monoOpacity={mono}/>
        <div style={{font:`400 clamp(0.8rem,2.4vw,1.1rem) ${cinzel}`,
          letterSpacing:'0.18em',color:C.bone,fontVariant:'small-caps',
          opacity:word}}>Tashes &amp; Tousles</div>
      </div>
    </section>
  );
}

// ---------- services ----------
function Services(){
  return (
    <section id="services" style={{background:C.ink,padding:'14vh 7vw'}}>
      <div style={{font:`500 0.7rem ${sans}`,letterSpacing:'0.24em',
        textTransform:'uppercase',color:C.copper,marginBottom:'1.4rem'}}>Services</div>
      <h2 style={{font:`400 clamp(2.2rem,7vw,4rem) ${serif}`,color:C.bone,
        letterSpacing:'-0.02em',lineHeight:1,margin:'0 0 3.5rem 0'}}>
        Everything, done properly
      </h2>
      <div>
        {SERVICES.map(([name,desc],i)=>(
          <div key={name} style={{padding:'1.8rem 0',
            borderTop:`1px solid rgba(201,135,63,0.22)`,
            borderBottom: i===SERVICES.length-1?`1px solid rgba(201,135,63,0.22)`:'none'}}>
            <div style={{font:`400 clamp(1.2rem,3.4vw,1.7rem) ${serif}`,
              color:C.bone,marginBottom:'0.4rem'}}>{name}</div>
            <div style={{font:`400 0.95rem ${sans}`,color:C.bone,opacity:0.66,
              lineHeight:1.55,maxWidth:'46ch'}}>{desc}</div>
          </div>
        ))}
      </div>
      <p style={{font:`400 0.85rem ${sans}`,color:C.bone,opacity:0.5,
        marginTop:'2rem'}}>
        Pricing varies by hair length and product range. Message us for a quote.
      </p>
    </section>
  );
}

// ---------- about ----------
function About(){
  return (
    <section id="about" style={{background:'#0D0B0A',padding:'14vh 7vw'}}>
      <div style={{font:`500 0.7rem ${sans}`,letterSpacing:'0.24em',
        textTransform:'uppercase',color:C.copper,marginBottom:'1.4rem'}}>About</div>
      <h2 style={{font:`400 clamp(2rem,6vw,3.4rem) ${serif}`,color:C.bone,
        letterSpacing:'-0.02em',lineHeight:1.05,margin:'0 0 1.8rem 0',maxWidth:'18ch'}}>
        Two halves. One standard.
      </h2>
      <p style={{font:`400 clamp(0.95rem,2.2vw,1.1rem) ${sans}`,color:C.bone,
        opacity:0.74,lineHeight:1.65,maxWidth:'54ch'}}>
        Tashes &amp; Tousles is a unisex salon in Ahmedabad. The barber chair and the
        styling chair sit in the same room, held to the same standard — unhurried,
        precise, and finished properly. No rushed appointments, no upselling,
        no compromise on either side.
      </p>
    </section>
  );
}

// ---------- book ----------
function Book(){
  const btn={display:'block',textAlign:'center' as const,padding:'1.1rem 1.6rem',
    font:`500 0.78rem ${sans}`,letterSpacing:'0.18em',textTransform:'uppercase' as const,
    textDecoration:'none',border:`1px solid ${C.gold}`,borderRadius:2};
  return (
    <section id="book" style={{background:C.ink,padding:'16vh 7vw 12vh'}}>
      <h2 style={{font:`400 clamp(3rem,13vw,8rem) ${serif}`,color:C.bone,
        letterSpacing:'-0.03em',lineHeight:0.9,margin:'0 0 2.5rem 0'}}>
        Book your chair
      </h2>
      <div style={{font:`400 0.9rem ${sans}`,color:C.bone,opacity:0.6,
        marginBottom:'1.6rem'}}>
        <span style={{color:C.gold}}>★ 4.5</span> · 623 Google reviews
      </div>
      <div style={{display:'grid',gap:'0.9rem',maxWidth:420,marginBottom:'4rem'}}>
        <a href={WHATSAPP} target="_blank" rel="noreferrer"
          style={{...btn,background:C.gold,color:C.ink}}>WhatsApp us</a>
        <a href={PHONE} style={{...btn,color:C.gold}}>Call the salon</a>
      </div>
      <div style={{display:'grid',gap:'2.2rem',gridTemplateColumns:'repeat(auto-fit,minmax(200px,1fr))',
        font:`400 0.95rem ${sans}`,color:C.bone,lineHeight:1.7}}>
        <div>
          <div style={{color:C.copper,fontSize:'0.7rem',letterSpacing:'0.22em',
            textTransform:'uppercase',marginBottom:'0.7rem'}}>Where</div>
          <a href="https://maps.app.goo.gl/2EBYvzkmJsSH3CGQ8" target="_blank" rel="noreferrer"
            style={{opacity:0.78,color:C.bone,textDecoration:'none',display:'block'}}>
            A-101, Krishna Height<br/>
            Opp. Ganesh Genesis<br/>
            100ft. Jagatpur Road, Gota<br/>
            Ahmedabad 382470
          </a>
        </div>
        <div>
          <div style={{color:C.copper,fontSize:'0.7rem',letterSpacing:'0.22em',
            textTransform:'uppercase',marginBottom:'0.7rem'}}>Hours</div>
          <div style={{opacity:0.78}}>Every day<br/>10:30 – 21:00</div>
        </div>
        <div>
          <div style={{color:C.copper,fontSize:'0.7rem',letterSpacing:'0.22em',
            textTransform:'uppercase',marginBottom:'0.7rem'}}>Follow</div>
          <a href={INSTAGRAM} target="_blank" rel="noreferrer"
            style={{color:C.bone,opacity:0.78,textDecoration:'none'}}>Instagram</a>
        </div>
      </div>
    </section>
  );
}

// ---------- footer ----------
function Footer({ d }: any){
  return (
    <footer style={{background:'#080706',padding:'6vh 7vw',
      borderTop:'1px solid rgba(201,135,63,0.18)',textAlign:'center'}}>
      <button onClick={()=>window.scrollTo({top:0,behavior:'smooth'})}
        aria-label="Back to top"
        style={{background:'none',border:0,cursor:'pointer',display:'inline-flex',
          flexDirection:'column',alignItems:'center',gap:'0.8rem'}}>
        <Crest d={d} size={54} color={C.gold} style={{opacity:0.85}}/>
        <span style={{font:`400 0.68rem ${cinzel}`,letterSpacing:'0.18em',
          color:C.bone,opacity:0.7,fontVariant:'small-caps'}}>Tashes &amp; Tousles</span>
      </button>
      <div style={{font:`400 0.72rem ${sans}`,color:C.bone,opacity:0.38,
        marginTop:'2rem'}}>
        © {new Date().getFullYear()} Tashes &amp; Tousles, Ahmedabad
      </div>
    </footer>
  );
}

export default function App(){
  const d = useCrest();
  return (
    <div style={{background:C.ink}}>
      <Nav d={d}/>
      <div id="home"><Story/></div>
      <CrestReveal d={d}/>
      <Services/>
      <About/>
      <Book/>
      <Footer d={d}/>
    </div>
  );
}
