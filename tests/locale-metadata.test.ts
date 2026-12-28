import { expect, it, vi } from 'vitest'
import { getMessages } from 'next-intl/server'
import { generateMetadata } from '../src/app/[locale]/layout'

vi.mock('next-intl/server', () => ({ getMessages: vi.fn() }))
vi.mock('next/navigation', () => ({ notFound: () => { throw new Error('not found') } }))

it('rejects unsupported route parameters before loading metadata', async () => {
    const params = Promise.resolve({ locale: 'data.php' })
    await expect(generateMetadata({ params })).rejects.toThrow('not found')
    expect(getMessages).not.toHaveBeenCalled()
})
