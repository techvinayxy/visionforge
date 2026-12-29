const test = require("node:test");
const assert = require("node:assert/strict");
const ApiRateLimit = require("../models/ApiRateLimit");
const createApiRateLimit = require("../middleware/apiRateLimit");

function responseRecorder() {
  return {
    headers: {},
    statusCode: 200,
    body: null,
    setHeader(name, value) { this.headers[name] = value; },
    status(code) { this.statusCode = code; return this; },
    json(body) { this.body = body; return this; },
  };
}

test("API rate limiter allows requests within the configured limit", async () => {
  let count = 0;
  ApiRateLimit.updateOne = async () => { count += 1; };
  ApiRateLimit.findOne = () => ({
    select() { return this; },
    async lean() { return { count }; },
  });

  const limiter = createApiRateLimit({ scope: "test", limit: 2, windowMs: 60_000 });
  const req = { ip: "192.0.2.1", socket: {} };
  const res = responseRecorder();
  let nextCalled = false;

  await limiter(req, res, () => { nextCalled = true; });

  assert.equal(nextCalled, true);
  assert.equal(res.statusCode, 200);
  assert.equal(res.headers["RateLimit-Remaining"], "1");
});

test("API rate limiter rejects requests above the configured limit", async () => {
  ApiRateLimit.updateOne = async () => {};
  ApiRateLimit.findOne = () => ({
    select() { return this; },
    async lean() { return { count: 3 }; },
  });

  const limiter = createApiRateLimit({ scope: "test", limit: 2, windowMs: 60_000 });
  const req = { ip: "192.0.2.2", socket: {} };
  const res = responseRecorder();
  let nextCalled = false;

  await limiter(req, res, () => { nextCalled = true; });

  assert.equal(nextCalled, false);
  assert.equal(res.statusCode, 429);
  assert.equal(res.body.message, "Too many requests. Please wait and try again.");
  assert.ok(Number(res.headers["Retry-After"]) >= 1);
});
