export const apiKeyHeaderName = "X-Api-Key";

const defaultBaseUrl = "https://skickamejl.se/";
const sendMessagePath = "api/messages";
const sendTemplateMessagePath = (templateAlias: string) =>
  `api/Templates/${encodeURIComponent(templateAlias.trim())}/send`;

export type FetchLike = (input: string | URL | Request, init?: RequestInit) => Promise<Response>;

export interface SkickamejlClientOptions {
  apiKey: string;
  baseUrl?: string | URL;
  fetch?: FetchLike;
}

export interface SendMessageOptions {
  signal?: AbortSignal;
}

export interface SendMessageRequest {
  from: string;
  to: string;
  subject: string;
  replyTo?: string | null;
  textBody?: string | null;
  htmlBody?: string | null;
  messageStream?: string | null;
  tag?: string | null;
  trackOpens?: boolean | null;
  trackLinks?: string | null;
  metadata?: Record<string, string> | null;
}

export interface SendTemplateMessageRequest {
  from: string;
  to: string;
  senderName?: string | null;
  replyTo?: string | null;
  variables?: Record<string, string> | null;
  messageStream?: string | null;
  tag?: string | null;
  trackOpens?: boolean | null;
  trackLinks?: string | null;
  metadata?: Record<string, string> | null;
}

export interface SendMessageResponse {
  messageId?: string | null;
  deliveryId?: string | null;
  jobId?: string | null;
  serverId?: string | null;
  status?: string | null;
  messageStream?: string | null;
  queuedAtUtc: string;
}

export interface SkickamejlProblemDetails {
  type?: string;
  title?: string;
  status?: number;
  detail?: string;
  instance?: string;
  [key: string]: unknown;
}

export class SkickamejlApiError extends Error {
  readonly name = "SkickamejlApiError";

  constructor(
    readonly status: number,
    message: string,
    readonly responseBody: string,
    readonly problem?: SkickamejlProblemDetails
  ) {
    super(message);
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

export class SkickamejlClient {
  static readonly apiKeyHeaderName = apiKeyHeaderName;

  private readonly apiKey: string;
  private readonly baseUrl: URL;
  private readonly fetchImpl: FetchLike;

  constructor(options: SkickamejlClientOptions) {
    this.apiKey = normalizeApiKey(options.apiKey);
    this.baseUrl = normalizeBaseUrl(options.baseUrl ?? defaultBaseUrl);
    this.fetchImpl = options.fetch ?? globalThis.fetch?.bind(globalThis);

    if (!this.fetchImpl) {
      throw new TypeError("A fetch implementation is required.");
    }
  }

  async sendMessage(
    request: SendMessageRequest,
    options: SendMessageOptions = {}
  ): Promise<SendMessageResponse> {
    validateSendMessageRequest(request);

    return this.sendJson(sendMessagePath, request, options);
  }

  async sendTemplateMessage(
    templateAlias: string,
    request: SendTemplateMessageRequest,
    options: SendMessageOptions = {}
  ): Promise<SendMessageResponse> {
    validateTemplateAlias(templateAlias);
    validateSendTemplateMessageRequest(request);

    return this.sendJson(sendTemplateMessagePath(templateAlias), request, options);
  }

  sendMessageAsync(
    request: SendMessageRequest,
    options: SendMessageOptions = {}
  ): Promise<SendMessageResponse> {
    return this.sendMessage(request, options);
  }

  sendTemplateMessageAsync(
    templateAlias: string,
    request: SendTemplateMessageRequest,
    options: SendMessageOptions = {}
  ): Promise<SendMessageResponse> {
    return this.sendTemplateMessage(templateAlias, request, options);
  }

  private async sendJson(
    path: string,
    request: SendMessageRequest | SendTemplateMessageRequest,
    options: SendMessageOptions
  ): Promise<SendMessageResponse> {
    const requestInit: RequestInit = {
      body: JSON.stringify(omitUndefined(request)),
      headers: {
        "Content-Type": "application/json",
        [apiKeyHeaderName]: this.apiKey
      },
      method: "POST"
    };

    if (options.signal) {
      requestInit.signal = options.signal;
    }

    const response = await this.fetchImpl(new URL(path, this.baseUrl).toString(), requestInit);

    const responseBody = await response.text();
    if (response.status === 202) {
      const message = parseJson<SendMessageResponse>(responseBody);
      if (!message) {
        throw new SkickamejlApiError(
          response.status,
          "Skickamejl returned an empty message response.",
          responseBody
        );
      }

      return message;
    }

    const problem = parseJson<SkickamejlProblemDetails>(responseBody);
    const message = problem?.detail
      ?? problem?.title
      ?? `Skickamejl API returned HTTP ${response.status}${response.statusText ? ` (${response.statusText})` : ""}.`;

    throw new SkickamejlApiError(response.status, message, responseBody, problem);
  }
}

function normalizeApiKey(apiKey: string): string {
  if (typeof apiKey !== "string" || !apiKey.trim()) {
    throw new TypeError("API key is required.");
  }

  return apiKey.trim();
}

function normalizeBaseUrl(baseUrl: string | URL): URL {
  const value = baseUrl instanceof URL ? baseUrl.toString() : baseUrl;
  const normalized = value.endsWith("/") ? value : `${value}/`;
  return new URL(normalized);
}

function validateSendMessageRequest(request: SendMessageRequest): void {
  if (!request || typeof request !== "object") {
    throw new TypeError("request is required.");
  }

  if (!isNonBlankString(request.from)) {
    throw new TypeError("from is required.");
  }

  if (!isNonBlankString(request.to)) {
    throw new TypeError("to is required.");
  }

  if (!isNonBlankString(request.subject)) {
    throw new TypeError("subject is required.");
  }

  if (!isNonBlankString(request.textBody) && !isNonBlankString(request.htmlBody)) {
    throw new TypeError("Either textBody or htmlBody is required.");
  }

  if (
    isNonBlankString(request.trackLinks) &&
    request.trackLinks.trim().toLowerCase() !== "all" &&
    request.trackLinks.trim().toLowerCase() !== "none"
  ) {
    throw new TypeError("trackLinks must be either 'all' or 'none'.");
  }
}

function validateTemplateAlias(templateAlias: string): void {
  if (!isNonBlankString(templateAlias)) {
    throw new TypeError("Template alias is required.");
  }

  if (templateAlias.length > 120) {
    throw new TypeError("Template alias must be at most 120 characters.");
  }
}

function validateSendTemplateMessageRequest(request: SendTemplateMessageRequest): void {
  if (!request || typeof request !== "object") {
    throw new TypeError("request is required.");
  }

  if (!isNonBlankString(request.from)) {
    throw new TypeError("from is required.");
  }

  if (!isNonBlankString(request.to)) {
    throw new TypeError("to is required.");
  }

  if (
    isNonBlankString(request.trackLinks) &&
    request.trackLinks.trim().toLowerCase() !== "all" &&
    request.trackLinks.trim().toLowerCase() !== "none"
  ) {
    throw new TypeError("trackLinks must be either 'all' or 'none'.");
  }
}

function isNonBlankString(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

function omitUndefined(value: SendMessageRequest | SendTemplateMessageRequest): Record<string, unknown> {
  return Object.fromEntries(
    Object.entries(value).filter(([, propertyValue]) => propertyValue !== undefined)
  );
}

function parseJson<T>(value: string): T | undefined {
  if (!value.trim()) {
    return undefined;
  }

  try {
    return JSON.parse(value) as T;
  } catch {
    return undefined;
  }
}
