var PACKAGES = {
  A: { label:'Package A — small events', base:4500, hours:4,
       events:['Birthday','Anniversary','Christening','Housewarming','Pre-wedding','Civil wedding','Other'] },
  B: { label:'Package B — creative photoshoot', base:2500, hours:2,
       events:['Debut','Model shoot','Product shoot','Maternity shoot','Other'] }
};
var EXTRA_RATE = 700;
var selectedPkg = 'A';

function peso(n){ return '₱' + n.toLocaleString('en-PH'); }
function pesoPDF(n){ return 'PHP ' + n.toLocaleString('en-PH'); }

function populateEvents(){
  var sel = document.getElementById('f-event');
  sel.innerHTML = '';
  PACKAGES[selectedPkg].events.forEach(function(ev){
    var o = document.createElement('option'); o.value = ev; o.textContent = ev; sel.appendChild(o);
  });
}

function pad2(n){ return n<10 ? '0'+n : ''+n; }

function formatDatePretty(iso){
  if(!iso) return '';
  var d = new Date(iso + 'T00:00:00');
  return d.toLocaleDateString('en-US', { month:'long', day:'numeric', year:'numeric' });
}
function formatTimePretty(hm){
  if(!hm) return '';
  var parts = hm.split(':');
  var h = parseInt(parts[0],10);
  var ap = h>=12 ? 'PM' : 'AM';
  var h12 = h % 12; if(h12===0) h12 = 12;
  return h12 + ':' + parts[1] + ' ' + ap;
}

function updateEndTime(){
  var start = document.getElementById('f-starttime').value;
  var extra = parseInt(document.getElementById('f-extra').value || '0', 10);
  var totalHours = PACKAGES[selectedPkg].hours + extra;
  var out = document.getElementById('f-endtime');
  if(!start){ out.value=''; return; }
  var parts = start.split(':');
  var d = new Date(2000,0,1, parseInt(parts[0],10), parseInt(parts[1],10));
  d.setHours(d.getHours() + totalHours);
  out.value = formatTimePretty(pad2(d.getHours()%24) + ':' + pad2(d.getMinutes())) + ' (' + totalHours + ' hrs from start)';
}

function updateSummary(){
  var extra = parseInt(document.getElementById('f-extra').value || '0', 10);
  if(extra<0) extra = 0;
  var pkg = PACKAGES[selectedPkg];
  var extraCost = extra * EXTRA_RATE;
  var total = pkg.base + extraCost;
  var down = Math.round(total/2);
  var balance = total - down;
  document.getElementById('s-pkg-label').textContent = pkg.label + ' — ' + pkg.hours + ' hrs';
  document.getElementById('s-base').textContent = peso(pkg.base);
  document.getElementById('s-extra-label').textContent = 'Additional hours (' + extra + ')';
  document.getElementById('s-extra').textContent = peso(extraCost);
  document.getElementById('s-total').textContent = peso(total);
  document.getElementById('s-down').textContent = peso(down);
  document.getElementById('s-balance').textContent = peso(balance);
  updateEndTime();
}

document.querySelectorAll('.pkg-opt').forEach(function(el){
  el.addEventListener('click', function(){
    document.querySelectorAll('.pkg-opt').forEach(function(o){ o.classList.remove('selected'); });
    el.classList.add('selected');
    selectedPkg = el.getAttribute('data-pkg');
    populateEvents();
    updateSummary();
  });
});
document.getElementById('f-extra').addEventListener('input', updateSummary);

function checkWeekdayWarn(){
  var d = document.getElementById('f-eventdate').value;
  var t = document.getElementById('f-starttime').value;
  var warn = document.getElementById('weekday-warn');
  if(d && t){
    var day = new Date(d + 'T00:00:00').getDay();
    var isWeekday = day>=1 && day<=5;
    var hh = parseInt(t.split(':')[0],10);
    warn.style.display = (isWeekday && hh<17) ? 'block' : 'none';
  } else {
    warn.style.display = 'none';
  }
}
function onStartTimeChange(){ updateSummary(); checkWeekdayWarn(); }
function onEventDateChange(){ checkWeekdayWarn(); }

flatpickr('#f-eventdate', {
  dateFormat:'Y-m-d', altInput:true, altFormat:'l, F j, Y', minDate:'today',
  disableMobile:true, onChange:onEventDateChange
});

function populateStartTimes(){
  var sel = document.getElementById('f-starttime');
  for(var h=0; h<24; h++){
    for(var m=0; m<60; m+=30){
      var val = pad2(h) + ':' + pad2(m);
      var o = document.createElement('option');
      o.value = val; o.textContent = formatTimePretty(val);
      sel.appendChild(o);
    }
  }
}
populateStartTimes();
document.getElementById('f-starttime').addEventListener('change', onStartTimeChange);

populateEvents();
updateSummary();

// signature pad
var canvas = document.getElementById('sigpad');
var ctx = canvas.getContext('2d');
var drawing = false, hasSig = false;
function resizeCanvas(){
  var ratio = window.devicePixelRatio || 1;
  var rect = canvas.getBoundingClientRect();
  canvas.width = rect.width * ratio;
  canvas.height = rect.height * ratio;
  ctx.scale(ratio, ratio);
  ctx.lineWidth = 2; ctx.lineCap = 'round'; ctx.strokeStyle = '#241C15';
}
resizeCanvas();
window.addEventListener('resize', function(){
  var data = hasSig ? canvas.toDataURL() : null;
  resizeCanvas();
  if(data){ var img = new Image(); img.onload=function(){ ctx.drawImage(img,0,0,canvas.width,canvas.height); }; img.src = data; }
});
function pos(e){
  var rect = canvas.getBoundingClientRect();
  var p = e.touches ? e.touches[0] : e;
  return { x: p.clientX - rect.left, y: p.clientY - rect.top };
}
function start(e){ drawing = true; hasSig = true; var p = pos(e); ctx.beginPath(); ctx.moveTo(p.x,p.y); e.preventDefault(); }
function move(e){ if(!drawing) return; var p = pos(e); ctx.lineTo(p.x,p.y); ctx.stroke(); e.preventDefault(); }
function end(){ drawing = false; }
canvas.addEventListener('mousedown', start);
canvas.addEventListener('mousemove', move);
window.addEventListener('mouseup', end);
canvas.addEventListener('touchstart', start);
canvas.addEventListener('touchmove', move);
canvas.addEventListener('touchend', end);
document.getElementById('sig-clear').addEventListener('click', function(){
  ctx.clearRect(0,0,canvas.width,canvas.height); hasSig = false;
});

/* ---------- Agreement content (used on the page and in the PDF) ---------- */
var TERMS = [
  ['Photography Services Only','The package covers photography services only. Videography is not included.'],
  ['Photo Coverage and Deliverables','Unlimited shots will be taken throughout the agreed coverage period. Both RAW (unedited) and enhanced (edited) photos will be uploaded to a private Google Drive folder within 1\u20133 days after the event.'],
  ['Booking and Payment Terms','A 50% down payment is required to confirm and secure your booking. The remaining 50% balance must be settled on the day of the event, upon completion of the photography service.'],
  ['Out-of-Town Services','The standard package rate covers locations within the agreed service area. Out-of-town bookings are not included in the base rate and may incur additional transportation or travel charges depending on the event location.'],
  ['Cancellation and Refund Policy','All confirmed bookings are non-cancellable and non-refundable. Payments made are non-refundable once the booking has been confirmed. Please ensure that your event details and schedule are finalized before securing your reservation.'],
  ['Agreement and Confirmation','By confirming a booking and making the required down payment, the client acknowledges and agrees to the terms and conditions stated above.']
];
var PRIVACY = {
  intro: 'Your personal information is used by the Owner only for this photography service agreement. It is not stored anywhere on this page or any database. It is only received by the Owner through email or Messenger when you send the agreement. You keep all your rights under the Data Privacy Act of 2012 (RA 10173).',
  collectTitle: 'What we collect',
  collect: 'Name, contact details, address, and your signature.',
  rightsTitle: 'Your rights',
  rights: ['Be informed about how your data is used.','Access and correct your information.','Object to its use, or ask for it to be erased or blocked.','File a complaint with the National Privacy Commission.'],
  outro: 'To exercise any of these rights, contact the Owner directly.'
};
document.getElementById('terms-list').innerHTML = '<h4>Terms and Agreement</h4><ol>' +
  TERMS.map(function(t){ return '<li><b>' + t[0] + '</b>' + t[1] + '</li>'; }).join('') + '</ol>';
document.getElementById('privacy-box').innerHTML = '<h4>Data Privacy Notice</h4><p>' + PRIVACY.intro + '</p>' +
  '<h5>' + PRIVACY.collectTitle + '</h5><p>' + PRIVACY.collect + '</p>' +
  '<h5>' + PRIVACY.rightsTitle + '</h5><ul>' + PRIVACY.rights.map(function(r){ return '<li>' + r + '</li>'; }).join('') + '</ul>' +
  '<p>' + PRIVACY.outro + '</p>';

/* Contact #: numbers only, max 11 digits */
document.getElementById('f-contact').addEventListener('input', function(){
  var v = this.value.replace(/\D/g, '').slice(0, 11);
  if(v !== this.value) this.value = v;
});

/* ---------- Standard pop-up (success / failed / loading) ---------- */
var POP_ICONS = {
  ok:  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
  bad: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  load:'<span class="spin"></span>'
};
var popCb = null;
function showPopup(type, title, msg, onClose){
  var d = document.getElementById('popup');
  d.className = 'pop ' + type;
  document.getElementById('pop-ic').innerHTML = POP_ICONS[type];
  document.getElementById('pop-t').textContent = title;
  document.getElementById('pop-m').textContent = msg || '';
  document.getElementById('pop-ok').hidden = (type === 'load');
  popCb = onClose || null;
  if(!d.open) d.showModal();
}
(function(){
  var d = document.getElementById('popup');
  document.getElementById('pop-ok').addEventListener('click', function(){ d.close(); });
  d.addEventListener('click', function(e){ if(e.target === d && !d.classList.contains('load')) d.close(); });
  d.addEventListener('cancel', function(e){ if(d.classList.contains('load')) e.preventDefault(); });
  d.addEventListener('close', function(){ var cb = popCb; popCb = null; if(cb) cb(); });
})();
function scrollToFirstProblem(){
  var el = document.querySelector('.field.invalid') || (!hasSig ? document.getElementById('sigpad') : null);
  if(el) el.scrollIntoView({ block:'center', behavior:'smooth' });
}

/* Clear a field's error as soon as it has a valid value */
function clearInvalid(e){
  var el = e.target, f = el.closest && el.closest('.field.invalid');
  if(!f) return;
  var v = (el.value || '').trim();
  var ok = el.id === 'f-email' ? (!v || /^\S+@\S+\.\S+$/.test(v)) : el.id === 'f-contact' ? /^\d{11}$/.test(v) : !!v;
  if(ok) f.classList.remove('invalid');
}
document.addEventListener('input', clearInvalid);
document.addEventListener('change', clearInvalid);
function clearSigError(){ if(hasSig) document.getElementById('sig-err').style.display = 'none'; }
window.addEventListener('mouseup', clearSigError);
window.addEventListener('touchend', clearSigError);

function validate(){
  var ok = true;
  var reqs = [
    ['f-name'], ['f-contact'], ['f-location'], ['f-eventdate'], ['f-starttime'], ['f-pax']
  ];
  reqs.forEach(function(r){
    var el = document.getElementById(r[0]);
    var field = el.closest('.field');
    var bad = !el.value || (r[0] === 'f-contact' && !/^\d{11}$/.test(el.value));
    if(bad){ field.classList.add('invalid'); ok = false; }
    else{ field.classList.remove('invalid'); }
  });
  var sigField = document.getElementById('sigpad').closest('.field');
  var sigErr = document.getElementById('sig-err');
  if(!hasSig){ sigErr.style.display = 'block'; ok = false; } else { sigErr.style.display = 'none'; }
  return ok;
}

/* QR codes for the agreement PDF (loaded once, kept out of the landing page) */
var QR_SRC = { landbank:'assets/qr-landbank.jpg', gcash:'assets/qr-gcash.jpg' }, qrCache = null;
var qrReady = (function(){
  function load(src){
    return new Promise(function(res){
      var im = new Image();
      im.onload = function(){
        try{
          var m = Math.min(1, 520 / Math.max(im.naturalWidth, im.naturalHeight));
          var w = Math.round(im.naturalWidth * m), h = Math.round(im.naturalHeight * m);
          var c = document.createElement('canvas'); c.width = w; c.height = h;
          var cx = c.getContext('2d'); cx.fillStyle = '#fff'; cx.fillRect(0, 0, w, h); cx.drawImage(im, 0, 0, w, h);
          res({ d:c.toDataURL('image/jpeg', .9), w:w, h:h });
        }catch(e){ res(null); }
      };
      im.onerror = function(){ res(null); };
      im.src = src;
    });
  }
  return Promise.all([load(QR_SRC.landbank), load(QR_SRC.gcash)]).then(function(r){ qrCache = { landbank:r[0], gcash:r[1] }; });
})();

