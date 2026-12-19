import type { Address, PaymentMethodId } from '@/types'

export const savedAddresses: Address[] = [
  { id: 'home', label: 'Home', name: 'Asha Rao', phone: '9876543210', line1: '402, Banyan Heights', line2: '12th Main, Indiranagar', city: 'Bengaluru', state: 'Karnataka', pincode: '560038' },
  { id: 'work', label: 'Work', name: 'Asha Rao', phone: '9876543210', line1: '3rd Floor, Clocktower House', line2: 'Residency Road', city: 'Bengaluru', state: 'Karnataka', pincode: '560025' },
]

export const states = ['Andaman and Nicobar Islands', 'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chandigarh', 'Chhattisgarh', 'Dadra and Nagar Haveli and Daman and Diu', 'Delhi', 'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jammu and Kashmir', 'Jharkhand', 'Karnataka', 'Kerala', 'Ladakh', 'Lakshadweep', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Puducherry', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal']

export const upiApps = [
  { id: 'gpay', name: 'Google Pay' },
  { id: 'phonepe', name: 'PhonePe' },
  { id: 'paytm', name: 'Paytm' },
] as const
export type UpiAppId = (typeof upiApps)[number]['id']

export const popularBanks = ['State Bank of India', 'HDFC Bank', 'ICICI Bank', 'Axis Bank', 'Kotak Mahindra Bank', 'Punjab National Bank']
export const allBanks = [...popularBanks, 'AU Small Finance Bank', 'Bandhan Bank', 'Bank of Baroda', 'Bank of India', 'Bank of Maharashtra', 'Canara Bank', 'Central Bank of India', 'City Union Bank', 'CSB Bank', 'DBS Bank India', 'Dhanlaxmi Bank', 'Federal Bank', 'IDBI Bank', 'IDFC First Bank', 'Indian Bank', 'Indian Overseas Bank', 'IndusInd Bank', 'Jammu and Kashmir Bank', 'Karnataka Bank', 'Karur Vysya Bank', 'Punjab and Sind Bank', 'RBL Bank', 'South Indian Bank', 'Tamilnad Mercantile Bank', 'UCO Bank', 'Union Bank of India', 'Yes Bank'].sort()

/** Masked, invented card. No full number exists anywhere in the app. */
export const savedCard = { network: 'rupay' as const, last4: '4242', expiry: '08/29', bank: 'HDFC Bank' }

/** Published test number, safe to type into the demo form. */
export const testCard = { number: '4111 1111 1111 1111', expiry: '12/30', cvv: '123', name: 'Asha Rao' }

export const slots = [
  { id: 'morning', name: 'Morning', hours: '8 am to 12 pm' },
  { id: 'afternoon', name: 'Afternoon', hours: '12 to 4 pm' },
  { id: 'evening', name: 'Evening', hours: '4 to 9 pm' },
]

export const methods: { id: PaymentMethodId; name: string; note: string }[] = [
  { id: 'upi', name: 'UPI', note: 'Google Pay, PhonePe, Paytm or any UPI ID' },
  { id: 'card', name: 'Card', note: 'Visa, Mastercard or RuPay' },
  { id: 'netbanking', name: 'Net banking', note: 'All major Indian banks' },
  { id: 'cod', name: 'Cash on delivery', note: 'Pay when it arrives' },
]
