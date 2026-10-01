/** Pre-commit: format + lint ĐÚNG phần staged — nhanh, không quét cả repo. */
export default {
  '*.{ts,tsx}': ['prettier --write', 'oxlint --type-aware --fix'],
  '*.{js,mjs,cjs,json,md,css,yaml,yml}': ['prettier --write'],
};