function buildAgreement(mode){
  if(!qrCache){ qrReady.then(function(){ buildAgreement(mode); }); return; }
  var agreed = document.getElementById('f-agree').checked, privacy = document.getElementById('f-privacy').checked;
  if(!validate()){
    scrollToFirstProblem();
    return;
  }
  if(!agreed){
    showPopup('bad', 'Agreement needed', 'Please read the Terms and Agreement and tick the box to continue.', function(){
      document.getElementById('f-agree').scrollIntoView({ block:'center', behavior:'smooth' });
    });
    return;
  }
  if(!privacy){
    showPopup('bad', 'Data privacy consent needed', 'Please read the Data Privacy Notice and tick the box to continue.', function(){
      document.getElementById('f-privacy').scrollIntoView({ block:'center', behavior:'smooth' });
    });
    return;
  }
  var emailEl = document.getElementById('f-email');
  if(mode === 'email' && emailEl.value && !/^\S+@\S+\.\S+$/.test(emailEl.value.trim())){
    emailEl.closest('.field').classList.add('invalid');
    showPopup('bad', 'Check your email address', 'That address doesn\u2019t look right. Fix it, or clear it to send without a copy.', scrollToFirstProblem);
    return;
  } else { emailEl.closest('.field').classList.remove('invalid'); }
  var pkg = PACKAGES[selectedPkg];
  var extra = parseInt(document.getElementById('f-extra').value || '0', 10);
  var total = pkg.base + extra*EXTRA_RATE;
  var down = Math.round(total/2);
  var balance = total - down;

  var jsPDF = window.jspdf.jsPDF;
  var doc = new jsPDF({ unit:'pt', format:'a4' });
  var left = 56, width = 483;
  var genDate = new Date().toISOString().slice(0,10);

  var logoSize = 46, logoY = 40;
  doc.addImage('data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAASwAAAEsCAYAAAB5fY51AABbcUlEQVR4nO2d55eUZZrGr8pVb4Wu6gB0pKGJMoAitCjZgIiKouIYRmfO7MxO2jMf98N+2P0XZs6c2R09u+Pous5gQHFURFAUQSXTdEtOHehc3ZVz2A/MffNUUdVUNx0qPL9zPCpUV7/pud47P6rZs2dDIsmB5CT8DtUk/A5JAaOd6gOQ5AWTIUa5kMtxSFErYaRglRb5Iky3Q7ZzkEJWAkjBKl6KQZxGQ6bzlSJWZEjBKh5KTaByIf2aSAErcKRgFS5SoEaPFLACRwpWYSFFanwRr6cUrwJAClb+I0VqcpDiVQBIwcpPpEhNLVK88hQpWPmDFKn8RIpXHiEFa2qRIlVYSPGaYqRgTQ1SqAofuodSuCYRKViTixSq4kMK1yQiBWvikSJVGkh3cRKQgjVxSKEqXaTVNUFIwRp/pFBJCClc44wUrPFDCpUkG1K4xgkpWLePFCpJrkjhuk2kYI0dKVSSsSKFa4yop/oAChQpVpLxQD5Ho0RaWKNDPmCS8UZaW6NAClZuSKGSTDRSuHJACtbISKGSTDZSuEZAxrCyI8VKMpXI5y8D0sK6GfmgSPIFaW2lIS2sVKRYSfIR+Vz+A2lhXUc+EJJ8R1pbkBYWIMVKUliU9PNa6oJV0jdfUrCU7HNbqi5hyd5wSdFQki5iKVpYUqwkxURJPc+lJlgldXMlJUPJPNel4hKWzA2VlCwl4SKWgoUlxUpSShT1817sglXUN08iyULRPvfFLFhFe9Mkkhwoyue/GGNYRXmjJJIxUHRxrWKzsKRYSSQ3UzTropgEq2huikQyARTF+igWwSqKmyGRTDAFv06KQbAK/iZIJJNIQa+XQhesgr74EskUUbDrppAFq2AvukSSBxTk+ilUwSrIiy2R5BkFt44KUbAK7iJLJHlMQa2nQhOsgrq4EkmBUDDrqpAEq2AuqkRSgBTE+ioUwSqIiymRFDh5v84KQbDy/iJKJEVEXq+3fBesvL54EkmRkrfrLp8FK28vmkRSAuTl+stXwcrLiyWRlBh5tw7zUbDy7iJJJCVMXq3HfBQsiUQiyUi+CVZeqblEIgGQR+synwQrby6KRCK5ibxYn/kiWHlxMSQSyYhM+TrNB8Ga8osgkUhyZkrXaz4IlkQikeTEVAuWtK4kksJjytbtVAqWFCuJpHCZkvU7VYIlxUoiKXwmfR1PtUsokUgkOTMVgiWtK4mkeJjU9TzZgiXFSiIpPiZtXU+mYEmxkkiKl0lZ3zKGJZFICobJEixpXUkkxc+Er/PJECwpVhJJ6TCh6126hBKJpGCYaMGS1pVEUnpM2LqfSMGSYiWRlC4Tsv6lSyiRSAqGiRIsaV1JJJJx1wFpYUkkkoJhIgRLWlcSiYQYVz2QFpZEIikYxluwpHUlkUjSGTddGE/BkmIlkUiyMS76IF1CiURSMIyXYEnrSiKR3Irb1glpYUkkkoJhPARLWlcSiSRXbksvtON1FJLxQ6VSjennksnSendku06ldh1KidsVLPlkjBFaVLToVCoV1Go1kskk4vE44vE4EolEys/QZ9MXpEqlgkajgUajgUqlQjKZ5J8VF3UymeTfUYjQ8QNAIpFALBbjc6F/a7VaaLXXH+t4PA4ABX3ORUoSwJjeytLCmgAURYHP52MhiUajKf8mYYnFYlCpVNDpdIhGo/B6vVCr1bDZbLBYLFAUBSqVCg6HAzU1NbwQk8kkXC4XBgYGEAqFEIvF4PP54PF4AAA6nQ7ADREMh8MAAJPJhHA4DI1GMzUXJgdUKhUSiQQSiQTUajXUajXi8XiKGAcCAVRVVUGr1cJqtaKhoQGBQAC9vb0YHh6Gy+WCoij8s1qtFpFIhL9fUrjcjmDJV1YWPB4PVCoVLz4SKb1ej1gshmg0CgAwGo3wer0Ih8Oor69HfX09GhsbUV9fD7vdjsrKSphMJuh0OiSTSfj9fphMphTLIZFIwOfzob+/H11dXbh8+TLOnz+PK1euQKPRwGAwwGKxIJFIwOv1wmg0TuWluSXJZBLJZJLFns4xEolAp9PB7/dj1apVWLJkCZYtWwa73Y54PM7X+9y5czhw4AD27dsHvV7P19hoNN5ksUqmlDFZWarZs2ffzi+UZCAWi0Gv1yMcDkOlUsFgMCAUCrGA+P1+JBIJVFZWYunSpbjjjjvQ0NCAGTNmsHVErqHP5wNwXdzIHQoEAlCr1TAYDCxeer0eWq0W8Xgcg4OD6O/vx7fffosjR44gGAxCo9EgmUzCaDTyceUjJFhkXSWTSUSjURiNRng8Hrzwwgt49NFHodPp4PP5EI/HoSgKW5EWiwVarRZHjx7F7373O0QiEbZ4FUWRopVfTJpgSbEagVgsBq1WC7VaDZ1OB7VajWAwiGAwCLVajcbGRtx333248847MX36dHbb4vE41Go1NBoNEokEu0CE+GdkhWi1Wha3ZDIJrVbLvzMWi6G9vR2ffvopWlpa4Pf7kUwmoShK3sZ0RMFKJBIcy9NqtXjyySfx9NNPIxQKIRKJpMSqyLWOxWIIBAKYNm0ajh8/jv/6r/+C2+2GwWBgK0ySV4zqhkjBmiDi8TjMZjP8fj8CgQAsFgtqamrw6KOPYtmyZdDr9UgkEhwgpyCyWq2GXq8HcMPKIkigKDYTjUZvskZokQNgi8toNKKtrQ07duzApUuX2C2kOBEJYT4gJiNisRhbhnfccQf+5V/+hUVHq9UiHA5Dq9WmXEe6FoFAANXV1fjd736HAwcO8L0wmUxjtrLoJSEZV0Z1QWXQ/TagGJWYfdNoNIhEIlCpVAiFQohGo2hqasJDDz2EFStWwGw2s8WVSCSg0+l4EVKsioQIuO4KqlQqRKNRqNVq/m61Wg2tVsvWmLjQjUYjkskkwuEwzGYzQqEQ7r77btTV1eHdd9/FwYMH+Wej0WiKeE41ZE0lk0kWbovFgh/96EfsEsdiMRgMBhYosrQoNkjJhVgshjVr1qClpQWBQAAGg4FFJ1OmlX6/+P/032S95st1KlXGIljybv0DCgwDqdaQTqdDKBSCwWDAI488go0bN6K6uhrBYJBjLRRQFn9OzN4pioJoNAq/389uXiQS4UVLwkh/T5YSuVQU5Kef8Xg8sNvt+MlPfgKVSoWDBw9Cr9ezy0VW21QiigTFAb1eL5588knU1NRw7E6r1SIUCvHxx2KxlJ8PhULQarUs/MlkEjqdjs9TdKHJdaYXB11DjUbDLrpKpUI4HIbBYOCfl5bWuDGq4Lu0sG4DevOGQiGo1WqYzWYEg0G43W7MnTsXTz/9NJqbmxGJRDA0NJQSOM9WSwUA4XAY4XAYiUQCRqORxY0yXtFolN04i8UCvV7PcR2DwQCNRoNwOMyLDbghcDqdDj/5yU/g8/lw5MgROBwODA4OwmKxTPkiJIszGo1Cq9XC7/dj/vz5WL9+PVuWhGglZTtuOme6FgC4xo3cSgA3WbkkgGRRkfjTNZ/q61TKjFawpHX1D+gtS2KlKAoCgQAikQjWrVuHl156CTNmzEBvby90Ot2IGSpygei7kskkW0YajQZ+vx+nT5/G6dOn4fV64XK5EI1GYTab4XA4sHDhQixbtgwOhwOBQICtk3T3hYTMZDLh5ZdfhtPpxJUrV1BWVsY1YVOJWq1GKBSC2WxGNBqFyWTCpk2bWERIdG4FuZPJZBLHjx+HSqViS5JeDJSNpWtEIiVavgDYHRcFTrqE407OVpa0sMYIuQ9arRZ6vZ5dsyeffBJbt25FIpHA4OAgjEYjtFotL5p0URBjNmIcy2AwYHh4GPv378e+ffvQ3d0NABzLohhOLBbDsWPHsHfvXmzevBlr1qyB2+3mgslMvyscDqOurg5PPPEEXn31VXadKMA9lZAwuN1uLF68GMuXL2dXLhfoPADgwoULOHbsWEpskSzQWCyGWCyW4hoCYDdQ/IeuCWV/M8XAJJPDaARL3qF/IKbdtVotnE4nKisr8fLLL2P9+vVwuVyIx+Ns5UQikZve3AQJGFkQOp0OgUAAR48exWeffYa2tjZYLBbYbDZEIhGO29DCNpvNiEQiOH36NLq6ujA4OIgtW7bA5XJxoJjEkiw2lUoFl8uFpUuXYvHixTh48CAXYE4VJAJGoxHDw8Ow2+144oknoNVq+dqQpZPp50QobrV7925EIhHE43HodDq2rLRaLXw+H8LhMIxGI6ZPn46FCxdizpw5qKqqgt1uh8ViQTKZxMDAAPr6+nD16lUcPnwYPT09MJvNUrTGn5ysLGlh3YJ0y4jcjUAgALPZDLfbjWnTpuHHP/4x7r33Xni9XiSTSVitVvj9fkSjUa57ohgSfQ/FSCij5XA40NPTgx07duCrr76CwWDgLGEoFGKBpAUcCoW4DaW6uhoejwfbt2+HoijYtGkTXC4Xp/jLy8sxPDzM8RoSsg0bNuD06dNsaWQ6/4m6rgDYFSOBJyuPrKvBwUEuDM0kVmK7k3ifOjo6cOrUKSQSCe4woMJdl8sFg8GADRs2YMGCBVi4cCFsNhsMBgMikQgfUzKZRF1dHWbNmoXly5fjwQcfxMGDB7Fz586U2CAd/1S71KWAFKxbILoTlKHy+/2wWCzwer2YNm0afvjDH2LFihXw+Xz8Bg8EApzdI+uGxIIKRSlDpVKpYLfbcfr0abz22mvo7OyE1WrlWBSAlLIGKoKsrq7GzJkzMTAwgPb2dhiNRsTjcbz//vtoamrCjBkz2Kogl5VEkuJpc+bMwaxZs3DmzJmMbtdELUKKG9G5hMNhJJNJBINB2Gw2bNiwAX6/n4U5m7tKQXCyeqPRKGw2G/bs2ZNSHmIymeB2u9HX14cVK1Zg27ZtaGho4IwuBeczBdUps+twOPDII4+gvLwcr7/+OgCMaD1Lxp9cBatk7wQJluhOUSbLYDDgqaeewrp16+DxeDhwTm98ck0AcNkAWRLUjKvRaGAymXD8+HH85S9/QW9vL8rKygBcT89brdYUsYzH46irq8Ozzz6LhQsXsvBcvXoVf/vb39DS0gKPx4MPP/wQv/nNb+Dz+WCz2eDz+bg+i2I4VKTa2NiI77//ftJiWGS1ksiEw2Ho9Xqo1WoMDQ1xu1IoFOJrSEIriglZTyqViq+RyWTC6dOn0dLSwm058XgcbrcbVVVVePrpp7Fy5UpuiPb7/SlZwmzHC9yo89q8eTOuXLmCzz//nO+JtK7GhVu6hXLi6C0QrRqqIqc40w9/+EOsXbuWi0DJpRkpvkGiFgwGuf7nyy+/xCuvvILh4WFUVFTA7/dzNo++m+JOq1atwr/927+hqamJLZBAIIDGxkb86le/wuzZs2EwGHD48GFcunSJxcpms/FkB7Gdh0RrMhcdXRsSbsqOhsNh2Gw2PPDAA4jFYizGNpstaxaTvoteIoqi4KOPPkIgEIDJZGKrbc2aNfj3f/93rFu3DgDg9Xr553I9b7KSe3p68OKLL2LmzJncnC6ZHKRg5QBZBBSU9vv92LhxIx5++GGEQiEWMYpRpbtWlFEkUUgmkygrK0N5eTm+/vprvPHGG5xRHBoa4gAxxa+MRiMCgQAWLVqEH/3oR9DpdBwwjkajiEQi7J7ec889/NbfuXMnx1g8Hg9biuReUjzM5XJxGcBko1arYbVaoVar4XK50NzczJZjIBCAXq+Hx+Ph7Gmm60piplKpcOrUKZw/fx4ajQaBQADhcBj/9E//hJ/+9KdQFAUulwuhUIinN+SafRR/J3DdxXzwwQcxODiYV61NxU4ud6tk3UHghksYjUZhsVgQiUSwePFibNu2jQs4aSGRq5Vp4VMBIrWHqNVqHDx4EO+99x6i0SisViuCwSDKysp48QUCAe4F1Ol0ePLJJ6EoCrxeLwwGAwKBAILBIKxWK0wmE7xeL+68806UlZVBr9fj7Nmz+PTTT7m4lBanWAEeDAZx/vz5SXMF069tOBxGJBKBx+NBRUUFVq9ezXG/srIyBAIBdlXTf16sWo9EIrDZbNi1axfHwyoqKvDb3/4WDz74IDeXkzAnEgkYDAaOT+UK1YmFw2HMnTsXdXV1iEQiE379xLowMdRQhIx4YtLCyhGDwQCv14uKigq8/PLLsNvtbFHRQ3SrOAi99XU6Ha5cuYI//elP8Hg8HHimhSrO0jIYDLh27RqeeuopLFy4EMFgkC0onU4Hk8nEFga5o5SpjEajeP/99/H3v/+dXUyTyQS9Xg+TyYRoNIq//e1vuHbtGkwmEwDcVIM0HpBlR9aoGPin7J5Go8HChQsxb948hEIhAOCWGiohSUcsBE0kEjhz5gza2tp4dM/LL7+MNWvWIBgM8pgfGvpHx0NJDXrR0LwycpvToWPx+/2wWq2YO3cun+PtQlZ8el2YaN2TWyrGIkWXVGymp3+KSdxkljAHaLHE43Fs2bIFNTU1GB4ehsViSUm3j/Rg0GKghfKXv/yFg81i/RP9rmQyCZPJhFAohPvuuw/3339/xlYUSsFHo1Fe3PT3er0eTqcT77//Ptra2nDHHXegqakJarUaHR0dOHbsGM6dOzfhfYRUUkD9fGTVqFQqmM1meDweBINBrFu3DgaDgV1WErKR4oHUM2gwGPDtt9/C7XZjxowZeOmll3Dfffeho6MDRqMRJpOJLSGxaZoa0Q0GAws/ZVszQUKi1WqhKAqsVuu4WDx0XCSUlESgcAS9GKlin66jWHaTD90KE82tBKt4pPk2IJdw2bJlWLNmDTfXjnYQHi3a1157DVeuXIHJZMpaEJlMJuH1ejF79mz89re/TbEyxMUhWnfpJJNJ2Gw2AMDJkydx/PhxXmAqlQputxt2u51FlNzV8YbcNlpoRqORB/INDAxArVbjjjvuwMKFCxEKhfhcblWcqVKpEAwGUV5ejitXrmDPnj2w2+345S9/icWLF8PpdMJqtcJisfAgRHFENcUVadyO0WhEJBJBNBplEcxUlEovHrLWstWwjQaVSsVuO/0O6q0Um9RjsRhbhpFIBCaTCT6fjy3n9J7LAiVrtlBaWLeAslcWiwVPPPEEv+2ogj2XYLVYGvHll19iz549qKqqQjAYzCgUGo0GPp+PYzBjfYOK1e00H54sDYr50LSDTEHt8UKcrU69kU6nE7NmzUJdXR1sNhvWrFnDdWK5WHtUykAW2ccffwyDwYDf/OY3+MEPfgCPx8Pn3tvbC5vNBqPRyNlZ+jsSCK/XC6vVytdNURS2XkUoUUGiQt87HteOXDy63waDAQB4sqrD4cDs2bNhNBpRXV0Np9MJp9OJ7u7ulDloxYwUrBxIJpNYs2YNmpqaEAwGYTKZ4HQ6OQifi4ioVCpcu3YN7733Hmw2GwKBAACw2S/Wa4XDYVRXV+OXv/wlqqqquKLd4XBkDepnO24xlkEV8/Q2p/Et1A95u29nMY4nJiIo4E0Cv3z5cqxevRq1tbWoq6vjAtmhoaGcpyGIZSTnzp1Da2srfv3rX2P58uXwer1sRVGQnOJnJJyUtBgcHITdbsf06dPhdrthNBpTrLxMiJtjWK1WtszE4tFbTZKgv6PPUVyMXiJut5vjjg0NDbjzzjuxZMkSNDQ0wGaz8TE4nU7s3r0bu3btYsurmGJW6YwkWMV71rdAdLPC4TBqamqwbt06JJNJTo2Lwe5siAs4Ho9jx44dvCiCwSAURQFwI3gMgEf/bt26FQsWLIDb7eY3fy6CIgZsRTGkCnuxRYiq38WJBLmSqcSArA9xwJ7b7YaiKKipqcGKFSuwcuVKVFRUsGh6vV7OcNKUhlxfAMB1N+7QoUNYv349fvCDH3CAnWJfZrOZrY9gMMiif/z4cRw4cADHjh3Dli1b8Pzzz3OVPcWzMkFBeXIjQ6EQdy2IIiXG3tJnbNFnxJ5QjUaDYDDIZS2zZs3CnXfeiQULFqC2thaVlZVQqVTw+/3weDwc37Nardi2bRtUKhXee+89vtdFIFoZ3UJpYaUhDrOjRbd06VLU19fD5/Nx7CLbqBhRHCjWpSgKvv76a5w8eRIWiwWxWIx3shF/L4nbz372M6xcuZJbfWgW/EgPoTiiRq/Xc+CajkfMYtFbOH0aQa7QgkhvrRH7AZ1OJxRFwbp167Bo0SLceeedqKys5A04EokEZzzpWMlVy+V4qKfzypUrcDgceOCBB9jqEkdHU2+gSqVCWVkZXC4XvvrqK7z//vt8Dm1tbfD5fGx1iceU6TrTrDKbzYbu7m54vV7OGlOMLBaLcYxJr9fzs0OZYCIWi7HILlmyBLW1tVi6dCnmz58Ps9nMLmIwGARwIxtJ5xkIBKAoClauXIlvvvkGTqezqNuEpGAJULZHnJ1ktVq5jieXND+JAAVtaeeb3bt3c6mBmFUU23R0Oh1+9atfYdWqVbxHIXDr4LOYTQoEAiOm5YlcMpvZIIuFsmy012EikYDL5UJlZSU2b96Me++9F/PmzeNJnTQhQZzcmU6ux0Pn29PTg+XLl8NkMnFJhzhMkX6PxWKB3+/Hf//3f+PEiRMAwOJK3QKKorDIZLPy6J7Ry0G0YMlaBW40Q5OQU/iAGt3pGGfMmIGFCxeiqakJjY2NvN+i2+2Gx+PhEUHpzx49Z36/H4qiwGazwWw2o7e395b3vpDJJljFebY5IG4A4Xa7sWbNGlRXV8Pv9+fkqohugMFggE6nwxdffIGzZ8/yyBLK+InxKJ1Oh6effhqrV6/O+XeJv1OcdUVv8InK+NEETgoGU32Z3W7H6tWrsW7dOsybNw+JRAKhUAgej4fnglG7DJV0jBUKus+ZM4ezrQMDA6isrORiVJqm4XA4cPbsWWzfvh1nzpzhYYoUR4zH4wiHw7Db7QgEAiNee3EqajAY5PYocvfIMqNuhXA4jGg0ilAohFAohJqaGsyePRtNTU1YvHgxqqurub0nHA7zWCA6J7q+6ZDwV1ZW8ia86a5pEXCTWygtLAFxegItyvvvvx/BYDBr6UA6tJBoSmYoFMKnn37Ko46BG6lx+nwikcDjjz+OTZs2YXh4mN/06WQ7BrJ4qFFaLBYcr+JPghZRLBbjALWiKLj//vuxdu1a1NfXc5U+LW6r1ZriJlHD9+1ktej8aHRPKBTipnEK7tNUjQsXLuC1117DhQsXuOrf6/XC4XCk7BdJhaxkaWe71qJ1093dzTPm6XvoPOn8qqursWTJEjQ1NaG+vh7Tp0/nzHAoFILP5+PrQ2UotCVbtj5F0brSaDTo7u5GT0/PTUMbi43iPrsxQK5gOBzmBwzIfcxK+sN+9OhRtLe3w2azsXVFhZT0ma1bt+KZZ57hHYp9Ph9PIRAD8uK8cRGy2JLJJM/gEjdZzZVMWT5CPH9aoCqVChs2bMADDzyAWbNmcaxF3LSVLEmyFMidGs8yAGqxsdlsvAch/fng4CD+53/+B5cuXUJZWRmi0Shfl3g8zokHq9WaUsib7fgSiQQX6QJAd3c3x6m8Xi+3V82aNQszZ87E4sWLsWDBAi78tFgsbG3R7yDXlMIDyWSSrXOy2tJbctRqNZ+3TqfDgQMHJrw8JR+QgiUgbtkFAIsXL2bzPpPFkwmqvqaA+tdff52SiUskEhz8NRqNeOKJJ/Dkk09yUJZmmdMblBaSWq1GV1cXqqurs7aMUJCZHu7RWFf0NqcKatE1BsCLhgLm69evx7p169DY2MibYJDVRYJAPX1ivRMN3BPbkMYKZRopZjc0NMTWqcVigcvlwiuvvIKLFy+mbLJBx0DuH/Ve0j6HIwm3Tqfjvse+vj7O6gWDQTQ1NWHRokVYsGAB5s+fz1NiyX3U6/Vwu90ccyRXkkRd3GJM3A2I4qrUvkWjccrLy+F0OrF3716cOHGCA/+lJljFe7a3QAyY6vV6zJs3jzNGo/kOerDOnTuHrq4utipoMVBbz2OPPYbNmzcjEAikvDmpKNVkMiEQCMBms+Gjjz7C9OnTUV9fn7G8gdwZciVIsEYTxKaWGdpslNwcepv7fD7Mnz8f27Ztw7x582C1WuF0OlOKaUnYaCFSMSi5SNTQ3Nvbi8rKypyvaybo+ymmZLPZeLNUn8+HN998k2OHdFx0fUXXqba2lq+fWLOW7do5HA7E43GcOnUKNTU1aG5uxh133IH6+npMmzYNsVgMPp8Pw8PDbEmLs8gobCBeH6pyDwaDLMBiFlen0/HLwOVywefz4fjx4zh06BBOnTrFCZfxDgHkASlxLGlhCZDQ0GSG2tpaADd64XKFHsTvvvuOs2nihqVGoxE///nPsXz5cs5kpQsQvX11Oh1aW1uxY8cO/Md//EdGi0TsMXM6nWylZSu9yHbMdI7UoE3V3uFwGOXl5XjppZewevVqrhnq6+tjgRZr0sgiEKcpKIqCgYEBnDp1Ct9++y2mT5+O559//raKVUmUSQDEfQQ//PBDHDp0iLdWS+/Z9Pv97HbNnj2bX0pUZ0VV5unXmcb6hEIhrF+/Hps3b+YuAmp3IteMniU6VhEK/NPvE8tQ6LhIYCORCDo7O9Hd3Y3Ozk50dnbi4sWL/EIBkDJNtpiRgiUgugKzZs2Cw+EY9YKijJ3L5UJraysvWDEe8Ytf/ALNzc1cZ5XJNaL6JpfLhddeew0Oh4NruNI/K3b5k7VG/59rZpPc3kQiwWLn8/mgKAoee+wxPProozCZTPB4PLBYLACuiypt+Eq/ixYoZQTj8TguX76Mw4cPo6WlBR0dHQCAf/3Xf70td5B+B9VNkVtaUVGBnTt34pNPPuFZ7jS5lSwoABzrURQFtbW1XLBL918s8iQSiQTMZjPH4+x2O4AbAq/X63lGGbn/maxcut90LGazme8DiW97ezsuXLiA9vZ29PT0oL+/HwMDAyyGiqLwC5CEuhSQgpUGZfDmzJkz5kybTqfDmTNn4HQ6WZBCoRDKy8vxwgsvoLm5mTOPmXrnSHiMRiPeeustXLx4Ec888ww/oJmOWa/Xc59ctvjLSNBipn/7/X6sWrUKjz32GM+GpwVLgV4KqpOrQ9k/jUYDr9eLlpYWfPXVV7h48SJ6enqg1+uhKArq6urQ1NSUtZo8V8TzSyQSsFqtOHr0KN5++222TmKxGMe1KB5JsTa/34/Zs2fzi4AEI1vgmuKKVJ9HQXu9Xs9WNG0WInYZpH+X6MrSJrsdHR3o6+tDR0cHLl++zJYy1W1ZrVb+nWTRUhaWCkxp4OHtvgjymXTBKtn4FXCjQJMCmvTmGs1ESSpSvHjxIlfLu1wuzJw5Ez//+c+xePFiDrirVCrOqqV/h9VqxbvvvosTJ07AZDJBURQeN5MuoDSddHh4mAXrVokC0fqiBUAbNVRXV+PnP/85lixZAqPRyGl60XUlq5EsCYpfUW/fxx9/jIsXL3Kwefr06fD7/QgGg2hsbOSRzbezuMgapOr+zs5OvPnmm+zSh0IhHrlDEzfEzGs4HMaiRYt4kYtiT6UpotiQJUpFsBqNBmazmeu5yEWlWCWJOcWjSES9Xi8uXbqEtrY2dHR0oL+/H5cvX+bYlcFg4Mwh7ZxEiKU3NMPM5/NxqGGsAXe6D+KzfjvFxeMMx7GkhZUGmftUK0OZrlxdK41Gg6GhIRYPl8uFu+66Cy+99BIaGhrg8XjYdaLvpB48KhcwGo04duwYPv30U+h0Oi5+HGnnGHI3fT4fB7kzWVli61AkEuHFQK7Vxo0b8eSTT/Lk02AwyEkI0eUDbjRq087Rra2t2Lt3L06dOsVCTwtc7FtctmwZC0eusUGy8MRePNEqTCaT2LFjB65evQqbzcaz8MXyEfo8XZvy8nIsXLiQxUV8EYjjfMSOA6pSp2eDqtiDwSBbb5RlpfYrn88Hl8vFItXV1QW32w232819iRQHE8WfxJN+N/1b7GygTOlYSkXoWafzpIwrxV2BG3VnVEJCn6PjnGxXVApWBiwWCwdFR3NTxAfM6XQiGAxi48aN2LZtG09oEK0UevsGAgFYLBbe6/Ds2bP485//zI3Ed9xxB+bMmZPV0qMHjsbG0EOY6bjpQQeQElRvaGjgHWVoEwwA/ManuAxVcNPisFgsuHr1Knbv3o22tjbe3IGaw6lUg1yuhoYG1NfXj2rreTrH9AVJpQllZWX44IMPcPToUdjtdj5OsY+QrCOfzweHw4He3l40Nzfz59NfStkyrLTlG72c6EUBgDfBUBQFw8PDuHDhAs6cOYPz58+js7OTxV+lUnGMj54zUXAyvZhIVMVnjP58rFAiIr0khkonxI4MemmRmIo7YE+mCyoFKwMOh4MXHFkJuWRfyCUIhUJwu9148cUXsWnTJq5Az3Rj1Wo1jEYjnE4namtr0dHRgffeew9er5cLCW02G1s32Ra5SqWCx+NhNyvbQ0RvZIq/xONxPProo3jiiSdgt9v5O6jFhYSK4jTk4un1ely7dg0HDx7Enj174HK5eLY8td6QWFFRpNvtxsKFC1FWVsaN4bkixvnIyiDr7sKFC/jss89YMOjzZL2JhauRSASBQAAOhwOrV6/mqbHZxJ3uK0FtMwDYqrLb7dyCdOTIERw5cgRXrlzB8PAwt+6QlUL1bfQyzEQ2ERpvYaBrQnE3mmwBgF9a6bFKKrWh4xlNuGQ8kIIlQDfAarWmmNm53hD6eZ/Ph5/97Ge44447MDQ0xC5Cpg0PaDGVl5ejv78fb731FlpbW7l5l8Snrq4uoyUA3BBKt9vNMbFsDxJZWIFAALNmzcIzzzyDZcuWIRKJYHh4mKu2h4eH+Y1Ku1jH43HeNuybb77BO++8g6GhIZhMJnZ/qII7Go3ylu5iT9y8efNS3LSx3CPgxnDC4eFhvPnmmxgaGkopshVnndO18Pl8WLhwIZYuXYp7770XVVVVKd+Z6XelB/bpHBVFgd1uR1dXFw4dOsQzua5du5bS3E1JCLGEIVMZy2RDx0b3mXYGTyaTmDZtGubOnYvq6moAQF9fH9rb2zE0NMQ/KyYWJhNRsKY8spYP0DA5uhGjbSZNJBJobGxEIBDg6nWKBYld9LQYqH4KAN5++2189913KdXagUCAp0xS20k69J1erxehUAg2m42/Mz3TSS7S6tWr8fTTT2P69Om8jRa9YUlgSYAp0K/X63H69Gm89957OHXqFKxWK1t/9BATYhsR9cw1NDRg7ty5PAZmNK1DJNxiYsRkMuHDDz/E+fPn2QqgzTUoCxgOh+FwOFBTU4N7770Xa9eu5aF7tEAzTTdIz7TS56hHsaWlBYcOHUJraysGBwcRiUTgcDhQUVHBFfQUtKfrkE+NyWSxU/Knt7cXM2bMwOOPP44FCxbA4XDA4XBwk/jVq1e5eZwsRgApMbAJJglAJS2sLIiD/0cLFSVS+prcSgqs09uWCkMVRcG7776LQ4cOcfCVqprj8TgWLFjAE04zVd1TAJqKJ2mB0O8Xg+WKonCjNc1ioloqak3R6/WcIifhCoVC2LFjB3bt2oVk8sZgPFrIYtO1eDx0PtFoFHPnzkVlZSWXdIwmhkWWGgC23s6dO4cvv/ySLTZquKZxMRT/W7NmDZqbm+FwOOB2u3kIHk2QyFZeQedGAfDBwUF88803aGtrQ2dnJ18js9nM95cKP+n6kyjTfZiKwk6xwJYEM30m19q1a/Hss8/yhNtkMgmn08mxv8WLFyOZTOL3v/89vF4vW+oy6D5JZMuqUKyF3j5jeSuSSyJCC4k2rqCFYrFY8Nlnn2HXrl2cSqcHPZm83kBcVVXFs9gznQdlcGjSA3BjgZNrFI/HMX/+fDz99NO8XRgAFlBxVrn4EGq1Wpw8eRJ//etf0d7ejoqKipvGAZP4pmf8xObnZDKJBQsW8PePtjGb3DpKKkSjUbzzzjs8ZoU2kxCH9W3YsAGbN2+GwWBAMBiE1+vllxBZVdnarsSkhVarxYEDB/D222/D7XZz5tNsNrNlSfG49OdKDE6L1vVkIlrzNMaGEikA8MQTT2Dr1q2c5KGfEcMiLpcLc+fOxeLFi7F//36O48kY1hQiliWQdUN/PlprIB2qz6FsjFqtRllZGT777DN88MEHKW4YWSSRSASzZ8+GzWbLurDoYaTxujRmhiY+UJD54Ycfxg9/+EP+O3HUDQAupqQpllarFf39/di7dy8++eQTJBIJVFRUwO123zQtdaQHls6nvr4edXV1KQ2+uUJWC1mQ06ZNw2uvvYbz58+zkJvNZvj9fmg0GjQ3N+Oxxx5DfX09WwPiyJ5cXkBiNrW7uxuvv/46B/VpEecquuLvm2yxIiuRpqTSMdNz/uKLL2Lr1q2cXKE1IFpjZBnG43HU1dWldDWMx36Mo0EKlgDdCNonr6KigutSbtf0pdgQFQUmk0l88cUX2LFjBwYHB3k+Ei0qmlDZ1NTELhrN/k6HxJWKOAOBAAwGAzweD8xmM37yk59g3bp1CIfDvJNyOtQfSIu7tbUV//d//4cLFy7AarXygs9WbZ8NKtCkOVBkYY4lmQFcd2m///57fPXVV5z+t1qtcLlcqKiowNatW9Hc3MwbTyQSCVgsFni9XnbNcxUsWpB//vOfx9SfmQ9Q1lqv13OzutlsRn9/P7Zt24aNGzfyWCAqgs30fNBLe8aMGXzvRlNHN15IwcpAIpFAe3s7Zs2addvtI0DqphZkyRw8eBBvvPEG97nRG1sM1qpUKsyePZv/LFt9jqIo6OnpQVdXF7uUHo8HTU1NeOGFF1J2jM604CgpYLVaEYvFsH37duzevRuxWIxFhmZ1mUwm/q5cIJepsbGR41pjechJLGkzj/7+fo6H9fX14a677sIzzzyDBQsWcMkGlYzQpiEUAL+VUJJYTZ8+Hf/7v/+Ly5cvp9yTyXaDbodkMsmlFGR1B4NBLFy4EE899RS71yTGI+1NSeJHFiY9j1PhEuZH6mKKEeuXWlpasHbtWs4a0k26VRyC/lx8qMWKYp1Ohz179uCvf/0rgBujXOh7SZhoN+KamhoWoUzFlpRxCwaDGB4e5hElK1euxI9//GOeyZQe8BUze2q1GhUVFThz5gzefPNNnD9/nrN/lOmkmIU4eC7b+ae7ElarFbNmzeK4SPrnRvoO4Iblq9fr8cUXX+DUqVNwOBxcJrJy5Uq8/PLLmDFjBlwuF8xmMxc9UhN5emuRSPo9Javs+PHj2LVrFycl6FkoJCuLLCOx1iwej+O5557jomV6BqnuCrj5HlAipa+vj78n20DJiTydkrWwsgmORqOBVqvFtWvXUlw1qu6lGyq2ToixDHqLU1c/CQq9kT744AN89NFHHFQXBYiOiep1Zs6cyVMyRyo8DQQCXNDp8/nwxBNPYMuWLSx0tODF3WDI3VEUBaFQCHv27MGOHTswPDwMu90On88HlerGZp70cxRLyoY4jZMe5qqqKsyaNYs3Ph3pIScrVLTCSOyHhobw0Ucf8Sjh3t5erF+/Hj/72c+gKApPkhA3yKCAfybrlASVRrPQqB9amBS3ohameDzOUx3ypTzhVogxUxo0uHDhQsyZM4fPi66RWM4jCjw9PyqVCp2dnfwymGx3EChxlzCTAFCpQUdHB77++ms89dRTXHWePpyO6lHoZpKbREWftHDIRXnnnXdw6NAhjmXRMaRbE/SdNTU1KaUM2RYKLbBwOIznnnsOjzzyCI8IJvETHzpKVev1erhcLnz00UfYs2cP1zGJx0e/T8yqZYvnibVYZI1Go1E0NjaioqKCB9rdyo0Q67ToOuv1enz44YcYHByEXq+H0+nE2rVr8dJLL8Fqtaak2skSFcf2ZLpudK1JqKiBmNzinp4eDkBTG04+1VLlgvg8kTu8aNEiPo/06R6i2ytmOKmJv6enh5/7qShrKI0hOjlCAWLql/rss89w9epVGI1GHvdCNUm0FRQVVdJioYmQALhX7Ny5c/jDH/6A/fv3c5uLOFs8E+SmWa1WzjBm+zzFrP75n/8ZW7duRTgchtVq5XEnBoOBxy5TxshqteLatWv44x//iI8++ojrr8iVTU/P55KSJyEk4aLpAUuWLOE3uNi8nG3hU3JBtAyvXr2KAwcO8MKbP38+nn/+eU4ukFCKLTm5xFZoogbVnGk0Gmzfvh2HDh1K6SUVRxgXEmJYgrLGDQ0NI14jsQaRQhFarRbnz5+Hy+XiezIVsbyStrDSoYpslUoFm82GgYEB/OEPf8Cvf/1rzJ07l9/iOp2O+6nI3RNdr4qKCsTjcQwODmLv3r3Yt28fB62BG5MA0ov5xOPQaDSorq5OMb8zLXAS2fvvv58D4lR3JJr1JF5GoxE2mw3fffcdXn/9dfT19bEbdbsPn1jcSYJns9kwc+ZM7h0UJ3uOZKmRm0KlFrt27eLsrdlsxrZt2zBjxgw4nU5otVrOCpJ1mMu5kIhS0avdbserr76Kzz//nGvIxLaa0Za35AOihUUiU1VVlWJNpUPWNIk03bfW1laeukEZbZklnEKSySQHbP1+P6ZNm4aLFy/i1VdfxZYtW7BkyRI4HA54PB6OdVE8h97QANDf34/Dhw9j9+7d6Ovrg8Fg4CFrovtIFpn40JAFYbPZ0NDQwAWeI7lRNI6XRqdQrRA9qBRYLS8vRygUws6dO/HOO+8gmUxyK0uuDd63QpwoEAqFsGDBAthsNn5L09/dylITj+nEiRNobW3lUcsrVqzAokWLEAwG2Yqj4YUmkyllvM5IkNhT798rr7yCPXv2sLVMLwuqZSI3qpBcQkJ04W6VKRUTNEajEUajEV1dXThz5gy/lOiFM9LLdCKQgiUg3kzqRZsxYwYuXbqEV199FUuWLMGyZcswZ84cVFVVsQsRi8W4v+zMmTM4ffo0rly5wrUv5P6JrToUF8l0o+PxOCorK3nDCVq42TJcYnyKAu9U8U4WgdFoRH9/P3bs2IGDBw9ynZdoQdzug0fBfHInfD4fx+HEGjMS+0wuLp2jeC779u3j7F8ymURzczMAcHkFDRKkBEkuZRei2xoMBrFjxw7s3buXX1g0QobECriReCikOBaJL52vOHEjW/JDzFpTo/zZs2fR0dHBm2VQBna0HQu3ixQsAbF0QczYlZWVIZlM4vDhwzh58iTKy8v5wab6KapV8ng8UKvVsFqtXB0s1u6Ild7iz1Psh8StpqaGM1NiK0sm0SKLjXoYKdhOYmQymXDt2jVurqa/p4UuBl3HClmGYnbOZrOhqamJ0+eihZKtHozq1Gg2fVtbG9ra2lJGn9AsdXLnxLEtFIOkeBp9pxjbAm5s8jE4OIg33ngDLS0tvNktvbToeMV7drvXabIRg+gkuBcvXsTChQsB3Ehw0HNI14l2HlIUBRcuXMD+/fs5myquj8m0rgApWDchxpXSCy3JUhgaGsLg4GBKIJoWAG2Ymv7myXRjxaAuCRotkrlz5wJASrYvk1tIx0rFf2LrBbk7/f39+M///E9cunQppWk5farl7ZJee1ZWVoaampqUDTFulbWjQkYatkfNzZSlU6lUMJvNHE+kVLw4lJBikeIoF+oWoOF0RqMRhw4dwp///GeeAiu+MDLdr0KLX4mQqAcCAezbtw9z5szBsmXL4Ha7b0oiaTQa7pJwuVzYt28fzp07x8W3U4kWsmj0JuimZBIYAFm3DweQ1UQe6UaLO7TQYpozZw632tCCzBbgpIVMdUKUDbTZbGhvb8cf/vAHdHd3p5jzwPj2tYmuE1mW5eXlmDFjBh9TLtCxmc1mfPHFFzh58iTMZjN8Ph/Kysrg9/tx+fJlrFu3Dm63OyVWR8WPdG5inRxtTa/VatHb24udO3di//79/HvJepjkQshJQSxrsNls6Ovrw1tvvQWj0YjGxkYeVplMJnmnKEVR0Nvbi3fffRfffvttxrFGU4G0sMbAeL9lxEBuLBZDfX09T8IUx5ZkExhxYep0On5btrS04E9/+hO8Xi+XCoxGPEaLRqPh+I9KpUJDQwMsFgs3Jd8K0SX0eDzYu3cvWz5WqxVutxvxeByff/45mpubYbPZ4PV6OWNL7ihZdGRp6XQ61NTUoL+/H99++y0++eQTDA8P8w5AYgW4KH6TnbKfKChATpuJGAwGXLhwAX/84x/xgx/8AHfffTemTZvGL5r+/n60tbXh0KFDGBwchMlkGpeduscDKVhTDD1IVKDocrkwb948Doqnb8Ka6YERx6DQJp9Hjx7FG2+8we1AVCRKU0AnwrQXi0Z1Oh3mzJkzKpeTrKVEIoGvvvoKHR0d3BJE0ywURUFLSwt+//vf4/nnn0d9fT2n4GnDEHLdw+Ew7HY7uru78fHHH+P48ePo7u5mMfN6vbBarSx4FIQXrdBigEIU5BLSnorDw8P49NNP8emnn6KyspKLlPv7+zkpYrfbubh2NCOtJ4qpP4ISR8ze0INVX1+f0tpDCyl9WyyyusRkQTwex9GjR/H6669zOQP1JtIk0okQK7KO6C1tMpl4FMlIgVkxtkWLyufz4euvv+aUOZ03xVSqqqpw5MgRDAwMYNmyZViwYAHq6+sBXM/kDQ8Pw+PxoLOzE6dOncLFixfhdrtv2m6LJltQjIvc8om6RlMB1bKRq0x7G9LLr6ysDInE9X0oaQMR6mcVM4rieJ6pRArWFEKLnLI0oVAIM2fORF1dHUKhELsoVFeUnlIXM48q1fW+v88++ww7duzg2U0UeB6pUn68IMsqEomgqqoKVVVVnHHLZh1StpIEy2g0Yu/evejt7eVgOwkabRNP8696enqwc+dOvP/++ygvL0dlZSVisRgGBgZ45hcJJlmW4jUQ3VRRrNL/rpChZ4zOJ/08xV18CDFEQaUiNBZoqpGCNYWQC0QxhmQyibKyMlRWVqbsW5j+M/QPxWvIOvvoo4/wzjvvpPTETWZmi6y9RCKB2tpabkGiv0uHGnLpjW80GtHX14fDhw/D5/OhoaEB/f39KfVuojtLMbNEIgG3253SNkKuJFFMLt54M5I1KWbC84HCzdMWCfRmIyuivr4edrt9xGpkSr+L41P27duHd955h2dATbZYUZaQjnnmzJlsOd7qZ6gkxGQy4fDhw7h06RIUReEdeai1KNv1oJ+n7xCnVBRqZbokM1KwphAxJU8zp+bNm5c1KE4xKrIiKPP3+eef44033uBZ46FQCED2EouJPJdE4vr+djU1NVzNnwlyE+nntFotBgYG0NLSAr/fz5u8Up9fNsQaNmrszrbPoKTwkXd1ChBrhBKJBAuMRqNBU1NTVutILLqkuVR79+7Fhx9+yFunazQabrKezDiMWE1dUVGBiooKPtZs1fnAjcp0ADh37hwuXLjA55a+oUYmSPTo3xQsllZVcSIFaxKhxSvOqKLsXTgcxuzZs1FTU8PDAtMXHQXWKY3v8/nwySefwOVyQavV8g7TsViMK74nE5Xq+qjlsrIy2O32EfsfxdIBSjgcPXoUPp+PK6opa5jN4iSriixLioVJsSpepGBNEpRpSSavT4QgS8BsNrM1sW3bNl50mYr00l1Ij8fDY2uouViv1/NWTpMNZfQqKys5jkbHLULWGKXPDQYDOjo6cPToUW4dIpEaqWhW/HsK4ItxNEnxIQVrkqAYFe1uQ1ZWPB6Hz+fDM888g7lz53JdUCbrhBYojVHp6OjgPwduZOlGqoqfSKiUorGx8aZdj9MhQaZjPXToEE92FQXuVueRXpcmraviRgrWJED1PxS3crvdMJvNMBgM8Pl82LRpEzZu3MjtImKpQjrkRiUSCVy5cmXEkcWTCWXyDAYDGhsbuWaMrK5Mnw+FQlAUBZ2dnTh69CgXNUoLSZKNqX/SSwRyXcxmM1efu1wuLFiwAE899RSGh4dhsVgA3Bi2lg4tZJ1OB7fbjf7+/pTNXqcaOr/p06dzP2EmwaLgOMWnvv32W/T19WWs5pdIRKRgTRJUguB2u6FSqTA4OAiz2YynnnoKDoeDJzaQizRSllCn02F4eBjhcHjSB6hlg6rcTSYTjyumOVTpUOJBrVZjcHAQJ0+e5NlcNJpYIsmEFKxJQKxoFzNbW7duxaJFi3jWOvXijVQwSu0rbrcbXV1dPCtrqq0S2vuusbGRC0KpvEKc9SUWdOp0OrS2tqKrq4uHFY5UICqRSMGaBMRyBr1eD4/Hg7Vr1+Khhx5isUkfUZwtjU+L3ul0wufzZd0ReiqIxWKoq6vj+FV6iQFNtKQeyXA4jFOnTnFbUrZ4l0RCSMGaBMTG3lAohMrKSjz++OOcDaTP3Ep06LORSATd3d28uPMh6A5cL2uor6/ndiPq7qfjFDeoMBqNaG9vR2trKxe4UiN0PoivJD/Jjye9BCCXUKfT4ac//SnviDOaanRyCUOhEK5du5YS95pqEonrW9JXVlby8VBtFHDDLdbr9TAYDNBqtTh58iQ8Hg9PU6WKf4kkG1KwJgmVSoVIJIL77rsPzc3NXNowmjQ+uYR+vx+dnZ0jjmqeTGi3nNraWq6wp1lW6fVWwHVLqr+/H6dOneIttmhaqixrkIyEFKwJID0ORRMb58+fj2effRZer5cX+Wimf9KgOZ/Ph6GhIf6zfFjgkUgElZWVPBlVHPkM3GjEppjdlStX0N3dzXsqUjtRvmQ9JfmJFKwJgDJgVFNEEzi3bt3KNUoj7TU40vdqNBqcO3eOh95RT+JkQlNQxa3H4vE4zGYz9Ho97z4NpO5BSP82Go347rvvOMZF1tVkj8SRFB7y6RhnSFRIlGha6JYtW7B06VIMDw/zoo7H4zAYDDnXHVEM69KlSywKtPfgZCKKLCUODAYDysvLOdNHNVg0u4vG9JrNZnR2dqKzs7NopnpKJg8pWOMMNSf7fD7eNmrZsmV44IEH4Pf7EQ6HYTKZWKhG01pD7SwdHR3sdk2FS5jev0fuHM3AApAyN1ysraLsYE9PT96UY0gKBylY4wyJCM0Xt1gseOGFFzgzZrfbeQEbjcacCyWpGLO3t5ebhMWt3ycbUSjJHayurk4JstPnKDmg1+sxPDyMlpYWnrkukYwGLQAV5GaqYybThAT6/0QigcceewzV1dUIhUIpVd6xWIxHy+SSGUsmk9Dr9bhy5QoH7UcqMp1I0hMFtJeg3W7nHkKyNOnztDO10+nEpUuX4HA4ZAuOZNRIC+s2oFIFsn6AG9mw/v5+3HnnnXjooYc4bkXxHaPRyMPuRgq8i+N/KVbV1dXFO5jQ30/VwqdgezJ5fS9AyhCSWInnRUH1a9euob29na+bRDIapGCNEbGVJN0FCgQCqKmpwXPPPceboFI2j8oZRAskExTXEuee+3w+dHV1cTsOidhULHxxyJ5Go8GMGTNu2mhTtCZJ1FtbW3mzUolktMinZoyQdUXlCWLwPB6P44UXXsCMGTN49+b0n82FaDTKUwySySRvDqooCgveVBSPii6wTqeDwWDIKFgEHWMwGMR3333HFqZEMlqkYI0RistQPRJVdft8Ptx///1Yv349PB4Pj/wd7RQCioHRvHK9Xo+BgQG43W7o9XqePErHMpmIViVZUJRkyHQsNCGVgu20E44ULclokYI1RsjFoSF0VHvV2NiIZ599Ft3d3SgrK+MAOf1MrogzsSj9f/bsWRZGEsqpamURG5rj8TgcDkdWUaY42/Hjx6EoihQryZiRgjVGqGCSCiTJPdqyZQvsdju0Wm1KMDybu5QJca8+skbC4TC+//57Dtbr9XquHJ+qxU9uYSKRgN1uz9hmRNnN4eFheDweBINBWCwWdqUlktEgBWuMkKjQgvR6vVi2bBnuu+8+BAIBmM1mDriPNiguulvAdbG7du0anE4nb89OYjEVe/CRu6pWqxGJRDB//nyeFJppHLLBYEBXVxd6eno4W5gPQwclhYcUrDGSTCZ5SqjRaERZWRm2bt2KWCzGFe5irdRYvl+cetDV1QW/358iWFO1Ow5BwupwOEY813g8jqtXr2JoaAharVZOFZWMGRIs+fSMEhrzotVq4XQ68fTTT2PWrFkpLSm3g7ijsVqtxpUrV/JmC3YxvpZMJqEoStbBeyRk7e3tLL60AYVEMkpUU//0FzDkCq5YsQIPPPAAQqHQuG3kKW697vf70d7ePqo42EQjVvXbbDbekVqE3Gav14uuri62yCj2J5GMFilYYySRSECv18NsNuPFF19EOByG3+8HgNsOhItztPR6Pbq7u3nDiXyoDqeyBgq4UxA9E2q1Gt3d3ejr64NWq0UoFOJdqiWS0SIFaxSIWTGNRoP+/n5s27YNdXV1HFwGwIHw2xEtcrt0Oh26urrgdDr5GPIFyvLRPovZXML+/n7EYjEeh0NTRiWS0SKfmhyJRqP835TlWrBgAR566CEEAgEA1+ulqDqd3Dlg9JtEkPVCJRMtLS0c4M8HwSIxDoVCsFgscDgcKcdGYku1aqdPn+Y6NZpQISeLSsaCFKwcoFgMVbcbDAbo9Xo899xzMJlMvHmCx+PhtL04cXSslpZWq8Xg4CCuXLnCwep8yq5pNBooisJz3GlrejG7GQwGcfXqVc5wxmKxUc0Ak0hExKcmf1ZCHkHjjmn+lMFgQCAQwL333oslS5bA5XLBaDTCYrGwFUSLklxEp9M5aheRppF2dHSgr68vbzacAFJjbFarFWVlZSmbpQLX3UWtVou+vj4Eg0HOJIrWl0QyClSAtLBuCY1QUalUsFqt8Pv9mDlzJp588kmEw2FuzwkEAjCZTDxJgVxDp9MJj8czqs0miHg8jnPnzuXNRhOEGHA3GAwwm81cCCpWr1P9WCgUgkajQTgcBgDuj5RIRot8arIgCkQ4HEY0GkUkEoGiKHjkkUfgcDjYDfL7/YhGo+waUltNKBTC2bNnoSjKqCrSyaoLBoM4ffr0TTvR5AM0X54SA1SqQLEscUKq2+1Oqd6XFpZkrEjBSoMWE01iUKvVPH/d5/Nh6dKlWLt2LXw+Hy9SvV4Pk8nEVgO5gx0dHRgYGMD06dNH1YqSSCSgKAq6u7vR09MDIL+yg8CNXkq9Xs/TI6jCH7h+HUOhEIaHh3nqhFarTRlKKJGMFilYaZCw0MKKRqP8Z1VVVVi/fj3MZjO7RWq1mnvqqLBTpVIhHA7jq6++wpw5c0bd6EvTH86cOcNuFIC8aRYW24YURYFer+etuijYrtVq4fP54HK5OBFBP0dWlkQyWtKfmpJ/7ZEoaLVaLkugbdRXrVqFZcuWobe3F2q1GiaTiacyGAwGRCIRxGIxWK1WHDlyBO3t7Vi+fPmoNlwgV2pwcBCnT58GAN7AIp+sEhJrmvdFcTtxCms8HsfAwEDeFLxKChZ+8OVrLg2dTodIJMKpd7IO5syZg40bNyISifCiDIVCbDnEYjGetT48PIxdu3Zh6dKl0Ov1o7awNBoNlzMASCkZyAfEGFV5eTm7zhTTov/3+XwYHBzM2mcokYwWKVhp0OYIVJXt9/uRSCTw6KOPoqamBk6nM2VLdbVajVgsxgF5RVHwxRdfwOfz4YEHHoDb7eZFnCvJZBJXr15FNBrluFAkEsm7dhaNRgO73Z5SpyZu7Do8PIxgMJhXlqGksJGClYZoEdGgvJUrV2LFihVwu91c1U2zqPR6PWcFDQYDOjs78eGHH+LOO+/kxUzxrVz3H9RoNDh+/DgCgUDK7PaxlEZMJOQSAkiJ6dH18Xq9stFZMq5kEqySfR1Sqp6EgYRi8+bN7PKQ+0cLkywIqjP6+9//Dp/Ph3vuuQeJRAImkwmRSCRrKp+ED7hRLNrZ2YmrV6/eVGiZL3EsyhBSlpBEiUo3aHSMx+PhzKBEMkZSHnj5JAmku27RaBQPPvggGhsbufhRHD4nFpXq9XpcvnwZhw8fxoIFC9DY2Ih4PI5wOAyj0Zi1dy6RSCAQCMBgMHDR6dmzZ+F2uzlYTRm5fIIsQaoxoz8joU8mk1yXlg8iKykOpGAJkBVDmb/q6mo8+uijKW014uJLJBIwGo3cI/fhhx/C4/Fg+fLlHIymOFQ2V45KAAKBAMeqLly4wDso5ysUWDeZTPxnYgIiFoshEAjwQEOJZDyQgiWQPnZ406ZNsNvtCAQCGcUjmUwiHA7DYrHg4MGDOHbsGOrr63HPPfcgGAzyZM1sk0KpXktRFITDYeh0OgwMDODcuXPcUJyPiDvmULZUvD50HWmKhUQyXmQTrPx9tU8g5BKGw2HMnz8fzc3NHHjPhkqlQm9vLz755BNoNBrcfffdqK2thd/vz7hle/rPxuNxRKNRmM1mGI1GtLW1obu7O+t8qXyAYlgqlYq7AMRSB/oMCXW+nock77lp4ZSshZXu4pGwUK3Txo0bYbVaM1oP9PlIJIJp06Zh//796OrqgqIoWLlyJYLBINce0YSHTDGseDwOq9XKG7G6XC6cOHGCpz7ks0sIXK9ZM5vNKYF1cRop1WVJJONFST5N6ZaAWJjp9/uxfPlyLFmyhMsRKMsHgDOE8Xgcdrsd33//Pb7++msEAgEsX74cTU1NbFmQENHPpEOLmkaxDA4O4syZM3lfGU7HK1pWVO1O507Zz2znLpGMhZGepPx+vd8G1JhLC40anYPBIMrKyrBmzRqucDcajSk/R9tUAdfbd/bu3Yuenh5MmzYN9957Lxee5modUTkAAJw4cYIbr/PZJcyEaHnmu2UoKQgyPkQl+eqjxUUD9qhQNBwOY9WqVViyZAmXK8Tjcc7yUWYMAGw2G1pbW3H8+HEkEgnU1tZi5syZ3PeXi9jQ95Nld+LECT6+Ylj0Urwk401JChZwwxWMxWJcX1VVVYUHHnggZc9BGtJHrhtNJQgEAvjyyy+5hmr58uWoqKgYVTkCuaKJRAIXLlxAf38/lzkUYimAKFBSqCQTwa0Eq6ifulgsxtmuZDKJ9evXo7q6mt1FsqYoYE5jVNRqNdra2nDy5EnEYjHU1NRg7dq1KUPsspVBiJYX9SwmEgkcOXIEPp+P3c5CXvAUwyoWS1Ey6WR9aErWwkrfNMHhcGDdunUcgxJ3viF3kT4bDodx8OBB7pVbtWoVHA4H/H4/N02nu4QUhCbridzLRCIBr9eLU6dO3bS48zWGJZY1iP2NlGUlgTeZTHnX/ygpbEpWsACwexcOh7Fu3TrMmDGDrQJxodFsrGg0CkVRcOrUKRw9ehQ6nQ51dXVYuXIlXC4XZxRHsq5o4B9ZUTqdDidPnoTL5eJ6r/Ha7n6ioOOixm/xfChpAACVlZVTeZiSIiQXwcrPVXObUBwqGo3C4XDg/vvvh9frvelzFBhXFIWzifv27UMwGEQymcTKlStRWVmZspNMpporWsjBYJAXdygUglqtxjfffJPy/YUQvyIri2aA0flRK5JKpUJ5eXlKSYhEkgMj6k1JPklkRSmKglAohIceeggVFRUZrRoSLCoAPXToEC5dugStVouamho0NzcjEolAp9PxTjmZLCOxKDUcDiMcDsNqtaKtrQ3t7e3scuarVSVCyYdIJMKz7aPRKF9XconJwpIuoWS8KEnBUqvVCAaDUKvVqK6uxrp167iXL70kgTZQoJ7AvXv3IhAIQKfTYcWKFZg1axb3GkajUbY4Mv1OACxoBoMBiqLgm2++YQGgz+TLZNGRIHElkVar1ewikvvrcDhQUVGRMuFCIrkdchWsonraxNaRNWvWoKysjOexp1tZtMGESqXCoUOHeBdmKjAlyysWi8FkMmW0Jih2RbVd9L3nz59HW1sbYrEYDAYDwuFwymfyFRKkeDzOI2RIcMWtvqxWK2prawuizUiSF9zyISkJC4vaY8SJmIlEAg6HAytXrkQoFOKJoWTtUPtJNBqFXq+H2+3G3r17uW7r0UcfxfTp09m6ou+mqnURlUqVMvSPMo+nT5/G4OAgW3WFsg2WWMPm8/kAIGXzWBJ5s9mMyspK3vmHzluWO0jGSkkIlvj2B667ZfF4HBs2bEBFRQUA8AIUs10kXA6HAy0tLbh8+TI0Gg3mzJmDZcuWIRAIcLyGgtDZ4jWJRIK3ByOX9ODBg9BoNHk3UTQX6LxpqiiQWixK/11bW8t7NoqjkuXYZMlYGI1gFcZKSoNcPxIpymbZ7XasWrUqpXmXsnNkJdA0hfb2duzZs4ena65evRrTp08fVVW7GDfTarU4d+4czp07l7KjTCEFp6neqq+vL2UyA2U6qfF5wYIFsFgsPEaHYl+FdK6SSSGnhVT0FpbYLkIV2D6fD6tWrYLNZgNwY9wvLUL6fyr0/O6779i6ampqwt13382uYq4LjwSLarX27dvHLmihWFUi5Lp2d3dzUD29kj+RSKChoQHl5eV87sCNjGkhnrdkahmtYBXcEybOGKfsW1VVFdatW8f7DlLxIy0gKnwEgN7eXhw9epTnsm/atAnl5eXweDyjGgNDG1JotVp8//33aG1thU6nG/8TngToOiWTSbhcLni9Xt6unoSfyhz0ej3uvvtuLpIlKzZd3CQlTc66UvQWFhVxkiUTjUYxf/58TJ8+HeFwGNFoNGWnHLKyyGpob2/H2bNnEQwG0dzcjGXLlsHn8/FY41sVRaa7nIlEAocPH+YWoEJsdBY3xQgGg/D5fDyOhxIHlGSIRqNYsWIFLBYL/2x6PEsiyZWxCFbBWFliCwnFWFQqFVatWgWj0cjWF7k3JFQWi4X/f/fu3YjFYqiursamTZt4QVLQOdvWXWKLDx2HTqfD+fPncezYMZhMJt50opAqwSm5AFyPYzmdTnR1dfF1ITGj7b/i8Tiqq6tx1113YWhoiP9cr9dLl1ACjFJPCmeljAGymLxeL1ei19fXY+nSpRwAFyEXMRwOw2az4eTJkzhz5gwURcGDDz6IuXPnwu12A8CIQiNmC2nrLtoK7IsvvuC6K3KZCsnCooC6TqeDwWCA1+vFwMAAJzbSz4V2Flq9ejUsFgsikQhbvdIllIyWohYs4MYIF5rBfs8996TUZaV/llyZSCSCY8eOwefzoampCRs3bsTQ0BAH46kyfqTNUWlfQvrs+fPncfjwYf5dI21uka/QNaN2JJVKhc7OTs4Opl9TtVoNt9uNxYsXY/ny5XC5XFAUpaBEWpI/jFWwCsqWJ/GoqqrC6tWrubUmfdHQYqOyg0OHDmHatGnYtm0bB5Npbjl9Z7bJDFRfRRaGWq3Grl27uEg1HA5Dr9cXnEsI3IhhRSIRaDQaXLhwAR6PJ2tLEcW3tm3bhnnz5vE1kBZWyTNqHSmslTIGkskkgsEgQqEQFi9eDJvNxtm5bE3KsVgMBw4cgM/nw4YNG7BkyRLeP5AW2a1cOYrfGAwGqNVqXLx4EadOneJ4GgCuAC9UyErs7+9He3t7VouTdoGuqKjA1q1bEQwG+RoUygwwSX5wO4JVEFYW1fyYTCbcc889I9ZPUXwmEAjgxIkTWLRoER5++GH4fD6O15C7l61+ioLskUgEwPWK7ng8jn379vE4Gdphhua5F+IiJeuSrKrW1lbOAKZvSEtzxCKRCO666y5s2LABoVCIEw90Tej6S0qCMelH0VtYKtX1DT1ra2vR0NCARCKBUCiU0TpKJBJQFAX79++Hz+fDM888g6qqKt5fkIROLINIRyw6pf+mWi7KpJELWKiLk86LXEOdToe2tjb4/X7+e+BGKQlVvZOYP//882hubkZfX19KzVah1qVJJo/bFayCsLIAYPHixRzkzjRvnNwbj8eDb775Bg8//DCWLVsGl8s1okClQ5+hBa3RaPDxxx/D5/PdZE0VomUF3Lh+NIlVpVKhr68Ply9fBoCUrgGyuMT/Li8vx49+9COsXLmSJz7QQEOyTCVFzZh1o6gtLHFa6JIlS2A0GvmNn2kLdYPBgGPHjqG2thbPPPMMPB4P9Ho9bweWC5RhdLlcqKys5HHK1IZTTMTjcR4lEwqFcODAAU420ORRMetK8Tun0wmLxYJf/OIXWLlyJU9xoOSERJKN8Xg68tbKogB6Q0MDamtrU/YWTF8Y4sjixx9/nGuyKHieK2K5gt/vx8cffwyPx1N07g5dW4pXGY1GnDx5EteuXeM/I8GiF0UkEkkRJp1Oh5/+9Kd47rnnYDQaU/oNJUXLbelF0b3O0gPh8Xgcs2bNgtlsRiQS4XacbDGsRYsWcawrHo+ntOnkAsW7qqursX//fpw9exYWi6WoWlHEhANlQXU6HbxeL44fPw6VSgWTycSuNI3hoZ+lnYUo+fDII4/gl7/8JRobGxEIBKSVJcnKeD0ZeWFlkWsCgN/+ZrMZjY2N/LZXFCVlHLGIWq3myZ8UNNfr9VmzimRlUCxHbKIeGhrC3r17U3bLKRYoeC7G5KhAlzbooCGJiqJwUzQ1QFOsiu5JNBrFfffdhxdeeAF1dXW8LyQA3utRUhTctk4UzyrCjQpzgjZ6mDNnDtc8jTRhQRQXevuPNJSPficJFzVS6/V67NmzB1evXoXJZOLxy8XWO5e+J2EikcDg4CC2b9/O88RI9MVrK/6brl0wGMRdd92FLVu2pNRzFZPQS26f8Xwapnw1UixFHCBXWVmJmTNnprTS5Jqdu9XnxFntNLnBYDCgvb0dX375JWKxGAfti31oHVlTND/swoULUBQFPp9vxHOnaxQIBDA4OIilS5eiurqaLWRyJaVwFTzjog/j/RRMqWjRHCt6c2u1WjQ0NAC4URQ63ju4UMqeilMjkQg++OAD9Pf3w2w2w+Vy8USIYkZ0jyORCLZv3w6XywWTyZS1yDYajSIWi/GuRPF4HBUVFSm9humup6QgGbcFV3SrKBqNsruh0+kwe/ZsBINBbnimqQLjsQDSR8cEAgF89dVXaG1thclk4lYeqksqZijLSsJz+fJlfPDBB5yZTa8/o30hqbOAyh6cTidbq6IISsGSABMjWFNiZYkTLaloEQCmT5/OrhuJ2XiNdKG3v0ajgV6vR09PDz755BNepIFAgCeVjqY0ohChoHskEoHJZIJOp8PHH3+Mt99+G0ajkZvF6UUSi8Xg9/vZXVapVDCbzejp6eFGanG3oUIdJS0ZXz0oGgtLnOxJbprVasW0adP4M2RZ5TIpNBfEWqRAIID3338fAwMDXJhKnyk164DO12azYffu3XjllVfg9/vhcDhYuKl9iUoebDYbXC4X9u7di/7+fr5X5MZnKvSVlB4TVaWnAjDpTxe5XfRgK4oybu5fJkggFUXBzp07cfLkSZhMJgCZJ0GUGmq1GkajEV9++SUuXbqEzZs3Y/ny5Vw8CoCtrvb2dmzfvh1HjhyB2Wwuuq6AEmXcF0FRlRWLewQmk0mUlZWxKzIRRCIRKIqCEydO4LPPPmPLitpSSt0iIKu3rKwM7e3tePPNN7Fr1y7MmDED8+bN4yGAly5dwpkzZ+Dz+Ua1E5Gk9JhIwZp0K0usCQKuuyQTZelQzObatWt488034fP5YLVaEQwGC3r7romA4lrRaBRDQ0MYHBzEoUOH2CLWaDQ8cvlWdW+SgmFCHv6JtrAmVbSorIECtuLAPeD24knidAfK/Hk8HuzYsQOdnZ2orKyEx+OByWS6aRKEBDAajYhEIvB6vTAYDLDb7SniRLtsF3s2tUSYsIe/aILuAFJ2b6YFIDboiiNORhMjESc80O8xGo3YvXs3vvnmG1itVnZvRvvdpQAFznU6Hex2O7vNNO2Beg7FayyRZGIyno5JMzXEuqh4PI6hoSEWKbK6qDJ9tC4bBYcTiQQqKiqwfft27N69m/fbo++TYnUzdG1IoOheUFmIuImtdAcLngld75P1Optw0aIHnvr/dDodBgcH2eqKx+O8+QPVbOW6OGgkTSAQgNVqxQcffIAPPviA/14uMokEwCSs86Kyv+mtTdXsAwMDGBgYYLGhGFe2AX7ZvjMWiyEUCqG+vh579+7FW2+9xcWi0qKSSCaPyRSsSXENqYSBihK///57GI1Gro8St9/KxSWkALvdbsfu3bvx1ltvcX9ctm2+JJISZFIWwmRbWBN2UmKlu7hF/LFjxzA0NMQtMmJWaqTvAsDWk6Io2LdvH/70pz/xfnw2m03WWkkk15m0t/ZUuIQTl/IUBuglEgmYTCZcvnwZ+/bt463qqa+QRhbT9AaKfalUKhiNRoRCIZjNZqhUKuzcuRN/+ctfOOVO436LccaVRDJKJnUBFFWlu5glJGFSqVT4+OOPUV9fj1WrVsHj8SAUCiEcDsNiscBmsyEYDCIYDEKv13OavaqqCmfOnMHf/vY3fP/99zCZTClxLxm7kkgmH9Xs2bOn6ndPii9FJQ2JRALPPvssHnroIUSjURgMBt6fkCwumvLQ3t6OPXv24NixY/B6vTzhQbp/EkkKk+5eTKVgAZMkWuFwmNs+Fi5ciPvvvx/l5eUwm83Q6XRQq9Xo7+9HR0cHzp49i5aWFgSDwZTppcU+HkYiGSVTM0ZqigULmEDRohIHcYpDJBJBIBBAZWUl7HY7jEYj3G433G43V8MDQFlZGcLhMPx+PxRF4Z+XSCRTN1m46AWLCkepwl0UL6q8pl1v6HNarZb3yNPr9QiFQkW3r6BEchtMmWDlQ9B9whqkxcA7gJT2HGq0JZdQHEtDvYLUiyjjVxIJM6Vp8XwQLGCCRYt/yT+EizJ86Rm/9Cyj7G+TSFKY8hqefGrNmfKLIZFIspIX6zOfBAvIk4sikUhSyJt1mW+CJZFIJFnJR8HKGzWXSCT5tR7zUbCAPLtIEkmJknfrMF8FC8jDiyWRlBB5uf7yWbCAPL1oEkmRk7frLt8FC8jjiyeRFCF5vd4KQbCAPL+IEkmRkPfrrFAECyiAiymRFDAFsb4KSbCAArmoEkmBUTDrqtAECyigiyuRFAAFtZ4KUbCAArvIEkmeUnDrqFAFCyjAiy2R5BEFuX4KWbCAAr3oEskUU7DrptAFCyjgiy+RTAEFvV6KQbCAAr8JEskkUfDrpFgECyiCmyGRTCBFsT6KSbCAIrkpEsk4UzTrIl9muo8ndHPkIHZJqVM0QkUUm4UlUnQ3SyIZBUX5/BezYAFFetMkkltQtM99sQsWUMQ3TyLJQFE/78UYw8qEjGtJip2iFiqiFCwskZK4qZKSo2Se61ITLKCEbq6kJCip57lUXMJ0pIsoKXRKSqiIUrSwRErypksKnpJ9bktdsIASvvmSgqSkn9dSdQnTkS6iJN8paaEipIWVinwoJPmIfC7/gbSwbkZaW5J8QQpVGtLCyo58WCRTiXz+MiAtrJGR1pZkspFCNQJSsHJDCpdkopFClQNSsEaHFC7JeCOFahTIGNbYkA+ZZDyQz9EokRbW2JHWlmSsSKEaI1Kwbh8pXJJckUJ1m0jBGj+kcEmyIYVqnJCCNf5I4ZIQUqjGGSlYE4cUrtJFCtUEIQVr4hEfXilexYsUqUlACtbkIq2u4kMK1SQiBWtqkMJV+EihmgKkYE0t0l0sLKRITTFSsPIHKV75iRSpPEIKVn4ixWtqkSKVp0jByn+keE0OUqQKAClYhYUUr/FFilSBIQWrcElfbFLAbo0UqAJHClbxIAXsZqRAFRlSsIqXTIu1mEVMilMJIAWrtMi2qAtJyKQwlTD/D1LnIBCDwqVZAAAAAElFTkSuQmCC', 'PNG', left, logoY, logoSize, logoSize);
  var textX = left + logoSize + 16;
  doc.setFont('helvetica','bold'); doc.setFontSize(18); doc.setTextColor(20);
  doc.text('GP Studio PH', textX, logoY + 20);
  doc.setFont('helvetica','normal'); doc.setFontSize(11); doc.setTextColor(90);
  doc.text('Photography Service Agreement', textX, logoY + 40);
  doc.setTextColor(20);

  var y = logoY + logoSize + 26;
  doc.setFont('helvetica','normal'); doc.setFontSize(10); doc.setTextColor(90);
  doc.text('Date generated: ' + formatDatePretty(genDate), left, y); y += 24;
  doc.setTextColor(20);

  function need(h){ if(y + h > 780){ doc.addPage(); y = 56; } }
  function sectionHeader(text){
    need(44);
    doc.setFont('helvetica','bold'); doc.setFontSize(12); doc.setTextColor(20);
    doc.text(text, left, y); y += 16;
  }
  function row(label, value){
    need(20);
    doc.setFont('helvetica','bold'); doc.setFontSize(10);
    doc.text(label, left, y);
    doc.setFont('helvetica','normal'); doc.setFontSize(10);
    doc.text(String(value || '—'), left + 160, y);
    y += 18;
  }

  sectionHeader('Client details');
  row('Full name', document.getElementById('f-name').value);
  row('Contact #', document.getElementById('f-contact').value);
  row('Pax', document.getElementById('f-pax').value);
  y += 8;

  sectionHeader('Event details');
  row('Event', document.getElementById('f-event').value);
  row('Location', document.getElementById('f-location').value);
  row('Event date', formatDatePretty(document.getElementById('f-eventdate').value));
  row('Start time', formatTimePretty(document.getElementById('f-starttime').value));
  row('Estimated end time', document.getElementById('f-endtime').value);
  y += 8;

  sectionHeader('Package & pricing');
  row('Package', pkg.label);
  row('Base coverage', pkg.hours + ' hours — ' + pesoPDF(pkg.base));
  row('Additional hours', extra + ' hr(s) x ' + pesoPDF(EXTRA_RATE));
  row('Total', pesoPDF(total));
  row('Downpayment (50%)', pesoPDF(down));
  row('Balance', pesoPDF(balance));
  y += 8;

  sectionHeader('Payment');
  para('Accepted payment methods: Cash, GCash, and bank transfer. A 50% downpayment confirms your booking, and the balance is due on the event day. Please send a screenshot of your receipt to confirm your slot.', 10, 8);
  if(qrCache && (qrCache.landbank || qrCache.gcash)){
    var box = 140, colW = width / 2, payItems = [
      { k:'landbank', t:'Landbank InstaPay', s:'Gerard Paul Balde - Account XXXXXX8659' },
      { k:'gcash', t:'GCash', s:'GE***D PA*L B. - 0917 681 XXXX' }
    ];
    need(box + 62);
    var top = y;
    payItems.forEach(function(it, i){
      var cx = left + colW * i + colW / 2, im = qrCache[it.k], yy = top;
      doc.setFont('helvetica','bold'); doc.setFontSize(10); doc.setTextColor(20);
      doc.text(it.t, cx, yy + 4, { align:'center' }); yy += 12;
      if(im){
        var sc = Math.min(box / im.w, box / im.h), iw = im.w * sc, ih = im.h * sc;
        doc.addImage(im.d, 'JPEG', cx - iw / 2, yy, iw, ih); yy += ih + 12;
      }
      doc.setFont('helvetica','normal'); doc.setFontSize(8.5); doc.setTextColor(90);
      doc.text(it.s, cx, yy, { align:'center' }); yy += 11;
      doc.text('Transfer fees may apply.', cx, yy, { align:'center' });
    });
    y = top + box + 52;
    doc.setTextColor(20);
  }
  y += 8;

  function para(text, size, gap, bold){
    doc.setFont('helvetica', bold ? 'bold' : 'normal'); doc.setFontSize(size); doc.setTextColor(bold ? 20 : 60);
    doc.splitTextToSize(text, width).forEach(function(l){ need(size + 4); doc.text(l, left, y); y += size + 3.5; });
    y += gap;
  }
  sectionHeader('Terms and Agreement');
  TERMS.forEach(function(t, i){ need(46); para((i+1) + '. ' + t[0], 10, 0, true); para(t[1], 10, 6); });
  y += 8;
  sectionHeader('Data Privacy Notice');
  para(PRIVACY.intro, 9, 6);
  para(PRIVACY.collectTitle + ': ' + PRIVACY.collect, 9, 6);
  para(PRIVACY.rightsTitle + ':', 9, 0, true);
  PRIVACY.rights.forEach(function(r){ para('- ' + r, 9, 0); });
  para(PRIVACY.outro, 9, 8);
  para('The client confirmed having read and agreed to the Terms and Agreement and the Data Privacy Notice.', 9, 14, true);
  doc.setTextColor(20);
  need(130);
  doc.setFont('helvetica','bold'); doc.setFontSize(12); doc.text('Client signature', left, y); y += 8;
  var sigData = canvas.toDataURL('image/png');
  doc.addImage(sigData, 'PNG', left, y, 220, 70);
  y += 82;
  doc.setFont('helvetica','normal'); doc.setFontSize(10); doc.setTextColor(90);
  doc.text('Signed: ' + document.getElementById('f-name').value + '   Date: ' + formatDatePretty(genDate), left, y);

  var fname = 'GP-Studio-PH-Agreement-' + (document.getElementById('f-name').value.trim().replace(/[^A-Za-z0-9]+/g,'-').replace(/^-|-$/g,'') || 'Client') + '.pdf';
  if(mode === 'email'){
    var dv = document.getElementById('f-eventdate').value;
    sendAgreement(doc, fname, {
      name: document.getElementById('f-name').value.trim(),
      contact: document.getElementById('f-contact').value.trim(),
      email: emailEl.value.trim(),
      event: document.getElementById('f-event').value,
      eventDate: /^\d{4}-\d{2}-\d{2}$/.test(dv) ? formatDatePretty(dv) : dv,
      startTime: document.getElementById('f-starttime').value,
      endTime: document.getElementById('f-endtime').value,
      location: document.getElementById('f-location').value.trim(),
      pax: document.getElementById('f-pax').value,
      package: pkg.label, extraHours: extra,
      total: pesoPDF(total), down: pesoPDF(down), balance: pesoPDF(balance)
    });
    return;
  }
  doc.save(fname);
  showPopup('ok', 'Agreement downloaded', 'Your signed agreement was saved as ' + fname + '. See you at the shoot!');
}

