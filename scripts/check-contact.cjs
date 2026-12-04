const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const ts = require("typescript");
const env = { RESEND_API_KEY: "mock", CONTACT_FROM_EMAIL: "web@example.com" };
function load(path, dependencies = {}) {
  const exports = {};
  const code = ts.transpileModule(fs.readFileSync(path, "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  vm.runInNewContext(code, {
    exports,
    URL,
    Error,
    process: { env },
    console: { error() {}, info() {} },
    require: (name) => dependencies[name] ?? require(name),
  }, { filename: path });
  return exports;
}

const calls = [];
let providerFailure = false;
const { POST } = load("app/api/contact/route.ts", {
  "next/server": { NextResponse: Response },
  "@/lib/contact-options": load("lib/contact-options.ts"),
  "@/lib/submission-guard": load("lib/submission-guard.ts"),
  resend: { Resend: class {
    emails = { send: async (...args) => {
      calls.push(args);
      return providerFailure
        ? { data: null, error: { name: "validation_error" } }
        : { data: { id: "mock-id" }, error: null };
    } };
  } },
});

const origin = "https://marketing.example";
const body = {
  name: "Test Visitor", email: "visitor@example.com", category: "brands",
  description: "Please assess our product model.", website: "https://example.com",
  inquiryId: "01345678-1234-4321-8888-123456789abc",
};
const submit = (data, referrer = origin, ip = "192.0.2.1") => POST(new Request(origin + "/api/contact", {
  method: "POST",
  headers: { origin: referrer, "content-type": "application/json", "x-forwarded-for": ip },
  body: typeof data === "string" ? data : JSON.stringify(data),
}));

(async () => {
  for (const invalid of ["not JSON", { ...body, category: "unknown" }, { ...body, companyFax: "bot" }, { ...body, website: "javascript:bad" }, { ...body, email: "invalid" }]) {
    assert.equal((await submit(invalid)).status, 400);
  }
  assert.equal((await submit(body, "https://other.example")).status, 400);
  assert.equal((await submit("x".repeat(20001))).status, 413);
  assert.equal(calls.length, 0);

  assert.equal((await submit(body)).status, 200);
  const [email, options] = calls[0];
  assert.equal(email.to, "info@topostitch.dev");
  assert.equal(email.replyTo, body.email);
  assert.match(email.text, /Website: https:\/\/example.com/);
  assert.equal(options.idempotencyKey, "website-contact/" + body.inquiryId);

  providerFailure = true;
  assert.equal((await submit(body)).status, 502);
  delete env.RESEND_API_KEY;
  assert.equal((await submit(body)).status, 503);

  for (let i = 0; i < 20; i++) {
    assert.equal((await submit({}, origin, "192.0.2.2")).status, 400);
  }
  assert.equal((await submit(body, origin, "192.0.2.2")).status, 429);
  console.log("Contact checks passed: validation, spam filter, rate limit, recipient, Reply-To, and provider failure.");
})().catch((error) => { console.error(error); process.exitCode = 1; });
