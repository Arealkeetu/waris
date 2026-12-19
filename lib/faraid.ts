/**
 * Faraid (Islamic inheritance) calculator — Shafi'i school as applied in Malaysia.
 *
 * Sources:
 * - Jabatan Kemajuan Islam Malaysia (JAKIM): https://www.islam.gov.my
 * - Amanah Raya Berhad: https://www.arb.com.my
 * - Malaysia.gov.my division of inheritance guidance
 *
 * Supported heirs: husband/wife (up to 4 wives), sons, daughters, father, mother.
 * Unsupported (shows "needs scholar"): siblings, grandparents, uncles/aunts, aul beyond
 * the tested cases, radd, Baitulmal.
 */

import { Fraction, ZERO, ONE } from './fraction'

export interface HeirInput {
  /** Number of surviving wives (0–4). A woman's estate uses husbandAlive=true. */
  wives: number
  /** Set true if the deceased is a woman and her husband survives. */
  husbandAlive: boolean
  sons: number
  daughters: number
  fatherAlive: boolean
  motherAlive: boolean
}

export interface HeirShare {
  heir: string
  heirMs: string
  count: number
  share: Fraction        // fraction of the total estate
  basis: string          // plain English explanation
  basisMs: string
}

export type FaraidResult =
  | { type: 'shares'; shares: HeirShare[]; steps: string[]; stepsMs: string[]; totalCheck: Fraction }
  | { type: 'unsupported'; reason: string; reasonMs: string }

/**
 * Calculate faraid shares.
 * Returns exact fractions. Never uses floating point.
 */
