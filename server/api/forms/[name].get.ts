import { readFile } from 'node:fs/promises'
import { join } from 'node:path'

export default defineEventHandler(async (event) => {
    console.log('params:', event.context.params)

  const { name } = event.context.params
  const filePath = join(process.cwd(), 'server/data/forms', `${name}.json`)
  
  const content = await readFile(filePath, 'utf-8')
  // console.log('content:', content)
  return JSON.parse(content)
})
