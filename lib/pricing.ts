/**
 * Central pricing configuration for the Offer Development Sprint.
 * Edit values here only — components read from this file.
 */

export type Currency = 'NGN' | 'USD'

export interface PriceTier {
  currency: Currency
  symbol: string
  foundingPrice: number
  standardPrice: number
  upfrontAmount: number
  balanceAmount: number
  foundingUpfront: number
  foundingBalance: number
  maxFoundingClients: number
}

export const PRICING: Record<Currency, PriceTier> = {
  NGN: {
    currency: 'NGN',
    symbol: '₦',
    foundingPrice: 150_000,
    standardPrice: 200_000,
    upfrontAmount: 140_000,     // 70% of standard
    balanceAmount: 60_000,      // 30% of standard
    foundingUpfront: 105_000,   // 70% of founding
    foundingBalance: 45_000,    // 30% of founding
    maxFoundingClients: 3,
  },
  USD: {
    currency: 'USD',
    symbol: '$',
    foundingPrice: 500,
    standardPrice: 750,
    upfrontAmount: 525,         // 70% of standard
    balanceAmount: 225,         // 30% of standard
    foundingUpfront: 350,       // 70% of founding
    foundingBalance: 150,       // 30% of founding
    maxFoundingClients: 3,
  },
}

export function formatPrice(amount: number, currency: Currency): string {
  const tier = PRICING[currency]
  if (currency === 'NGN') {
    return `${tier.symbol}${amount.toLocaleString('en-NG')}`
  }
  return `${tier.symbol}${amount.toLocaleString('en-US')}`
}