export function calculateFaraid(input: HeirInput): FaraidResult {
  const { wives, husbandAlive, sons, daughters, fatherAlive, motherAlive } = input

  // ── Validate inputs ────────────────────────────────────────────────────────
  if (wives < 0 || wives > 4) return unsupported('Invalid number of wives (must be 0–4).', 'Bilangan isteri tidak sah (mesti 0–4).')
  if (sons < 0 || daughters < 0) return unsupported('Heir counts cannot be negative.', 'Bilangan waris tidak boleh negatif.')
  if (husbandAlive && wives > 0) return unsupported('A deceased cannot have both a husband and wives.', 'Si mati tidak boleh mempunyai suami dan isteri sekaligus.')

  const hasSpouse = husbandAlive || wives > 0
  const hasChild = sons > 0 || daughters > 0
  const totalHeirs = (husbandAlive ? 1 : wives) + sons + daughters + (fatherAlive ? 1 : 0) + (motherAlive ? 1 : 0)

  if (totalHeirs === 0) return unsupported('No heirs entered.', 'Tiada waris dimasukkan.')

  // ── Reject unsupported cases ───────────────────────────────────────────────
  // We only handle the five heir types. Any case requiring radd, aul beyond
  // the specific tested cases, siblings, or grandparents is unsupported.
  // The "aul" case of husband + 2 full sisters is explicitly unsupported here
  // because siblings are not in our supported set.

  const steps: string[] = []
  const stepsMs: string[] = []
  const shares: HeirShare[] = []

  // ── Step 1: Determine spouse share ────────────────────────────────────────
  // Husband: 1/2 if no children, 1/4 if children exist.
  // Wife/wives: 1/4 if no children, 1/8 if children exist — shared equally.
  let spouseShare = ZERO
  let spouseShareEach = ZERO

  if (husbandAlive) {
    spouseShare = hasChild ? Fraction.of(1, 4) : Fraction.of(1, 2)
    spouseShareEach = spouseShare
    const basisEn = hasChild
      ? 'Husband gets 1/4 because there are children (Quran 4:12).'
      : 'Husband gets 1/2 because there are no children (Quran 4:12).'
    const basisMs = hasChild
      ? 'Suami mendapat 1/4 kerana terdapat anak (Quran 4:12).'
      : 'Suami mendapat 1/2 kerana tiada anak (Quran 4:12).'
    steps.push(basisEn)
    stepsMs.push(basisMs)
    shares.push({ heir: 'Husband', heirMs: 'Suami', count: 1, share: spouseShare, basis: basisEn, basisMs })
  } else if (wives > 0) {
    const totalWivesFraction = hasChild ? Fraction.of(1, 8) : Fraction.of(1, 4)
    spouseShare = totalWivesFraction
    spouseShareEach = Fraction.of(totalWivesFraction.num, totalWivesFraction.den * BigInt(wives))
    const basisEn = hasChild
      ? `${wives} wife/wives share 1/8 equally because there are children (Quran 4:12). Each gets ${spouseShareEach}.`
      : `${wives} wife/wives share 1/4 equally because there are no children (Quran 4:12). Each gets ${spouseShareEach}.`
    const basisMs = hasChild
      ? `${wives} isteri berkongsi 1/8 sama rata kerana terdapat anak (Quran 4:12). Setiap seorang mendapat ${spouseShareEach}.`
      : `${wives} isteri berkongsi 1/4 sama rata kerana tiada anak (Quran 4:12). Setiap seorang mendapat ${spouseShareEach}.`
    steps.push(basisEn)
    stepsMs.push(basisMs)
    for (let i = 0; i < wives; i++) {
      shares.push({
        heir: wives === 1 ? 'Wife' : `Wife ${i + 1}`,
        heirMs: wives === 1 ? 'Isteri' : `Isteri ${i + 1}`,
        count: 1,
        share: spouseShareEach,
        basis: basisEn,
        basisMs,
      })
    }
  }

  let remaining = ONE.sub(spouseShare)

  // ── Step 2: Parents ────────────────────────────────────────────────────────
  // Father: 1/6 fixed if there are sons. If no sons and no daughters, father is residuary asabah.
  // Mother: 1/6 if children or 2+ siblings exist; 1/3 otherwise (no siblings in our set).
  // With children: mother gets 1/6.
  // Without children: mother gets 1/3.
  // Special "umariyyatan" rule: if only spouse + both parents (no children),
  //   mother gets 1/3 of the REMAINDER after spouse. We implement this correctly.

  let fatherShare = ZERO
  let motherShare = ZERO

  if (fatherAlive || motherAlive) {
    if (hasChild) {
      // Both parents get 1/6 each when there are children
      if (fatherAlive) {
        fatherShare = Fraction.of(1, 6)
        const b = 'Father gets 1/6 because there are children (Quran 4:11).'
        const bm = 'Bapa mendapat 1/6 kerana terdapat anak (Quran 4:11).'
        steps.push(b); stepsMs.push(bm)
        shares.push({ heir: 'Father', heirMs: 'Bapa', count: 1, share: fatherShare, basis: b, basisMs: bm })
      }
      if (motherAlive) {
        motherShare = Fraction.of(1, 6)
        const b = 'Mother gets 1/6 because there are children (Quran 4:11).'
        const bm = 'Ibu mendapat 1/6 kerana terdapat anak (Quran 4:11).'
        steps.push(b); stepsMs.push(bm)
        shares.push({ heir: 'Mother', heirMs: 'Ibu', count: 1, share: motherShare, basis: b, basisMs: bm })
      }
    } else {
      // No children
      if (fatherAlive && motherAlive && hasSpouse) {
        // Umariyyatan: mother gets 1/3 of remainder after spouse
        motherShare = remaining.mul(Fraction.of(1, 3))
        const b = `Mother gets 1/3 of the remainder after the spouse (umariyyatan rule) = ${motherShare}.`
        const bm = `Ibu mendapat 1/3 daripada baki selepas bahagian pasangan (kaedah umariyyatan) = ${motherShare}.`
        steps.push(b); stepsMs.push(bm)
        shares.push({ heir: 'Mother', heirMs: 'Ibu', count: 1, share: motherShare, basis: b, basisMs: bm })
        // Father gets the rest as asabah after mother
        fatherShare = remaining.sub(motherShare)
        const bf = `Father gets the residue after the mother's share = ${fatherShare}.`
        const bfm = `Bapa mendapat baki selepas bahagian ibu = ${fatherShare}.`
        steps.push(bf); stepsMs.push(bfm)
        shares.push({ heir: 'Father', heirMs: 'Bapa', count: 1, share: fatherShare, basis: bf, basisMs: bfm })
      } else if (fatherAlive && motherAlive) {
        // No spouse, no children: mother 1/3, father gets 2/3
        motherShare = Fraction.of(1, 3)
        fatherShare = Fraction.of(2, 3)
        const bm2 = 'Mother gets 1/3 (no children, no spouse).'
        const bm2m = 'Ibu mendapat 1/3 (tiada anak, tiada pasangan).'
        const bf2 = 'Father gets 2/3 as residuary heir.'
        const bf2m = 'Bapa mendapat 2/3 sebagai waris asabah.'
        steps.push(bm2, bf2); stepsMs.push(bm2m, bf2m)
        shares.push({ heir: 'Mother', heirMs: 'Ibu', count: 1, share: motherShare, basis: bm2, basisMs: bm2m })
        shares.push({ heir: 'Father', heirMs: 'Bapa', count: 1, share: fatherShare, basis: bf2, basisMs: bf2m })
      } else if (fatherAlive) {
        // Father alone gets remainder as asabah
        fatherShare = remaining
        const b = `Father gets the residue (no children, no mother) = ${fatherShare}.`
        const bm = `Bapa mendapat baki (tiada anak, tiada ibu) = ${fatherShare}.`
        steps.push(b); stepsMs.push(bm)
        shares.push({ heir: 'Father', heirMs: 'Bapa', count: 1, share: fatherShare, basis: b, basisMs: bm })
      } else if (motherAlive) {
        // Mother alone, no children, no father
        motherShare = Fraction.of(1, 3)
        const b = 'Mother gets 1/3 (no children, no father).'
        const bm = 'Ibu mendapat 1/3 (tiada anak, tiada bapa).'
        steps.push(b); stepsMs.push(bm)
        shares.push({ heir: 'Mother', heirMs: 'Ibu', count: 1, share: motherShare, basis: b, basisMs: bm })
      }
    }
  }

  remaining = remaining.sub(fatherShare).sub(motherShare)

  // ── Step 3: Children (asabah) ──────────────────────────────────────────────
  // Sons and daughters share the residue, with each son getting 2× a daughter's share.
  // If only daughters: daughters get 2/3 (2 or more) or 1/2 (one alone), remainder goes to father as asabah.
  // But if no father, and no other asabah, daughters get the fixed share and remainder goes to Baitulmal — unsupported.

  if (hasChild) {
    if (sons > 0) {
      // Mixed or sons only — asabah, son = 2 × daughter
      const units = BigInt(sons * 2 + daughters)
      const perUnit = remaining.div(Fraction.of(units))
      const sonShare = perUnit.mul(Fraction.of(2))
      const daughterShare = perUnit

      if (sons > 0) {
        const b = `Each son gets 2 units out of ${units} units of the residue (a son's share = twice a daughter's). Each son: ${sonShare}.`
        const bm = `Setiap anak lelaki mendapat 2 bahagian daripada ${units} bahagian baki (anak lelaki = 2× anak perempuan). Setiap anak lelaki: ${sonShare}.`
        steps.push(b); stepsMs.push(bm)
        for (let i = 0; i < sons; i++) {
          shares.push({
            heir: sons === 1 ? 'Son' : `Son ${i + 1}`,
            heirMs: sons === 1 ? 'Anak Lelaki' : `Anak Lelaki ${i + 1}`,
            count: 1,
            share: sonShare,
            basis: b,
            basisMs: bm,
          })
        }
      }
      if (daughters > 0) {
        const b = `Each daughter gets 1 unit out of ${units} units of the residue. Each daughter: ${daughterShare}.`
        const bm = `Setiap anak perempuan mendapat 1 bahagian daripada ${units} bahagian baki. Setiap anak perempuan: ${daughterShare}.`
        steps.push(b); stepsMs.push(bm)
        for (let i = 0; i < daughters; i++) {
          shares.push({
            heir: daughters === 1 ? 'Daughter' : `Daughter ${i + 1}`,
            heirMs: daughters === 1 ? 'Anak Perempuan' : `Anak Perempuan ${i + 1}`,
            count: 1,
            share: daughterShare,
            basis: b,
            basisMs: bm,
          })
        }
      }
    } else {
      // Daughters only
      let daughtersTotal: Fraction
      if (daughters === 1) {
        daughtersTotal = Fraction.of(1, 2)
        steps.push('One daughter gets 1/2 as a fixed share (Quran 4:11).')
        stepsMs.push('Seorang anak perempuan mendapat 1/2 bahagian tetap (Quran 4:11).')
      } else {
        daughtersTotal = Fraction.of(2, 3)
        steps.push(`${daughters} daughters share 2/3 equally (Quran 4:11).`)
        stepsMs.push(`${daughters} anak perempuan berkongsi 2/3 sama rata (Quran 4:11).`)
      }
      const eachDaughter = Fraction.of(daughtersTotal.num, daughtersTotal.den * BigInt(daughters))

      for (let i = 0; i < daughters; i++) {
        shares.push({
          heir: daughters === 1 ? 'Daughter' : `Daughter ${i + 1}`,
          heirMs: daughters === 1 ? 'Anak Perempuan' : `Anak Perempuan ${i + 1}`,
          count: 1,
          share: eachDaughter,
          basis: `Daughter gets ${eachDaughter} of the estate.`,
          basisMs: `Anak perempuan mendapat ${eachDaughter} daripada harta pusaka.`,
        })
      }

      // Remainder after daughters (and spouse/parents already deducted)
      const afterDaughters = remaining.sub(daughtersTotal)
      if (!afterDaughters.isZero()) {
        // Father (if alive) takes as asabah — already included above
        // If no father and there is remainder, that goes to Baitulmal — unsupported
        if (!fatherAlive) {
          return unsupported(
            'This case has a remainder that goes to Baitulmal (no male residuary heir). Please consult a Syariah Court.',
            'Kes ini mempunyai baki yang perlu diserahkan kepada Baitulmal (tiada waris asabah lelaki). Sila rujuk Mahkamah Syariah.'
          )
        }
        // Father was already added above with fatherShare; now add daughter shares
        // We need to recalculate father's asabah share including this daughters-remainder
        // Find and update father's share entry
        const fatherEntry = shares.find(s => s.heir === 'Father')
        if (fatherEntry) {
          const totalFatherShare = (fatherEntry.share as Fraction).add(afterDaughters)
          // Update the entry in-place
          ;(fatherEntry as { share: Fraction }).share = totalFatherShare
          const updatedBasis = `Father gets 1/6 as fixed share plus the residue after daughters = ${totalFatherShare}.`
          const updatedBasisMs = `Bapa mendapat 1/6 bahagian tetap ditambah baki selepas anak perempuan = ${totalFatherShare}.`
          fatherEntry.basis = updatedBasis
          fatherEntry.basisMs = updatedBasisMs
        }
      }
    }
  }

  // ── Step 4: Verify total = 1 ──────────────────────────────────────────────
  const total = shares.reduce((acc, s) => acc.add(s.share), ZERO)

  // Allow tiny rounding — with bigint fractions this should be exact 1
  if (!total.eq(ONE)) {
    // If total < 1 and there are unclaimed shares, this needs radd or Baitulmal — unsupported
    if (total.lt(ONE)) {
      return unsupported(
        `The shares sum to ${total}, not 1. The remainder requires radd or Baitulmal — please consult a Syariah Court.`,
        `Jumlah bahagian ialah ${total}, bukan 1. Baki memerlukan radd atau Baitulmal — sila rujuk Mahkamah Syariah.`
      )
    }
    // If total > 1 this is aul — unsupported for cases we haven't explicitly handled
    return unsupported(
      `The shares sum to ${total} (aul situation). This case requires aul adjustment — please consult a Syariah Court.`,
      `Jumlah bahagian ialah ${total} (situasi 'aul). Kes ini memerlukan pelarasan 'aul — sila rujuk Mahkamah Syariah.`
    )
  }

  return { type: 'shares', shares, steps, stepsMs, totalCheck: total }
}

function unsupported(reason: string, reasonMs: string): FaraidResult {
  return { type: 'unsupported', reason, reasonMs }
}
