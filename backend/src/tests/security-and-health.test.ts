import test from "node:test";
import assert from "node:assert/strict";
import express from "express";
import cookieParser from "cookie-parser";
import type { AddressInfo } from "node:net";
import { setupRoutes } from "../routes";
import organizationRouter from "../routes/organization.route";
import { isAdmin } from "../middleware/auth.middleware";
import { createRateLimiter } from "../middleware/rate-limit.middleware";
import { reportServerError } from "../utils/error-reporter";
import { UserRole } from "../interface/user";
import { computeNextSequentialId, generateNextScopedSequence } from "../utils/sequence";
import { AuthController, generateNumericOtp } from "../controllers/auth.controller";

function createMockRes() {
  const headers: Record<string, string> = {};
  const result: {
    statusCode: number;
    body: any;
    headers: Record<string, string>;
  } = {
    statusCode: 200,
    body: null,
    headers,
  };

  const res: any = {
    setHeader(k: string, v: string) {
      headers[k.toLowerCase()] = String(v);
    },
    status(code: number) {
      result.statusCode = code;
      return res;
    },
    json(data: any) {
      result.body = data;
      return res;
    },
  };

  return { res, result };
}

test("Health and uptime ping endpoints respond with expected payload", async () => {
  const app = express();
  app.use(express.json());
  app.use(cookieParser());
  setupRoutes(app);

  const server = await new Promise<ReturnType<typeof app.listen>>((resolve) => {
    const s = app.listen(0, () => resolve(s));
  });

  try {
    const port = (server.address() as AddressInfo).port;
    const base = `http://127.0.0.1:${port}`;

    const pingRes = await fetch(`${base}/api/health/ping`);
    assert.equal(pingRes.status, 200);
    const pingJson: any = await pingRes.json();
    assert.equal(pingJson.ok, true);
    assert.ok(typeof pingJson.timestamp === "string");

    const healthRes = await fetch(`${base}/api/health`);
    assert.equal(healthRes.status, 200);
    assert.equal(healthRes.headers.get("cache-control"), "no-store");
    const healthJson: any = await healthRes.json();
    assert.equal(healthJson.status, "OK");
    assert.equal(typeof healthJson.uptimeSeconds, "number");
    assert.ok(healthJson.schema && typeof healthJson.schema.buildVersion === "string");
  } finally {
    await new Promise<void>((resolve) => server.close(() => resolve()));
  }
});

test("Protected admin, search, and organization endpoints reject unauthenticated callers", async () => {
  const app = express();
  app.use(express.json());
  app.use(cookieParser());
  setupRoutes(app);

  const server = await new Promise<ReturnType<typeof app.listen>>((resolve) => {
    const s = app.listen(0, () => resolve(s));
  });

  try {
    const port = (server.address() as AddressInfo).port;
    const base = `http://127.0.0.1:${port}`;

    const checks: Array<[string, string]> = [
      ["GET", "/api/search/organizations?query=textile"],
      ["GET", "/api/search/users?query=admin"],
      ["GET", "/api/admin/backup-export"],
      ["GET", "/api/organizations"],
      ["POST", "/api/organizations"],
      ["DELETE", "/api/organizations/00000000-0000-0000-0000-000000000001"],
    ];

    for (const [method, endpoint] of checks) {
      const r = await fetch(`${base}${endpoint}`, { method });
      assert.equal(r.status, 401, `${method} ${endpoint} should return 401`);
    }
  } finally {
    await new Promise<void>((resolve) => server.close(() => resolve()));
  }
});

test("isAdmin blocks vendors with 403 and allows admin/super_admin", () => {
  // Missing user -> 401
  {
    const { res, result } = createMockRes();
    let nextCalled = false;
    isAdmin({} as any, res, () => {
      nextCalled = true;
    });
    assert.equal(result.statusCode, 401);
    assert.equal(nextCalled, false);
  }

  // Vendor -> 403
  {
    const { res, result } = createMockRes();
    let nextCalled = false;
    isAdmin({ user: { role: UserRole.VENDOR } } as any, res, () => {
      nextCalled = true;
    });
    assert.equal(result.statusCode, 403);
    assert.equal(nextCalled, false);
  }

  // Admin -> next()
  {
    const { res } = createMockRes();
    let nextCalled = false;
    isAdmin({ user: { role: UserRole.ADMIN } } as any, res, () => {
      nextCalled = true;
    });
    assert.equal(nextCalled, true);
  }
});

