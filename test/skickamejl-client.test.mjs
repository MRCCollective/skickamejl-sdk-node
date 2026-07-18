import assert from "node:assert/strict";
import test from "node:test";
import { SkickamejlApiError, SkickamejlClient, apiKeyHeaderName } from "../dist/index.js";

test("sendMessage posts message with API key and JSON body", async () => {
  const { calls, fetch } = createFetch(
    202,
    JSON.stringify({
      messageId: "msg_123",
      deliveryId: "delivery_123",
      jobId: "delivery_123",
      serverId: "7f76d011-a5d2-4d7e-a7b4-c8c3037fc98a",
      status: "queued",
      messageStream: "transactional",
      queuedAtUtc: "2026-07-04T11:21:50Z"
    })
  );
  const client = new SkickamejlClient({
    apiKey: " test-token ",
    baseUrl: "https://api.example.test/",
    fetch
  });

  const response = await client.sendMessage({
    from: "sender@example.com",
    to: "recipient@example.com",
    subject: "Hello",
    textBody: "Plain text body",
    messageStream: "transactional",
    tag: "welcome",
    trackOpens: true,
    trackLinks: "all",
    metadata: {
      customerId: "123"
    }
  });

  assert.equal(response.messageId, "msg_123");
  assert.equal(response.status, "queued");
  assert.equal(calls.length, 1);
  assert.equal(calls[0].input, "https://api.example.test/api/messages");
  assert.equal(calls[0].init.method, "POST");
  assert.equal(calls[0].init.headers["Content-Type"], "application/json");
  assert.equal(calls[0].init.headers[apiKeyHeaderName], "test-token");

  const body = JSON.parse(calls[0].init.body);
  assert.equal(body.from, "sender@example.com");
  assert.equal(body.to, "recipient@example.com");
  assert.equal(body.subject, "Hello");
  assert.equal(body.textBody, "Plain text body");
  assert.equal(body.messageStream, "transactional");
  assert.equal(body.tag, "welcome");
  assert.equal(body.trackOpens, true);
  assert.equal(body.trackLinks, "all");
  assert.equal(body.metadata.customerId, "123");
  assert.equal(Object.hasOwn(body, "replyTo"), false);
});

test("sendMessageAsync aliases sendMessage", async () => {
  const { calls, fetch } = createFetch(
    202,
    JSON.stringify({
      messageId: "msg_123",
      queuedAtUtc: "2026-07-04T11:21:50Z"
    })
  );
  const client = new SkickamejlClient({
    apiKey: "test-token",
    baseUrl: "https://api.example.test/",
    fetch
  });

  const response = await client.sendMessageAsync(createValidRequest());

  assert.equal(response.messageId, "msg_123");
  assert.equal(calls.length, 1);
});

test("sendTemplateMessage posts template message with API key and JSON body", async () => {
  const { calls, fetch } = createFetch(
    202,
    JSON.stringify({
      messageId: "msg_template_123",
      deliveryId: "delivery_template_123",
      jobId: "delivery_template_123",
      serverId: "7f76d011-a5d2-4d7e-a7b4-c8c3037fc98a",
      status: "queued",
      messageStream: "transactional",
      queuedAtUtc: "2026-07-04T11:21:50Z"
    })
  );
  const client = new SkickamejlClient({
    apiKey: " test-token ",
    baseUrl: "https://api.example.test/",
    fetch
  });

  const response = await client.sendTemplateMessage("orderbekraftelse", {
    from: "sender@example.com",
    to: "recipient@example.com",
    senderName: "Skickamejl",
    replyTo: "support@example.com",
    variables: {
      customerName: "Anna",
      orderNumber: "12345"
    },
    messageStream: "transactional",
    tag: "order",
    trackOpens: true,
    trackLinks: "none",
    metadata: {
      customerId: "123"
    }
  });

  assert.equal(response.messageId, "msg_template_123");
  assert.equal(response.status, "queued");
  assert.equal(calls.length, 1);
  assert.equal(calls[0].input, "https://api.example.test/api/Templates/orderbekraftelse/send");
  assert.equal(calls[0].init.method, "POST");
  assert.equal(calls[0].init.headers["Content-Type"], "application/json");
  assert.equal(calls[0].init.headers[apiKeyHeaderName], "test-token");

  const body = JSON.parse(calls[0].init.body);
  assert.equal(body.from, "sender@example.com");
  assert.equal(body.to, "recipient@example.com");
  assert.equal(body.senderName, "Skickamejl");
  assert.equal(body.replyTo, "support@example.com");
  assert.equal(body.variables.customerName, "Anna");
  assert.equal(body.variables.orderNumber, "12345");
  assert.equal(body.messageStream, "transactional");
  assert.equal(body.tag, "order");
  assert.equal(body.trackOpens, true);
  assert.equal(body.trackLinks, "none");
  assert.equal(body.metadata.customerId, "123");
});

