module.exports = async function selecionar(req,res) {
  res.setHeader('Cache-Control','private, no-store')
  res.setHeader('X-Frame-Options','DENY')
  res.setHeader('Referrer-Policy','strict-origin-when-cross-origin')
  try {
    const page = await fetch('https://clube-da-bola-gestao.netlify.app/reservar',{redirect:'error',signal:AbortSignal.timeout(8000)})
    if(!page.ok || !page.headers.get('content-type')?.includes('text/html')) throw Error()
    const html=await page.text()
    res.setHeader('Content-Type','text/html; charset=utf-8')
    res.end(html.replace('</body>','<script src="/escolher-v2.js" defer></script></body>'))
  } catch {
    res.writeHead(302,{Location:'/agendar'})
    res.end()
  }
}
