export default {
  publicDir: false,
  plugins: [{
    name: 'csi-default-entrypoint',
    configureServer(server) {
      server.middlewares.use((request, _response, next) => {
        const [pathname, query] = (request.url ?? '').split(/\?(.*)/s, 2)
        if (pathname === '/') {
          request.url = '/CSI-v6.html' + (query === undefined ? '' : `?${query}`)
        }
        next()
      })
    },
  }],
}
