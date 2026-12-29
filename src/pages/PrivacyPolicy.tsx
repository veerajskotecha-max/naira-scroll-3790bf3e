import Paper from "@/components/calm/Paper";
import Frame from "@/components/calm/shop/Frame";
import { Read } from "@/components/calm/shop/Reads";
import PageSEO from "@/components/PageSEO";

const sections = [
  {
    title: "Introduction",
    content: (
      <>
        <p>At NAIRA, we deeply respect the privacy of every visitor and customer. This Privacy Policy outlines how we collect, use, and protect your personal information when you interact with our website.</p>
        <p>We are committed to safeguarding your data and ensuring transparency in all our practices. If you have any questions about this policy, please do not hesitate to reach out to our support team.</p>
      </>
    ),
  },
  {
    title: "Information we collect",
    content: (
      <>
        <p>We may collect the following types of personal information:</p>
        <ul>
          <li>Name</li>
          <li>Email address</li>
          <li>Shipping and billing address</li>
          <li>Phone number</li>
          <li>Payment-related information</li>
          <li>Browsing activity on the website</li>
        </ul>
        <p>This information may be collected when you:</p>
        <ul>
          <li>Create an account</li>
          <li>Place an order</li>
          <li>Subscribe to our newsletter</li>
          <li>Contact customer support</li>
          <li>Interact with the website</li>
        </ul>
      </>
    ),
  },
  {
    title: "Log files & analytics",
    content: (
      <>
        <p>Our website may automatically collect standard log data, including:</p>
        <ul>
          <li>IP address</li>
          <li>Browser type</li>
          <li>Internet service provider</li>
          <li>Referring or exit pages</li>
          <li>Date and time of visits</li>
          <li>Pages viewed</li>
        </ul>
        <p>This information is used solely for analysing trends, improving website performance, understanding visitor behaviour, and enhancing the user experience. It is not used to personally identify individual visitors.</p>
      </>
    ),
  },
  {
    title: "Cookies policy",
    content: (
      <>
        <p>NAIRA uses cookies to improve website functionality and personalise your experience. Cookies help us with:</p>
        <ul>
          <li>Storing user preferences</li>
          <li>Remembering login sessions</li>
          <li>Improving page performance</li>
          <li>Personalising your browsing experience</li>
          <li>Measuring and optimising our advertising</li>
        </ul>
        <p>
          For advertising measurement we place a random, anonymous visitor identifier on your device, and we store the
          click identifier that accompanies a visit from one of our advertisements. These values contain no personal
          details. They are shared with Meta Platforms (Facebook and Instagram) and travel with your order to Shopify so
          that a purchase can be linked to the advertisement it came from, and they are used to measure and optimise our
          advertising, including showing you relevant advertisements.
        </p>
        <p>
          These same events — pages viewed, pieces added to the bag, checkouts started — are also sent to Meta from our
          own servers, together with your device details, network address and country, so that measurement remains
          accurate when a browser blocks the tracking script.
        </p>
        <p>
          If you hold a Naira Flore member account and have accepted it, we additionally share a scrambled (SHA-256
          hashed) version of your email address and, if you have added one to your account, your phone number with
          Meta so your activity can be matched to your account. Your email address and phone number themselves are
          never shared, we do not store the scrambled values, and nothing is shared unless you have accepted. You may
          withdraw this at any time from the details section of your account, and the change applies immediately.
        </p>
        <p>You may disable cookies through your browser settings at any time. Please note that doing so may affect certain features and functionality of the website.</p>
      </>
    ),
  },
  {
    title: "How we use information",
    content: (
      <>
        <p>NAIRA uses the information we collect to:</p>
        <ul>
          <li>Process orders and payments</li>
          <li>Communicate order updates and shipping notifications</li>
          <li>Improve website functionality and user experience</li>
          <li>Provide responsive customer support</li>
          <li>Send newsletters or promotional updates, only if you have opted in</li>
        </ul>
        <p>We do not sell, trade, or otherwise transfer your personal information to third parties for commercial purposes.</p>
      </>
    ),
  },
  {
    title: "Data security",
    content: (
      <>
        <p>We take appropriate measures to protect your personal information, including:</p>
        <ul>
          <li>Maintaining secure systems and infrastructure</li>
          <li>Restricting access to personal data to authorised personnel only</li>
          <li>Using secure payment processing through trusted providers</li>
        </ul>
        <p>While we strive to protect your data, no method of online transmission or storage is completely secure. You provide personal information at your own discretion.</p>
      </>
    ),
  },
  {
    title: "Data retention",
    content: (
      <>
        <p>NAIRA retains your personal information only as long as necessary to:</p>
        <ul>
          <li>Provide our services</li>
          <li>Fulfil and process orders</li>
          <li>Comply with legal obligations</li>
          <li>Resolve disputes</li>
        </ul>
        <p>You may contact us at any time to request the removal of your personal data, where possible and in accordance with applicable laws.</p>
      </>
    ),
  },
  {
    title: "Third-Party services",
    content: (
      <>
        <p>NAIRA may engage trusted third-party services to support our operations, including:</p>
        <ul>
          <li>Payment processors</li>
          <li>Analytics services</li>
          <li>Advertising platforms</li>
          <li>Social media integrations</li>
        </ul>
        <p>These services may collect certain technical information through cookies or analytics tools. We encourage you to review their respective privacy policies.</p>
      </>
    ),
  },
  {
    title: "Your rights",
    content: (
      <>
        <p>Depending on your jurisdiction, you may have the right to:</p>
        <ul>
          <li>Access the personal data we hold about you</li>
          <li>Request corrections to inaccurate information</li>
          <li>Request deletion of your personal data</li>
          <li>Opt out of marketing communications at any time</li>
        </ul>
        <p>To exercise any of these rights, please contact our support team using the details provided below.</p>
      </>
    ),
  },
  {
    title: "Contact information",
    content: (
      <>
        <p>If you have any questions regarding this Privacy Policy or your personal data, please contact us at:</p>
        <p>
          <strong>Email:</strong> <a href="mailto:shopatnaira@gmail.com">shopatnaira@gmail.com</a>
        </p>
      </>
    ),
  },
];

const PrivacyPolicy = () => (
  <Frame>
    <PageSEO
      title="Privacy Policy"
      description="How Naira Flore collects, uses and protects your personal information when you shop, enquire or order a made-to-measure piece."
      canonical="https://nairaflore.com/privacy"
    />
    <Paper title="Privacy policy" say="How we collect, use and protect your personal information.">
      <div className="ca-reads">
        {sections.map((s, i) => (
          <Read key={s.title} title={s.title} open={!i}>
            {s.content}
          </Read>
        ))}
      </div>
    </Paper>
  </Frame>
);

export default PrivacyPolicy;
