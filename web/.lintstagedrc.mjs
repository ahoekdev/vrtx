const config = {
  "*.{js,jsx,mjs,ts,tsx}": ["prettier --write", "eslint --max-warnings 0"],
  "*.{json,md,css}": "prettier --write",
};

export default config;
