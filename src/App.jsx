import React, { useEffect, useMemo, useRef, useState } from 'react'
import assets from './assets'
import './overrides.css'

const icon = (symbol) => ({ size = 18 }) => <span className="icon-glyph" style={{fontSize:size}} aria-hidden="true">{symbol}</span>
const Volume2 = icon('◖)))')
const VolumeX = icon('◖×))')
const Gift = icon('✦')
const Sparkles = icon('✧')
const ChevronLeft = icon('‹')
const ChevronRight = icon('›')
const Copy = icon('▣')
const Share2 = icon('↗')
const X = icon('×')
const ArrowRight = icon('→')

const safe = (v, max=240) => String(v ?? '').replace(/[<>`"'\\]/g, '').replace(/[\u0000-\u001f\u007f]/g, '').trim().slice(0,max)
const params = new URLSearchParams(window.location.search)
const themes = { crimson: 'Crimson Snow', pine: 'Midnight Pine', midnight: 'Starry Blue' }
const defaults = { from: safe(params.get('from')) || 'Jasper', to: safe(params.get('to')), rel: safe(params.get('rel')), msg: safe(params.get('msg'),500), theme: themes[params.get('theme')] ? params.get('theme') : 'crimson', lang: ['en','sw','fr'].includes(params.get('lang')) ? params.get('lang') : 'en' }
const productionOrigin = 'https://love-parcel-two.vercel.app'
const copy = {
 en: { special:'You Are Special', loved:'You Are Loved', cherished:'You Are Cherished', enough:'You Are Enough', merry:'Merry Christmas', final:'Out of everyone in the room, {name}, your presence brings warmth and light.', c2:'Even on the quiet days, you are deeply loved and genuinely appreciated.', c3:'The moments, laughs, and memories with you are things to keep close.', c4:'You’ve carried a lot this year—pause and let yourself receive some warmth.', default:'May your Christmas be filled with little moments that make your heart feel at home.', presets:['Wishing you a season full of peace, laughter, and beautiful surprises.','You make the world brighter. May that light find its way back to you.','Here’s to warm memories, fresh beginnings, and all the good ahead.'] },
 sw: { special:'Wewe ni wa Pekee', loved:'Unapendwa', cherished:'Unathaminiwa', enough:'Unatosha', merry:'Krismasi Njema', final:'Katika kila mtu, {name}, uwepo wako huleta furaha na mwanga.', c2:'Hata siku za utulivu, unapendwa na kuthaminiwa sana.', c3:'Kumbukumbu na vicheko tunavyoshiriki ni hazina ya moyo.', c4:'Umevumilia mengi mwaka huu—pumzika na upokee upendo.', default:'Krismasi yako ijazwe na furaha, amani na nyakati nzuri.', presets:['Nakutakia msimu wenye amani, vicheko na mshangao mzuri.','Unaifanya dunia ing’ae. Mwanga huo urudi kwako.','Kwa kumbukumbu nzuri, mwanzo mpya na mema yajayo.'] },
 fr: { special:'Tu es unique', loved:'Tu es aimé·e', cherished:'Tu es précieux·se', enough:'Tu es suffisant·e', merry:'Joyeux Noël', final:'Parmi tout le monde, {name}, ta présence apporte chaleur et lumière.', c2:'Même dans les jours calmes, tu es profondément aimé·e et apprécié·e.', c3:'Les instants, les rires et les souvenirs avec toi sont précieux.', c4:'Tu as beaucoup porté cette année—reçois un peu de douceur.', default:'Que ton Noël soit rempli de paix, de joie et de belles surprises.', presets:['Je te souhaite une saison pleine de paix, de rires et de surprises.','Tu illumines le monde. Que cette lumière te revienne.','Aux beaux souvenirs, aux nouveaux départs et au meilleur à venir.'] }
}
function makeUrl(data) {
 const origin = ['localhost','127.0.0.1','0.0.0.0'].includes(window.location.hostname) ? productionOrigin : window.location.origin
 const u = new URL(window.location.pathname || '/', origin); u.search = ''
 Object.entries(data).forEach(([k,v]) => { if (v) u.searchParams.set(k, safe(v,500)) })
 return u.toString()
}
function SnowCanvas() {
 const ref = useRef(null)
 useEffect(() => {
  const canvas=ref.current, ctx=canvas.getContext('2d'); let w,h,flakes=[],raf
  const resize=()=>{w=canvas.width=window.innerWidth*devicePixelRatio;h=canvas.height=window.innerHeight*devicePixelRatio;canvas.style.width='100%';canvas.style.height='100%';flakes=Array.from({length:65},()=>({x:Math.random()*w,y:Math.random()*h,r:(Math.random()*2+1)*devicePixelRatio,s:Math.random()*0.7+0.25,a:Math.random()*0.55+0.18}))}
  const draw=()=>{ctx.clearRect(0,0,w,h);flakes.forEach(f=>{ctx.beginPath();ctx.fillStyle=`rgba(255,250,239,${f.a})`;ctx.arc(f.x,f.y,f.r,0,Math.PI*2);ctx.fill();f.y+=f.s*devicePixelRatio;f.x+=Math.sin(f.y*.003)*.25*devicePixelRatio;if(f.y>h+8)f.y=-8;if(f.x>w)f.x=0}) ;raf=requestAnimationFrame(draw)}
  resize();draw();window.addEventListener('resize',resize);return()=>{cancelAnimationFrame(raf);window.removeEventListener('resize',resize)}
 },[])
 return <canvas ref={ref} className="snow-canvas" aria-hidden="true"/>
}
function AudioToggle({muted,setMuted}) { return <button className="audio-toggle" onClick={()=>setMuted(!muted)} aria-label={muted?'Unmute':'Mute'}>{muted?<VolumeX size={18}/>:<Volume2 size={18}/>}<span>{muted?'Sound off':'Sound on'}</span></button> }
function chime(muted) {
 if(muted) return
 try { const C=window.AudioContext||window.webkitAudioContext, c=new C(); [659,784,988].forEach((f,i)=>{const o=c.createOscillator(),g=c.createGain();o.type='sine';o.frequency.value=f;g.gain.setValueAtTime(.0001,c.currentTime+i*.13);g.gain.exponentialRampToValueAtTime(.075,c.currentTime+i*.13+.03);g.gain.exponentialRampToValueAtTime(.0001,c.currentTime+i*.13+.55);o.connect(g);g.connect(c.destination);o.start(c.currentTime+i*.13);o.stop(c.currentTime+i*.13+.6)});setTimeout(()=>c.close(),1800) } catch {}
}
function LoadingScreen({onDone}) {
 const [canSkip,setCanSkip]=useState(false)
 useEffect(()=>{const finish=setTimeout(onDone,4000);const skip=setTimeout(()=>setCanSkip(true),1000);return()=>{clearTimeout(finish);clearTimeout(skip)}},[onDone])
 return <main className="screen loading-screen"><SnowCanvas/><div className="loading-content"><div className="loading-logo-wrap"><img className="artemis-logo" src={assets.artemisLogo} alt="Artemis Technologies"/></div><div className="cane-track" aria-label="Christmas loading progress"><div className="cane-fill"/></div><p className="loading-label">Christmas loading...</p><p className="creator">Created by Jasper <i>•</i> Artemis Technologies</p></div>{canSkip&&<button className="skip-loading" onClick={onDone}>Tap to skip</button>}</main>
}
function UnlockGate({from,initialName='',initialRel='',onUnlock}) {
 const [name,setName]=useState(initialName),[rel,setRel]=useState(initialRel),[customRel,setCustomRel]=useState(''),[error,setError]=useState('')
 const relations=['Friend','Bestie','Partner','Family','Teammate','Colleague','Other']
 const chosenRelationship=rel==='Other'?safe(customRel,60):rel
 return <main className="screen night-screen"><SnowCanvas/><div className="glass-card unlock-card"><div className="eyebrow"><Sparkles size={15}/> SANTA SPECIAL DELIVERY</div><div className="mini-stamp"><Gift size={17}/> Surprise waiting for you!</div><h1>Unlock Your<br/><em>Christmas Surprise</em></h1><p className="muted">Enter your details to open what <b>{from}</b> sent you.</p><label>Your Name</label><input value={name} onChange={e=>setName(safe(e.target.value,60))} placeholder="e.g. Plamedie" autoComplete="given-name"/><label>Relationship to sender</label><div className="chips">{relations.map(r=><button type="button" key={r} className={rel===r?'chip active':'chip'} onClick={()=>{setRel(r);setError('')}}>{r}</button>)}</div>{rel==='Other'&&<input className="custom-relationship" value={customRel} onChange={e=>setCustomRel(safe(e.target.value,60))} placeholder="Write your relationship" autoFocus/>}{error&&<p className="error">{error}</p>}<button className="primary full unlock-cta" onClick={()=>{if(!name.trim()||!chosenRelationship){setError('Please add your name and choose a relationship.');return}onUnlock(name.trim(),chosenRelationship)}}><Gift size={18}/> Unlock My Surprise <ArrowRight size={18}/></button><p className="fineprint">♥ &nbsp;A parcel of warmth, wrapped just for you.&nbsp; ♥</p></div><div className="bottom-credit">LOVEParcel <span>✦</span> CHRISTMAS EDITION</div></main>
}
function ParcelReveal({name,rel,from,lang,theme,onOpen}) {
 const [details,setDetails]=useState(false)
 return <main className="screen parcel-screen"><SnowCanvas/><div className="parcel-top"><span>✦ LoveParcel</span><span>Offers › Special delivery</span></div><section className="parcel-card"><div className="gift-art"><div className="gift-halo"/><img src={assets.giftParcel} alt="A wrapped Christmas parcel"/><span className="gift-spark s1">✦</span><span className="gift-spark s2">✧</span></div><span className="tag">Special delivery</span><h1>Your Santa surprise<br/>arrived</h1><p className="parcel-sub">Open your seasonal parcel and see what’s inside.</p><div className="delivery-meta"><b>Delivered today</b><span>Festive parcel · Reveal when ready</span></div><button className="primary full" onClick={onOpen}>Open my parcel <ArrowRight size={16}/></button><button className="text-button" onClick={()=>setDetails(true)}>See delivery details</button></section>{details&&<div className="modal-backdrop" onClick={()=>setDetails(false)}><div className="detail-sheet" onClick={e=>e.stopPropagation()}><button className="close" onClick={()=>setDetails(false)}><X/></button><span className="eyebrow">PARCEL DETAILS</span><h2>Your delivery note</h2>{[['Sender',from],['Recipient',name],['Relationship',rel],['Language',{en:'English',sw:'Swahili',fr:'French'}[lang]],['Theme',themes[theme]]].map(([k,v])=><div className="detail-row" key={k}><span>{k}</span><b>{v}</b></div>)}</div></div>}<div className="bottom-credit dark">A SPECIAL DELIVERY FROM {from.toUpperCase()}</div></main>
}
function TreeLightsStage({muted,setMuted,onLight}) {
 const [lit,setLit]=useState(false)
 const musicRef=useRef({ctx:null,timer:null,active:false})
 const stopMusic=React.useCallback(()=>{const music=musicRef.current;if(music.timer){clearInterval(music.timer);music.timer=null}if(music.ctx){music.ctx.close().catch(()=>{});music.ctx=null}music.active=false},[])
 const startMusic=React.useCallback(()=>{const music=musicRef.current;if(music.active)return;try{const AudioContext=window.AudioContext||window.webkitAudioContext;if(!AudioContext)return;const ctx=new AudioContext();music.ctx=ctx;music.active=true;const notes=[392,523.25,523.25,587.33,523.25,493.88,440,440,587.33,659.25,587.33,523.25,493.88,392,392,659.25,698.46,659.25,587.33,523.25,440,392,392,440,587.33,493.88,523.25];let step=0;const playNote=()=>{if(!music.ctx)return;const osc=ctx.createOscillator(),gain=ctx.createGain();osc.type='sine';osc.frequency.value=notes[step%notes.length];gain.gain.setValueAtTime(.0001,ctx.currentTime);gain.gain.exponentialRampToValueAtTime(.045,ctx.currentTime+.035);gain.gain.exponentialRampToValueAtTime(.0001,ctx.currentTime+.3);osc.connect(gain);gain.connect(ctx.destination);osc.start();osc.stop(ctx.currentTime+.34);step++};playNote();music.timer=setInterval(playNote,360)}catch{stopMusic()}},[stopMusic])
 useEffect(()=>{if(lit&&!muted)startMusic();else stopMusic();return stopMusic},[lit,muted,startMusic,stopMusic])
 useEffect(()=>stopMusic,[stopMusic])
 const toggleLights=()=>{setLit(current=>{const next=!current;if(next){setMuted(false);chime(false)}return next})}
 return <main className={`screen tree-screen ${lit?'tree-lit':''}`}><SnowCanvas/><AudioToggle muted={muted} setMuted={setMuted}/><div className="string-lights">{Array.from({length:11},(_,i)=><i key={i} style={{'--i':i}}/>)}</div><div className="tree-heading"><span>THE MAGIC IS YOURS</span><h1>A little light<br/><em>goes a long way.</em></h1></div><div className="tree-scene"><div className="tree-glow"/><img className="tree-art" src={assets.treeStage} alt="Decorated Christmas tree"/><div className="tree-gifts">🎁　🎁</div></div><div className="tree-bottom"><p>{lit?'Look how you make the season glow.':'Ready to make a little magic?'}</p><div className="tree-actions"><button type="button" role="switch" aria-checked={lit} aria-label={lit?'Turn Christmas lights off':'Turn Christmas lights on'} className={`light-switch ${lit?'is-on':''}`} onClick={toggleLights}><span className="switch-icon">{lit?'●':'○'}</span><span>{lit?'ON':'OFF'}</span><span className="switch-knob"/></button>{lit&&<button className="stage-continue" onClick={onLight}>Continue to your affirmations <ArrowRight size={15}/></button>}</div></div></main>
}
function AffirmationDeck({name,from,rel,msg,lang,onCreate}) {
 const [index,setIndex]=useState(0),[touchX,setTouchX]=useState(null)
 const c=copy[lang]||copy.en
 const cards=[{title:c.special,body:c.final.replace('{name}',name),icon:'✧',image:assets.giftParcel,alt:'A wrapped Christmas parcel'},{title:c.loved,body:c.c2,icon:'♡',image:assets.treeStage,alt:'A decorated Christmas tree'},{title:c.cherished,body:c.c3,icon:'❀',image:assets.giftParcel,alt:'A festive Christmas gift'},{title:c.enough,body:c.c4,icon:'✦',image:assets.treeStage,alt:'Christmas tree lights'},{title:c.merry,body:msg||c.default,icon:'🎄',image:assets.treeStage,alt:'A glowing Christmas tree',signature:`— From ${from}${rel?` (${rel})`:''}`}]
 return <main className="screen deck-screen"><SnowCanvas/><div className="deck-top"><span className="brand-small">✦ LOVEParcel</span><span className="edition">A GIFT OF GOOD THINGS</span></div><div className="deck-intro"><span className="eyebrow">SWEET AFFIRMATION CARD &amp; VIRAL CREATOR</span></div><section className="affirmation-wrap" onTouchStart={e=>setTouchX(e.touches[0].clientX)} onTouchEnd={e=>{if(touchX!==null){const d=e.changedTouches[0].clientX-touchX;if(Math.abs(d)>45)setIndex(i=>Math.max(0,Math.min(4,i+(d<0?1:-1))))}setTouchX(null)}}><article className="affirmation-card" key={index}><div className="card-corner tl">✧</div><div className="card-image-wrap"><img src={cards[index].image} alt={cards[index].alt}/></div><div className="card-icon">{cards[index].icon}</div><span className="card-count">Card {index+1} of 5</span><h2>{cards[index].title}</h2><div className="gold-rule"><i/></div><p>{cards[index].body}</p>{cards[index].signature&&<span className="signature">{cards[index].signature}</span>}<div className="card-flower">✳</div><div className="card-corner br">✧</div></article></section><div className="deck-controls"><button onClick={()=>setIndex(i=>Math.max(0,i-1))} disabled={index===0} aria-label="Previous card"><ChevronLeft/></button><div className="dots">{cards.map((_,i)=><button key={i} onClick={()=>setIndex(i)} className={index===i?'dot active':'dot'} aria-label={`Card ${i+1}`}/>)}</div><button onClick={()=>setIndex(i=>Math.min(4,i+1))} disabled={index===4} aria-label="Next card"><ChevronRight/></button></div><div className="viral-actions"><button className="primary" onClick={onCreate}><Gift size={17}/> Create Your Own Wish</button></div><footer>LoveParcel <span>✦</span> Created by Jasper · Artemis Technologies</footer></main>
}
function CreateWishModal({onClose,initial}) {
 const [from,setFrom]=useState(''),[to,setTo]=useState(''),[msg,setMsg]=useState(''),[lang,setLang]=useState(initial.lang),[theme,setTheme]=useState(initial.theme),[copied,setCopied]=useState(false),[error,setError]=useState('')
 const c=copy[lang], url=useMemo(()=>makeUrl({from:from||'Jasper',to,rel:'Friend',msg,theme,lang}),[from,to,msg,theme,lang])
 const copyLink=async()=>{try{await navigator.clipboard.writeText(url);setCopied(true);setTimeout(()=>setCopied(false),1800)}catch{setError('Copy is unavailable in this browser. Select the link to copy it.')}}
 const whatsapp=()=>window.open(`https://wa.me/?text=${encodeURIComponent(`I made a Christmas wish just for you 🎄✨ ${url}`)}`,'_blank','noopener,noreferrer')
 return <div className="modal-backdrop" onClick={onClose}><section className="create-modal" onClick={e=>e.stopPropagation()}><button className="close" onClick={onClose}><X/></button><span className="eyebrow">PASS THE WARMTH FORWARD</span><h2>Create your own wish</h2><p className="muted">Make a little parcel of joy for someone you love.</p><label>Your name *</label><input value={from} onChange={e=>setFrom(safe(e.target.value,60))} placeholder="Your name"/><label>Recipient's name <small>optional</small></label><input value={to} onChange={e=>setTo(safe(e.target.value,60))} placeholder="Who is it for?"/><label>Your final message</label><textarea value={msg} onChange={e=>setMsg(safe(e.target.value,500))} placeholder={c.default} rows="3"/><div className="presets">{c.presets.map((p,i)=><button key={i} onClick={()=>setMsg(p)}>{`Idea ${i+1}`}</button>)}</div><div className="form-pair"><div><label>Language</label><div className="segmented">{[['en','EN'],['sw','SW'],['fr','FR']].map(([v,l])=><button key={v} className={lang===v?'selected':''} onClick={()=>setLang(v)}>{l}</button>)}</div></div><div><label>Theme</label><select value={theme} onChange={e=>setTheme(e.target.value)}><option value="crimson">Crimson Snow</option><option value="pine">Midnight Pine</option><option value="midnight">Starry Blue</option></select></div></div><label>YOUR SHAREABLE LINK</label><a className="url-box" href={url} target="_blank" rel="noreferrer">{url}</a><div className="modal-actions"><button className="primary" onClick={copyLink}><Copy size={16}/>{copied?'Copied!':'Copy Link'}</button><button className="whatsapp" disabled={!from.trim()} onClick={whatsapp}><Share2 size={16}/> WhatsApp</button></div>{error&&<p className="error">{error}</p>}<p className="fineprint">Your wish is carried in the link. No account or database needed.</p></section></div>
}
export default function App() {
 const [screen,setScreen]=useState(0),[recipient,setRecipient]=useState(defaults.to),[relationship,setRelationship]=useState(defaults.rel),[muted,setMuted]=useState(true),[modal,setModal]=useState(false)
 const finishLoading=React.useCallback(()=>setScreen(s=>s===0?1:s),[])
 useEffect(()=>{document.documentElement.dataset.theme=defaults.theme},[])
 return <div className={`app theme-${defaults.theme}`}>
 {screen===0&&<LoadingScreen onDone={finishLoading}/>}
 {screen===1&&<UnlockGate from={defaults.from} initialName={defaults.to} initialRel={defaults.rel} onUnlock={(n,r)=>{setRecipient(n);setRelationship(r);setScreen(2)}}/>}
 {screen===2&&<ParcelReveal name={recipient} rel={relationship} from={defaults.from} lang={defaults.lang} theme={defaults.theme} onOpen={()=>setScreen(3)}/>} 
 {screen===3&&<TreeLightsStage muted={muted} setMuted={setMuted} onLight={()=>setScreen(4)}/>}
 {screen===4&&<AffirmationDeck name={recipient} from={defaults.from} rel={relationship} msg={defaults.msg} lang={defaults.lang} onCreate={()=>setModal(true)}/>}
 {modal&&<CreateWishModal initial={defaults} onClose={()=>setModal(false)}/>}
 </div>
}
