import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

// Arabic RTL rule (docs/13_ux_writing_rtl_guide.md): logical properties only.
// Bans physical Tailwind classes such as ml-2, pr-4, left-0, text-right,
// rounded-l-md, border-r. Use ms/me, ps/pe, start/end, text-start/end instead.
const physicalClass =
  "(^|\\s|:)-?(m[lr]|p[lr]|left|right|scroll-m[lr]|scroll-p[lr])-|(^|\\s|:)(text|float|clear)-(left|right)(\\s|$)|(^|\\s|:)(rounded|border)-[lr](-|\\s|$)|(^|\\s|:)rounded-[tb][lr](-|\\s|$)";
const message =
  "Use logical Tailwind classes (ms/me, ps/pe, start/end, text-start/end, rounded-s/e, border-s/e) so Arabic RTL works.";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    files: ["src/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-syntax": [
        "error",
        { selector: `Literal[value=/${physicalClass}/]`, message },
        { selector: `TemplateElement[value.raw=/${physicalClass}/]`, message },
      ],
    },
  },
  globalIgnores([
    ".next/**",
    ".open-next/**",
    ".wrangler/**",
    "out/**",
    "build/**",
    "coverage/**",
    "next-env.d.ts",
    "_archive/**",
  ]),
]);

export default eslintConfig;
