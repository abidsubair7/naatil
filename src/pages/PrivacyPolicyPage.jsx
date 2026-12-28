import LegalLayout from '../components/LegalLayout';

export default function PrivacyPolicyPage() {
  return (
    <LegalLayout title="Privacy Policy | Naatilevide">
      <h1>Privacy Policy</h1>

      <p>
        This Privacy Policy explains how Naatilevide (<strong>naatilevide.in</strong>)
        handles information when you browse, play, and use our Kerala travel discovery
        web application, including Nearby Places, Daily Naatilevide? Game &amp; Leaderboard,
        and Naatilevide Kerala Wrapped 2026.
      </p>

      <p className="updated">Last updated: December 28, 2026</p>

      <h2>1. Information We Process</h2>

      <p>
        Naatilevide does not require traditional account registration, passwords, email
        sign-ups, or phone numbers to explore Kerala destinations.
      </p>

      <ul>
        <li>
          <strong>Profile Preferences (Optional):</strong> You may choose a display name,
          home district, and avatar illustration. This is stored locally in your browser.
        </li>
        <li>
          <strong>Device Location (Optional):</strong> Features such as Nearby Places and
          district detection may request browser geolocation permission. Your coordinates are
          used to calculate distances locally and may be sent to OpenStreetMap Nominatim solely
          to display your approximate locality name. We do not store your precise GPS history
          on Naatilevide servers.
        </li>
        <li>
          <strong>Travel Activity &amp; Gamification:</strong> Saved favourites, recently viewed
          places, verified visit marks, Travel XP, achievements, and yearly Wrapped snapshots
          are stored locally in your browser.
        </li>
        <li>
          <strong>Leaderboard &amp; Public Wrapped Submissions:</strong> When you play the
          Daily Naatilevide? Game or generate a public Kerala Wrapped link, your chosen display
          name, avatar ID, district, game score/streak, or non-sensitive Wrapped summary
          (explored counts, top destination, personality, and XP) may be stored on our
          serverless Redis data store so leaderboards and public share URLs work across devices.
        </li>
        <li>
          <strong>Contact Emails:</strong> If you email us directly, we process the details
          you voluntarily provide to respond to your enquiry.
        </li>
      </ul>

      <h2>2. Browser Storage (LocalStorage &amp; Service Worker Cache)</h2>

      <p>
        Naatilevide uses browser <code>localStorage</code> keys (such as saved places, recently
        viewed places, profile settings, daily game progress, activity logs, XP ledger, and
        Wrapped privacy preferences) and a Service Worker app-shell cache for offline-friendly
        performance. API responses under <code>/api/</code> are never cached by the Service Worker.
        Clearing your browser site data removes locally stored preferences.
      </p>

      <h2>3. Public Sharing &amp; Privacy Controls</h2>

      <p>
        In your Live Wrapped Profile (<code>/wrapped/</code>), you can toggle{' '}
        <strong>Public Sharing</strong> on or off at any time. When set to Private, your
        public Wrapped share URL (<code>/wrapped/2026/username/</code>) is disabled and
        blocked from public viewing. Public Wrapped views never expose email addresses,
        phone numbers, or precise GPS coordinates.
      </p>

      <h2>4. Cookies, Analytics &amp; Third-Party Services</h2>

      <p>
        Naatilevide uses third-party services to operate maps, analytics, fonts, and
        advertising. These providers may process technical data (such as IP address, user
        agent, and cookie identifiers) under their own privacy policies:
      </p>

      <ul>
        <li>
          <strong>Google Analytics:</strong> Helps us understand aggregate website traffic and
          feature usage.
        </li>
        <li>
          <strong>Google AdSense:</strong> Displays advertisements where enabled. Google and
          its partners may use cookies to serve, personalize, and measure ads.
        </li>
        <li>
          <strong>OpenStreetMap &amp; Nominatim / Esri World Street Map / Leaflet:</strong>{' '}
          Used to render interactive Kerala maps, mini route previews, and place search.
        </li>
        <li>
          <strong>Google Maps &amp; Web Search Links:</strong> External &ldquo;Get directions&rdquo;
          and discovery links open third-party services governed by their own policies.
        </li>
        <li>
          <strong>Google Fonts &amp; Destination Images:</strong> Fonts and external place
          photographs may be fetched from third-party CDNs or source hosts.
        </li>
      </ul>

      <p>
        Review Google&apos;s practices at the{' '}
        <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer">
          Google Privacy Policy
        </a>{' '}
        and manage ad personalization in{' '}
        <a href="https://adssettings.google.com/" target="_blank" rel="noopener noreferrer">
          Google Ads Settings
        </a>
        .
      </p>

      <h2>5. Your Choices &amp; Controls</h2>

      <ul>
        <li>Revoke or deny location access anytime in your browser settings.</li>
        <li>Clear saved places, game stats, and local Wrapped data via browser site storage.</li>
        <li>Switch your Wrapped profile to Private in <code>/wrapped/</code>.</li>
        <li>Block or delete cookies via your browser settings.</li>
      </ul>

      <h2>6. Children&apos;s Privacy</h2>

      <p>
        Naatilevide is a general travel and discovery platform and does not knowingly collect
        personal contact details or sensitive information from children.
      </p>

      <h2>7. Changes to This Policy</h2>

      <p>
        We may update this Privacy Policy as features evolve. Revisions will be posted on this
        page with an updated date.
      </p>

      <h2>8. Contact Us</h2>

      <p>
        For privacy questions or data removal requests, email{' '}
        <a href="mailto:naatilevide.in@gmail.com">naatilevide.in@gmail.com</a>.
      </p>
    </LegalLayout>
  );
}
