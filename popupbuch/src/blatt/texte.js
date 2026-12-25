// Eigene Texte des Arbeitsblatts: Beispiellösungen, Stationen und Geräte, die nur als Aufbau vorkommen.
export const STATIONEN = [['M', 'Lesepfad', 'lesepfad'], ['1', 'Aufgabe 1', 'einstieg'], ['2', 'Aufgabe 2', 'einstieg'], ['3', 'Aufgabe 3', 'einstieg'], ['Q', 'Geräte-Quiz', 'quiz'], ['Z', 'Zeichnen', 'zeichnen'], ['D', 'Domino', 'domino']];
export const WOZU = {
  stativ: { name: 'Stativ', wozu: 'Die Platte steht fest, die Stange trägt alles. Muffen halten Klammer und Ring an der Stange.' },
  abdeckscheibe: { name: 'Abdeckscheibe', wozu: 'Die runde Glasscheibe deckt einen Standzylinder ab.' },
};
export const LOESUNG = {
  '1B': ['Schützen: Schutzbrille.', 'Messen: Messzylinder. Auch Thermometer, Pipette, Bürette oder Kolbenprober sind richtig.', 'Erhitzen: Gasbrenner. Dreifuß und Mineralfasernetz gehören oft dazu.'],
  '1C': ['Die Skala am Becherglas hat nur wenige Striche. Sie zeigt die Menge nur ungefähr an.', 'Das Becherglas ist breit. Steht die Flüssigkeit nur ein wenig höher, sind das schon viele Milliliter mehr.', 'Ein Messzylinder ist schmal und hat feine Striche. Damit misst du genauer.'],
  '2B': ['Reagenzglas: Darin mischt, beobachtet oder erhitzt man kleine Stoffmengen.', 'Messzylinder: Damit misst man das Volumen einer Flüssigkeit.', 'Trichter: Er hilft beim Umfüllen in enge Öffnungen. Mit Filterpapier trennt er einen Feststoff von einer Flüssigkeit.', 'Spatel: Damit entnimmt man kleine Mengen eines Feststoffs.'],
  '2C': ['Aufbewahren: Becherglas. Messen: Messzylinder. Erhitzen: Gasbrenner. Trennen: Trichter mit Filterpapier. Schützen: Schutzbrille.', 'Begründung: Der Trichter gehört zum Trennen. Das Filterpapier hält den Feststoff zurück, die Flüssigkeit läuft durch.'],
  '3B': ['Abmessen: Messzylinder.', 'Pulver: Spatel.', 'Umfüllen: Trichter.'],
  '3C': ['1. Schutzbrille aufsetzen.', '2. Wasser mit dem Messzylinder abmessen und in ein Becherglas geben.', '3. Mit dem Spatel wenig Salz dazugeben und umrühren, bis es sich gelöst hat.', '4. Das Becherglas auf Dreifuß und Mineralfasernetz stellen und mit dem Gasbrenner vorsichtig erhitzen.', '5. Den Brenner ausschalten. Das Becherglas auf dem Netz stehen lassen, bis es abgekühlt ist. Heißes Glas sieht genauso aus wie kaltes.'],
};

