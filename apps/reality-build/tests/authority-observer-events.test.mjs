import assert from 'node:assert/strict';
import {EventEmitter} from 'node:events';
import test from 'node:test';
import {createAuthorityObserverEvents} from '../src/authority-observer-events.mjs';

test('authority events retain only the latest revision while a connection is backpressured', () => {
  const writes = [];
  const response = new EventEmitter();
  response.writeHead = () => {};
  response.write = frame => {
    writes.push(JSON.parse(frame.split('\n')[1].slice(6)));
    return writes.length > 1;
  };
  const events = createAuthorityObserverEvents();
  const initial = {tick: 0, etag: 'initial'};
  const next = {tick: 1, etag: 'next'};
  const latest = {tick: 2, etag: 'latest'};

  events.subscribe(response, initial);
  events.publish(next);
  events.publish(latest);
  assert.deepEqual(writes, [initial]);

  response.emit('drain');
  events.publish(latest);
  assert.deepEqual(writes, [initial, latest]);

  response.emit('close');
  events.publish({tick: 3, etag: 'after close'});
  assert.deepEqual(writes, [initial, latest]);
});
