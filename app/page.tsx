import './(public)/careconnect.css';
import CareConnectBehavior from './(public)/CareConnectBehavior';

export const metadata = {
  title: 'CareConnect — The clinic runs on time.',
  description:
    'CareConnect replaces the paper appointment book and patient folder with one secure, real-time clinic system — zero double-bookings, encrypted records, and reporting the clinic manager actually needs.',
};

const bodyHtml = `
<div class="progress-bar" id="progressBar"></div>

<header>
  <nav class="wrap">
    <div class="logo"><img src="/careconnect-removebg-preview.png" alt="" style="width: 28px; height: 28px; object-fit: contain;" />CareConnect</div>
    <div class="nav-links">
      <a href="#product">Product</a>
      <a href="#how">How it works</a>
      <a href="#trust">Trust &amp; security</a>
      <a href="#requirements">Requirements</a>
      <a href="#results">Results</a>
    </div>
    <a href="/signup" class="nav-cta desktop-cta">Get started →</a>
    <button class="nav-toggle" id="navToggle" aria-label="Toggle menu" aria-expanded="false">
      <span></span><span></span><span></span>
    </button>
  </nav>
  <div class="mobile-drawer" id="mobileDrawer">
    <div class="wrap">
      <a href="#product">Product</a>
      <a href="#how">How it works</a>
      <a href="#trust">Trust &amp; security</a>
      <a href="#requirements">Requirements</a>
      <a href="#results">Results</a>
      <a href="/signup" class="nav-cta">Get started →</a>
    </div>
  </div>
</header>

<section class="hero">
  <div class="wrap hero-grid">
    <div>
      <div class="eyebrow">Clinic operations, modernized</div>
      <h1>The clinic runs<br>on time, <em>every time.</em></h1>
      <p class="lede">CareConnect replaces the appointment book and the patient folder with one secure system — so nothing gets double-booked, misplaced, or lost in a filing cabinet again.</p>
      <div class="btn-row">
        <a href="/signup" class="btn btn-primary">Get started free →</a>
        <a href="/login" class="btn btn-ghost">Sign in to your account</a>
      </div>
      <div class="stat-row">
        <div class="stat"><div class="num">0</div><div class="lbl">double-bookings possible</div></div>
        <div class="stat"><div class="num">&lt;2s</div><div class="lbl">booking confirmation time</div></div>
        <div class="stat"><div class="num">99.5%</div><div class="lbl">uptime target</div></div>
      </div>
    </div>

    <div class="device reveal">
      <div class="device-bar">
        <span></span><span></span><span></span>
        <div class="tab">careconnect.clinic/book</div>
      </div>
      <div class="device-body">
        <div class="device-title">
          <h4>Book with Dr. Adaeze</h4>
          <span>General Practice</span>
        </div>
        <div class="day-row">
          <div class="day"><div>MON</div><div class="d">24</div></div>
          <div class="day active"><div>TUE</div><div class="d">25</div></div>
          <div class="day"><div>WED</div><div class="d">26</div></div>
          <div class="day"><div>THU</div><div class="d">27</div></div>
        </div>
        <div class="slot-grid">
          <div class="slot taken">9:00</div>
          <div class="slot">9:30</div>
          <div class="slot taken">10:00</div>
          <div class="slot picked">10:30</div>
          <div class="slot">11:00</div>
          <div class="slot">11:30</div>
        </div>
        <div class="confirm-row">
          <div class="ok">✓</div>
          Slot held — confirmation sent by SMS &amp; email
        </div>
      </div>
    </div>
  </div>
</section>

<section class="section band" id="product">
  <div class="wrap">
    <div class="section-head reveal">
      <div class="eyebrow">Why teams switch</div>
      <h2>From a folder that can go missing, to a record that can't.</h2>
      <p>CareConnect was scoped directly against the daily friction of running a clinic on paper — scheduling conflicts, lost history, and a front desk stuck cross-referencing everything by hand.</p>
    </div>
    <div class="compare reveal">
      <div class="before">
        <h3>On paper, today</h3>
        <ul>
          <li>Double-bookings, because no one has a real-time view of who's free.</li>
          <li>Misplaced or damaged files leave incomplete history at the point of care.</li>
          <li>Long waits while staff track down a chart or check-in sheet.</li>
          <li>Front-desk staff manually cross-check bookings, schedules, and folders all day.</li>
          <li>No record of no-shows, attendance, or how doctors' time is actually used.</li>
        </ul>
      </div>
      <div class="after">
        <h3>With CareConnect</h3>
        <ul>
          <li>Every slot checked against live availability — a double-booking can't be saved.</li>
          <li>One encrypted patient record, always retrievable, never lost in transit.</li>
          <li>Patients check in and are already in the queue before they sit down.</li>
          <li>Booking, rescheduling, and reminders run themselves in the background.</li>
          <li>Attendance and utilization reporting, ready whenever the Clinic Manager needs it.</li>
        </ul>
      </div>
    </div>
  </div>
</section>

<section class="section" id="how">
  <div class="wrap">
    <div class="section-head reveal">
      <div class="eyebrow">One system, five roles</div>
      <h2>Built for whoever's using it that day.</h2>
      <p>A patient booking a check-up and a clinic manager reviewing last month's no-shows are looking at the same underlying record — shaped to what each of them actually needs to do.</p>
    </div>
    <div class="role-grid reveal">
      <div class="role-card"><div class="idx">01</div><h4>Patients</h4><p>Book, reschedule, or cancel without calling during business hours — and get a reminder before every visit.</p></div>
      <div class="role-card"><div class="idx">02</div><h4>Doctors</h4><p>Open the day's schedule with full patient history attached, and log diagnosis and notes right after the visit.</p></div>
      <div class="role-card"><div class="idx">03</div><h4>Nurses</h4><p>See the day's queue and intake status at a glance, so vitals and prep never fall behind arrivals.</p></div>
      <div class="role-card"><div class="idx">04</div><h4>Admin staff</h4><p>Register a patient once, reuse the profile forever, and resolve phone bookings against real-time availability.</p></div>
      <div class="role-card"><div class="idx">05</div><h4>Clinic manager</h4><p>Pull attendance and doctor-utilization reports for any date range, with every access logged for compliance.</p></div>
    </div>
  </div>
</section>

<section class="band">
  <div class="wrap">
    <div class="feature-row reveal">
      <div class="feature-copy">
        <div class="tag">Doctor &amp; staff dashboard</div>
        <h3>Today's schedule, arrivals, and alerts — at a glance.</h3>
        <p>The moment a doctor logs in, the day is already laid out: who's booked, who's arrived, and which chart to open next — no separate lookup required.</p>
        <ul>
          <li>Linked patient history opens with each appointment</li>
          <li>Visit notes and prescriptions attach directly to the slot</li>
          <li>Nurses see the same queue, filtered to intake status</li>
        </ul>
      </div>
      <div class="feature-visual mock-card">
        <div class="mock-head"><span class="t">TODAY — TUESDAY</span><span class="t">4 of 9 arrived</span></div>
        <div class="mock-body">
          <div class="sched-row"><div class="time">09:00</div><div class="bar busy">T. Nwachukwu — Follow-up<span class="tag2">Arrived</span></div></div>
          <div class="sched-row"><div class="time">09:30</div><div class="bar">C. Eze — New patient</div></div>
          <div class="sched-row"><div class="time">10:00</div><div class="bar busy">A. Bello — Vitals check<span class="tag2">Arrived</span></div></div>
          <div class="sched-row"><div class="time">10:30</div><div class="bar">M. Okafor — Consult</div></div>
        </div>
      </div>
    </div>

    <div class="feature-row reverse reveal">
      <div class="feature-copy">
        <div class="tag">Booking &amp; registration</div>
        <h3>Validated the moment it's typed, not the moment it's rejected.</h3>
        <p>Patients register once with live field validation, then book against availability that's checked in real time — the same safeguard that keeps staff from double-booking by phone.</p>
        <ul>
          <li>Inline validation on every required field</li>
          <li>Duplicate-profile detection on registration</li>
          <li>Slot holds release automatically if unconfirmed</li>
        </ul>
      </div>
      <div class="feature-visual mock-card form-mock">
        <div class="mock-head"><span class="t">NEW PATIENT — REGISTER</span></div>
        <div class="mock-body">
          <div class="field"><label>Full name</label><div class="input valid">Ijeoma Chukwu</div></div>
          <div class="field"><label>Phone number</label><div class="input valid">+234 803 •• •• 12</div></div>
          <div class="field"><label>Preferred doctor</label><div class="input">Dr. Adaeze — General Practice</div></div>
          <div class="form-submit">Continue to booking →</div>
        </div>
      </div>
    </div>

    <div class="feature-row reveal">
      <div class="feature-copy">
        <div class="tag">Attendance &amp; utilization reporting</div>
        <h3>Visibility for whoever plans next week's staffing.</h3>
        <p>Reminders and no-show tracking roll up automatically into the reports a clinic manager actually needs.</p>
        <ul>
          <li>No-show and reschedule rate, by doctor or date range</li>
          <li>Doctor utilization against booked capacity</li>
          <li>Exportable for board and budget reviews</li>
        </ul>
      </div>
      <div class="feature-visual mock-card report-mock">
        <div class="mock-head"><span class="t">UTILIZATION — LAST 4 WEEKS</span></div>
        <div class="mock-body">
          <div class="bar-chart">
            <div class="col"><div class="fill" style="height:70%"></div><div class="lbl">W1</div></div>
            <div class="col"><div class="fill" style="height:84%"></div><div class="lbl">W2</div></div>
            <div class="col"><div class="fill" style="height:61%"></div><div class="lbl">W3</div></div>
            <div class="col"><div class="fill" style="height:92%"></div><div class="lbl">W4</div></div>
          </div>
          <div class="kpi-row">
            <div class="kpi"><div class="n">11%</div><div class="l">no-show rate</div></div>
            <div class="kpi"><div class="n">82%</div><div class="l">avg. utilization</div></div>
          </div>
        </div>
      </div>
    </div>
  </div>
</section>

<section class="section band-navy" id="trust">
  <div class="wrap">
    <div class="section-head reveal">
      <div class="eyebrow">Three-tier architecture</div>
      <h2>Every path to patient data goes through the same locked door.</h2>
      <p>Whether the request comes from the patient portal or a staff dashboard, it passes through one authenticated, encrypted, audit-logged API layer before it ever reaches the database.</p>
    </div>
    <div class="arch reveal">
      <div class="arch-tier"><div class="t-name">Client layer</div><div class="t-desc">Patient self-service portal · doctor &amp; nurse dashboards · front-desk console</div></div>
      <div class="arch-connector"></div>
      <div class="arch-tier"><div class="t-name">Application layer</div><div class="t-desc">Authenticated API · role-based access control · availability &amp; conflict checks · access logging</div></div>
      <div class="arch-connector"></div>
      <div class="arch-tier"><div class="t-name">Data layer</div><div class="t-desc">Encrypted relational database — patients, doctors, appointments, visit records</div></div>
    </div>
    <div class="nfr-pills reveal">
      <div class="pill"><b>TLS</b> in transit</div>
      <div class="pill"><b>AES</b> at rest</div>
      <div class="pill"><b>99.5%</b> uptime</div>
      <div class="pill"><b>&lt;2s</b> response time</div>
      <div class="pill"><b>Role-based</b> access control</div>
      <div class="pill"><b>Full</b> audit logging</div>
    </div>
  </div>
</section>

<section class="section" id="requirements">
  <div class="wrap">
    <div class="section-head reveal">
      <div class="eyebrow">Requirements analysis</div>
      <h2>Ten functional requirements. Seven non-functional constraints.</h2>
      <p>Every screen in this system traces back to a numbered requirement from the specification — not a feature added because it looked good in a mockup.</p>
    </div>
    <div class="req-cols reveal">
      <div class="req-col">
        <h4>Functional (what it does)</h4>
        <div class="req-item"><span class="tag3">FR1–2</span>Patients manage a profile and book against real-time doctor availability.</div>
        <div class="req-item"><span class="tag3">FR3–4</span>Overlapping slots are blocked outright; reschedules and cancellations are self-service.</div>
        <div class="req-item"><span class="tag3">FR5</span>Automated SMS/email reminders go out on a configurable schedule.</div>
        <div class="req-item"><span class="tag3">FR6–8</span>Doctors see a daily schedule with linked history, and attach diagnosis, prescription, and notes to each visit.</div>
        <div class="req-item"><span class="tag3">FR9–10</span>Attendance/utilization reports run for any date range, with every record access logged.</div>
      </div>
      <div class="req-col">
        <h4>Non-functional (how well it does it)</h4>
        <div class="req-item"><span class="tag3">NFR1</span>HIPAA-equivalent handling for all patient data, in transit and at rest.</div>
        <div class="req-item"><span class="tag3">NFR2–3</span>99.5% uptime during clinic hours; core actions complete in under 2 seconds.</div>
        <div class="req-item"><span class="tag3">NFR4</span>Non-technical staff productive after one day of training.</div>
        <div class="req-item"><span class="tag3">NFR5–6</span>Role-based access to the minimum necessary data, with full audit trails on every record touch.</div>
        <div class="req-item"><span class="tag3">NFR7</span>Architecture supports 5x current patient volume without a redesign.</div>
      </div>
    </div>
  </div>
</section>

<section class="section" id="results">
  <div class="wrap">
    <div class="section-head reveal">
      <div class="eyebrow">What changes, in numbers</div>
      <h2>The feasibility case, not just the pitch.</h2>
      <p>These figures come straight from the project's own cost-benefit analysis — the same one used to justify the build to clinic management.</p>
    </div>
    <div class="stats-grid reveal">
      <div class="stat-card"><div class="big">15–30%</div><div class="desc">fewer no-shows from automated reminders</div></div>
      <div class="stat-card"><div class="big">5–8 hrs</div><div class="desc">staff time saved per week on filing</div></div>
      <div class="stat-card"><div class="big">12–18 mo</div><div class="desc">expected payback on first-year cost</div></div>
      <div class="stat-card"><div class="big">1 day</div><div class="desc">training needed for non-technical staff</div></div>
    </div>
  </div>
</section>

<section class="cta-block" id="cta">
  <div class="wrap">
    <div class="reveal">
      <h2>Ready to move the front desk off paper?</h2>
      <p>See the booking flow live — or sign in if you already have an account.</p>
      <div class="cta-btns">
        <a href="/signup" class="btn btn-primary">Create a patient account →</a>
        <a href="/staff-login" class="btn btn-ghost">Staff portal login</a>
      </div>
    </div>
  </div>
</section>

<footer>
  <div class="wrap">
    <div class="foot-grid">
      <div class="foot-brand">
        <div class="logo"><img src="/careconnect-removebg-preview.png" alt="" style="width: 28px; height: 28px; object-fit: contain;" />CareConnect</div>
        <p>A clinic appointment and records system built to replace the paper folder and the appointment book — for good.</p>
      </div>
      <div class="foot-cols">
        <div class="foot-col">
          <h5>Product</h5>
          <a href="#product">Overview</a>
          <a href="#how">How it works</a>
          <a href="#trust">Trust &amp; security</a>
        </div>
        <div class="foot-col">
          <h5>Portals</h5>
          <a href="/signup">Patient signup</a>
          <a href="/login">Patient login</a>
          <a href="/staff-login">Staff login</a>
        </div>
      </div>
    </div>
    <div class="foot-bottom">
      <span>© 2026 CareConnect Clinic Management</span>
      <span class="mono">Systems Analysis &amp; Design — Group 8</span>
    </div>
  </div>
</footer>

<button class="to-top" id="toTop" aria-label="Back to top">↑</button>
`;

export default function LandingPage() {
  return (
    <>
      <div dangerouslySetInnerHTML={{ __html: bodyHtml }} />
      <CareConnectBehavior />
    </>
  );
}
