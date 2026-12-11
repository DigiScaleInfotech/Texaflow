/** @type {import('next').NextConfig} */
const nextConfig = {
  poweredByHeader: false,
  compress: true,
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
    ];
  },
  images: {
    domains: [
      "encrypted-tbn0.gstatic.com",
      // "localhost", // Allow images from http://localhost:4000
      "147.93.107.73", // Allow images from http://147.93.107.73:4000
      "icons.veryicon.com",
      "storage.texaflowtextile.com"
    ],
  },
  // Add webpack configuration to handle follow-redirects and supports-color
  webpack: (config, { isServer }) => {
    // Fixes npm packages that depend on various node modules
    if (!isServer) {
      config.resolve.fallback = {
        ...config.resolve.fallback,
        debug: false,
        fs: false,
        net: false,
        tls: false,
        "supports-color": false, // Add this line to handle supports-color
      };
    }
    return config;
  },
  // Enable transpilation of node_modules for problematic packages
  transpilePackages: ["axios", "follow-redirects", "debug"],
};

module.exports = nextConfig;
