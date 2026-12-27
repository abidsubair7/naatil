import LegalLayout from '../components/LegalLayout';

export default function ContactPage() {
  return (
    <LegalLayout title="Contact Us | Naatilevide">
      <h1>Contact Us</h1>
      <p>Have a correction, suggestion, partnership enquiry, or question about Naatilevide? Get in touch.</p>
      <p className="updated">Last updated: November 13, 2026</p>
      <h2>Email</h2>
      <p>
        <a className="button" href="mailto:naatilevide.in@gmail.com">
          naatilevide.in@gmail.com
        </a>
      </p>
      <h2>What you can contact us about</h2>
      <ul>
        <li>Incorrect place information or map details</li>
        <li>Copyright or content removal requests</li>
        <li>Privacy-related questions</li>
        <li>Website feedback, partnerships, and general enquiries</li>
      </ul>
      <h2>When contacting us</h2>
      <p>
        Please include the relevant page or place name and explain your request clearly. Do not send passwords, payment
        card details, or unnecessary sensitive personal information.
      </p>
    </LegalLayout>
  );
}
