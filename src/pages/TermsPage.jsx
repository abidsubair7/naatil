import LegalLayout from '../components/LegalLayout';

export default function TermsPage() {
  return (
    <LegalLayout title="Terms & Conditions | Naatilevide">
      <h1>Terms &amp; Conditions</h1>

      <p>
        By accessing or using Naatilevide (<strong>naatilevide.in</strong>), you agree to
        these Terms &amp; Conditions.
      </p>

      <p className="updated">Last updated: December 28, 2026</p>

      <h2>1. Platform Purpose</h2>

      <p>
        Naatilevide is an independent Kerala travel discovery web application featuring
        curated destinations, interactive maps, a daily Kerala trivia game &amp; leaderboard,
        trip planning tools, and Naatilevide Kerala Wrapped 2026.
      </p>

      <p>
        All content is provided for general informational and entertainment purposes.
        Naatilevide is not a travel agency, tour operator, booking platform, transport
        provider, or emergency service.
      </p>

      <h2>2. Accuracy of Destination Information</h2>

      <p>
        Descriptions, coordinates, photographs, seasonal notes, opening hours, entry fees,
        and accessibility details may be approximate or change without notice. Users should
        verify critical travel details with local authorities or official operators before
        visiting any destination.
      </p>

      <h2>3. Location-Based Features</h2>

      <p>
        Features like Nearby Places and locality detection rely on your browser&apos;s
        geolocation permissions and third-party geocoding. Distances shown are straight-line
        (Haversine) estimates, not exact driving distances or road travel times.
      </p>

      <h2>4. Daily Game, Leaderboard, Wrapped &amp; XP</h2>

      <p>
        The Daily Naatilevide? Game, Travel XP, achievement badges, and Kerala Wrapped 2026
        summaries are entertainment and engagement features. You agree not to submit abusive
        display names, spoof API payloads, automate/spam leaderboard or Wrapped endpoints,
        or attempt to manipulate scores. We reserve the right to remove inappropriate
        leaderboard or public Wrapped entries.
      </p>

      <h2>5. User Responsibilities</h2>

      <p>You agree not to:</p>

      <ul>
        <li>Use the website for unlawful, abusive, or fraudulent purposes.</li>
        <li>Attempt unauthorized access, scraping, or disruption of API endpoints.</li>
        <li>Bypass security headers, rate limits, or origin checks.</li>
        <li>Reproduce or commercially redistribute Naatilevide&apos;s curated dataset or original illustrations without permission.</li>
      </ul>

      <h2>6. External Links &amp; Third-Party Services</h2>

      <p>
        Naatilevide links to external services such as Google Maps, Google Search, WhatsApp,
        OpenStreetMap, and support/coffee links. We do not control and are not responsible
        for the availability, accuracy, or policies of third-party websites.
      </p>

      <h2>7. Advertisements</h2>

      <p>
        Naatilevide may display advertisements via Google AdSense. Advertisements do not
        constitute an endorsement by Naatilevide, and we are not responsible for third-party
        offers or transactions.
      </p>

      <h2>8. Intellectual Property</h2>

      <p>
        Original Naatilevide branding, logos, custom SVG and editorial illustrations, UI
        design, Wrapped poster templates, and original written descriptions are protected by
        intellectual property laws. Third-party destination photos, map tiles, and fonts
        remain the property of their respective rights holders.
      </p>

      <h2>9. Limitation of Liability</h2>

      <p>
        To the maximum extent permitted by law, Naatilevide is not liable for any loss,
        injury, expense, or disruption resulting from reliance on listed place details,
        weather or road conditions, third-party services, or temporary downtime.
      </p>

      <h2>10. Changes to These Terms</h2>

      <p>
        We may update these Terms &amp; Conditions as the app evolves. Continued use after
        updates are posted constitutes acceptance of the revised terms.
      </p>

      <h2>11. Contact Us</h2>

      <p>
        Questions about these Terms &amp; Conditions can be sent to{' '}
        <a href="mailto:naatilevide.in@gmail.com">naatilevide.in@gmail.com</a>.
      </p>
    </LegalLayout>
  );
}
