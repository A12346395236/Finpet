import http from 'node:http'
import { spawn } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import path from 'node:path'

const root = fileURLToPath(new URL('../', import.meta.url))
const url = 'http://127.0.0.1:5174/'
const noOpen = process.env.FINPET_NO_OPEN === '1'

function probe() {
  return new Promise(resolve => {
    const request = http.get(url, response => {
      let body = ''
      response.setEncoding('utf8')
      response.on('data', chunk => { body += chunk })
      response.on('end', () => resolve(body.includes('name="application-name" content="Finpet"') ? 'finpet' : 'occupied'))
      response.on('error', () => resolve('occupied'))
    })
    request.setTimeout(1500, () => request.destroy())
    request.on('error', error => resolve(error.code === 'ECONNREFUSED' ? 'free' : 'occupied'))
  })
}

const status = await probe()
if (status === 'finpet') {
  console.log(`Finpet is already running: ${url}`)
  if (!noOpen) {
    const opener = spawn('rundll32.exe', ['url.dll,FileProtocolHandler', url], { detached: true, stdio: 'ignore', windowsHide: true })
    opener.on('error', () => console.log(`Please open ${url} in your browser.`))
    opener.unref()
  }
} else if (status === 'occupied') {
  console.error('Port 5174 is being used by another application. Please close that application and try again.')
  process.exitCode = 1
} else {
  console.log(`Starting Finpet: ${url}`)
  console.log('Keep this window open. Press Ctrl+C to stop the website.')
  const args = [path.join(root, 'node_modules', 'vite', 'bin', 'vite.js'), '--host', '127.0.0.1', '--port', '5174', '--strictPort']
  if (!noOpen) args.push('--open')
  const server = spawn(process.execPath, args, { cwd: root, stdio: 'inherit' })
  server.on('error', error => { console.error(`Could not start Finpet: ${error.message}`); process.exitCode = 1 })
  server.on('exit', code => { process.exitCode = code ?? 1 })
}
