/**
 * GP Studio PH — booking mailer (Google Apps Script web app)
 * Receives the signed agreement from the website and emails the PDF to the studio,
 * plus a copy to the client when they entered an email address.
 */
const OWNER_EMAIL = 'you@example.com';      // where new bookings are delivered
const SECRET      = 'change-this-secret';   // must match mailSecret in public/config.js
const DAILY_LIMIT = 40;                     // max emails per day (spam guard)
const TIMEZONE    = 'Asia/Manila';

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    const d = JSON.parse(e.postData.contents);
    if (d.secret !== SECRET) return json_({ ok: false, error: 'Unauthorized' });
    if (!d.name || !d.pdfBase64) return json_({ ok: false, error: 'Missing booking data' });
    if (d.pdfBase64.length > 6e6) return json_({ ok: false, error: 'PDF too large' });

    const clientEmail = validEmail_(d.email) ? String(d.email).trim() : '';
    checkQuota_(clientEmail ? 2 : 1);

    const pdf = Utilities.newBlob(Utilities.base64Decode(d.pdfBase64), 'application/pdf', safeName_(d.filename));
    const rows = [
      ['Name', d.name], ['Contact', d.contact], ['Email', clientEmail || '—'],
      ['Package', d.package], ['Event', d.event], ['Date', d.eventDate],
      ['Time', d.startTime + ' to ' + d.endTime], ['Location', d.location], ['Pax', d.pax],
      ['Extra hours', d.extraHours], ['Total', d.total], ['Downpayment (50%)', d.down], ['Balance', d.balance]
    ];
    const table = '<table style="border-collapse:collapse;font:14px Arial,sans-serif">' + rows.map(function (r) {
      return '<tr><td style="padding:6px 16px 6px 0;color:#666">' + esc_(r[0]) + '</td><td style="padding:6px 0"><b>' + esc_(r[1]) + '</b></td></tr>';
    }).join('') + '</table>';

    // 1) To the studio
    MailApp.sendEmail({
      to: OWNER_EMAIL,
      replyTo: clientEmail || undefined,
      name: 'GP Studio PH Bookings',
      subject: 'New booking: ' + d.name + ' — ' + d.event + ' (' + d.eventDate + ')',
      htmlBody: '<p>A signed agreement just came in.</p>' + table + '<p>The PDF is attached.</p>',
      body: rows.map(function (r) { return r[0] + ': ' + r[1]; }).join('\n') + '\n\nThe PDF is attached.',
      attachments: [pdf]
    });

    // 2) Copy to the client (only if they gave an email)
    if (clientEmail) {
      MailApp.sendEmail({
        to: clientEmail,
        replyTo: OWNER_EMAIL,
        name: 'GP Studio PH',
        subject: 'Your GP Studio PH booking agreement',
        htmlBody: '<p>Hi ' + esc_(d.name) + ',</p><p>Thank you for booking with GP Studio PH! Your signed agreement is attached. ' +
          'Please send your 50% downpayment receipt to confirm your slot.</p>' + table + '<p>See you at the shoot!</p>',
        attachments: [pdf]
      });
    }
    return json_({ ok: true });
  } catch (err) {
    return json_({ ok: false, error: String(err && err.message || err) });
  } finally {
    try { lock.releaseLock(); } catch (x) {}
  }
}

/** Open the web app URL in a browser to confirm it's deployed. */
function doGet() { return json_({ ok: true, service: 'GP Studio PH mailer' }); }

/** Run once from the editor to authorize email sending and verify OWNER_EMAIL works. */
function testEmail() {
  MailApp.sendEmail(OWNER_EMAIL, 'GP Studio PH mailer test', 'It works.');
}

function checkQuota_(count) {
  const props = PropertiesService.getScriptProperties();
  const today = Utilities.formatDate(new Date(), TIMEZONE, 'yyyy-MM-dd');
  const parts = (props.getProperty('quota') || '').split('|');
  const used = parts[0] === today ? Number(parts[1]) || 0 : 0;
  if (used + count > DAILY_LIMIT) throw new Error('Daily email limit reached. Please try again tomorrow.');
  props.setProperty('quota', today + '|' + (used + count));
}
function validEmail_(s) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(s || '').trim()); }
function safeName_(n) { return String(n || 'agreement.pdf').replace(/[^\w.\-]+/g, '-').slice(0, 80); }
function esc_(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
function json_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
