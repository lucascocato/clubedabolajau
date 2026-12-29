const agenda = 'https://clube-da-bola-gestao.netlify.app'
const hosts = new Set(['www.clubedabolajau.com','clubedabolajau.com'])

module.exports = async function reservations(req,res) {
  res.setHeader('Cache-Control','private, no-store')
  const fail = (status,error) => res.status(status).json({error})
  const method = req.method
  if (!['GET','POST'].includes(method)) return fail(405,'Método inválido.')
  const url = new URL('/api/reservations',agenda)
  const headers = {accept:'application/json'}
  const session = (req.headers.cookie || '').match(/(?:^|;\s*)clube_reservation=(\w{64})(?:;|$)/)
  if (session) headers.cookie = 'clube_reservation='+session[1]
  let body
  if (method === 'POST') {
    const host = req.headers.host
    if (!hosts.has(host) || req.headers.origin !== 'https://'+host)
      return fail(403,'Origem inválida.')
    if (!/^application\/json(?:;|$)/i.test(req.headers['content-type']||'')) return fail(415,'Formato inválido.')
    try { body = JSON.stringify(typeof req.body === 'string' ? JSON.parse(req.body) : req.body) }
    catch { return fail(400,'Dados inválidos.') }
    if (!body || Buffer.byteLength(body)>4096) return fail(400,'Dados inválidos.')
    headers['content-type']='application/json'
    // Only after checking the public origin, make a server-side call to the fixed booking service.
    headers.origin=agenda
  } else {
    for (const key of ['day','id']) if (typeof req.query[key]==='string') url.searchParams.set(key,req.query[key])
  }
  try {
    const response=await fetch(url,{method,headers,body,redirect:'error',signal:AbortSignal.timeout(25000)})
    const cookie=response.headers.getSetCookie().find(c=>/^clube_reservation=\w{64};/.test(c))
    if(cookie) res.setHeader('Set-Cookie',cookie)
    if(!response.headers.get('content-type')?.includes('application/json')) throw Error()
    return res.status(response.status).json(await response.json())
  } catch {
    return fail(502,'Não foi possível consultar a agenda. Confira Minhas reservas antes de tentar de novo.')
  }
}
