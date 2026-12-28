import LegalLayout from '../components/LegalLayout';

export default function CopyrightPage() {
  return (
    <LegalLayout title="Copyright & Disclaimer | Naatilevide">
      <h1>Copyright &amp; Disclaimer</h1>

      <p>
        Please review the ownership, attribution, and safety disclaimers that apply to
        Naatilevide (<strong>naatilevide.in</strong>).
      </p>

      <p className="updated">Last updated: December 28, 2026</p>

      <h2>1. Original Content, Branding &amp; Illustrations</h2>

      <p>
        The Naatilevide name, logo marks, React web app UI, custom animated vector
        illustrations, custom Kerala Wrapped 2026 poster layouts, and original written
        copy are the intellectual property of Naatilevide and its creator. You may share
        your personal Kerala Wrapped poster images for personal, non-commercial social
        sharing with Naatilevide attribution intact.
      </p>

      <h2>2. Third-Party Destination Photos &amp; Fonts</h2>

      <p>
        Certain destination photographs, icons, and fonts displayed across place cards and
        modals are sourced from external hosts or licensed under open font licenses.
        Copyright and license rights remain with their respective creators and owners. If
        you are a rights holder and want an image credited differently or removed, please
        contact us.
      </p>

      <h2>3. Map &amp; Geodata Attribution</h2>

      <ul>
        <li>
          <strong>OpenStreetMap &amp; Nominatim:</strong> Map data and place search results
          are powered by{' '}
          <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">
            OpenStreetMap contributors
          </a>{' '}
          under the Open Database License (ODbL).
        </li>
        <li>
          <strong>Esri World Street Map &amp; Leaflet:</strong> Interactive map tiles and
          rendering are provided via Leaflet and Esri basemap services under their respective
          terms.
        </li>
      </ul>

      <h2>4. Travel, Monsoon &amp; Safety Disclaimer</h2>

      <p>
        Kerala&apos;s hills, waterfalls, backwaters, forests, and beaches are subject to
        rapidly changing weather, monsoon alerts, Forest Department permits, and local
        access restrictions. Visitors are solely responsible for checking official weather
        advisories, road conditions, and local safety rules before travelling.
      </p>

      <h2>5. No Official Government Affiliation</h2>

      <p>
        Naatilevide is an independent travel discovery project and is not affiliated with,
        endorsed by, or officially connected to the Government of Kerala or Kerala Tourism.
      </p>

      <h2>6. Corrections &amp; Takedown Requests</h2>

      <p>
        To report inaccurate destination details or request copyright removal, please email{' '}
        <a href="mailto:naatilevide.in@gmail.com">naatilevide.in@gmail.com</a> with the
        place name or page URL and supporting details.
      </p>
    </LegalLayout>
  );
}
