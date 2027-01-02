# Payments, email and WhatsApp: integration guide

**Customers:** India and the USA
**Status:** Plan. Only the WhatsApp chat links are built.
**Prices checked:** 3 January 2027. Many come from third-party guides, so confirm them on the provider's own page before you sign up.

## 1. Summary

| Need | Service | India | USA | Cost to start |
|---|---|---|---|---|
| Online payment | **Razorpay** | UPI, cards, netbanking, wallets | International cards, after Razorpay approves them | A fee on each payment. One guide also reports a one-time ₹199 KYC fee |
| Order emails and offers | **Brevo** | Yes | Yes, the main channel | Free up to 300 emails a day |
| Customer chat | **WhatsApp Business app** and a link on the site | Yes | Yes | Free |
| Automatic order messages | **WhatsApp Cloud API** (Meta) | Yes | Order updates only, no offers | A small fee per message |

Every customer gets email. WhatsApp is an extra for those who agree to it.

### Why these services

- **Razorpay:** one account covers Indian payment methods and international cards, and it has official .NET steps.
- **Brevo:** one account covers both order emails and offers. Offers to US customers must go by email, because WhatsApp doesn't deliver them there.
- **WhatsApp Cloud API direct from Meta:** no monthly platform fee. Resellers add their own charges in return for a ready-made inbox.

Sections 5 and 6 compare the alternatives. The backups are **Cashfree** for payments and **Resend** for email.

## 2. What is free and what you pay for

### Free

- Razorpay test mode
- Brevo free plan: 300 emails a day
- WhatsApp Business app and the chat links on the site
- Meta Business account and business verification
- WhatsApp replies to customers: the first 1,000 a month for each number

### Buy or arrange

| Item | Needed for | Cost |
|---|---|---|
| Domain name | Website, and sending email from your own address | Yearly fee |
| Hosting with HTTPS | Payments need a live, secure site | Monthly fee |
| Business mailbox, such as `hello@your-domain` | Receiving customer replies. Brevo only sends | Monthly fee for most providers |
| Separate business SIM | WhatsApp | SIM and recharge |
| Import Export Code (IEC) | Razorpay asks for it when you export physical goods | Government fee |
| Insured international courier | US orders | Per parcel |
| Brevo paid plan | Only above 300 emails a day | From about $9 a month |

### Charged on use

| What | Rate | Example |
|---|---|---|
| Razorpay, Indian payment | About 2% + 18% GST on the fee | ₹45,000 order: about ₹1,062 |
| Razorpay, Amex, EMI, corporate cards | About 3% + GST | ₹45,000 order: about ₹1,593 |
| Razorpay, international card | About 3% + GST | ₹45,000 order: about ₹1,593 |
| WhatsApp order update, India | About ₹0.115 + GST | 1,000 messages: about ₹136 |
| WhatsApp offer, India | About ₹0.86 + GST | 1,000 messages: about ₹1,018 |
| WhatsApp order update, USA | About $0.0034 | 1,000 messages: about $3.40 |
| WhatsApp offer, USA | Not delivered by Meta | Use email |

## 3. India and USA differences

| | India | USA |
|---|---|---|
| Currency | INR | USD |
| Payment | UPI, cards, netbanking, wallets | International cards |
| Payment limit | UPI for jewellery: reported as ₹2 lakh per payment, and some banks allow less. Offer bank transfer above that | Depends on the card and on Razorpay's limits for your account |
| Order updates | Email and WhatsApp | Email first, WhatsApp if they agree |
| Offers | Email and WhatsApp | Email only |
| Tax and duty | GST invoice. PAN is generally needed above ₹2 lakh | US import duty, reported at about 15.5% for gold jewellery from India, with no duty-free minimum |
| Shipping | Insured domestic courier | Insured international courier and export papers |

**Say clearly at checkout who pays US duty.** The rate has changed several times, so confirm it with your courier or customs agent before launch. Ask your CA about GST on exports, PAN and export papers.

## 4. What must be built first

1. **Login and API security.** Every endpoint is open today. Payments and orders must not be added until the API knows who is calling.
2. **Orders and checkout.** There are no order tables yet, and the checkout button only shows a message.
3. **Stock updates.** Nothing reduces stock today, so a single piece could be sold twice.

