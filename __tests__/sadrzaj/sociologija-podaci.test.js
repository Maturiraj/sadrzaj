// Ključ u secrets/ mora se moći dati u sučelju, inače je točan odgovor uvijek netočan.
import { readdirSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'

const read = (...parts) => JSON.parse(readFileSync(path.resolve(process.cwd(), ...parts), 'utf8'))
const exams = readdirSync(path.resolve(process.cwd(), 'content/soc/exams')).filter((file) => file.endsWith('.json'))
const questions = exams.flatMap((file) => {
  const secrets = read('lib/data/soc/secrets', file)
  return read('content/soc/exams', file).qs.map((q) => ({ at: `${file.replace('.json', '')}/${q.id}`, q, sol: secrets[q.id]?.sol }))
})
const failing = (test) => questions.filter(test).map(({ at }) => at)

describe('podaci sociologije', () => {
  it('svako zatvoreno pitanje ima ključ među ponuđenim odgovorima', () => {
    const offered = (q) => 'ABCDEFGH'.slice(0, q.opts?.length ?? 0)
    expect(failing(({ q, sol }) => q.type === 'mc' && !(sol?.cl && offered(q).includes(sol.cl)))).toEqual([])
    expect(failing(({ q, sol }) => q.type === 'ms'
      && !(sol?.cls?.length === q.nsel && sol.cls.every((letter) => offered(q).includes(letter))))).toEqual([])
  })

  it('parovi se doslovno podudaraju s ponuđenim tekstom', () => {
    expect(failing(({ q, sol }) => q.type === 'mat' && !(sol?.pairs?.length === q.items.length
      && sol.pairs.every((pair) => q.items.includes(pair.l) && q.opts.includes(pair.r))))).toEqual([])
  })

  it('tekst nema ostataka uvoza iz PDF-a', () => {
    const text = ({ q, sol }) => JSON.stringify([q, sol ?? null])
    expect(failing((entry) => /[\u0400-\u04ff]|\\\\u[0-9a-f]{4}/i.test(text(entry)))).toEqual([])
    expect(failing((entry) => /\b(drustv|kljucn|vrsnjac)/i.test(text(entry)))).toEqual([])
    expect(failing(({ q }) => /^\p{Ll}/u.test(q.q))).toEqual([])
    expect(failing(({ q }) => q.opts?.some((option) => /\p{Ll}\.? \d{1,2}$/u.test(option)))).toEqual([])
  })

  it('potpitanje nosi najviše jednu oznaku crte za odgovor', () => {
    expect(failing(({ q }) => /[?.] [^?.]{2,90}: ?_? ?[^?.:]{2,90}: ?_?$/.test(q.q)
      || /^[^?]{2,90}: ?_? ?[^?:]{2,90}: ?_?$/.test(q.q))).toEqual([])
  })

  it('pitanje „koji je od navedenih“ ima ponuđene odgovore, a ogledni odgovor nije samo slovo', () => {
    expect(failing(({ q, sol }) => ['sa', 'es'].includes(q.type)
      && !(String(sol?.ans ?? sol?.ex ?? '').trim().length > 1))).toEqual([])
    expect(failing(({ q }) => ['sa', 'es'].includes(q.type) && /^Koj\p{Ll}+ (se |je |su )?od navedenih/u.test(q.q))).toEqual([])
  })
})