/* Send the signed agreement through the Google Apps Script mailer (see apps-script/Code.gs) */
function sendAgreement(doc, fname, d){
  var cfg = window.GP_CONFIG || {}, btn = document.getElementById('send-mail');
  var subject = 'Booking agreement: ' + d.name + ' (' + d.event + ', ' + d.eventDate + ')';
  function fallback(title, why){
    doc.save(fname);
    var body = 'Hi GP Studio PH,\n\nI would like to confirm my booking.\n\nName: ' + d.name + '\nContact: ' + d.contact +
      '\nPackage: ' + d.package + '\nEvent: ' + d.event + '\nDate: ' + d.eventDate + '\nTime: ' + d.startTime + ' to ' + d.endTime +
      '\nLocation: ' + d.location + '\nPax: ' + d.pax + '\nTotal: ' + d.total + '\nDownpayment: ' + d.down +
      '\n\nMy signed agreement (' + fname + ') is attached.';
    showPopup('bad', title, why + ' Your PDF was saved to your device. Attach it to the email that just opened.');
    location.href = 'mailto:' + (cfg.ownerEmail || '') + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
  }
  if(!cfg.mailUrl){ fallback('Email isn\u2019t set up yet', 'Automatic sending isn\u2019t available right now.'); return; }
  d.secret = cfg.mailSecret || '';
  d.filename = fname;
  d.pdfBase64 = doc.output('datauristring').split(',')[1];
  btn.disabled = true; btn.classList.add('busy');
  showPopup('load', 'Sending your agreement\u2026', 'Please wait a moment.');
  fetch(cfg.mailUrl, { method:'POST', headers:{ 'Content-Type':'text/plain;charset=utf-8' }, body: JSON.stringify(d) })
    .then(function(r){ return r.json(); })
    .then(function(j){
      if(!j.ok) throw new Error(j.error || 'Send failed');
      showPopup('ok', 'Agreement sent', d.email
        ? 'Your signed agreement was emailed to GP Studio PH. A copy is on its way to ' + d.email + '.'
        : 'Your signed agreement was emailed to GP Studio PH. We\u2019ll be in touch soon.');
    })
    .catch(function(){ fallback('Couldn\u2019t send automatically', 'Something went wrong while sending.'); })
    .then(function(){ btn.disabled = false; btn.classList.remove('busy'); });
}
document.getElementById('gen-pdf').addEventListener('click', function(){ buildAgreement('download'); });
document.getElementById('send-mail').addEventListener('click', function(){ buildAgreement('email'); });

