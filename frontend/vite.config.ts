export default {
  server: {
    proxy: {
      "/documents": {
        target: "http://localhost:8000"
      },
      "/api": {
        target: "http://localhost:8000"
      }
    }
  }
}