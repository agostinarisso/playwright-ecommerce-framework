export type Title = 'Mr' | 'Mrs';

export interface UserProfile {
  title: Title;
  firstName: string;
  lastName: string;
  company: string;
  address1: string;
  address2: string;
  country:
    'India' | 'United States' | 'Canada' | 'Australia' | 'Israel' | 'New Zealand' | 'Singapore';
  state: string;
  city: string;
  zipcode: string;
  mobileNumber: string;
  birthDay: string;
  /** Month number, "1" to "12". */
  birthMonth: string;
  birthYear: string;
}

export interface User extends UserProfile {
  name: string;
  email: string;
  password: string;
}

export interface PaymentCard {
  nameOnCard: string;
  number: string;
  cvc: string;
  expiryMonth: string;
  expiryYear: string;
}

export interface ContactMessage {
  name: string;
  email: string;
  subject: string;
  message: string;
}
