import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Le logo est lu sur le disque par la route : il doit accompagner la fonction sur Vercel.
  outputFileTracingIncludes: {
    "/api/contact": ["./public/images/logo-mb-email.png"],
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "picsum.photos",
      },
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
    ],
  },
};

export default nextConfig;

