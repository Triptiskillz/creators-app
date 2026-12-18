/** @type {import('next').NextConfig} */
const nextConfig = {
  // The JSON "database" is read with fs at run time, so ship data/ with the server code
  outputFileTracingIncludes: { "/**": ["./data/*.json", "./data/seed/*.json"] },
};

export default nextConfig;
