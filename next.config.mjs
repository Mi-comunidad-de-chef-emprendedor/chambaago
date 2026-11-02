export default {
  allowedDevOrigins: [process.env.RAILWAY_PUBLIC_DOMAIN].filter(Boolean),
  async redirects() {
    return [{ source: "/favicon.ico", destination: "/icon.svg", permanent: false }];
  },
};
