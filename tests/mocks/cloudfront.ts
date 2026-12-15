// Stand-in for the `cloudfront` module built into the CloudFront Functions
// runtime, so the redirect functions' imports resolve under vitest. Tests
// supply the real behaviour with vi.mock("cloudfront", ...).
const cloudfront = { kvs: () => ({}) };

export default cloudfront;