## 5. Payments (Razorpay)

### Alternatives

Add 18% GST to every fee.

| Option | Indian payments | International cards | Verdict |
|---|---|---|---|
| **Razorpay** | About 2% | About 3% | First choice. One account for both countries, with .NET steps |
| **Cashfree** | About 1.95% | About 2.99% | Backup. Slightly cheaper |
| **PayU** | About 2% | About 3% | Similar price, no clear advantage |
| **CCAvenue** | Ask for a quote | 3% to 4.99%, sources differ | Get a written quote first |
| **PayPal** | Not available for Indian customers | 4.4% + $0.30, plus about 3% currency conversion | Possible extra button for US customers later |
| **Stripe** | Invite-only for Indian businesses | Invite-only | Not an option now |

On a ₹45,000 US order, Razorpay costs about ₹1,600 and PayPal about ₹3,700, including GST. Many US buyers know PayPal, so consider adding it if they drop off at payment.

### Questions to ask Razorpay and Cashfree

Ask both, and get the answers in writing. Choose the one that approves US cards with a high enough limit. That matters more than a small difference in fees.

- [ ] Do you accept gold and diamond jewellery businesses?
- [ ] Will you enable US cards for us?
- [ ] Can we charge in USD?
- [ ] What is the largest single payment, in India and from the USA? Our most expensive product is ₹20 lakh.
- [ ] What are our exact fees, including setup, KYC and currency conversion?
- [ ] When does the money reach our bank, for Indian and for US payments?
- [ ] Which documents do you need for exports?
- [ ] What do refunds and chargebacks cost, and is the original fee returned?

### Account setup (owner)

1. Sign up as a business. Complete KYC with PAN, GST and bank details.
2. Publish these pages on the site: Terms and Conditions, Privacy Policy, Refund and Cancellation Policy, Shipping Policy. Razorpay won't enable international payments without them.
3. Request international payments, and provide the IEC.

### How a payment works

1. The customer confirms the address and clicks Pay.
2. The backend works out the total from its own prices, saves the order as `PendingPayment`, and holds the stock for about 15 minutes.
3. The backend creates a Razorpay order and returns its ID to the browser.
4. Razorpay's window opens. Card details never reach our server.
5. The browser sends the result to the backend, which checks Razorpay's signature.
6. Razorpay also calls our webhook. This records the payment even if the customer closed the browser.
7. The order becomes `Paid`, stock goes down, the coupon use is counted, and the confirmation is sent.

### Rules for the code

- Never take a price, total or currency rate from the browser.
- Send amounts in the smallest unit: ₹500 is `50000`, and $5 is `500`.
- Check the signature on the webhook's raw body, before reading it as JSON.
- Razorpay can send the same event twice. Save the event ID with a unique index, and ignore repeats.
- Save the currency and exchange rate on the order, so a later rate change doesn't alter it.

### Decision: how US customers pay

| Option | For | Against |
|---|---|---|
| **Charge in USD** (recommended) | The customer pays the price they saw | Needs Razorpay approval. The exchange rate affects what you receive |
| Show USD, charge in INR | Simpler | The card statement differs from the price shown, which can cause disputes |

## 6. Email (Brevo)

### Alternatives

| Option | Free plan | Paid | Verdict |
|---|---|---|---|
| **Brevo** | 300 emails a day | From about $9 a month | First choice. Order emails and offers in one account |
| **Resend** | 3,000 a month, 100 a day | $20 a month for 50,000 | Backup. Simple for developers. Offers are priced separately |
| **ZeptoMail** (Zoho) | Not confirmed | About $2.50 for 10,000 | Cheap, but made for order emails. Offers need another tool |
| **Amazon SES** | Not confirmed | About $0.10 to $0.16 per 1,000 | Cheapest at high volume, but more setup |
| **Gmail** | – | – | Don't use. Not built for automatic shop emails, and has low sending limits |

### Account setup (owner)

1. Create a Brevo account and add your domain.
2. Add the SPF, DKIM and DMARC records Brevo gives you to the domain's DNS. Without them, emails often land in spam.
3. Create a sender, such as `orders@your-domain`.

### Emails to send

