// @vitest-environment happy-dom
import { createRoot } from 'react-dom/client'
import React from 'react'
import { describe, expect, test } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'

import About from './about.jsx'
import Home from './home.jsx'
import NetworkConfig from './networkconfig.jsx'
import Video from './video.jsx'
import FCConfig from './flightcontroller.jsx'
import LogBrowser from './logBrowser.jsx'
import NTRIPPage from './ntripcontroller.jsx'
import AdhocConfig from './adhocwifi.jsx'
import CloudConfig from './cloud.jsx'
import UserManagement from './userManagement.jsx'
import PPPConnection from '../server/pppConnection.js'

describe('#apptest()', function () {
  test('homepage renders without crashing', function () {
    const div = document.createElement('div')
    const root = createRoot(div)
    root.render(<Home />)
    root.unmount()
  })

  test('about page renders without crashing', function () {
    const div = document.createElement('div')
    const root = createRoot(div)
    root.render(<About />)
    root.unmount()
  })

  test('networkconfig page renders without crashing', function () {
    const div = document.createElement('div')
    const root = createRoot(div)
    root.render(<NetworkConfig />)
    root.unmount()
  })

  test('video page renders without crashing', function () {
    const div = document.createElement('div')
    const root = createRoot(div)
    root.render(<Video />)
    root.unmount()
  })

  test('flightcontroller page renders without crashing', function () {
    const div = document.createElement('div')
    const root = createRoot(div)
    root.render(<FCConfig />)
    root.unmount()
  })

  test('logging page renders without crashing', function () {
    const div = document.createElement('div')
    const root = createRoot(div)
    root.render(<LogBrowser />)
    root.unmount()
  })

  test('log and media tables use local time and sort media by timestamp', function () {
    const mtimeMs = Date.parse('2024-05-08T07:20:00Z')
    const file = { key: 'first', modified: mtimeMs }
    const newer = { ...file, key: 'second', modified: mtimeMs + 1000 }
    const local = new Date(mtimeMs).toLocaleString(undefined, {
      year: 'numeric', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit', timeZoneName: 'short'
    })
    const logs = LogBrowser.prototype.renderLogTableData([file])
    const media = LogBrowser.prototype.renderMediaTableData([file, newer])
    expect(renderToStaticMarkup(logs)).toContain(local)
    expect(renderToStaticMarkup(media)).toContain(local)
    expect(media.map(row => row.key)).toEqual(['second', 'first'])
  })

  test('media sort preserves fractional milliseconds and the Unix epoch', function () {
    const files = [{ key: 'early', modified: 0 }, { key: 'late', modified: 0.5 }]
    const media = LogBrowser.prototype.renderMediaTableData(files)
    expect(media.map(row => row.key)).toEqual(['late', 'early'])
    expect(files[0].key).toBe('early')
  })

  test('ntrip page renders without crashing', function () {
    const div = document.createElement('div')
    const root = createRoot(div)
    root.render(<NTRIPPage />)
    root.unmount()
  })

  test('adhoc page renders without crashing', function () {
    const div = document.createElement('div')
    const root = createRoot(div)
    root.render(<AdhocConfig />)
    root.unmount()
  })

  test('cloud page renders without crashing', function () {
    const div = document.createElement('div')
    const root = createRoot(div)
    root.render(<CloudConfig />)
    root.unmount()
  })

  test('user page renders without crashing', function () {
    const div = document.createElement('div')
    const root = createRoot(div)
    root.render(<UserManagement />)
    root.unmount()
  })

  test('PPP connection page renders without crashing', function () {
    const div = document.createElement('div')
    const root = createRoot(div)
    root.render(<PPPConnection />)
    root.unmount()
  })
})