test("organization router registers static paths before :id wildcard", () => {
  const routePaths = (organizationRouter as any).stack
    .filter((layer: any) => layer.route)
    .map((layer: any) => layer.route.path);

  const idIdx = routePaths.indexOf("/:id");
  assert.ok(idIdx > 0, "/:id route should exist after static routes");

  for (const staticPath of [
    "/current",
    "/subscribe",
    "/subscription",
    "/salary-settings",
    "/settings",
    "/stats/dashboard",
  ]) {
    const idx = routePaths.indexOf(staticPath);
    assert.ok(idx !== -1 && idx < idIdx, `${staticPath} must precede /:id`);
  }
});

test("rate limiter enforces max requests and sets Retry-After header", () => {
  const limiter = createRateLimiter({
    windowMs: 60_000,
    max: 2,
    message: "Slow down",
  });

  const req: any = { ip: "127.0.0.1", path: "/login", headers: {} };

  for (let i = 0; i < 2; i++) {
    const { res, result } = createMockRes();
    let nextCalled = false;
    limiter(req, res, () => {
      nextCalled = true;
    });
    assert.equal(nextCalled, true);
    assert.equal(result.statusCode, 200);
  }

  const { res, result } = createMockRes();
  let blockedNext = false;
  limiter(req, res, () => {
    blockedNext = true;
  });
  assert.equal(blockedNext, false);
  assert.equal(result.statusCode, 429);
  assert.equal(result.body?.message, "Slow down");
  assert.ok(Number(result.headers["retry-after"]) > 0);
});

test("reportServerError logs gracefully without webhook configured", async () => {
  const originalUrl = process.env.ERROR_WEBHOOK_URL;
  delete process.env.ERROR_WEBHOOK_URL;
  try {
    await assert.doesNotReject(async () => {
      await reportServerError("unit_test", new Error("sample failure"), {
        path: "/api/test",
        status: 500,
      });
    });
  } finally {
    if (originalUrl !== undefined) {
      process.env.ERROR_WEBHOOK_URL = originalUrl;
    }
  }
});

test("computeNextSequentialId and generateNextScopedSequence isolate sequences per organization", async () => {
  assert.equal(computeNextSequentialId([], "CUST-"), "CUST-1");
  assert.equal(computeNextSequentialId(["CUST-1", "CUST-2"], "CUST-"), "CUST-3");
  assert.equal(computeNextSequentialId(["EXP-0001", "EXP-0004"], "EXP-", 4), "EXP-0005");

  let capturedWhere: any = null;
  const mockRepo: any = {
    async find(opts: any) {
      capturedWhere = opts.where;
      return opts.where?.organizationId === "org-b" ? [] : [{ cus_id: "CUST-1" }, { cus_id: "CUST-2" }];
    },
  };

  const orgBFirst = await generateNextScopedSequence({
    repository: mockRepo,
    field: "cus_id",
    prefix: "CUST-",
    organizationId: "org-b",
  });

  assert.deepEqual(capturedWhere, { organizationId: "org-b" });
  assert.equal(orgBFirst, "CUST-1");
});

test("generateNumericOtp returns strictly 6 numeric digits without letters", () => {
  for (let i = 0; i < 50; i++) {
    const code = generateNumericOtp(6);
    assert.match(code, /^\d{6}$/, `Expected 6 digits only, got ${code}`);
  }
});

test("checkEmailExists does not send duplicate verification email", async () => {
  const src = await import("node:fs/promises").then((fs) =>
    fs.readFile(require.resolve("../controllers/auth.controller"), "utf8")
  );
  assert.ok(typeof AuthController.checkEmailExists === "function");
  const checkSection = src.slice(src.indexOf("checkEmailExists"), src.indexOf("sendvarificationEmail"));
  assert.equal(
    checkSection.includes("sendEmailVerification"),
    false,
    "checkEmailExists must not call sendEmailVerification"
  );
});
