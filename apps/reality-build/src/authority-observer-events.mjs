export function createAuthorityObserverEvents() {
  const clients = new Set();

  function write(client, text) {
    if (client.response.destroyed || client.response.writableEnded) {
      clients.delete(client);
      return;
    }
    if (client.response.write(text)) return;
    client.blocked = true;
    client.response.once('drain', () => {
      client.blocked = false;
      const revision = client.pending;
      client.pending = null;
      if (revision) send(client, revision);
    });
  }

  function send(client, revision) {
    if (client.blocked) {
      client.pending = revision;
      return;
    }
    if (revision.etag === client.etag) return;
    client.etag = revision.etag;
    write(client, `event: snapshot\ndata: ${JSON.stringify(revision)}\n\n`);
  }

  const heartbeat = setInterval(() => {
    for (const client of clients) if (!client.blocked) write(client, ': heartbeat\n\n');
  }, 15_000);
  heartbeat.unref();

  return {
    subscribe(response, revision) {
      const client = {response, etag: undefined, blocked: false, pending: null};
      clients.add(client);
      const disconnect = () => clients.delete(client);
      response.once('close', disconnect);
      response.once('error', disconnect);
      response.writeHead(200, {
        'content-type': 'text/event-stream; charset=utf-8',
        'cache-control': 'no-store',
        connection: 'keep-alive',
      });
      send(client, revision);
    },
    publish(revision) {
      for (const client of clients) send(client, revision);
    },
  };
}
