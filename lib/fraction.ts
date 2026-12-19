/**
 * Exact rational arithmetic — no floating point in faraid calculations.
 * Uses BigInt without literal syntax (n suffix) for broader TypeScript target compatibility.
 */

const BIGINT_0 = BigInt(0)
const BIGINT_1 = BigInt(1)
const BIGINT_2 = BigInt(2)
const BIGINT_NEG1 = BigInt(-1)

function gcd(a: bigint, b: bigint): bigint {
  a = a < BIGINT_0 ? a * BIGINT_NEG1 : a
  b = b < BIGINT_0 ? b * BIGINT_NEG1 : b
  while (b !== BIGINT_0) {
    const t = b
    b = a % b
    a = t
  }
  return a
}

export class Fraction {
  readonly num: bigint
  readonly den: bigint

  constructor(num: bigint | number, den: bigint | number = 1) {
    const n = BigInt(num)
    const d = BigInt(den)
    if (d === BIGINT_0) throw new Error('Division by zero')
    const g = gcd(n < BIGINT_0 ? n * BIGINT_NEG1 : n, d < BIGINT_0 ? d * BIGINT_NEG1 : d)
    const sign = d < BIGINT_0 ? BIGINT_NEG1 : BIGINT_1
    this.num = (sign * n) / g
    this.den = (sign * d) / g
  }

  static of(num: bigint | number, den: bigint | number = 1): Fraction {
    return new Fraction(num, den)
  }

  add(other: Fraction): Fraction {
    return new Fraction(this.num * other.den + other.num * this.den, this.den * other.den)
  }

  sub(other: Fraction): Fraction {
    return new Fraction(this.num * other.den - other.num * this.den, this.den * other.den)
  }

  mul(other: Fraction): Fraction {
    return new Fraction(this.num * other.num, this.den * other.den)
  }

  div(other: Fraction): Fraction {
    return new Fraction(this.num * other.den, this.den * other.num)
  }

  eq(other: Fraction): boolean {
    return this.num === other.num && this.den === other.den
  }

  gt(other: Fraction): boolean {
    return this.num * other.den > other.num * this.den
  }

  lt(other: Fraction): boolean {
    return this.num * other.den < other.num * this.den
  }

  isZero(): boolean {
    return this.num === BIGINT_0
  }

  toString(): string {
    if (this.den === BIGINT_1) return this.num.toString()
    return `${this.num}/${this.den}`
  }

  toDecimal(places = 4): string {
    const factor = BigInt(10) ** BigInt(places)
    const scaled = (this.num * factor) / this.den
    const str = scaled.toString().padStart(places + 1, '0')
    const intPart = str.slice(0, str.length - places)
    const fracPart = str.slice(str.length - places).replace(/0+$/, '')
    return fracPart ? `${intPart}.${fracPart}` : intPart
  }
}

export const ZERO = Fraction.of(0)
export const ONE = Fraction.of(1)
