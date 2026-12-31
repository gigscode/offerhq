import type { Metadata } from 'next'
import ApplyForm from './apply-form'

export const metadata: Metadata = {
  title: 'Apply for the Offer Development Sprint | OfferHQ',
  description:
    'Apply for a 1-on-1, done-with-you service that helps skilled professionals turn what they know into a clear, properly packaged offer.',
  robots: { index: true, follow: true },
}

export default function ApplyPage() {
  return <ApplyForm />
}
