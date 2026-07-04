# Skickamejl Node SDK

Minimal Node.js client for the Skickamejl message API.

This first version supports only:

```http
POST /api/messages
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

## Supported Request Fields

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

## Development

```bash
npm install
npm test
```
