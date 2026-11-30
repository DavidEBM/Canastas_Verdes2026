const DEFAULT_ONLINE_APP_URL =
  "https://canastas-verdes.vercel.app";

function cleanUrl(value: string) {
  return value.trim().replace(/\/$/, "");
}

function isLocalUrl(value: string) {
  try {
    const hostname = new URL(value).hostname;
    return (
      hostname === "localhost" ||
      hostname === "127.0.0.1" ||
      hostname === "[::1]"
    );
  } catch {
    return false;
  }
}

function getOnlineAppUrl() {
  const configuredUrl =
    process.env.NEXT_PUBLIC_APP_URL?.trim();

  if (!configuredUrl) {
    return DEFAULT_ONLINE_APP_URL;
  }

  try {
    const parsedUrl = new URL(configuredUrl);

    if (
      parsedUrl.protocol !== "http:" &&
      parsedUrl.protocol !== "https:"
    ) {
      return DEFAULT_ONLINE_APP_URL;
    }

    return cleanUrl(parsedUrl.origin);
  } catch {
    return DEFAULT_ONLINE_APP_URL;
  }
}

export function getDefaultPublicAppUrl() {
  return getOnlineAppUrl();
}

export function getPublicAppUrl(request: Request) {
  const requestOrigin = cleanUrl(
    new URL(request.url).origin,
  );

  if (isLocalUrl(requestOrigin)) {
    return requestOrigin;
  }

  return getOnlineAppUrl();
}

export function getReceiptUrl(
  baseUrl: string,
  pedidoId: string,
) {
  return `${cleanUrl(baseUrl)}/recibo/${encodeURIComponent(
    pedidoId,
  )}`;
}
