export async function checkLinks(links, { concurrency = 5, timeoutMs = 8000, fetchImpl = fetch } = {}) {
  const results = [];
  const queue = [...links];

  const workers = Array.from({ length: Math.max(1, concurrency) }, async () => {
    while (queue.length) {
      const link = queue.shift();
      if (!link) break;
      results.push(await checkOne(link, timeoutMs, fetchImpl));
    }
  });

  await Promise.all(workers);
  return results;
}

async function checkOne(url, timeoutMs, fetchImpl) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    let response;
    try {
      response = await fetchImpl(url, {
        method: 'HEAD',
        redirect: 'follow',
        signal: controller.signal
      });
    } catch {
      response = await fetchImpl(url, {
        method: 'GET',
        redirect: 'follow',
        signal: controller.signal
      });
    }

    return {
      url,
      ok: response.ok,
      status: response.status,
      finalUrl: response.url
    };
  } catch (error) {
    return {
      url,
      ok: false,
      status: 0,
      finalUrl: url,
      error: error?.name === 'AbortError' ? `Timeout after ${timeoutMs}ms` : String(error)
    };
  } finally {
    clearTimeout(timer);
  }
}
