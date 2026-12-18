// Forward /api calls to the Express server during development
export default { server: { proxy: { '/api': 'http://localhost:5000' } }, esbuild: { jsx: 'automatic' } };
