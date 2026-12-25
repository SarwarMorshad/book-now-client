/** Who runs Book Now. Set these in .env.production: they are public, and the legal pages and Help show them. */
export const BUSINESS_NAME = import.meta.env.VITE_BUSINESS_NAME;
export const BUSINESS_ADDRESS = import.meta.env.VITE_BUSINESS_ADDRESS;
export const SUPPORT_EMAIL = import.meta.env.VITE_SUPPORT_EMAIL;

/** True while payments use Stripe's test mode, where no real money moves. */
export const TEST_MODE = Boolean(import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY?.startsWith("pk_test"));
