# Přechod na React Native a SQLite — co by to obnášelo

Rozbor k architektuře z balíčku Trasplik. Píšu ho ze stavu, v jakém appka je
dnes: jeden soubor `index.html` (288 kB) ve WebView, data v `localStorage`,
APK se staví na GitHubu a aktualizuje se z repozitáře `koza_update`.

## Co by se získalo

**Data, která unesou víc.** Dnes je celá zahrada jeden JSON v `localStorage`.
Při každé změně se přepíše celý. S jednou zahradou a třiceti záhony to stačí,
ale `localStorage` má v praxi strop kolem 5 MB a fotky se do něj ukládají jako
base64 — tedy o třetinu větší než originál. Pět fotek z mobilu a je plno.
SQLite tenhle strop nemá a umí psát jen to, co se změnilo.

**Dotazy místo procházení.** Deník dnes při každém vykreslení projde všechny
záhony a všechna pole událostí. Při třech záhonech je to nic, při třiceti
záhonech a pěti sezónách to začne být znát. V SQLite je to jeden `SELECT`
s indexem na datum.

**Připomínky, když appka neběží.** Tohle je ta hlavní věc, kterou WebView
neumí vůbec. Dnes se mrazová výstraha ukáže, jen když appku otevřeš. Nativní
appka umí naplánovat lokální notifikaci na večer před mrazem.

**Fotoaparát a sdílení** jak se na mobilu čeká, ne přes `<input type=file>`.

**Obchody.** APK mimo Google Play se instaluje přes „neznámé zdroje" a pokaždé
ručně. React Native appka se dá do Play i App Store poslat normálně.

## Co by se ztratilo nebo zkomplikovalo

**Aktualizace z GitHubu by skončily.** Tohle je ta nejbolestivější položka.
Dneska stáhneš nový `index.html` a appka se po restartu pustí z něj. V React
Native tohle jde jen přes Expo Updates a jen pro JavaScript — jakmile sáhneš
na nativní část, musí se znovu sestavit a nainstalovat celé APK. A v App Store
se stahovaný kód řeší s Applem zvlášť.

**iOS znamená Mac.** Android se staví v GitHub Actions zadarmo. iOS build
potřebuje macOS runner a vývojářský účet za 99 USD ročně.

**Přepsat se musí všechno.** V appce je dnes zhruba 5 000 řádků: katalog
50 plodin i s pěstitelskými daty, pravidla pro odvozené úkoly, hlídač počasí,
wiki rad, osivo, kalendář. Logika se dá přenést skoro beze změn, ale každá
obrazovka se musí napsat znovu v React Native — `<div>` a CSS tam nejsou.

**Hotová appka přestane fungovat na webu.** Teď si ji otevřeš v prohlížeči
na čemkoli. React Native buildy jsou jen pro telefon.

## Jak dlouho

Odhad podle toho, co je v appce dnes:

| Etapa | Co |
|---|---|
| Základ | Expo projekt, SQLite schéma podle datového modelu, převod stávající zálohy do nové databáze |
| Obrazovky | Dnes, Zahrada, Plán, Deník, detail místa, katalog, nastavení |
| Logika | Přenos pravidel, hlídače počasí, kalendáře a osiva |
| Nativní | Notifikace, fotoaparát, zálohy do souborů |
| Vydání | Podpisy, Play Console, testování na skutečných telefonech |

Každá z těch etap je řádově dny až týden soustředěné práce, ne odpoledne.

## Co bych udělal místo toho, kdyby šlo hlavně o ty notifikace

Ta architektura řeší skutečné problémy, ale většina z nich teď nepálí. Kdyby
hlavním důvodem byly připomínky na mráz, dá se to vyřešit mnohem levněji:
přidat do stávajícího APK nativní `AlarmManager` a `NotificationManager`
a nechat JavaScript přes most hlásit, kdy má alarm zazvonit. Nativní část
appky už máme — most `KozaNative` tam je kvůli katastru a aktualizacím.
Je to pár desítek řádků v `MainActivity.java` proti přepsání celé appky.

Totéž u úložiště: než přepisovat appku kvůli `localStorage`, dá se fotkám
dát vlastní soubory v interním úložišti (zase přes most, který už existuje)
a v JSONu nechat jen cesty. Strop zmizí a zbytek appky se nehne.

**Shrnuto:** přepsat do React Native dává smysl tehdy, až budeš appku chtít
do obchodů, na iPhone, nebo ji dát z ruky dalším lidem. Dokud je to tvoje
appka na tvém Androidu, získáš z té architektury nejvíc tím, že si z ní
vezmeš datový model a pravidla plánování — a ty se dají zavést i tady.
