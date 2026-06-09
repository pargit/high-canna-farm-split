import next from "eslint-config-next";

// eslint-config-next v16 ships a native flat-config array (core-web-vitals +
// typescript + react/hooks/import/a11y), so we spread it directly — no
// FlatCompat bridge needed.
const eslintConfig = [
  ...next,
  {
    ignores: [".next/**", "public/sw.js"],
  },
];

export default eslintConfig;
