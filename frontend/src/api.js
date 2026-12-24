export async function api(route,token,body,method='GET'){
  const options={method,headers:{},signal:AbortSignal.timeout(10000)}
  if(token) options.headers.Authorization='Bearer '+token
  if(body){
    options.headers['Content-Type']='application/json'
    options.body=JSON.stringify(body)
  }
  let res
  try{res=await fetch('/api/'+route,options)}
  catch{throw Error('Serveur inaccessible. Vérifie le backend sur le port 5050.')}
  const data=await res.json().catch(()=>null)
  if(!res.ok || !data?.success){
    const err=Error(data?.message || 'API indisponible. Vérifie le serveur SmartRoom.')
    err.status=res.status
    throw err
  }
  return data
}
