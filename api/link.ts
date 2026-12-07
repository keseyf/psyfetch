import { proxy } from './_proxy.js'

export const POST = (request: Request) => proxy(request, 'link')