// Lesepfad als einfacher Text (Voreinstellung): kurze Sätze, ein Gedanke pro Satz, Beispiele aus dem Alltag.
// Der Expertentext steht in aufgaben.json und stammt wörtlich aus der Lernapp.
// text: Zeichenkette = Absatz, Liste = Aufzählung; merke: Merksatz; rereadSeconds: Lesezeit nach einer falschen Antwort
export const EINFACH = [
  { kapitel: '1 · Stoffe', titel: 'Woraus besteht ein Laborgerät?', bilder: [{ id: 'gruppe', alt: 'Laborgeräte aus Holz, Metall, Glas, Kunststoff und Porzellan', unter: 'Viele Geräte aus vielen Stoffen' }],
    text: ['In der Chemie geht es um <strong>Stoffe</strong>. Damit ist nicht der Stoff für Kleidung gemeint. Wasser, Salz, Glas und Eisen sind Stoffe. Jeder Gegenstand besteht aus Stoffen.', 'Ein Beispiel: Das Becherglas ist der Gegenstand. Glas ist der Stoff.', 'Jeder Stoff hat <strong>Eigenschaften</strong>. Glas ist zum Beispiel durchsichtig. Gummi ist biegsam. Die Eigenschaften müssen zur Aufgabe passen:', ['Ein Gefäß zum Erhitzen muss Hitze aushalten.', 'Ein Stativ muss fest stehen.', 'Eine Schutzbrille darf nicht leicht zerbrechen.']],
    merke: 'Kein Stoff ist für alles der beste. Jedes Gerät braucht einen Stoff, der zu seiner Aufgabe passt.',
    question: 'Warum sind nicht alle Laborgeräte aus dem gleichen Stoff?', correct: 'Weil der Stoff zur Aufgabe passen muss.', options: ['Weil der Stoff zur Aufgabe passen muss.', 'Weil Glas für alles am besten ist.', 'Weil alle Geräte verschieden aussehen sollen.'], rereadSeconds: 40 },
  { kapitel: '2 · Glas', titel: 'Durch Glas kannst du hindurchsehen',
    text: ['Viele Laborgeräte sind aus Glas. Beispiele sind Reagenzgläser, Bechergläser und Messzylinder.', 'Glas ist <strong>durchsichtig</strong>. So siehst du, was im Gefäß passiert. Löst sich ein Stoff auf? Ändert sich die Farbe? Steigen Gasblasen auf?', 'Glas ist hart, aber es zerbricht leicht. Das nennt man <strong>spröde</strong>. Wird Glas zu schnell heiß, kann es springen.', ['Prüfe Glas vor dem Versuch auf Risse.', 'Nicht jedes Glas darf heiß werden. Ein Messzylinder ist nur zum Messen da.']],
    merke: 'Heißes Glas sieht genauso aus wie kaltes Glas. Sei also immer vorsichtig.',
    question: 'Warum ist Glas gut, wenn du etwas beobachten willst?', correct: 'Weil Glas durchsichtig ist.', options: ['Weil Glas durchsichtig ist.', 'Weil Glas nie zerbricht.', 'Weil jedes Glas heiß werden darf.'], rereadSeconds: 40 },
  { kapitel: '3 · Porzellan', titel: 'Porzellan hält große Hitze aus',
    text: ['Porzellan kennst du von Tassen und Tellern. Auch im Labor gibt es Geräte aus Porzellan. Es ist hart und hält <strong>sehr große Hitze</strong> aus.', ['<strong>Porzellantiegel:</strong> Darin erhitzt man feste Stoffe sehr stark.', '<strong>Abdampfschale:</strong> Darin erhitzt man zum Beispiel Salzwasser. Das Wasser verdampft. Das Salz bleibt zurück.', '<strong>Mörser mit Pistill:</strong> Damit zerkleinert man feste Stoffe.'], 'Durch Porzellan kannst du nicht hindurchsehen. Es zerbricht auch, wenn es herunterfällt.'],
    merke: 'Fass heißes Porzellan nur mit einer passenden Zange an.',
    question: 'Worin kann man einen festen Stoff sehr stark erhitzen?', correct: 'Im Porzellantiegel', options: ['Im Messzylinder', 'Im Porzellantiegel', 'In der Spritzflasche'], rereadSeconds: 40 },
  { kapitel: '4 · Metall', titel: 'Metall ist stabil',
    text: ['Viele Geräte sollen etwas halten oder tragen. Sie sind oft aus Metall. Denn Metall ist stabil und zerbricht nicht so leicht.', ['Die <strong>Stativstange</strong> trägt andere Teile.', 'Die <strong>Stativklammer</strong> hält Geräte fest.', 'Mit der <strong>Tiegelzange</strong> greift man heiße Tiegel.'], 'Metall <strong>leitet Wärme gut</strong>. Das kennst du von einem Metalllöffel im heißen Tee. Nach kurzer Zeit wird auch der Griff warm.'],
    merke: 'Metall kann auch dort heiß sein, wo keine Flamme ist. Pass in der Nähe vom Brenner gut auf.',
    question: 'Warum musst du bei Metall in der Nähe einer Flamme aufpassen?', correct: 'Weil Metall die Wärme gut leitet.', options: ['Weil Metall die Wärme gut leitet.', 'Weil Metall schnell durchsichtig wird.', 'Weil Metall sehr leicht zerbricht.'], rereadSeconds: 40 },
  { kapitel: '5 · Kunststoff und Gummi', titel: 'Leicht, biegsam und dicht',
    text: ['<strong>Kunststoff</strong> nennst du im Alltag vielleicht Plastik. Er ist leicht und zerbricht nicht so schnell wie Glas.', ['Die <strong>Spritzflasche</strong> kannst du zusammendrücken. Dann spritzt das Wasser heraus.', 'Die <strong>Schutzbrille</strong> ist leicht und durchsichtig.'], '<strong>Gummi</strong> kannst du biegen und drücken. Danach hat es wieder seine alte Form. Das nennt man <strong>elastisch</strong>. Deshalb verschließen Gummistopfen ein Gefäß dicht.'],
    merke: 'Kunststoff und Gummi vertragen oft keine große Hitze. Halte sie von der Flamme fern.',
    question: 'Warum sind viele Spritzflaschen aus Kunststoff?', correct: 'Weil man die Flasche zusammendrücken kann.', options: ['Weil man die Flasche zusammendrücken kann.', 'Weil Kunststoff jede Hitze aushält.', 'Weil Kunststoff schwerer ist als Glas.'], rereadSeconds: 40 },
  { kapitel: '6 · Alle zusammen', titel: 'Geräte arbeiten im Team',
    text: ['Für einen Versuch brauchst du oft mehrere Geräte. Jedes hat eine Aufgabe:', ['Das <strong>Becherglas</strong> nimmt den Stoff auf.', 'Der <strong>Dreifuß</strong> aus Metall trägt das Netz und das Becherglas.', 'Das <strong>Mineralfasernetz</strong> verteilt die Wärme.', 'Der <strong>Gasbrenner</strong> macht die Flamme.'], 'Überlege vorher: Wird etwas heiß? Willst du etwas beobachten? Willst du etwas messen? Dann wählst du Geräte mit passenden Eigenschaften.'],
    merke: 'Benutze keine kaputten Geräte. Bist du unsicher? Dann frag deine Lehrkraft.',
    question: 'Wie wählst du die richtigen Geräte aus?', correct: 'Ich überlege: Welche Eigenschaften brauche ich?', options: ['Ich nehme das Gerät, das am schönsten ist.', 'Ich nehme immer das leichteste Gerät.', 'Ich überlege: Welche Eigenschaften brauche ich?'], rereadSeconds: 40 },
];