test("sendTemplateMessageAsync aliases sendTemplateMessage", async () => {
  const { calls, fetch } = createFetch(
    202,
    JSON.stringify({
      messageId: "msg_template_123",
      queuedAtUtc: "2026-07-04T11:21:50Z"
    })
  );
  const client = new SkickamejlClient({
    apiKey: "test-token",
    baseUrl: "https://api.example.test/",
    fetch
  });

  const response = await client.sendTemplateMessageAsync("welcome", createValidTemplateRequest());

  assert.equal(response.messageId, "msg_template_123");
  assert.equal(calls.length, 1);
  assert.equal(calls[0].input, "https://api.example.test/api/Templates/welcome/send");
});

test("sendTemplateMessage rejects missing alias before sending", async () => {
  const { calls, fetch } = createFetch(202, "{}");
  const client = new SkickamejlClient({
    apiKey: "test-token",
    baseUrl: "https://api.example.test/",
    fetch
  });

  await assert.rejects(
    () => client.sendTemplateMessage("", createValidTemplateRequest()),
    /Template alias is required\./
  );
  assert.equal(calls.length, 0);
});

test("sendTemplateMessage rejects unsupported trackLinks before sending", async () => {
  const { calls, fetch } = createFetch(202, "{}");
  const client = new SkickamejlClient({
    apiKey: "test-token",
    baseUrl: "https://api.example.test/",
    fetch
  });

  await assert.rejects(
    () => client.sendTemplateMessage("welcome", {
      ...createValidTemplateRequest(),
      trackLinks: "external"
    }),
    /trackLinks must be either 'all' or 'none'\./
  );
  assert.equal(calls.length, 0);
});

test("sendMessage throws API error with problem details", async () => {
  const { fetch } = createFetch(
    401,
    JSON.stringify({
      title: "Autentisering misslyckades.",
      status: 401,
      detail: "API-token saknas.",
      code: "missing_api_key"
    })
  );
  const client = new SkickamejlClient({
    apiKey: "test-token",
    baseUrl: "https://api.example.test/",
    fetch
  });

  await assert.rejects(
    () => client.sendMessage(createValidRequest()),
    (error) => {
      assert.ok(error instanceof SkickamejlApiError);
      assert.equal(error.status, 401);
      assert.equal(error.message, "API-token saknas.");
      assert.equal(error.problem.title, "Autentisering misslyckades.");
      assert.equal(error.problem.status, 401);
      assert.equal(error.problem.code, "missing_api_key");
      return true;
    }
  );
});

test("sendMessage rejects missing bodies before sending", async () => {
  const { calls, fetch } = createFetch(202, "{}");
  const client = new SkickamejlClient({
    apiKey: "test-token",
    baseUrl: "https://api.example.test/",
    fetch
  });

  await assert.rejects(
    () => client.sendMessage({
      from: "sender@example.com",
      to: "recipient@example.com",
      subject: "Hello"
    }),
    /Either textBody or htmlBody is required\./
  );
  assert.equal(calls.length, 0);
});

test("sendMessage rejects unsupported trackLinks before sending", async () => {
  const { calls, fetch } = createFetch(202, "{}");
  const client = new SkickamejlClient({
    apiKey: "test-token",
    baseUrl: "https://api.example.test/",
    fetch
  });

  await assert.rejects(
    () => client.sendMessage({
      ...createValidRequest(),
      trackLinks: "external"
    }),
    /trackLinks must be either 'all' or 'none'\./
  );
  assert.equal(calls.length, 0);
});

function createValidRequest() {
  return {
    from: "sender@example.com",
    to: "recipient@example.com",
    subject: "Hello",
    textBody: "Plain text body"
  };
}

function createValidTemplateRequest() {
  return {
    from: "sender@example.com",
    to: "recipient@example.com"
  };
}

function createFetch(status, responseBody) {
  const calls = [];
  const fetch = async (input, init) => {
    calls.push({ input, init });
    return new Response(responseBody, {
      headers: {
        "Content-Type": "application/json"
      },
      status
    });
  };

  return { calls, fetch };
}