| Email | When | Type |
|---|---|---|
| Confirm your email address | Registration | Transactional |
| Reset password | Customer asks | Transactional |
| Order confirmed, with invoice | Payment received | Transactional |
| Payment failed | Payment fails | Transactional |
| Shipped, with tracking | Admin marks it shipped | Transactional |
| Delivered | Admin marks it delivered | Transactional |
| Refund processed | Refund made | Transactional |
| New order alert | Payment received | To the shop |
| Offers and newsletter | You send a campaign | Marketing, needs consent |

Marketing emails need an unsubscribe link and your postal address, which US law requires. Order emails and offers share the 300 a day limit, so a large campaign could block order emails. Move to a paid plan before sending campaigns.

## 7. WhatsApp

### Level 1: chat links (built)

- "Enquire on WhatsApp" on the product page, with the product name, SKU and link typed in
- "Chat on WhatsApp" in the footer
- The number on the Contact page

**To switch it on,** set `contactConfig.whatsappNumber` in `src/config/app.js`, with the country code. The links stay hidden while it is empty. An Indian number works for US customers.

### Level 2: automatic order messages (later)

1. Create a Meta Business account and verify the business.
2. Create a Meta app with WhatsApp, and connect the number. Meta can allow one number on both the Business app and the API. It checks each number when you connect it.
3. Get the message templates approved: order confirmed, shipped, delivered.
4. Add a payment method for the message charges.

### Rules

- Ask for consent with a checkbox that isn't already ticked, and save the date.
- After a customer writes to you, you can reply freely for 24 hours. After that, use an approved template.
- Don't send offers to US numbers. Meta has not delivered them since 1 April 2025.
- Meta is reported to be moving offers to a separate API on 13 October 2027. Order updates aren't affected.

## 8. Code changes

### Backend (`Regnor-Backend`)

| Area | Change |
|---|---|
| New entities | `Order`, `OrderItem`, `Payment`, `PaymentEvent`, `NotificationLog` |
| `Order` | Customer, status, currency, exchange rate, subtotal, discount, shipping, tax, total, and a copy of the delivery address with country, state and postcode or ZIP |
| `OrderItem` | A copy of the product name, SKU and price at the time of sale |
| `UserMaster` | Email confirmed, email offers consent, WhatsApp consent, and consent dates |
| Product stock | Hold at checkout, reduce when paid, release if payment fails or runs out of time |
| Coupon | Increase `UsedCount` when an order is paid, and enforce `UsageLimit` |
| New services | `IPaymentService` (Razorpay), `IEmailService` (Brevo), `IWhatsAppService` (Meta). Keep each provider's code behind its interface, so changing provider doesn't change checkout |
| Sending messages | Save each message in `NotificationLog`, and send it from a background service with retries. A failed email must never fail an order |
| Exchange rate | Move it from the frontend to the backend, because the backend must set the amount charged |

**Planned endpoints**

| Endpoint | Used by |
|---|---|
| `POST /api/Order/CreateOrder` | Customer |
| `GET /api/Order/GetMyOrders` | Customer |
| `POST /api/Payment/VerifyPayment` | Customer |
| `POST /api/Payment/RazorpayWebhook` | Razorpay. No login, but the signature is always checked |
| `GET /api/Order/GetAllOrders` | Staff |
| `PUT /api/Order/UpdateOrderStatus/{id}` | Staff |
| `POST /api/Payment/RefundPayment/{orderId}` | Owner |

### Storefront (`jwellery`)

| Area | Change |
|---|---|
| Checkout page (new) | Address, country, order summary, duty notice for the USA, consent boxes, Pay button |
| Order result page (new) | Success or failure, with a way to try again |
| Account page | Order history, order details, saved addresses |
| Registration | Country, and phone numbers outside India. Today it uses the city list only |
| Login | Forgot password |
| Cart | Replace the "Checkout is a preview" message |
| Policy pages | Add Terms and Refund pages. Replace the placeholder Shipping, FAQ and Privacy text |
| Newsletter form | Save the email to Brevo. Today it says thank you but saves nothing |

### Admin (`jwellery`)

| Area | Change |
|---|---|
| Orders | Replace the sample data. Add status, tracking number and refund |
| Customers | Connect to the customer API |
| Dashboard and reports | Use real orders |
| Settings | Save in the database: WhatsApp number, exchange rate, shipping fees |

