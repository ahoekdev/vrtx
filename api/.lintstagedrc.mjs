import path from "node:path";

// dotnet format --include only takes paths relative to the solution's folder.
const config = {
  "*.cs": (files) =>
    `dotnet format whitespace Vrtx.slnx --include ${files.map((f) => path.relative(import.meta.dirname, f)).join(" ")}`,
};

export default config;
