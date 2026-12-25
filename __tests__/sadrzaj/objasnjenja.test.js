// Pitanje bez spremljenog objašnjenja u simulatoru nudi AI, pa svaki klik troši tokene.
import { readdirSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'

// Ključ treba provjeriti u službenom izvoru prije pisanja objašnjenja.
const CEKA_PROVJERU = ['soc/2010_ljeto/24']

function bezObjasnjenja(predmet, treba) {
  const dir = path.resolve(process.cwd(), 'lib/data', predmet, 'secrets')
  return readdirSync(dir).filter((file) => file.endsWith('.json')).flatMap((file) =>
    Object.entries(JSON.parse(readFileSync(path.join(dir, file), 'utf8')))
      .filter(([, zapis]) => zapis.sol && treba(zapis) && !zapis.exp?.trim())
      .map(([id]) => `${predmet}/${file.replace('.json', '')}/${id}`))
}

describe('spremljena objašnjenja', () => {
  it('sociologija ih ima za sva pitanja zatvorenog tipa', () => {
    const zatvoreno = ['mc', 'ms', 'mat', 'fb']
    expect(bezObjasnjenja('soc', (zapis) => zatvoreno.includes(zapis.type))).toEqual(CEKA_PROVJERU)
  })
})
