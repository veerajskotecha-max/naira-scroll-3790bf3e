import Paper from "@/components/calm/Paper";
import Frame from "@/components/calm/shop/Frame";
import { Read } from "@/components/calm/shop/Reads";
import PageSEO from "@/components/PageSEO";

const sections = [
  {
    title: "Introduction",
    content: (
      <>
        <p>By accessing or using the NAIRA website, you agree to comply with and be bound by these Terms & Conditions. These terms apply to all visitors, users, and customers of the website.</p>
        <p>These terms govern:</p>
        <ul>
          <li>Browsing the website</li>
          <li>Creating an account</li>
          <li>Placing orders</li>
          <li>Using any services provided by NAIRA</li>
        </ul>
        <p>Please read these terms carefully before using the website. If you do not agree with any part of these terms, you should discontinue use of the website immediately.</p>
      </>
    ),
  },
  {
    title: "Eligibility",
    content: (
      <>
        <p>You must be at least 18 years of age to make purchases on the NAIRA website.</p>
        <p>If you are under 18, a parent or legal guardian must use the service on your behalf and assumes full responsibility for all purchases and account activity.</p>
        <p>NAIRA reserves the right to remove any information if it discovers that personal data has been submitted by a minor without appropriate parental consent.</p>
      </>
    ),
  },
  {
    title: "Use of the website",
    content: (
      <>
        <p>You agree to use the NAIRA website in compliance with all applicable laws and regulations. You must not:</p>
        <ul>
          <li>Misuse the website or its services</li>
          <li>Attempt unauthorised access to any systems or networks</li>
          <li>Distribute malicious software or harmful content</li>
          <li>Interfere with the proper functioning of the website</li>
        </ul>
        <p>NAIRA reserves the right to restrict or terminate access to the website if any misuse is detected.</p>
      </>
    ),
  },
  {
    title: "Intellectual property",
    content: (
      <>
        <p>All content on the NAIRA website is the intellectual property of NAIRA and is protected under applicable laws. This includes:</p>
        <ul>
          <li>Garment designs and product imagery</li>
          <li>Logos, branding, and trademarks</li>
          <li>Website graphics and visual elements</li>
          <li>Text, copy, and design elements</li>
        </ul>
        <p>You may not reproduce, distribute, copy, or otherwise exploit any materials from this website without prior written permission from NAIRA.</p>
      </>
    ),
  },
  {
    title: "Orders & billing",
    content: (
      <>
        <p>When placing an order through the NAIRA website:</p>
        <ul>
          <li>You agree to provide accurate and complete billing and shipping information</li>
          <li>All orders are subject to acceptance and product availability</li>
          <li>NAIRA reserves the right to cancel or refuse any order if necessary</li>
        </ul>
        <p>Shipping, returns, and exchanges are governed by the respective policies listed on the website. Please review these policies before placing an order.</p>
      </>
    ),
  },
  {
    title: "Payments",
    content: (
      <>
        <p>All payments must be made through approved payment methods available on the website. NAIRA may use secure third-party payment processors to handle transactions.</p>
        <p>You are responsible for ensuring that all payment information provided is accurate and that you are authorised to use the chosen payment method.</p>
      </>
    ),
  },
  {
    title: "Termination of service",
    content: (
      <>
        <p>NAIRA may suspend or terminate your access to the website or its services if you:</p>
        <ul>
          <li>Violate any of these Terms & Conditions</li>
          <li>Misuse the platform or its features</li>
          <li>Attempt any fraudulent or deceptive activity</li>
        </ul>
        <p>Termination may occur without prior notice if deemed necessary to protect NAIRA, its customers, or its services.</p>
      </>
    ),
  },
  {
    title: "Limitation of liability",
    content: (
      <>
        <p>NAIRA shall not be held liable for:</p>
        <ul>
          <li>Temporary website interruptions or downtime</li>
          <li>Technical errors or system failures</li>
          <li>Any damages resulting from misuse of the website</li>
        </ul>
        <p>You acknowledge that you access and use the website at your own discretion and risk.</p>
      </>
    ),
  },
  {
    title: "Governing law",
    content: (
      <p>These Terms & Conditions are governed by and construed in accordance with the laws of India. Any disputes arising from the use of the NAIRA website shall be subject to the exclusive jurisdiction of the appropriate courts in India.</p>
    ),
  },
  {
    title: "Contact information",
    content: (
      <>
        <p>If you have any questions regarding these Terms & Conditions, please contact us at:</p>
        <p>
          <strong>Email:</strong> <a href="mailto:shopatnaira@gmail.com">shopatnaira@gmail.com</a>
        </p>
      </>
    ),
  },
];

const TermsOfService = () => (
  <Frame>
    <PageSEO
      title="Terms of Service"
      description="The terms that apply when you browse, order or place a custom request with Naira Flore."
      canonical="https://nairaflore.com/terms"
    />
    <Paper title="Terms &amp; conditions" say="What applies when you use the website and order from us.">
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

export default TermsOfService;
