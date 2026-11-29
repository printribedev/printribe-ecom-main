import type { LegalDoc } from '@/components/Legal/LegalPage'

const p = (text: string) => ({ type: 'p' as const, text })
const h3 = (text: string) => ({ type: 'h3' as const, text })
const ul = (...items: string[]) => ({ type: 'ul' as const, items })

export const privacy: LegalDoc = {
  title: 'Privacy Policy',
  updated: '29 November 2026',
  intro:
    'At Printribe, your privacy matters. This Privacy Policy outlines how we collect, use, and safeguard your data when you interact with our website, services, and products. By using our platform, you consent to the practices described in this policy.',
  sections: [
    {
      heading: '1. Information We Collect',
      blocks: [
        p('We may collect the following types of information:'),
        h3('1.1. Personal Information'),
        ul('Name, email, phone number', 'Shipping/billing address and GST details', 'Order details', 'Any files or designs you upload'),
        p('If you accept analytics cookies, we also collect technical data (browser type, IP address, pages visited) to improve your experience. See section 5.'),
        h3('1.2. Usage Data'),
        ul(
          'IP address, browser type, operating system, and device information.',
          'Details about how you interact with our website (e.g., pages visited, features used, session duration), collected through the analytics tools described in section 5.',
        ),
        h3('1.3. Data You Provide'),
        ul('Any content, queries, or files you share for order purposes.', 'Feedback or survey responses submitted through our platform.'),
      ],
    },
    {
      heading: '2. How We Use Your Information',
      blocks: [
        p('We use your information for the following purposes:'),
        ul(
          'To process and deliver your order.',
          'To contact you regarding your inquiry or support request.',
          'To send you order updates or important account notices.',
          'For legal compliance and fraud prevention.',
        ),
      ],
    },
    {
      heading: '3. How We Share Your Information',
      blocks: [
        p('We value your privacy and only share your information under the following circumstances:'),
        ul(
          'With trusted service providers who help us run the website and fulfil your order. These are Razorpay (online payments), Cloudflare (storing uploaded files and designs), Supabase (our database), Vercel (website hosting and cookie-free visit counts), Resend (sending emails), and courier and delivery partners (to deliver your order). We also use GST filing services. Each receives only what it needs for its job.',
          'To comply with legal requirements or respond to lawful requests from public authorities.',
          'In the event of a business transfer, such as a merger, acquisition, or sale of assets.',
        ),
        p('We do not sell your personal information to third parties.'),
      ],
    },
    {
      heading: '4. Data Security',
      blocks: [
        p('We implement industry-standard measures to protect your data, including encryption, secure servers, and access controls. However, no system is completely secure, and we cannot guarantee the absolute security of your information.'),
      ],
    },
    {
      heading: '5. Cookies, Analytics and Your Consent',
      blocks: [
        p('Our website uses cookies and similar technologies. They fall into two groups:'),
        h3('5.1. Essential (always on)'),
        p('These keep the website working: for example keeping you signed in to your account, carrying your order through checkout, keeping the site secure, and remembering your cookie choice. The website cannot work properly without them, so they do not need your consent.'),
        h3('5.2. Analytics (only if you accept)'),
        p('If you press Accept on our cookie banner, we load the following tools to understand how the website is used and to improve it:'),
        ul(
          'Google Analytics (Google LLC): counts visitors and shows which pages are used, using cookies such as _ga. We ask it to shorten visitor IP addresses.',
          'Microsoft Clarity (Microsoft Corporation): shows heatmaps and anonymised recordings of how visitors move around a page, using cookies such as _clck and _clsk. It hides what you type into forms.',
        ),
        p('We do not load these tools on pages that contain your orders, account or checkout details, or on private design links. We do not use advertising or marketing cookies.'),
        p('We also use Vercel Web Analytics, which counts page visits without using cookies and without identifying you.'),
        h3('5.3. Your choice'),
        ul(
          'If you press Reject, the analytics tools above are not loaded and no analytics cookies are set.',
          'You can change your choice at any time using "Cookie settings" at the bottom of every page. Withdrawing your consent is as easy as giving it.',
          'Your choice is stored in your own browser. You can also block or delete cookies in your browser settings, but parts of the website may then stop working.',
        ),
        p('Google and Microsoft may process this data on servers outside India. Their own privacy policies describe how they handle it.'),
      ],
    },
    {
      heading: '6. How Long We Keep Your Data',
      blocks: [
        p('We keep your information only as long as we need it for the reasons we collected it:'),
        ul(
          'Order records (invoices, payment confirmations, delivery details and the designs or files attached to an order): 6 years, because tax and accounting rules require us to keep them.',
          'Account details, enquiries and quote requests: until you ask us to delete them, unless the law requires us to keep something longer.',
          'Analytics data (only if you accepted analytics cookies): kept by Google and Microsoft under their own settings.',
        ),
        p('When we no longer need your information, we delete it or remove anything that identifies you.'),
      ],
    },
    {
      heading: '7. Your Rights',
      blocks: [
        p('Depending on your location, you may have the following rights regarding your data:'),
        ul(
          'Access and Portability: Request a copy of your personal information.',
          'Correction: Update or correct inaccurate information.',
          'Deletion: Request the deletion of your data, subject to legal obligations.',
          'Opt-Out: Unsubscribe from marketing communications or data collection for certain purposes.',
          'Withdraw consent: Change your cookie choice at any time with "Cookie settings" at the bottom of any page, or write to us to withdraw consent for anything else.',
        ),
        p('To exercise these rights, contact us at info@theprintribe.com.'),
      ],
    },
    {
      heading: '8. Complaints and Contact',
      blocks: [
        p('For any privacy question, data request or complaint, write to info@theprintribe.com. Please include your name and the email or phone number you used with us, so that we can find your records. We will look into it and reply to you.'),
        p('If you are not satisfied with our reply, you may also complain to the Data Protection Board of India, where applicable law allows.'),
      ],
    },
    {
      heading: '9. Third-Party Links',
      blocks: [
        p('Our website may contain links to third-party websites or services. We are not responsible for their privacy practices, and we encourage you to review their policies before sharing your information.'),
      ],
    },
    {
      heading: '10. Changes to This Privacy Policy',
      blocks: [
        p('We may update this Privacy Policy periodically. Any changes will be posted on this page with a new effective date. Continued use of our services after changes are made indicates your acceptance of the updated policy.'),
      ],
    },
  ],
}
