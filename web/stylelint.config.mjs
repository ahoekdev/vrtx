/** @type {import("stylelint").Config} */
const stylelintConfig = {
  // css-modules last: allows :global, composes and @value on top of the standard rules.
  extends: [
    "stylelint-config-standard",
    "stylelint-config-recess-order",
    "stylelint-config-css-modules",
  ],
  // Build output (stylelint only ignores node_modules by default).
  ignoreFiles: [".next/**", "out/**", "build/**"],
};

export default stylelintConfig;
