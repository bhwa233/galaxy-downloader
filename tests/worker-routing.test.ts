import { describe, expect, it, vi } from 'vitest'
import worker from '../worker/index'
import { resolvePublicMetadataDescription } from '../src/lib/seo'
import { i18n } from '../src/lib/i18n/config'

vi.mock('vinext/server/app-router-entry', () => ({
    default: { fetch: () => new Response('router') },
}))
vi.mock('vinext/server/image-optimization', () => ({}))

function fetchPath(path: string, method = 'GET') {
    const env = {
        ASSETS: { fetch: async (request: RequestInfo | URL) => new Response(new Request(request).url) },
        IMAGES: { input: vi.fn() },
    }
    return worker.fetch(new Request('https://example.org' + path, { method }), env,
        { waitUntil: vi.fn(), passThroughOnException: vi.fn() })
}

describe('Worker routing', () => {
    it.each(['/data.php', '/news_sitemap.xml/terms', '/firebase-key.json', '/api/', '/apipaysubmit',
        '/favicon.ico%5C', '/feed.xml.rsc'])('rejects %s before rendering', async path => {
        for (const method of ['GET', 'HEAD', 'POST']) {
            expect((await fetchPath(path, method)).status).toBe(404)
        }
    })

    it.each(['/', '/en', '/zh-tw/terms', '/en.rsc', '/ja/play.rsc', '/privacy', '/robots.txt',
        '/sitemap.xml', '/api/proxy-image?url=https://example.org/a.png', '/api/desktop-release'])(
        'preserves the router for %s', async path => {
            expect(await (await fetchPath(path)).text()).toBe('router')
        })

    it('preserves legacy icon aliases', async () => {
        expect(await (await fetchPath('/favicon.png')).text()).toBe('https://example.org/icons/icon-192x192.png')
    })
})

it('uses default SEO copy for unknown locales and preserves translations', () => {
    const fallback = resolvePublicMetadataDescription(i18n.defaultLocale)
    expect(fallback).toBeTruthy()
    expect(resolvePublicMetadataDescription('data.php')).toBe(fallback)
    expect(resolvePublicMetadataDescription('constructor')).toBe(fallback)
    expect(resolvePublicMetadataDescription('zh')).not.toBe(fallback)
})
