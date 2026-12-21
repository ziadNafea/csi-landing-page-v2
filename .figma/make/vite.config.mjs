import {bundle} from '../../csi-landing-page-main/v2/page.mjs';

const types = {html:'text/html; charset=utf-8', css:'text/css; charset=utf-8', js:'text/javascript; charset=utf-8', png:'image/png', jpg:'image/jpeg', mp4:'video/mp4', ttf:'font/ttf'};

export default {
  publicDir: false,
  plugins: [{
    name: 'csi-default-entrypoint',
    configureServer(server) {
      server.middlewares.use((request, _response, next) => {
        const [pathname, query] = (request.url ?? '').split(/\?(.*)/s, 2)
        if (pathname === '/v2' || pathname === '/v2/en') {
          _response.writeHead(308, {Location: `${pathname}/`}).end()
          return
        }
        if (pathname.startsWith('/v2/')) {
          const name = pathname.slice(4) || 'index.html'
          const key = name === 'en/' ? 'en/index.html' : name
          const content = bundle().get(key)
          if (!content) { _response.writeHead(404).end(); return }
          _response.writeHead(200, {
            'Content-Type': types[key.split('.').pop()],
            'Content-Length': Buffer.byteLength(content),
            'Cache-Control': 'no-cache',
          })
          _response.end(request.method === 'HEAD' ? undefined : content)
          return
        }
        if (pathname === '/') {
          request.url = '/CSI-v6.html' + (query === undefined ? '' : `?${query}`)
        }
        next()
      })
    },
  }],
}
