const languagePicker = document.getElementById('language');
const languageKey = 'bowl-language';
const supportedLanguage = (value) => value === 'el' || value === 'en';
function storedLanguage() {
  try {
    const value = localStorage.getItem(languageKey);
    if (supportedLanguage(value)) return value;
  } catch {}
  return 'en';
}
languagePicker.value = storedLanguage();
const greek = {
  'Main menu':'Κεντρικό μενού','New Game':'Νέο παιχνίδι','Load Game':'Φόρτωση παιχνιδιού',
  'Play Online':'Διαδικτυακό παιχνίδι','Statistics':'Στατιστικά','Instructions':'Οδηγίες','Settings':'Ρυθμίσεις',
  'Back to Menu':'Επιστροφή στο μενού','Back to Game':'Επιστροφή στο παιχνίδι',
  'Completed games:':'Ολοκληρωμένα παιχνίδια:', 'Highest individual score:':'Καλύτερο ατομικό σκορ:',
  'Strikes:':'Στράικ:', 'Spares:':'Σπέαρ:', 'Scoring':'Βαθμολογία',
  'Language':'Γλώσσα','Sound Off':'Ήχος κλειστός','Sound On':'Ήχος ανοιχτός','Donate':'Δωρεά',
  'Credits':'Συντελεστές','Created by':'Δημιουργός', 'Inspired by Paul Peraino’s BOWL in':'Με έμπνευση από το BOWL του Paul Peraino στο βιβλίο',
  'Players':'Παίκτες','1 vs CPU':'1 εναντίον CPU','Start game':'Έναρξη','New game':'Νέο παιχνίδι',
  'Bowling lane':'Διάδρομος μπόουλινγκ','Ready to bowl?':'Έτοιμοι για παιχνίδι;', 'Ten pins standing':'Δέκα όρθιες κορίνες',
  'Choose how many players are bowling.':'Επίλεξε αριθμό παικτών.', 'ROLL':'ΡΙΨΗ',
  'Scorecard':'Βαθμολογία','Player':'Παίκτης','Frame':'Γύρος','Ball':'Ρίψη',
  'Start a new game and clear the current scorecard?':'Να ξεκινήσει νέο παιχνίδι και να διαγραφεί η τρέχουσα βαθμολογία;',
  'Press ROLL to bowl.':'Πάτησε ΡΙΨΗ για να ρίξεις την μπάλα.', 'Game over':'Τέλος παιχνιδιού',
  'Final score':'Τελικό σκορ',' wins':' κερδίζει','Tie · ':'Ισοπαλία · ',
  'Browser storage is unavailable.':'Δεν είναι δυνατή η αποθήκευση σε αυτό το πρόγραμμα περιήγησης.',
  'No game saved yet.':'Δεν υπάρχει αποθηκευμένο παιχνίδι.', 'Game resumed.':'Το παιχνίδι συνεχίζεται.',
  'Could not load the saved game.':'Η φόρτωση του παιχνιδιού απέτυχε.',
  'Create Room':'Δημιουργία δωματίου','Room code':'Κωδικός δωματίου','Join Room':'Είσοδος στο δωμάτιο',
  'Invite link':'Σύνδεσμος πρόσκλησης','Copy Link':'Αντιγραφή συνδέσμου','Start Game':'Έναρξη παιχνιδιού',
  ' · You are P':' · Παίζεις ως P','/4 players':'/4 παίκτες','Your turn':'Σειρά σου',' to roll':' έχει σειρά',
  ' tie':' ισοβαθμούν','Waiting for players.':'Αναμονή για παίκτες…',
  'Enter the 12-character room code.':'Πληκτρολόγησε τον κωδικό δωματίου με τους 12 χαρακτήρες.',
  'Invite link copied.':'Ο σύνδεσμος πρόσκλησης αντιγράφηκε.',
  'Select and copy the invite link.':'Επίλεξε και αντέγραψε τον σύνδεσμο πρόσκλησης.',
  'Open BOWL directly to play online.':'Άνοιξε το BOWL απευθείας για να παίξεις στο διαδίκτυο.',
  'Room not found.':'Το δωμάτιο δεν βρέθηκε.', 'Room not found or expired.':'Το δωμάτιο δεν βρέθηκε ή έχει λήξει.',
  'Join this room first.':'Μπες πρώτα στο δωμάτιο.', 'Unsupported request.':'Το αίτημα δεν υποστηρίζεται.',
  'This room is full or already playing.':'Το δωμάτιο είναι γεμάτο ή το παιχνίδι έχει ήδη ξεκινήσει.',
  'Only the host can start with 2–4 players.':'Μόνο ο δημιουργός του δωματίου μπορεί να ξεκινήσει το παιχνίδι με 2–4 παίκτες.',
  'Wait for your turn or try again.':'Περίμενε τη σειρά σου ή δοκίμασε ξανά.',
  'Room changed. Try again.':'Το δωμάτιο άλλαξε. Δοκίμασε ξανά.',
  'Online service unavailable.':'Η διαδικτυακή υπηρεσία δεν είναι διαθέσιμη.'
};
function t(key) { return languagePicker.value === 'el' ? greek[key] ?? key : key; }
function localizedResult(value) {
  if (languagePicker.value !== 'el') return value;
  return t(value).replace(', frame ', ', γύρος ').replace('STRIKE!', 'ΣΤΡΑΪΚ!')
    .replace('GUTTER!', 'ΑΣΤΟΧΙΑ!').replace('SPARE!', 'ΣΠΕΑΡ!')
    .replace(/(\d+) down\./, (_, n) => n === '1' ? 'Έπεσε 1 κορίνα.' : 'Έπεσαν ' + n + ' κορίνες.');
}
const helpEL = [
  'Επίλεξε 1 παίκτη για ατομικό παιχνίδι, 2–4 για παιχνίδι στην ίδια συσκευή ή <strong>1 εναντίον CPU</strong> για αγώνα με τον υπολογιστή. Πάτησε <strong>ΡΙΨΗ</strong> όταν έρθει η σειρά σου. Ο υπολογιστής παίζει αυτόματα.',
  'Δημιούργησε ένα δωμάτιο και στείλε τον σύνδεσμο πρόσκλησης στους φίλους σου. Για να μπεις σε υπάρχον δωμάτιο, βάλε τον κωδικό και πάτησε <strong>Είσοδος στο δωμάτιο</strong>. Ο δημιουργός ξεκινά το παιχνίδι όταν συνδεθούν 2–4 παίκτες.',
  'Κάθε παίκτης παίζει 10 γύρους. Αν ρίξεις και τις δέκα κορίνες με την πρώτη ρίψη, κάνεις <strong>στράικ (Χ)</strong> και παίρνεις 10 βαθμούς συν τις δύο επόμενες ρίψεις. Αν τις ρίξεις σε δύο προσπάθειες, κάνεις <strong>σπέαρ (/)</strong> και παίρνεις 10 βαθμούς συν την επόμενη ρίψη. Στον δέκατο γύρο κερδίζεις δύο επιπλέον ρίψεις για στράικ ή μία για σπέαρ.',
  'Τα τοπικά παιχνίδια, ακόμη και με αντίπαλο τη CPU, αποθηκεύονται μετά από κάθε ρίψη. Πάτησε <strong>Φόρτωση παιχνιδιού</strong> στην ίδια συσκευή και στο ίδιο πρόγραμμα περιήγησης. Για να επιστρέψεις σε διαδικτυακό δωμάτιο, άνοιξε ξανά την πρόσκληση και μπες στο δωμάτιο.'
];
const bindings = [];
for (const el of document.querySelectorAll('nav, button, label, option[value="cpu"], h2,h3, p, a, [aria-label], #turn')) {
  if (el.matches('#instructions p')) continue;
  const aria = el.getAttribute('aria-label');
  if (aria) bindings.push(() => el.setAttribute('aria-label',t(aria)));
  for (const node of el.childNodes) {
    if (node.nodeType !== 3) continue;
    const original = node.data, key = original.trim();
    if (Object.hasOwn(greek,key)) bindings.push(() => node.data = original.replace(key,t(key)));
  }
}
document.querySelectorAll('#instructions p').forEach((el,i) => {
  const original = el.innerHTML;
  bindings.push(() => el.innerHTML = languagePicker.value === 'el' ? helpEL[i] : original);
});
function applyLanguage() {
  document.documentElement.lang = languagePicker.value;
  bindings.forEach(update => update());
}
// An explicit handoff from another origin wins over this origin's old preference.
// Keep the URL as a reload fallback if the browser rejects localStorage writes.
function setLanguage(value) {
  if (!supportedLanguage(value)) return;
  languagePicker.value = value;
  let saved = false;
  try {
    localStorage.setItem(languageKey, value);
    saved = true;
  } catch {}
  const url = new URL(location.href);
  if (saved) url.searchParams.delete('lang');
  else url.searchParams.set('lang', value);
  if (url.href !== location.href) {
    try { history.replaceState(history.state, '', url); } catch {}
  }
  applyLanguage();
}
const incomingLanguage = new URL(location.href).searchParams.get('lang');
if (supportedLanguage(incomingLanguage)) setLanguage(incomingLanguage);
else applyLanguage();
languagePicker.addEventListener('change', () => {
  setLanguage(languagePicker.value);
  soundLabel();
  showScreen('settings');
  startButton.textContent = t(players.length ? 'New game' : 'Start game');
  if (players.length) {
    drawPins();
    drawScores();
    if (frame < 10) drawTurn();
    else byId('turn').textContent = t('Game over');
    renderStatus();
  }
});
