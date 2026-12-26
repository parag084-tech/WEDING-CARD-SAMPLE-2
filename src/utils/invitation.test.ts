import test from 'node:test';
import assert from 'node:assert/strict';
import { createDefaultState } from './defaults';
import { generateCleanExportHtml } from './exportHtml';
import {
  buildIcsContent,
  buildMapsSearchUrl,
  buildRsvpMessage,
  buildWhatsAppRsvpUrl,
  computeCountdown,
  sanitizePhoneDigits,
  wrapSceneIndex,
} from './invitation';
import {
  extractTrackLabelFromUrl,
  formatAudioSize,
  isValidAudioUrl,
} from './slideAudioStore';

test('wrapSceneIndex wraps forward, backward, and guards empty total', () => {
  assert.equal(wrapSceneIndex(0, 5), 0);
  assert.equal(wrapSceneIndex(5, 5), 0);
  assert.equal(wrapSceneIndex(7, 5), 2);
  assert.equal(wrapSceneIndex(-1, 5), 4);
  assert.equal(wrapSceneIndex(-6, 5), 4);
  assert.equal(wrapSceneIndex(3, 0), 0);
});

test('computeCountdown formats future dates with zero-padding', () => {
  const now = Date.parse('2027-02-12T08:40:50+05:30');
  const result = computeCountdown('2027-02-14T10:45:00+05:30', now);
  assert.equal(result.isInvalid, false);
  assert.equal(result.isComplete, false);
  assert.equal(result.days, '02');
  assert.equal(result.hours, '02');
  assert.equal(result.minutes, '04');
  assert.equal(result.seconds, '10');
});

test('computeCountdown clamps past dates to zero and marks invalid ISO', () => {
  const past = computeCountdown('2020-01-01T00:00:00Z', Date.parse('2027-01-01T00:00:00Z'));
  assert.equal(past.isComplete, true);
  assert.equal(past.isInvalid, false);
  assert.equal(past.days, '00');
  assert.equal(past.seconds, '00');

  const invalid = computeCountdown('not-a-date');
  assert.equal(invalid.isInvalid, true);
  assert.equal(invalid.days, '--');
});

test('sanitizePhoneDigits strips non-digit characters', () => {
  assert.equal(sanitizePhoneDigits('+91 98000-00001'), '919800000001');
  assert.equal(sanitizePhoneDigits('(02836) 220-123'), '02836220123');
});

test('buildMapsSearchUrl properly encodes Gujarati venue names', () => {
  const url = buildMapsSearchUrl(' હેરિટેજ કોર્ટયાર્ડ લૉન, ગાંધીધામ ');
  assert.ok(url.startsWith('https://www.google.com/maps/search/?api=1&query='));
  assert.ok(url.includes(encodeURIComponent('હેરિટેજ કોર્ટયાર્ડ લૉન, ગાંધીધામ')));
});

test('buildRsvpMessage and buildWhatsAppRsvpUrl include guest and couple details', () => {
  const state = createDefaultState();
  const msg = buildRsvpMessage(state.config, {
    name: 'અજયભાઈ પટેલ',
    attendance: 'સહર્ષ પધારીશું (Yes, Attending)',
    guests: '4',
  });
  assert.ok(msg.includes('પટેલ પરિવાર'));
  assert.ok(msg.includes('ચિ. આરવ'));
  assert.ok(msg.includes('અજયભાઈ પટેલ'));
  assert.ok(msg.includes('4'));

  const wa = buildWhatsAppRsvpUrl(
    { ...state.config, whatsapp: '+91 99887-76655' },
    { name: '', attendance: 'હાર્દિક શુભેચ્છાઓ', guests: '' },
  );
  assert.ok(wa.startsWith('https://wa.me/919988776655?text='));
  assert.ok(wa.includes(encodeURIComponent('મહેમાન')));
  assert.ok(wa.includes(encodeURIComponent('2')));
});

test('buildIcsContent emits RFC 5545 CRLF calendar event', () => {
  const state = createDefaultState();
  const ics = buildIcsContent(state.config);
  assert.ok(ics.includes('\r\n'));
  assert.ok(ics.includes('BEGIN:VCALENDAR'));
  assert.ok(ics.includes('DTSTART:20270214T051500Z'));
  assert.ok(ics.includes('DTEND:20270214T081500Z'));
  assert.ok(ics.includes('END:VCALENDAR'));
});

test('generateCleanExportHtml strips Studio UI and safely escapes script injection', () => {
  const state = createDefaultState();
  state.config.groomName = 'ચિ. દેવ';
  state.config.welcomeLine = 'Welcome </script><script>alert(1)</script>';
  state.showWatermark = false;

  const html = generateCleanExportHtml(state);
  assert.ok(html.startsWith('<!DOCTYPE html>'));
  assert.ok(!html.includes('id="studioDrawer"'));
  assert.ok(!html.includes('id="btnStudio"'));
  assert.ok(html.includes('ચિ. દેવ'));
  assert.ok(!html.includes('</script><script>alert(1)</script>'));
  assert.ok(html.includes('<\\/script>'));
  assert.ok(html.includes('"showWatermark":false'));
});

test('slideAudioStore validates URLs, extracts labels, and formats sizes', () => {
  assert.equal(isValidAudioUrl('https://example.com/audio/shehnai.mp3'), true);
  assert.equal(isValidAudioUrl('http://cdn.example.org/song.wav'), true);
  assert.equal(isValidAudioUrl('javascript:alert(1)'), false);
  assert.equal(isValidAudioUrl('not a url'), false);
  assert.equal(isValidAudioUrl(''), false);

  assert.equal(
    extractTrackLabelFromUrl('https://example.com/music/Royal%20Shehnai.mp3'),
    'Royal Shehnai.mp3',
  );
  assert.equal(extractTrackLabelFromUrl('https://example.com/'), 'example.com');

  assert.equal(formatAudioSize(0), '');
  assert.equal(formatAudioSize(2048), '2 KB');
  assert.equal(formatAudioSize(3 * 1024 * 1024), '3.0 MB');
});

