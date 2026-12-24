import React,{useState,useEffect} from 'react'
import {createRoot} from 'react-dom/client'
import {api} from './api'
import './style.css'

const time=t=>new Date(t).toLocaleTimeString('fr-FR')
const number=n=>n.toLocaleString('fr-FR',{maximumFractionDigits:1})
function Brand(){return <strong className="brand"><i>⌂</i> SmartRoom</strong>}

function Login({enter,message}){
 const [error,setError]=useState(message)
 const [busy,setBusy]=useState(false)
 const [visible,toggle]=useState(false)
 async function login(e){
   e.preventDefault()
   if(busy)return
   setBusy(true);setError('')
   try{
     const result=await api('auth/login',null,Object.fromEntries(new FormData(e.currentTarget)),'POST')
     if(result.user?.role!=='ADMIN'||!result.token)throw Error('Un compte administrateur est nécessaire.')
     enter(result)
   }catch(err){setError(err.message);setBusy(false)}
 }
 return <main className="login">
 <section className="cover"><Brand/><div><small>ÉQUIPE 10B &nbsp; / &nbsp; PROJET IOT</small>
 <h1>La pièce<br/>connectée<span>.</span></h1></div>
 <img src="/room.svg" alt="Illustration d’une pièce avec une lampe connectée"/>
 <footer>ESP32 <b>·</b> MQTT <b>·</b> MongoDB</footer></section>
 <form onSubmit={login}><small>ESPACE ADMINISTRATEUR</small><h2>Connexion</h2>
 <p>Accède aux mesures et commande la LED de la pièce.</p>
 <label htmlFor="email">Adresse e-mail</label><input id="email" name="email" type="email" autoComplete="username" required placeholder="nom@exemple.com"/>
 <label htmlFor="pwd">Mot de passe</label><div className="password"><input id="pwd" name="password" type={visible?'text':'password'} autoComplete="current-password" required/><button type="button" onClick={()=>toggle(!visible)}>{visible?'Masquer':'Afficher'}</button></div>
 {error&&<p role="alert">{error}</p>}
 <button className="primary" disabled={busy}>{busy?'Connexion…':'Se connecter'} <span>→</span></button></form></main>
}

function Graph({rows}){
 const [field,select]=useState('temperature')
 const unit=field==='temperature'?'°C':'%'
 const data=rows.slice(0,30).reverse()
 const values=data.map(r=>r[field])
 const lo=Math.floor(Math.min(...values))-1,hi=Math.ceil(Math.max(...values))+1
 const points=values.map((v,i)=>[48+i*536/Math.max(1,values.length-1),15+(hi-v)*144/(hi-lo)])
 return <section className="panel chart"><div className="row"><h3>Évolution</h3>
 <select aria-label="Mesure du graphique" value={field} onChange={e=>select(e.target.value)}><option value="temperature">Température</option><option value="humidity">Humidité</option></select></div>
 <p>{data.length} mesures · de {time(data[0].timestamp)} à {time(data.at(-1).timestamp)}</p>
 <svg viewBox="0 0 600 180" role="img" aria-label={'Évolution en '+unit+' par ordre de réception'}>
 {[0,.5,1].map(f=><g key={f}><path d={'M48 '+(15+144*f)+'H590'} stroke="#dce4e0" strokeDasharray="4 4"/><text x="0" y={19+144*f} fontSize="12">{number(hi-f*(hi-lo))} {unit}</text></g>)}
 <polyline points={points.join(' ')} fill="none" stroke="#087867" strokeWidth="3" strokeLinejoin="round"/>
 {points.map(([x,y],i)=><circle key={i} cx={x} cy={y} r="3.5" fill="#087867"><title>{time(data[i].timestamp)} · {number(values[i])} {unit}</title></circle>)}</svg></section>
}