## 9. Secret keys

| Setting (environment variable) | From |
|---|---|
| `Razorpay__KeyId`, `Razorpay__KeySecret`, `Razorpay__WebhookSecret` | Razorpay |
| `Brevo__ApiKey` | Brevo |
| `WhatsApp__AccessToken`, `WhatsApp__PhoneNumberId`, `WhatsApp__AppSecret`, `WhatsApp__VerifyToken` | Meta |

- Keep them only on the server. For development, use .NET user secrets.
- Never put them in the frontend, in `appsettings.json`, in git or in a chat. Only the Razorpay Key ID may reach the browser.
- Use separate keys for test and live.

## 10. Order of work

| Phase | Work | Done when |
|---|---|---|
| 1 | Add the WhatsApp number | The button opens a chat with the shop |
| 2 | Login and API security | No change can be made without signing in |
| 3 | Brevo: email confirmation and password reset | Emails reach Gmail and Outlook inboxes, not spam |
| 4 | Orders, checkout and stock | An order is saved and its stock is held |
| 5 | Razorpay in test mode, INR | Success, failure, closed browser, repeated webhook and refund all work |
| 6 | Order emails and the admin order screen | Each status change sends the right email |
| 7 | Live payments in India | One small real payment is made and refunded |
| 8 | USD payments and US shipping | One real US card payment is made and refunded |
| 9 | WhatsApp order messages | Sent only to customers who agreed |

**Start the approvals now,** while phase 2 is being built: Razorpay KYC, international payments, IEC and Meta verification.

## 11. Decisions needed from the owner

- [ ] Payment gateway, after Razorpay and Cashfree answer the questions in section 5
- [ ] WhatsApp business number
- [ ] Domain for the site and email. The site now shows `hello@regnor.com`. Confirm that you own that domain
- [ ] Charge US customers in USD or INR
- [ ] Who pays US import duty
- [ ] Shipping fees for India and the USA. Does free shipping over ₹7,500 include the USA?
- [ ] Return period and who pays return shipping, for each country
- [ ] Exchange rate, and how often to update it. It is now ₹93.6 per dollar, set by hand
- [ ] Cash on delivery: yes or no
- [ ] Largest order that can be paid online

## 12. Sources

**Razorpay**

- [Pricing](https://razorpay.com/pricing)
- [.NET integration steps](https://razorpay.com/docs/payments/server-integration/dot-net/integration-steps)
- [International payments](https://next.razorpay.com/docs/payments/payments/international-payments/)
- [Webhook events for orders](https://razorpay.com/docs/webhooks/payloads/orders)

**Payment alternatives**

- [Gateway charges compared](https://upimdrcalculator.com/payment-gateway-charges/)
- [Gateways in India, 2027](https://geekletters.com/payment-gateway-india-and-charges/)
- [PayPal fees in India](https://www.skydo.com/compare/paypal-pricing)
- [Stripe for Indian exporters](https://stripe.com/docs/india-exports)

**UPI limits**

- [Cashfree: UPI transaction limits](https://www.cashfree.com/docs/payments/manage/payment-methods/upi-transaction-limits.md)

**Email**

- [Resend pricing](https://resend.com/pricing)
- [ZeptoMail pricing, from Zoho](https://www.zoho.com/cpaas/articles/sendgrid-alternatives.html)
- [Transactional email prices compared](https://lazydevsagency.com/blog/best-transactional-email-apis)
- [Email providers compared](https://makerkit.dev/blog/saas/best-transactional-email-provider-saas)

**WhatsApp**

- [India message rates](https://voxvalley.com/whatsapp-business-api-pricing-india.html)
- [Offers to US numbers](https://www.wati.io/en/blog/whatsapp-marketing-messages-us-2026/)
- [US rates](https://quickwa.com/blog/best-whatsapp-business-api-provider-usa)
- [One number on the app and the API](https://whautomate.com/whatsapp-coexistence)

**US duty**

- [Duty on jewellery from India](https://aurmae.com/guides/customs-duty-on-jewelry-from-india-us)
- [Tariff rates and costs](https://argentia.in/blog/us-import-duty-jewelry-from-india/)