/* ===================================================================
   GP Studio PH — app shell: landing effects, albums, admin, PWA
   =================================================================== */
(function(){
  var $=function(s,r){return (r||document).querySelector(s)}, $$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};
  var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches, fine=matchMedia('(pointer: fine)').matches;
  function tap(){ if(navigator.vibrate) navigator.vibrate(8); }
  var tt; function toast(m){ var t=$('#toast'); t.textContent=m; t.classList.add('show'); clearTimeout(tt); tt=setTimeout(function(){t.classList.remove('show')},3200); }
  function esc(s){ return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]}); }
  function pad(n){ return (n<9?'0':'')+(n+1); }
  function fmt(d){ try{ return new Date(d+'T00:00').toLocaleDateString('en-PH',{year:'numeric',month:'long',day:'numeric'}); }catch(e){ return d; } }

  /* ---------- API ---------- */
  var token=localStorage.getItem('gp_admin')||'';
  function api(path,o){
    o=o||{}; o.headers=Object.assign({},o.headers);
    if(token){ o.headers.Authorization='Bearer '+token; if(!o.method||o.method==='GET') path+=(path.indexOf('?')<0?'?':'&')+'_='+Date.now(); }
    return fetch('/api'+path,o).then(function(r){
      return r.json().catch(function(){return {}}).then(function(j){
        if(!r.ok){ var e=new Error(j.error||('Error '+r.status)); e.status=r.status; throw e; } return j;
      });
    });
  }
  var JSONH={'Content-Type':'application/json'};

  /* ---------- Public portfolio: events -> albums ---------- */
  var events=[], cur='All', photos=[], li=0, RATIOS=['4/5','1/1','3/4','4/3'];
  function cats(){ return ['All'].concat(events.map(function(e){return e.category}).filter(function(c,i,a){return a.indexOf(c)===i})); }
  function ph(i){ return '<div class="ph" style="background:linear-gradient(155deg,hsl('+(28+(i*13)%30)+' 9% 22%),hsl('+(28+(i*13)%30)+' 8% 8%))"><span>'+pad(i)+'</span></div>'; }
  function renderChips(){
    $('#filters').innerHTML='<span class="ink"></span>'+cats().map(function(c){return '<button class="chip" role="tab" type="button" aria-selected="'+(c===cur)+'" data-c="'+esc(c)+'">'+esc(c)+'</button>'}).join('');
    moveInk(true);
  }
  function moveInk(instant){
    var s=$('.chip[aria-selected="true"]'), k=$('#filters .ink'); if(!s||!k) return;
    if(instant) k.style.transition='none';
    k.style.left=s.offsetLeft+'px'; k.style.top=s.offsetTop+'px'; k.style.width=s.offsetWidth+'px'; k.style.height=s.offsetHeight+'px';
    if(instant){ void k.offsetWidth; k.style.transition=''; }
  }
  addEventListener('resize',function(){ moveInk(true); });
  if(document.fonts&&document.fonts.ready) document.fonts.ready.then(function(){ moveInk(true); });
  /* tiles fade/slide in as they scroll into view */
  var tio=('IntersectionObserver' in window)?new IntersectionObserver(function(es){ es.forEach(function(en){ if(en.isIntersecting){ en.target.classList.add('vis'); tio.unobserve(en.target); } }); },{threshold:.08,rootMargin:'0px 0px -4% 0px'}):null;
  function revealTiles(root){
    var ts=$$('.tile:not(.vis)',root);
    if(!tio||reduce){ ts.forEach(function(t){ t.classList.add('vis'); }); return; }
    ts.forEach(function(t,i){ t.style.setProperty('--d',(i%6)*70+'ms'); tio.observe(t); });
  }
  function renderGallery(){
    var g=$('#gallery');
    if(!events.length){ g.innerHTML='<p class="empty">New albums are on the way. Follow @gpstudioph in the meantime.</p>'; return; }
    var list=events.filter(function(e){return cur==='All'||e.category===cur});
    g.innerHTML=list.map(function(e,i){
      return '<button class="tile" type="button" data-id="'+e.id+'" style="aspect-ratio:'+RATIOS[i%4]+'" aria-label="Open '+esc(e.title)+'">'+
        (e.cover?'<img src="'+esc(e.cover)+'" alt="" loading="lazy">':ph(i))+
        '<span class="cap">'+esc(e.title)+'<small>'+esc(e.category)+' · '+e.count+' photo'+(e.count===1?'':'s')+'</small></span></button>';
    }).join('');
    revealTiles(g);
  }
  function fillReels(){
    var src=events.filter(function(e){return e.cover}).map(function(e){return e.cover}), fr=[];
    for(var i=0;i<8;i++){
      var u=src.length?src[i%src.length]:'';
      fr.push('<i class="fr" style="'+(u?'background-image:url('+esc(u)+')':'--h:'+(28+(i*13)%30))+'"><b>'+pad(i)+'</b></i>');
    }
    $$('.rt').forEach(function(t,k){ var h=(k?fr.slice().reverse():fr).join(''); t.innerHTML=h+h; });
  }
  function loadEvents(){
    return api('/events').then(function(d){ events=d.events||[]; }).catch(function(){ events=[]; }).then(function(){
      if(cats().indexOf(cur)<0) cur='All'; renderChips(); renderGallery(); fillReels();
    });
  }
  $('#filters').addEventListener('click',function(e){
    var b=e.target.closest('.chip'); if(!b||b.getAttribute('data-c')===cur) return;
    cur=b.getAttribute('data-c'); tap();
    $$('.chip').forEach(function(c){ c.setAttribute('aria-selected',c===b); }); moveInk();
    b.scrollIntoView({inline:'center',block:'nearest',behavior:reduce?'auto':'smooth'});
    var ts=$$('#gallery .tile'); ts.forEach(function(t,i){ t.style.transitionDelay=(i%5)*25+'ms'; t.classList.add('out'); });
    setTimeout(renderGallery,ts.length&&!reduce?260:0);
  });
  var al=$('#album');
  $('#gallery').addEventListener('click',function(e){ var t=e.target.closest('.tile'); if(t){ tap(); openAlbum(+t.getAttribute('data-id')); } });
  $('#album-x').onclick=function(){ al.close(); };
  function openAlbum(id){
    $('#album-title').textContent=''; $('#album-meta').textContent=''; $('#album-body').innerHTML='<p class="empty">Loading…</p>'; al.showModal();
    api('/events?id='+id).then(function(d){
      var e=d.event; photos=d.photos||[];
      $('#album-title').textContent=e.title; $('#album-meta').textContent=e.category+(e.event_date?' · '+fmt(e.event_date):'');
      $('#album-body').innerHTML=photos.length?'<div class="masonry">'+photos.map(function(p,i){
        return '<button class="tile" type="button" data-i="'+i+'" style="aspect-ratio:'+(p.w&&p.h?p.w+'/'+p.h:'4/5')+'" aria-label="View photo '+(i+1)+'"><img src="'+esc(p.url)+'" alt="" loading="lazy"></button>';
      }).join('')+'</div>':'<p class="empty">No photos in this album yet.</p>';
      revealTiles($('#album-body'));
    }).catch(function(){ $('#album-body').innerHTML='<p class="empty">Couldn’t load this album. Check your connection.</p>'; });
  }
  /* lightbox */
  var lb=$('#lb'), fig=$('#lb-fig');
  function show(i,dir){
    li=(i+photos.length)%photos.length; var p=photos[li];
    fig.className=dir>0?'to-next':dir<0?'to-prev':'to-open';
    fig.innerHTML='<img src="'+esc(p.url)+'" alt=""><figcaption>'+(li+1)+' of '+photos.length+'</figcaption>';
  }
  $('#album-body').addEventListener('click',function(e){ var t=e.target.closest('.tile'); if(t){ show(+t.getAttribute('data-i')); lb.showModal(); tap(); } });
  $('#lb-x').onclick=function(){lb.close()};
  $('#lb-prev').onclick=function(){show(li-1,-1)}; $('#lb-next').onclick=function(){show(li+1,1)};
  lb.addEventListener('click',function(e){ if(e.target===lb) lb.close(); });
  lb.addEventListener('keydown',function(e){ if(e.key==='ArrowLeft') show(li-1,-1); if(e.key==='ArrowRight') show(li+1,1); });
  var sx=null;
  lb.addEventListener('pointerdown',function(e){sx=e.clientX});
  lb.addEventListener('pointerup',function(e){ if(sx===null) return; var d=e.clientX-sx; sx=null; if(Math.abs(d)>60) show(li+(d<0?1:-1),d<0?1:-1); });

  /* ---------- Landing: focus-pull headline, viewfinder, golden-hour glow ---------- */
  var hero=$('#home'), h1=$('.hero h1'), fs=$('#focus'), fl=$('#flash');
  h1.innerHTML=h1.textContent.trim().split(/\s+/).map(function(w,i){return '<span class="w" style="--i:'+i+'">'+w+'</span>'}).join(' ');
  function pos(e){ var r=hero.getBoundingClientRect(); return {x:e.clientX-r.left,y:e.clientY-r.top,w:r.width,h:r.height}; }
  hero.addEventListener('pointermove',function(e){
    var p=pos(e); hero.style.setProperty('--px',(p.x/p.w-.5).toFixed(3)); hero.style.setProperty('--py',(p.y/p.h-.5).toFixed(3));
    if(e.pointerType==='mouse'){ fs.style.transform='translate('+p.x+'px,'+p.y+'px)'; hero.classList.add('aim'); }
  },{passive:true});
  hero.addEventListener('pointerleave',function(){ hero.classList.remove('aim'); });
  var at;
  hero.addEventListener('pointerdown',function(e){
    if(e.target.closest('a,button')) return;
    var p=pos(e); fs.style.transform='translate('+p.x+'px,'+p.y+'px)'; hero.classList.add('aim');
    fs.classList.remove('lock'); fl.classList.remove('go'); void fs.offsetWidth; fs.classList.add('lock'); fl.classList.add('go'); tap();
    clearTimeout(at); at=setTimeout(function(){ if(!fine) hero.classList.remove('aim'); },1100);
  });
  addEventListener('scroll',function(){ $('.top').classList.toggle('stuck',scrollY>12); },{passive:true});

  /* ---------- Scroll reveal ---------- */
  if('IntersectionObserver' in window&&!reduce){
    var rio=new IntersectionObserver(function(es){ es.forEach(function(en){ if(en.isIntersecting){ en.target.classList.add('in'); rio.unobserve(en.target); } }); },{threshold:.06,rootMargin:'0px 0px -6% 0px'});
    $$('.sec .wrap>h2,.sec .wrap>.sub,.block>h3,.block>p,.pkg-card,.avail-card,.pay-card,.summary,.field,.terms').forEach(function(el,i){
      el.classList.add('rv'); el.style.setProperty('--d',(el.matches('.pkg-card,.avail-card,.pay-card')?(i%2)*110:0)+'ms'); rio.observe(el);
    });
  }

  /* ---------- Scroll spy ---------- */
  function spy(ids,sel,attr){
    var io=new IntersectionObserver(function(es){ es.forEach(function(en){ if(!en.isIntersecting) return;
      $$(sel).forEach(function(a){ var v=a.getAttribute(attr); a.classList.toggle('on',v===en.target.id||v==='#'+en.target.id); }); }); },{rootMargin:'-45% 0px -50% 0px'});
    ids.forEach(function(id){ var el=document.getElementById(id); if(el) io.observe(el); });
  }
  spy(['home','portfolio','services'],'#dock a[data-s]','data-s');
  spy(['rates','availability','book','pay','sign'],'#subnav a','href');

  /* ---------- Packages, steppers, price flash ---------- */
  function syncPkg(){ $$('.pkg-card').forEach(function(c){ var on=c.getAttribute('data-pick')===selectedPkg;
    if(on&&!c.classList.contains('on')){ c.classList.remove('pulse'); void c.offsetWidth; c.classList.add('pulse'); }
    c.classList.toggle('on',on); }); }
  $$('.pkg-card').forEach(function(c){ c.addEventListener('click',function(e){
    if(!e.target.closest('button')) return;
    var p=c.getAttribute('data-pick'); $('.pkg-opt[data-pkg="'+p+'"]').click(); tap(); toast('Package '+p+' selected');
    setTimeout(function(){ document.getElementById('book').scrollIntoView({behavior:reduce?'auto':'smooth'}); },350);
  }); });
  $$('.pkg-opt').forEach(function(o){ o.addEventListener('click',function(){ syncPkg(); tap(); }); });
  $$('.stepper button').forEach(function(b){ b.addEventListener('click',function(){
    var inp=document.getElementById(b.getAttribute('data-for')), min=parseInt(inp.min||'0',10);
    inp.value=Math.max(min,(parseInt(inp.value,10)||0)+parseInt(b.getAttribute('data-step'),10));
    inp.dispatchEvent(new Event('input',{bubbles:true})); tap();
    inp.classList.remove('tick'); void inp.offsetWidth; inp.classList.add('tick');
  }); });
  ['s-total','s-down','s-balance'].forEach(function(id){ var el=document.getElementById(id);
    new MutationObserver(function(){ el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); }).observe(el,{childList:true,characterData:true,subtree:true}); });

  /* ---------- Admin (open /admin or /#admin): events + photo uploads ---------- */
  var ad=$('#admin'), ab=$('#admin-body'), aev=null, acur=null, aph=[], aloaded=false, aseq=0, aview='';
  function isAdminUrl(){ return location.hash==='#admin'||/^\/admin\/?$/.test(location.pathname); }
  function openAdmin(){ if(!ad.open) ad.showModal(); token?adList():adLogin(); }
  $('#admin-x').onclick=function(){ ad.close(); };
  ad.addEventListener('close',function(){ if(isAdminUrl()) history.replaceState(null,'','/'+location.search); });
  addEventListener('hashchange',function(){ if(location.hash==='#admin') openAdmin(); });
  if(isAdminUrl()) openAdmin();
  function busy(btn,on,txt){ if(!btn) return; if(on){ btn._t=btn.textContent; btn.textContent=txt; btn.disabled=true; } else { btn.textContent=btn._t||btn.textContent; btn.disabled=false; } }
  function rurl(p){ return p.remote||p.url; }

  function adLogin(msg){
    $('#admin-title').textContent='Admin';
    ab.innerHTML='<form id="lg" class="adm-form"><div class="field"><label for="pw">Password</label><input type="password" id="pw" autocomplete="current-password" required></div>'+(msg?'<div class="err" style="display:block;margin:-8px 0 14px">'+esc(msg)+'</div>':'')+'<button class="btn btn-gold btn-full">Sign in</button></form>';
    $('#lg').onsubmit=function(e){ e.preventDefault(); var b=$('#lg button'); busy(b,true,'Signing in…');
      api('/login',{method:'POST',headers:JSONH,body:JSON.stringify({password:$('#pw').value})}).then(function(d){ token=d.token; localStorage.setItem('gp_admin',token); aev=null; adList(); }).catch(function(er){ adLogin(er.message); }); };
    setTimeout(function(){ var p=$('#pw'); if(p) p.focus(); },60);
  }
  function adOut(){ token=''; aev=null; localStorage.removeItem('gp_admin'); adLogin(); }
  function adFail(e){ if(e&&e.status===401){ adOut(); toast('Session expired. Sign in again.'); } else toast((e&&e.message)||'Something went wrong'); }
  function fields(e){
    return '<div class="grid-3"><div class="field"><label>Title</label><input id="f-t" type="text" value="'+esc(e.title)+'" required></div><div class="field"><label>Category</label><input id="f-c" type="text" list="cats" value="'+esc(e.category)+'" required></div><div class="field"><label>Date (optional)</label><input id="f-d" type="date" value="'+esc(e.event_date||'')+'"></div></div>';
  }
  function catList(){
    var cs=['Events','Weddings','Portraits','Products'].concat((aev||[]).map(function(e){return e.category}));
    return '<datalist id="cats">'+cs.filter(function(c,i,a){return a.indexOf(c)===i}).map(function(c){return '<option value="'+esc(c)+'">'}).join('')+'</datalist>';
  }

  /* --- list: shows instantly from memory, refreshes quietly in the background --- */
  function paintRows(){
    var r=$('#rows'); if(!r) return;
    r.innerHTML=!aev?'<p class="empty">Loading…</p>':aev.length?aev.map(function(e){return '<button class="adm-row" type="button" data-id="'+e.id+'"><b>'+esc(e.title)+'</b><small>'+esc(e.category)+' · '+e.count+' photo'+(e.count===1?'':'s')+'</small><span>›</span></button>'}).join(''):'<p class="empty">No events yet. Create your first one above.</p>';
  }
  function adList(){
    aview='list'; acur=null; $('#admin-title').textContent='Events';
    ab.innerHTML='<form id="ne" class="adm-form"><h4>New event</h4>'+fields({title:'',category:''})+catList()+'<button class="btn btn-gold">Create event</button></form><div id="rows"></div><p style="margin-top:18px"><button class="btn btn-line btn-sm" id="out" type="button">Sign out</button></p>';
    paintRows();
    $('#out').onclick=adOut;
    $('#ne').onsubmit=function(e){ e.preventDefault(); var b=$('#ne button');
      busy(b,true,'Creating…');
      api('/events',{method:'POST',headers:JSONH,body:JSON.stringify({title:$('#f-t').value,category:$('#f-c').value,event_date:$('#f-d').value||null})})
        .then(function(d){ var ev=d.event; ev.count=0; ev.cover=null; (aev=aev||[]).unshift(ev); acur=ev; aph=[]; aloaded=true; renderDetail(); })
        .catch(function(er){ busy(b,false); adFail(er); }); };
    api('/events?all=1').then(function(d){ aev=d.events||[]; if(aview==='list') paintRows(); }).catch(adFail);
  }
  ab.addEventListener('click',function(e){ var r=e.target.closest('.adm-row'); if(r) adOpen(+r.getAttribute('data-id')); });

  /* --- detail --- */
  function adOpen(id){
    var ev=(aev||[]).filter(function(e){return e.id===id})[0]; if(!ev) return adList();
    acur=ev; aph=[]; aloaded=false; renderDetail();
    api('/events?id='+id).then(function(d){
      if(acur!==ev) return;
      var pend=aph.filter(function(p){return p.pending}); Object.assign(ev,d.event);
      aph=d.photos.concat(pend); aloaded=true; paintGrid();
    }).catch(adFail);
  }
  function renderDetail(){
    var e=acur; aview='detail'; $('#admin-title').textContent=e.title;
    ab.innerHTML='<p><button class="btn btn-line btn-sm" id="bk" type="button">‹ All events</button></p>'+
      '<form id="ed" class="adm-form">'+fields(e)+catList()+'<div class="adm-act"><button class="btn btn-line btn-sm">Save details</button><button type="button" class="btn btn-sm btn-bad" id="de">Delete event</button></div></form>'+
      '<label class="drop" id="drop"><input type="file" id="fi" accept="image/*" multiple hidden><b>Add photos</b><small>Tap to choose, or drop images here. They’re resized automatically.</small><span id="prog"></span></label>'+
      '<div class="adm-grid" id="ag"></div>';
    paintGrid();
    $('#bk').onclick=adList;
    $('#ed').onsubmit=function(ev){ ev.preventDefault(); var b=$('#ed .btn-line'), t=$('#f-t').value, c=$('#f-c').value, d=$('#f-d').value||null;
      busy(b,true,'Saving…');
      api('/events?id='+e.id,{method:'PATCH',headers:JSONH,body:JSON.stringify({title:t,category:c,event_date:d})})
        .then(function(){ e.title=t.trim(); e.category=c.trim(); e.event_date=d; $('#admin-title').textContent=e.title; toast('Saved'); refreshPublic(); })
        .catch(adFail).then(function(){ busy(b,false); }); };
    $('#de').onclick=function(){ if(!confirm('Delete “'+e.title+'” and all its photos? This can’t be undone.')) return;
      api('/events?id='+e.id,{method:'DELETE'}).then(function(){ aev=aev.filter(function(x){return x!==e}); toast('Event deleted'); refreshPublic(); adList(); }).catch(adFail); };
    $('#fi').onchange=function(){ upload(this.files); this.value=''; };
    var dr=$('#drop');
    ['dragenter','dragover'].forEach(function(n){ dr.addEventListener(n,function(ev){ ev.preventDefault(); dr.classList.add('over'); }); });
    ['dragleave','drop'].forEach(function(n){ dr.addEventListener(n,function(ev){ ev.preventDefault(); dr.classList.remove('over'); }); });
    dr.addEventListener('drop',function(ev){ upload(ev.dataTransfer.files); });
    $('#ag').onclick=function(ev){
      var c=ev.target.closest('[data-cover]'), x=ev.target.closest('[data-del]');
      if(c){ var id=+c.getAttribute('data-cover'), prev=e.cover_photo_id, pc=e.cover, p=aph.filter(function(q){return q.id===id})[0];
        e.cover_photo_id=id; e.cover=rurl(p); paintGrid();
        api('/events?id='+e.id,{method:'PATCH',headers:JSONH,body:JSON.stringify({cover_photo_id:id})}).then(refreshPublic).catch(function(er){ e.cover_photo_id=prev; e.cover=pc; paintGrid(); adFail(er); }); }
      if(x&&confirm('Delete this photo?')){ var pid=x.getAttribute('data-del'), i=aph.map(function(q){return String(q.id)}).indexOf(pid), gone=aph.splice(i,1)[0];
        e.count=Math.max(0,e.count-1); if(e.cover_photo_id===gone.id){ e.cover_photo_id=null; } e.cover=aph[0]?rurl(aph[0]):null; paintGrid();
        api('/photos?id='+pid,{method:'DELETE'}).then(refreshPublic).catch(function(er){ aph.splice(i,0,gone); e.count++; paintGrid(); adFail(er); }); }
    };
  }
  function paintGrid(){
    var g=$('#ag'); if(!g||!acur) return;
    if(!aloaded){ g.innerHTML='<p class="empty" style="grid-column:1/-1">Loading photos…</p>'; return; }
    if(!aph.length){ g.innerHTML='<p class="empty" style="grid-column:1/-1">No photos yet. Add some above.</p>'; return; }
    var first=aph[0];
    g.innerHTML=aph.map(function(p){
      var on=acur.cover_photo_id?p.id===acur.cover_photo_id:p===first;
      return '<figure class="ap'+(p.pending?' pend':'')+'">'+(p.url?'<img src="'+esc(p.url)+'" alt="">':'')+(p.pending?'<span class="spin"></span>':
        '<figcaption><button type="button" data-cover="'+p.id+'" class="'+(on?'on':'')+'">'+(on?'Cover':'Set cover')+'</button><button type="button" data-del="'+p.id+'" aria-label="Delete photo">×</button></figcaption>')+'</figure>';
    }).join('');
  }
  function refreshPublic(){ loadEvents(); }

  /* --- uploads: resize in the browser, 3 at a time, thumbnails appear instantly --- */
  function compress(file){
    return new Promise(function(res,rej){
      function draw(src){
        var w=src.width, h=src.height, s=Math.min(1,1800/Math.max(w,h)), c=document.createElement('canvas');
        c.width=Math.round(w*s); c.height=Math.round(h*s); c.getContext('2d').drawImage(src,0,0,c.width,c.height);
        c.toBlob(function(b){ b?res({blob:b,w:c.width,h:c.height}):rej(new Error('Could not process image')); },'image/jpeg',.82);
      }
      function fallback(){ var im=new Image(); im.onload=function(){ draw(im); }; im.onerror=function(){ rej(new Error('Unsupported image')); }; im.src=URL.createObjectURL(file); }
      if(window.createImageBitmap) createImageBitmap(file,{imageOrientation:'from-image'}).then(draw,fallback); else fallback();
    });
  }
  async function upload(files){
    files=[].slice.call(files).filter(function(f){return /^image\//.test(f.type)});
    if(!files.length) return toast('Choose image files');
    if(!aloaded) return toast('Still loading this album. Try again in a moment.');
    var ev=acur, list=aph, ok=0, done=0, queue=files.map(function(f,i){return i}), stop=false;
    var pend=files.map(function(f){ return {id:'t'+(++aseq),url:'',pending:true}; });
    pend.forEach(function(p){ list.push(p); }); paintGrid();
    function prog(){ var el=$('#prog'); if(el&&acur===ev) el.textContent=done<files.length?'Uploading '+(done+1>files.length?files.length:done+1)+' of '+files.length+'…':''; }
    function drop(p){ var i=list.indexOf(p); if(i>-1) list.splice(i,1); }
    async function worker(){
      while(queue.length&&!stop){
        var i=queue.shift(), p=pend[i];
        try{
          var c=await compress(files[i]); p.url=URL.createObjectURL(c.blob); if(acur===ev) paintGrid();
          var r=await api('/photos?event_id='+ev.id+'&w='+c.w+'&h='+c.h,{method:'POST',headers:{'Content-Type':'application/octet-stream'},body:c.blob});
          p.id=r.photo.id; p.remote=r.photo.url; p.pending=false; ev.count++; if(!ev.cover) ev.cover=p.remote; ok++;
        }catch(e){ drop(p); if(e.status===401){ stop=true; adFail(e); } else toast((files[i].name||'Photo')+': '+e.message); }
        done++; prog(); if(acur===ev) paintGrid();
      }
    }
    prog();
    await Promise.all([worker(),worker(),worker()]);
    if(ok){ toast(ok+' photo'+(ok===1?'':'s')+' uploaded'); refreshPublic(); }
    var el=$('#prog'); if(el) el.textContent='';
  }

  /* ---------- Effects: ripples, tilt + glow, magnetic buttons, dock pill, progress bar ---------- */
  if(!reduce){
    document.addEventListener('pointerdown',function(e){
      var b=e.target.closest&&e.target.closest('.btn,.chip,.pkg-opt,.stepper button,.dock a,.sh-x');
      if(!b||b.disabled) return;
      var r=b.getBoundingClientRect(), d=Math.max(r.width,r.height)*2.2, sp=document.createElement('span');
      sp.className='rip'; sp.style.cssText='width:'+d+'px;height:'+d+'px;left:'+(e.clientX-r.left-d/2)+'px;top:'+(e.clientY-r.top-d/2)+'px';
      b.appendChild(sp); setTimeout(function(){ sp.remove(); },700);
    },{passive:true});
  }
  if(fine&&!reduce){
    document.addEventListener('pointermove',function(e){
      if(e.pointerType!=='mouse'||!e.target.closest) return;
      var el=e.target.closest('.tile,.pkg-card,.avail-card,.pay-card,.summary');
      if(el){
        var r=el.getBoundingClientRect(), x=(e.clientX-r.left)/r.width, y=(e.clientY-r.top)/r.height;
        el.style.setProperty('--mx',(x*100).toFixed(1)+'%'); el.style.setProperty('--my',(y*100).toFixed(1)+'%');
        if(el.classList.contains('tile')){ el.style.setProperty('--ry',((x-.5)*9).toFixed(2)+'deg'); el.style.setProperty('--rx',((.5-y)*9).toFixed(2)+'deg'); }
      }
      var m=e.target.closest('.hero .btn,.btn-gold');
      if(m){ var q=m.getBoundingClientRect();
        m.style.setProperty('--tx',Math.max(-8,Math.min(8,(e.clientX-q.left-q.width/2)*.18)).toFixed(1)+'px');
        m.style.setProperty('--ty',Math.max(-6,Math.min(6,(e.clientY-q.top-q.height/2)*.25)).toFixed(1)+'px'); }
    },{passive:true});
    document.addEventListener('pointerout',function(e){
      var el=e.target.closest&&e.target.closest('.tile,.btn');
      if(el&&!el.contains(e.relatedTarget)) ['--rx','--ry','--tx','--ty'].forEach(function(k){ el.style.removeProperty(k); });
    });
  }
  /* dock: sliding active pill */
  var dock=$('#dock'), dind=document.createElement('span'); dind.className='dock-ind'; dock.insertBefore(dind,dock.firstChild);
  function moveDock(){ var a=$('a.on',dock); if(!a){ dind.style.opacity=0; return; } dind.style.opacity=1; dind.style.left=a.offsetLeft+'px'; dind.style.width=a.offsetWidth+'px'; }
  new MutationObserver(moveDock).observe(dock,{attributes:true,attributeFilter:['class'],subtree:true});
  addEventListener('resize',moveDock); moveDock();
  /* thin scroll-progress line */
  var spb=document.createElement('div'); spb.className='sp'; document.body.appendChild(spb);
  function progress(){ var h=document.documentElement.scrollHeight-innerHeight; document.documentElement.style.setProperty('--p',h>0?Math.min(1,scrollY/h).toFixed(4):0); }
  addEventListener('scroll',progress,{passive:true}); progress();
  /* hero scroll cue (desktop) */
  hero.insertAdjacentHTML('beforeend','<a class="cue" href="#portfolio" aria-label="Scroll to portfolio"><i></i>Scroll</a>');

  /* ---------- PWA: offline + service worker ---------- */
  addEventListener('offline',function(){ toast('You’re offline. Browsing still works.'); });
  addEventListener('online',function(){ toast('Back online'); });
  if('serviceWorker' in navigator&&/^https?:$/.test(location.protocol)) addEventListener('load',function(){ navigator.serviceWorker.register('sw.js').catch(function(){}); });

  loadEvents();
})();


