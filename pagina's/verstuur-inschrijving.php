<?php
/**
 * Nacht van Zonnepit – verwerkt het inschrijfformulier.
 *
 * 1. Controleert de ingevulde gegevens.
 * 2. Stuurt een mail met de inschrijving naar de organisatie.
 * 3. Stuurt een bevestigingsmail naar het e-mailadres van de ploeg.
 * 4. Stuurt de bezoeker door naar de bedankpagina.
 *
 * Werkt enkel op een webserver met PHP (bv. je hosting of XAMPP) waarop mail() is ingesteld.
 */

declare(strict_types=1);

// ---------- Instellingen ----------
// Adres dat de inschrijvingen ontvangt.
const ONTVANGER = 'martijn.vanbrabant@leerling.viio.be';
// Afzender van de mails. Gebruik een adres op het domein van je hosting, anders belanden de mails vaak in spam.
const AFZENDER = 'no-reply@nachtvanzonnepit.be';
const AFZENDER_NAAM = 'Nacht van Zonnepit';
// Zet op false als de ploeg geen bevestigingsmail mag krijgen.
const BEVESTIGING_STUREN = true;

// ---------- Hulpfuncties ----------
function terug(string $pagina): void
{
    header('Location: ' . $pagina, true, 303);
    exit;
}

/** Eén regel tekst: geen regeleinden (voorkomt header-injectie) en beperkte lengte. */
function schoon(string $waarde, int $max): string
{
    $waarde = trim(preg_replace('/[\r\n\t]+/', ' ', $waarde) ?? '');
    return function_exists('mb_substr') ? mb_substr($waarde, 0, $max) : substr($waarde, 0, $max);
}

/** Onderwerp of naam veilig coderen voor een mailheader (UTF-8). */
function codeer(string $tekst): string
{
    return '=?UTF-8?B?' . base64_encode($tekst) . '?=';
}

function verstuur(string $aan, string $onderwerp, string $tekst, string $antwoordAan): bool
{
    $headers = [
        'From: ' . codeer(AFZENDER_NAAM) . ' <' . AFZENDER . '>',
        'Reply-To: ' . $antwoordAan,
        'MIME-Version: 1.0',
        'Content-Type: text/plain; charset=UTF-8',
        'Content-Transfer-Encoding: 8bit',
        'X-Mailer: PHP/' . PHP_VERSION,
    ];

    return mail($aan, codeer($onderwerp), $tekst, implode("\r\n", $headers), '-f' . AFZENDER);
}

// ---------- Verwerking ----------
if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    terug('inschrijven.html');
}

// Spamval: dit veld is onzichtbaar voor bezoekers, enkel bots vullen het in.
if (!empty($_POST['website'])) {
    terug('inschrijving-verstuurd.html');
}

$naam  = schoon((string) ($_POST['naam'] ?? ''), 100);
$email = schoon((string) ($_POST['email'] ?? ''), 254);
$leden = schoon((string) ($_POST['leden'] ?? ''), 1000);

if ($naam === '' || $leden === '' || filter_var($email, FILTER_VALIDATE_EMAIL) === false) {
    terug('inschrijven.html?fout=gegevens');
}

$tijdstip = date('d/m/Y H:i');

// Mail naar de organisatie
$tekstOrganisatie = <<<TEKST
Nieuwe inschrijving voor de Nacht van Zonnepit

Naam: {$naam}
E-mailadres: {$email}
Leden van de ploeg: {$leden}

Ingestuurd op {$tijdstip} via de website.
TEKST;

$verstuurd = verstuur(ONTVANGER, 'Nieuwe inschrijving: ' . $naam, $tekstOrganisatie, $email);

if (!$verstuurd) {
    terug('inschrijven.html?fout=mail');
}

// Bevestiging naar de ploeg
if (BEVESTIGING_STUREN) {
    $tekstPloeg = <<<TEKST
Dag {$naam},

Bedankt, jullie inschrijving voor de Nacht van Zonnepit is ontvangen.

Leden van de ploeg: {$leden}

Zaterdag 12 december 2026
Parochiezaal De Zonnehof, Kerkstraat 14, Zonnedorp
Deuren open om 18.00 uur

Wij delen op voorhand de tafels in. Heb je nog een vraag? Antwoord gewoon op deze mail.

Tot dan!
Feestcomité Nacht van Zonnepit vzw
TEKST;

    verstuur($email, 'Bevestiging van jullie inschrijving – Nacht van Zonnepit', $tekstPloeg, ONTVANGER);
}

terug('inschrijving-verstuurd.html');
