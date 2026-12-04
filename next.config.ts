import type { NextConfig } from "next";

// GitHub Pages serves the site from /<repo-name>/. The deploy workflow sets PAGES_BASE_PATH;
// local `npm run dev` leaves it empty so the site stays at http://localhost:3000/.
const basePath = process.env.PAGES_BASE_PATH ?? "";

const nextConfig: NextConfig = {
  output: "export", // fully static: every page is pre-rendered to HTML in ./out
  trailingSlash: true, // /t/etch/ → t/etch/index.html, which GitHub Pages serves directly
  basePath,
};

export default nextConfig;
