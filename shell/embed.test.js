import { test } from 'node:test'
import assert from 'node:assert/strict'
import { isShellHello, shellPlacement, SHELL_SOURCE } from './embed.js'

test('recognises the shell hello', () => {
  assert.equal(isShellHello({ source: SHELL_SOURCE, type: 'hello', version: 1, standalone: true }), true)
  assert.equal(isShellHello({ source: 'hands-on-public-event', type: 'hello' }), false)
})

test('keeps a feature local until the page is embedded', () => {
  const map = { 'plan.generator': 'external', checkin: 'in-shell' }
  assert.equal(shellPlacement(map, 'plan.generator', false), 'local')
  assert.equal(shellPlacement(map, 'plan.generator', true), 'external')
  assert.equal(shellPlacement(map, 'checkin', true), 'in-shell')
  assert.equal(shellPlacement(map, 'unknown', true), 'in-shell')
})
