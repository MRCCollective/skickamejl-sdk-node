# Skickamejl Node SDK

Minimal Node.js client for the Skickamejl message and template APIs.

This version supports:

```http
POST /api/messages
POST /api/Templates/{alias}/send
```

## Installation

```bash
npm install @mrccollective/skickamejl-sdk
```

## Usage

```js
import { SkickamejlClient } from "@mrccollective/skickamejl-sdk";

const client = new SkickamejlClient({
  baseUrl: "https://skickamejl.se/",
  apiKey: process.env.SKICKAMEJL_API_KEY
});

const response = await client.sendMessage({
  from: "sender@example.com",
  to: "recipient@example.com",
  subject: "Hello from Skickamejl",
  textBody: "This message was sent through the Skickamejl Node SDK.",
  messageStream: "transactional",
  tag: "welcome",
  metadata: {
    customerId: "123"
  }
});

console.log(response.messageId);
```

The client sends the token in the `X-Api-Key` header, matching the Skickamejl server API.

## Send a template message

```js
import { SkickamejlClient } from "@mrccollective/skickamejl-sdk";

const client = new SkickamejlClient({
  baseUrl: "https://skickamejl.se/",
  apiKey: process.env.SKICKAMEJL_API_KEY
});

const response = await client.sendTemplateMessage("orderbekraftelse", {
  from: "sender@example.com",
  to: "recipient@example.com",
  variables: {
    customerName: "Anna",
    orderNumber: "12345"
  },
  messageStream: "transactional",
  tag: "order"
});

console.log(response.messageId);
```

## Supported message request fields

- `from`
- `to`
- `subject`
- `replyTo`
- `textBody`
- `htmlBody`
- `messageStream`
- `tag`
- `trackOpens`
- `trackLinks`
- `metadata`

Either `textBody` or `htmlBody` is required. When set, `trackLinks` must be `all` or `none`.

## Supported template request fields

- `from`
- `to`
- `senderName`
- `replyTo`
- `variables`
- `messageStream`
- `tag`
- `trackOpens`
- `trackLinks`
- `metadata`

`trackLinks`, when set, must be `all` or `none`.

## Development

```bash
npm install
npm test
```