function Dashboard({session,exit}){
 const [rows,setRows]=useState(null),[error,setError]=useState(''),[pending,setPending]=useState(false),[notice,setNotice]=useState('')
 const [device,choose]=useState('')
 const {token}=session
 useEffect(()=>{
   let timer,alive=true
   async function refresh(){
     try{
       const {data}=await api('measurements',token)
       if(!alive)return
       setRows(data);setError('')
       choose(old=>old||data.find(r=>r.deviceId.startsWith('ESP32_'))?.deviceId||data[0]?.deviceId||'')
     }catch(err){
       if(!alive)return
       if([401,403].includes(err.status))return exit('Session expirée ou accès refusé. Reconnecte-toi.')
       setError(err.message)
     }finally{if(alive)timer=setTimeout(refresh,15000)}
   }
   refresh()
   return ()=>{alive=false;clearTimeout(timer)}
 },[token])
 async function led(action){
   setPending(true);setNotice('')
   try{
     await api('led/'+action,token,null,'POST')
     setNotice('Commande '+action.toUpperCase()+' transmise à MQTT à '+time(Date.now())+'.')
   }catch(err){
     if([401,403].includes(err.status))return exit('Session expirée ou accès refusé.')
     setNotice('Commande non confirmée. '+err.message)
   }finally{setPending(false)}
 }
 const devices=[...new Set((rows||[]).map(r=>r.deviceId))]
 const list=(rows||[]).filter(r=>r.deviceId===device)
 const last=list[0]
 return <><header><Brand/><div style={{display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 10}}><span style={{fontSize: 14, fontWeight: 600}}>MBOH DYLANE ET OKA KOFFI JACOB</span> <button onClick={()=>exit('')}>Déconnexion</button></div></header>
 <main className="dash"><div className="row"><div><small>SMARTROOM / 10B</small><h2>Tableau de bord</h2></div>
 {devices.length>0&&<select aria-label="Source des mesures" value={device} onChange={e=>choose(e.target.value)}>{[...new Set([device,...devices])].map(d=><option key={d}>{d}</option>)}</select>}</div>
 {error&&<p role="alert">{error} Nouvelle tentative automatique.</p>}
 {!last&&<p>{rows?'Aucune mesure pour cette source.':error?'':'Chargement des mesures…'}</p>}
 {last&&<p>{last.source==='simulated'?'Données simulées':'Données du capteur'} · {new Date(last.timestamp).toLocaleString('fr-FR')} · {Date.now()-Date.parse(last.timestamp)>60000?'Dernière mesure ancienne':'Actualisation toutes les 15 s'}</p>}
 <div className="grid">
 {last&&<><section className="panel warm"><h3>Température</h3><strong>{number(last.temperature)} °C</strong></section>
 <section className="panel cool"><h3>Humidité</h3><strong>{number(last.humidity)} %</strong></section></>}
 <section className="panel led"><h3>LED de la pièce · GPIO 2</h3><p>Commande commune au topic de la pièce. État physique non remonté.</p>
 <div className="actions">{['on','off'].map(a=><button key={a} disabled={pending} onClick={()=>led(a)}>{a==='on'?'Allumer':'Éteindre'}</button>)}</div>
 <p role="status">{pending?'Envoi…':notice}</p></section>
 {last&&<><Graph rows={list}/><section className="panel history"><h3>Dernières mesures</h3>
 <table><thead><tr><th>Heure</th><th>°C</th><th>%</th></tr></thead><tbody>{list.slice(0,6).map(r=><tr key={r._id}><td>{time(r.timestamp)}</td><td>{number(r.temperature)}</td><td>{number(r.humidity)}</td></tr>)}</tbody></table></section></>}
 </div></main></>
}
function App(){
 const [session,enter]=useState(null),[message,setMessage]=useState('')
 return session?<Dashboard session={session} exit={msg=>{enter(null);setMessage(msg)}}/>:<Login enter={enter} message={message}/>
}
createRoot(document.getElementById('root')).render(<App/>)