/* ---------- Mechanical lens cursor (desktop / fine pointers only) ---------- */
(function(){
  if(!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var NS = 'http://www.w3.org/2000/svg';
  var R = 26, C = 50;                      // aperture apothem / centre
  var PIVOT_Y = C + R * Math.tan(Math.PI / 6);   // blade pivot = hexagon corner
  var SIZE = 44, HALF = SIZE / 2;          // cursor size (px)
  var MAX_CLOSE = 74;                      // degrees blades rotate when fully closed
  var HOVER_CLOSE = 22;                    // slightly stopped-down over links/buttons

  /* build the lens */
  var el = document.createElement('div');
  el.id = 'lens'; el.setAttribute('aria-hidden', 'true');
  var blades = '';
  for(var k = 0; k < 6; k++){
    blades += '<g class="bl" data-k="' + k + '"><path d="M' + (C+R) + ' ' + PIVOT_Y.toFixed(2) +
      ' L' + (C+R) + ' ' + (PIVOT_Y-2*R*Math.tan(Math.PI/6)-1).toFixed(2) +
      ' L' + (C+R+4) + ' ' + (PIVOT_Y-2*R*Math.tan(Math.PI/6)-5).toFixed(2) +
      ' L100 ' + (PIVOT_Y-2*R*Math.tan(Math.PI/6)-5).toFixed(2) + ' L100 ' + PIVOT_Y.toFixed(2) + 'Z"/></g>';
  }
  var ticks = '';
  for(var t = 0; t < 36; t++){ ticks += '<line x1="50" y1="3.5" x2="50" y2="' + (t%3===0?8:6.2) + '" transform="rotate(' + (t*10) + ' 50 50)"/>'; }
  el.innerHTML =
    '<svg viewBox="0 0 100 100" width="' + SIZE + '" height="' + SIZE + '" overflow="visible">' +
      '<defs>' +
        '<linearGradient id="lens-metal" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e9dcc3"/><stop offset=".5" stop-color="#9c8660"/><stop offset="1" stop-color="#d8c3a0"/></linearGradient>' +
        '<linearGradient id="lens-blade" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3a3935"/><stop offset="1" stop-color="#17171a"/></linearGradient>' +
        '<clipPath id="lens-clip"><circle cx="50" cy="50" r="35"/></clipPath>' +
      '</defs>' +
      '<circle cx="50" cy="50" r="47" fill="rgba(13,13,14,.55)"/>' +
      '<g class="ring">' +
        '<circle cx="50" cy="50" r="46" fill="none" stroke="url(#lens-metal)" stroke-width="3.2"/>' +
        '<g stroke="#d8c3a0" stroke-width="1.4" stroke-linecap="round" opacity=".85">' + ticks + '</g>' +
        '<circle cx="50" cy="50" r="38" fill="none" stroke="#2a2823" stroke-width="3"/>' +
        '<circle cx="50" cy="50" r="36.5" fill="none" stroke="url(#lens-metal)" stroke-width="1.2"/>' +
      '</g>' +
      '<g clip-path="url(#lens-clip)" class="blades" fill="url(#lens-blade)" stroke="#d8c3a0" stroke-width=".9" stroke-linejoin="round">' + blades + '</g>' +
      '<circle cx="50" cy="50" r="1.6" fill="#d8c3a0" class="dot"/>' +
    '</svg>';

  var supportsPopover = typeof HTMLElement !== 'undefined' && 'popover' in HTMLElement.prototype;
  if(supportsPopover) el.setAttribute('popover', 'manual');
  document.body.appendChild(el);

  var bladeEls = el.querySelectorAll('.bl'), ringEl = el.querySelector('.ring'), svgEl = el.querySelector('svg');
  function promote(){            /* keep the lens above open dialogs (top layer) */
    if(!supportsPopover) return;
    try{ el.hidePopover(); el.showPopover(); }catch(e){}
  }
  promote();
  var mo = new MutationObserver(function(muts){
    for(var i = 0; i < muts.length; i++){
      var tg = muts[i].target;
      if(tg.tagName === 'DIALOG' && tg.hasAttribute('open')){ promote(); break; }
    }
  });
  mo.observe(document.body, { subtree:true, attributes:true, attributeFilter:['open'] });

  document.documentElement.classList.add('lens-on');

  /* state */
  var x = -100, y = -100, tx = x, ty = y;
  var alpha = 0, target = 0, base = 0;     // blade close angle (deg)
  var downAt = 0, releaseTimer = 0, pressed = false;
  var seen = false, onText = false, running = false, last = 0;

  function place(){ el.style.transform = 'translate3d(' + (tx - HALF) + 'px,' + (ty - HALF) + 'px,0)'; }
  function draw(){
    place();
    for(var i = 0; i < bladeEls.length; i++){
      bladeEls[i].setAttribute('transform',
        'rotate(' + (i * 60) + ' 50 50) rotate(' + (-alpha).toFixed(2) + ' ' + (C+R) + ' ' + PIVOT_Y.toFixed(2) + ')');
    }
    ringEl.setAttribute('transform', 'rotate(' + (alpha * 0.55).toFixed(2) + ' 50 50)');
    svgEl.style.transform = 'scale(' + (1 - alpha / MAX_CLOSE * 0.12).toFixed(3) + ')';
  }
  function frame(now){
    var dt = Math.min(48, now - (last || now)); last = now;
    var kBlade = reduce ? 1 : 1 - Math.pow(pressed ? 0.00001 : 0.0006, dt / 1000);   // snap shut fast, open smoothly
    x = tx; y = ty;                         // no follow lag: lens sits exactly on the pointer
    alpha += (target - alpha) * kBlade;
    draw();
    var moving = Math.abs(tx - x) > .05 || Math.abs(ty - y) > .05 || Math.abs(target - alpha) > .05;
    if(moving) requestAnimationFrame(frame); else { running = false; last = 0; }
  }
  function kick(){ if(!running){ running = true; requestAnimationFrame(frame); } }

  function setBase(e){
    var t = e && e.target && e.target.closest ? e.target : null;
    onText = !!(t && t.closest('input:not([type=checkbox]):not([type=radio]):not([type=button]):not([type=submit]):not([readonly]):not([type=range]), textarea, [contenteditable=""], [contenteditable="true"]'));
    el.classList.toggle('hide', onText || !seen);
    base = (t && t.closest('a, button, select, label, summary, [role=button], .pkg-opt, .pkg-card, .tile, .chip, .adm-row, .drop, input[readonly], input[type=checkbox], input[type=radio]')) ? HOVER_CLOSE : 0;
    if(!pressed) target = base;
  }

  addEventListener('pointermove', function(e){
    if(e.pointerType && e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
    if(!seen){ seen = true; x = e.clientX; y = e.clientY; }
    tx = e.clientX; ty = e.clientY; place();
    setBase(e); kick();
  }, { passive:true, capture:true });

  addEventListener('pointerdown', function(e){
    if(e.pointerType && e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
    tx = e.clientX; ty = e.clientY; place();
    if(!seen){ seen = true; x = tx; y = ty; }
    setBase(e);
    pressed = true; downAt = performance.now(); clearTimeout(releaseTimer);
    target = MAX_CLOSE;                    // shutter closes
    el.classList.add('press'); kick();
  }, { capture:true });

  function release(){
    if(!pressed) return;
    var wait = Math.max(0, 130 - (performance.now() - downAt));   // let quick taps fully close first
    clearTimeout(releaseTimer);
    releaseTimer = setTimeout(function(){
      pressed = false; target = base; el.classList.remove('press'); kick();
    }, wait);
  }
  addEventListener('pointerup', release, { capture:true });
  addEventListener('pointercancel', release, { capture:true });
  addEventListener('blur', release);

  document.documentElement.addEventListener('mouseleave', function(){ el.classList.add('hide'); });
  document.documentElement.addEventListener('mouseenter', function(){ if(seen && !onText) el.classList.remove('hide'); });

  el.classList.add('hide'); draw();
})();


/* ---------- Reviews panel (Facebook) ---------- */
(function(){
  var sec = document.getElementById('reviews');
  var data = (window.REVIEWS || []).filter(function(r){ return r && r.name && r.text; });
  if(!sec || !data.length) return;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var track = document.getElementById('rev-track'), ctl = document.getElementById('rev-ctl');
  var prev = document.getElementById('rev-prev'), next = document.getElementById('rev-next');
  var bar = document.getElementById('rev-bar'), nEl = document.getElementById('rev-n');
  if(window.REVIEWS_URL) document.getElementById('rev-link').href = window.REVIEWS_URL;

  var THUMB = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 10v10H3.5V10H7zm0 0l3.6-7.2A2.4 2.4 0 0 1 13 5.2V9h5.4a2 2 0 0 1 2 2.3l-1.1 7a2 2 0 0 1-2 1.7H7"/></svg>';
  function el(tag, cls, text){ var n = document.createElement(tag); if(cls) n.className = cls; if(text != null) n.textContent = text; return n; }
  function hue(str){ var h = 0; for(var i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) % 360; return h; }

  /* summary */
  var recs = data.filter(function(r){ return r.rec !== false; }).length;
  var pct = Math.round(recs / data.length * 100);
  document.getElementById('rev-count').textContent = data.length + (data.length === 1 ? ' review' : ' reviews') + ' on Facebook';

  /* cards */
  data.forEach(function(r){
    var card = el('article', 'rev-card');
    var head = el('div', 'rev-head');
    var av = el('div', 'rev-av', r.name.trim().charAt(0).toUpperCase());
    var h = hue(r.name);
    av.style.background = 'linear-gradient(135deg,hsl(' + h + ' 34% 40%),hsl(' + ((h + 40) % 360) + ' 30% 22%))';
    var who = el('div', 'rev-who'); who.appendChild(el('b', '', r.name));
    if(r.date) who.appendChild(el('small', '', r.date));
    head.appendChild(av); head.appendChild(who);
    var txt = el('p', 'rev-text', r.text.trim());
    var badge = el('span', 'rev-badge' + (r.rec === false ? ' no' : ''));
    badge.innerHTML = THUMB; badge.appendChild(document.createTextNode(r.rec === false ? 'Doesn\u2019t recommend' : 'Recommends'));
    card.appendChild(head); card.appendChild(txt);
    card._txt = txt; card._badge = badge;
    track.appendChild(card);
  });
  var cards = [].slice.call(track.children);
  cards.forEach(function(c){ c.appendChild(c._badge); });

  /* "Read more" only where the text is actually clamped */
  function addMore(){
    cards.forEach(function(c){
      if(c._more || c.classList.contains('open')) return;
      var t = c._txt;
      if(t.scrollHeight > t.clientHeight + 2){
        var b = el('button', 'rev-more', 'Read more'); b.type = 'button';
        b.addEventListener('click', function(){ var o = c.classList.toggle('open'); b.textContent = o ? 'Show less' : 'Read more'; update(); });
        c.insertBefore(b, c._badge); c._more = b;
      }
    });
  }

  /* count-up + ring */
  var ringDone = false;
  function runRing(){
    if(ringDone) return; ringDone = true;
    var fg = document.getElementById('rev-fg'), out = document.getElementById('rev-pct');
    fg.style.strokeDashoffset = (326.73 * (1 - pct / 100)).toFixed(2);
    if(reduce){ out.textContent = pct + '%'; return; }
    var t0 = performance.now(), D = 1500;
    (function tick(now){ var k = Math.min(1, (now - t0) / D), e = 1 - Math.pow(1 - k, 3);
      out.textContent = Math.round(pct * e) + '%'; if(k < 1) requestAnimationFrame(tick); })(t0);
  }

  /* staggered reveal as cards enter view */
  function reveal(c, i){
    c.style.setProperty('--d', (reduce ? 0 : i * 110) + 'ms');
    c.classList.add('on');
    setTimeout(function(){ c.classList.add('done'); }, reduce ? 0 : i * 110 + 850);
  }
  if('IntersectionObserver' in window){
    var cio = new IntersectionObserver(function(es){
      var i = 0;
      es.forEach(function(en){ if(en.isIntersecting){ reveal(en.target, i++); cio.unobserve(en.target); } });
    }, { threshold: .25 });
    cards.forEach(function(c){ cio.observe(c); });
    var rio = new IntersectionObserver(function(es){ es.forEach(function(en){ if(en.isIntersecting){ runRing(); rio.disconnect(); } }); }, { threshold: .3 });
    rio.observe(document.querySelector('.rev-sum'));
  } else { cards.forEach(function(c, i){ reveal(c, 0); }); runRing(); }

  /* carousel controls */
  function step(){ return cards[0].getBoundingClientRect().width + 14; }
  function go(dir){ track.scrollBy({ left: dir * step(), behavior: reduce ? 'auto' : 'smooth' }); }
  prev.addEventListener('click', function(){ go(-1); pause(9000); });
  next.addEventListener('click', function(){ go(1); pause(9000); });

  var raf = 0;
  function update(){
    var max = track.scrollWidth - track.clientWidth;
    ctl.classList.toggle('solo', max <= 4);
    var ratio = max > 4 ? (track.scrollLeft + track.clientWidth) / track.scrollWidth : 1;
    bar.style.setProperty('--rp', ratio.toFixed(3));
    var n = max > 4 ? Math.min(cards.length, Math.round(track.scrollLeft / step()) + 1) : cards.length;
    nEl.textContent = n + ' / ' + cards.length;
    prev.disabled = track.scrollLeft <= 4; next.disabled = track.scrollLeft >= max - 4;
  }
  track.addEventListener('scroll', function(){ if(!raf) raf = requestAnimationFrame(function(){ raf = 0; update(); }); }, { passive:true });
  addEventListener('resize', function(){ addMore(); update(); });

  /* gentle autoplay: only while visible and not being used */
  var hold = 0, inView = false;
  function pause(ms){ hold = Date.now() + ms; }
  ['mouseenter', 'focusin', 'touchstart', 'pointerdown'].forEach(function(ev){ track.addEventListener(ev, function(){ pause(12000); }, { passive:true }); });
  if('IntersectionObserver' in window) new IntersectionObserver(function(es){ inView = es[0].isIntersecting; }, { threshold: .4 }).observe(track);
  if(!reduce) setInterval(function(){
    if(!inView || document.hidden || Date.now() < hold || track.matches(':hover')) return;
    var max = track.scrollWidth - track.clientWidth;
    if(max <= 4) return;
    if(track.scrollLeft >= max - 4) track.scrollTo({ left: 0, behavior: 'smooth' }); else go(1);
  }, 5200);

  sec.hidden = false;
  addMore(); update();
  if(document.fonts && document.fonts.ready) document.fonts.ready.then(function(){ addMore(); update(); });
})();
