const http = require('node:http')
const fs = require('node:fs')
const path = require('node:path')
const { exec } = require('node:child_process')

const host = '127.0.0.1'
const port = 4173
const distDir = path.join(__dirname, 'dist')

const contentTypes = {
  '.css': 'text/css; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.ico': 'image/x-icon',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
}

const server = http.createServer((request, response) => {
  const requestPath = decodeURIComponent(request.url.split('?')[0])
  const relativePath = requestPath === '/' ? 'index.html' : requestPath.replace(/^\/+/, '')
  let filePath = path.resolve(distDir, relativePath)

  if (!filePath.startsWith(`${distDir}${path.sep}`) && filePath !== path.join(distDir, 'index.html')) {
    response.writeHead(403)
    response.end('Forbidden')
    return
  }

  if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    filePath = path.join(distDir, 'index.html')
  }

  fs.readFile(filePath, (error, content) => {
    if (error) {
      response.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' })
      response.end('Unable to load the application.')
      return
    }

    response.writeHead(200, {
      'Content-Type': contentTypes[path.extname(filePath)] || 'application/octet-stream',
      'Cache-Control': 'no-cache',
    })
    response.end(content)
  })
})

server.on('error', (error) => {
  if (error.code === 'EADDRINUSE') {
    console.log(`Todo Reminder is already running: http://${host}:${port}`)
    if (!process.argv.includes('--no-open')) {
      exec(`start "" "http://${host}:${port}"`)
    }
    process.exit(0)
  }

  console.error('Startup failed:', error.message)
  process.exit(1)
})

server.listen(port, host, () => {
  const url = `http://${host}:${port}`
  console.log(`Todo Reminder is running: ${url}`)
  console.log('Keep this window open while using the application.')

  if (!process.argv.includes('--no-open')) {
    exec(`start "" "${url}"`)
  }
})
