import { Link } from "react-router-dom";

/**
 * German privacy information page for the FixDesk frontend prototype.
 * The page documents current demo assumptions and must be reviewed before any
 * productive deployment with real personal data.
 */
export function DatenschutzPage() {
  return (
    <section className="legal-page legal-page--privacy">
      <header className="legal-hero">
        <div className="legal-hero__meta">
          <span />
          <p>Privacy Record</p>
        </div>

        <div className="legal-hero__title-row">
          <div>
            <h1>Datenschutz</h1>
            <p>
              Datenschutzinformationen für den FixDesk Frontend-Prototyp. Diese
              Seite beschreibt den aktuellen Prototyp-Stand und ist kein finaler
              produktiver Rechtstext.
            </p>
          </div>

          <Link className="button-link legal-hero__action" to="/">
            Back to Dashboard
          </Link>
        </div>
      </header>

      <div className="legal-record-layout">
        <aside className="legal-record-sidebar" aria-label="Datenschutz status">
          <article className="legal-module legal-module--status">
            <h2>Privacy Status</h2>
            <dl>
              <dt>Modul</dt>
              <dd>Datenschutz</dd>

              <dt>Umgebung</dt>
              <dd>Demo / Development</dd>

              <dt>Tracking</dt>
              <dd>
                <span className="legal-chip legal-chip--ok">Kein Tracking</span>
              </dd>
            </dl>
          </article>

          <article className="legal-module">
            <h2>Browser Storage</h2>
            <p>
              Der gewählte Light- oder Dark-Mode wird lokal im Browser
              gespeichert. Es werden dafür keine Tracking-Cookies benötigt.
            </p>
          </article>
        </aside>

        <div className="legal-record-main">
          <article className="legal-panel legal-panel--accent">
            <header className="legal-panel__header">
              <h2>Verantwortliche Stelle</h2>
              <span>Contact Placeholder</span>
            </header>

            <dl className="legal-data-grid">
              <dt>Name</dt>
              <dd>[Vorname Nachname / Projektteam eintragen]</dd>

              <dt>Kontakt</dt>
              <dd>[E-Mail-Adresse eintragen]</dd>
            </dl>
          </article>

          <article className="legal-panel">
            <header className="legal-panel__header">
              <h2>Projektstatus</h2>
              <span>Prototype</span>
            </header>
            <p>
              FixDesk ist ein akademischer Prototyp. Die angezeigten Kunden,
              Geräte und Reparaturaufträge stammen aus einer Demo- oder
              Entwicklungsumgebung.
            </p>
          </article>

          <article className="legal-panel legal-panel--wide">
            <header className="legal-panel__header">
              <h2>Verarbeitete Daten</h2>
              <span>Frontend Scope</span>
            </header>
            <p>
              Die Oberfläche kann Kundenstammdaten, Gerätedaten und
              Reparaturauftragsdaten anzeigen oder erfassen. Dazu können Namen,
              E-Mail-Adressen, Telefonnummern, Geräteinformationen,
              Reparaturstatus, Fehlerbeschreibungen und Kostendaten gehören.
            </p>
          </article>

          <article className="legal-panel legal-panel--wide">
            <header className="legal-panel__header">
              <h2>Zweck der Verarbeitung</h2>
              <span>Repair Workflow</span>
            </header>
            <p>
              Die Daten werden im Prototyp genutzt, um typische Workflows eines
              Repair-Shop-Management-Systems darzustellen, etwa das Verwalten
              von Kunden, Geräten und Reparaturaufträgen.
            </p>
          </article>

          <article className="legal-panel legal-panel--wide">
            <header className="legal-panel__header">
              <h2>Backend und Empfänger</h2>
              <span>Development API</span>
            </header>
            <p>
              Die React-Oberfläche kommuniziert mit dem angebundenen Backend der
              Entwicklungsumgebung. Eine Weitergabe an Dritte ist im Prototyp
              nicht vorgesehen.
            </p>
          </article>

          <article className="legal-panel legal-panel--wide">
            <header className="legal-panel__header">
              <h2>Rechte betroffener Personen</h2>
              <span>To Be Finalized</span>
            </header>
            <p>
              Betroffene Personen können je nach Anwendungsfall Rechte auf
              Auskunft, Berichtigung, Löschung, Einschränkung der Verarbeitung,
              Datenübertragbarkeit und Widerspruch haben. Für einen echten
              Betrieb müssen Ansprechpartner und Verfahren konkret ergänzt
              werden.
            </p>
          </article>
        </div>
      </div>

      <div className="legal-page__actions">
        <Link className="button-link" to="/impressum">
          Impressum öffnen
        </Link>
        <Link className="button-link" to="/">
          Dashboard öffnen
        </Link>
      </div>
    </section>
  );
}
