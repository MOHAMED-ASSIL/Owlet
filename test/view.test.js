const test = require('node:test');
const assert = require('node:assert/strict');
const { createView } = require('../src/view');

test('without a session, a closed panel leaves only the tray icon', () => {
  const view = createView();
  assert.equal(view.size('idle'), 'hidden');
  view.open(); assert.equal(view.size('idle'), 'open');
  view.close(0); assert.equal(view.size('idle'), 'hidden');
});

test('during a session, closing the panel shows the branch in every phase', () => {
  const view = createView();
  view.open(); assert.equal(view.size('focus'), 'open');
  view.close(0);
  for (const phase of ['focus', 'break', 'waiting']) assert.equal(view.size(phase), 'minimized');
});

test('a hidden owl stays hidden until it is minimized again', () => {
  const view = createView();
  view.open(); view.closeTo('hidden'); view.close(0);
  assert.equal(view.size('focus'), 'hidden');
  view.open(); view.close(1000);
  assert.equal(view.size('focus'), 'hidden');
  view.closeTo('minimized');
  assert.equal(view.size('focus'), 'minimized');
});

test('unknown sizes are ignored', () => {
  const view = createView();
  view.closeTo('nonsense'); assert.equal(view.size('focus'), 'minimized');
});

test('the click that closes the panel does not open it again', () => {
  const view = createView();
  assert.equal(view.click(0), 'open');
  view.open(); assert.equal(view.click(1000), 'close');
  view.close(1000); // the panel lost focus because of the click
  assert.equal(view.click(1100), null);
  assert.equal(view.click(1300), 'open');
});

test('closing twice counts once', () => {
  const view = createView();
  view.open();
  assert.equal(view.close(0), true);
  assert.equal(view.close(200), false);
  assert.equal(view.click(300), 'open');
});
