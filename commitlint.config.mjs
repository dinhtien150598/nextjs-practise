/**
 * Conventional commits — khớp convention của repo: `feat(p5): ...`,
 * `test(p10): ...`. Scope tự do (tên phase). Body/trailer không giới hạn.
 */
export default {
  extends: ['@commitlint/config-conventional'],
  rules: {
    // tiếng Việt có chữ hoa đầu từ là hợp lệ — tắt rule qua mảng rỗng
    // (commitlint 21 không nhận `null` trong file config ESM nữa)
    'subject-case': [0],
    'header-max-length': [2, 'always', 100],
  },
};
