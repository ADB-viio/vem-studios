// Nacht van Zonnepit – gedeeld script

// ---------- Teller op de startpagina ----------
// Vul hier het opgehaalde bedrag en het moment van bijwerken in.
// Zolang de waarden leeg (null) zijn, blijven de plaatshouders uit het ontwerp staan.
const TELLER = {
    bedrag: null,      // bv. 12450
    bijgewerkt: null   // bv. "1 december 2026 om 20.00 uur"
};

const tellerBedrag = document.querySelector("[data-teller-bedrag]");
const tellerDatum = document.querySelector("[data-teller-datum]");

if (tellerBedrag && TELLER.bedrag !== null) {
    tellerBedrag.textContent = "€ " + TELLER.bedrag.toLocaleString("nl-BE");
}
if (tellerDatum && TELLER.bijgewerkt) {
    tellerDatum.textContent = TELLER.bijgewerkt;
}

// ---------- Mobiel menu ----------
const menuKnop = document.querySelector(".nav-toggle");
const menu = document.getElementById("hoofdmenu");

if (menuKnop && menu) {
    menuKnop.addEventListener("click", () => {
        const open = menu.classList.toggle("is-open");
        menuKnop.setAttribute("aria-expanded", String(open));
        menuKnop.textContent = open ? "Sluiten" : "Menu";
    });
}

// ---------- Inschrijfformulier ----------
const formulier = document.getElementById("inschrijfformulier");

if (formulier) {
    const toonFout = (veld, bericht) => {
        veld.setAttribute("aria-invalid", "true");
        const fout = document.createElement("p");
        fout.className = "formulier__fout";
        fout.id = veld.id + "-fout";
        fout.textContent = bericht;
        veld.setAttribute("aria-describedby", fout.id);
        veld.insertAdjacentElement("afterend", fout);
    };

    formulier.addEventListener("submit", (event) => {
        event.preventDefault();

        formulier.querySelectorAll(".formulier__fout").forEach((el) => el.remove());
        formulier.querySelectorAll("input").forEach((el) => {
            el.removeAttribute("aria-invalid");
            el.removeAttribute("aria-describedby");
        });

        const naam = formulier.elements.naam;
        const email = formulier.elements.email;
        const leden = formulier.elements.leden;
        let eersteFout = null;

        if (!naam.value.trim()) {
            toonFout(naam, "Vul je voornaam en familienaam in.");
            eersteFout = eersteFout || naam;
        }
        if (!email.value.trim()) {
            toonFout(email, "Vul je e-mailadres in.");
            eersteFout = eersteFout || email;
        } else if (!email.validity.valid) {
            toonFout(email, "Dit e-mailadres klopt niet. Controleer het even.");
            eersteFout = eersteFout || email;
        }
        if (!leden.value.trim()) {
            toonFout(leden, "Vul de namen van de leden van je ploeg in.");
            eersteFout = eersteFout || leden;
        }

        if (eersteFout) {
            eersteFout.focus();
            return;
        }

        // Het e-mailadres tonen op de bevestigingspagina
        try {
            sessionStorage.setItem("zonnepit-email", email.value.trim());
        } catch (e) {
            // sessionStorage niet beschikbaar: de bevestiging toont dan de algemene tekst
        }

        // Alles klopt: het formulier naar verstuur-inschrijving.php sturen, dat de mails verstuurt
        const knop = formulier.querySelector('button[type="submit"]');
        if (knop) {
            knop.disabled = true;
            knop.textContent = "Bezig met versturen…";
        }
        formulier.submit();
    });

    // Met de terugknop terugkomen: knop weer bruikbaar maken
    window.addEventListener("pageshow", (event) => {
        const knop = formulier.querySelector('button[type="submit"]');
        if (event.persisted && knop) {
            knop.disabled = false;
            knop.textContent = "Verstuur inschrijving";
        }
    });

    // Foutmelding tonen als het PHP-script terugstuurt met ?fout=...
    const fout = new URLSearchParams(window.location.search).get("fout");
    const melding = document.getElementById("formulier-melding");
    if (fout && melding) {
        melding.textContent = fout === "mail"
            ? "Het versturen is niet gelukt. Probeer het later opnieuw of mail ons op info@nachtvanzonnepit.be."
            : "Niet alle gegevens waren correct ingevuld. Controleer ze en probeer opnieuw.";
        melding.hidden = false;
    }
}

// ---------- Bevestigingspagina ----------
const ploegEmail = document.querySelector("[data-ploeg-email]");

if (ploegEmail) {
    let opgeslagen = null;
    try {
        opgeslagen = sessionStorage.getItem("zonnepit-email");
    } catch (e) {
        opgeslagen = null;
    }
    ploegEmail.textContent = opgeslagen || "het e-mailadres van je ploeg";
}
