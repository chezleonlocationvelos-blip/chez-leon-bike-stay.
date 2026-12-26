export function SiteFooter() {
  return (
    <footer className="mt-4 rounded-xl2 bg-forest p-6 text-white">
            <div className="grid gap-6 md:grid-cols-3">
              <div>
                <p className="font-display text-4xl font-bold">Chez Léon</p>
                <p className="mt-1 text-sm">Location de vélos à Savonnières, sur la Loire à Vélo.</p>
                <p className="mt-3 text-sm"><span aria-hidden="true">★★★★★</span> 5,0 · <a className="underline" href="https://www.google.com/maps/search/Chez+L%C3%A9on+location+v%C3%A9los+Savonni%C3%A8res" target="_blank" rel="noopener noreferrer">60 avis Google</a></p>
                <p className="mt-2 inline-block rounded-pill border border-white/60 px-3 py-1 text-sm">Accueil Vélo</p>
              </div>
              <div className="text-sm">
                <p className="font-bold">Nous contacter</p>
                <p className="mt-1"><a className="underline" href="mailto:chezleonlocationvelos@gmail.com">chezleonlocationvelos@gmail.com</a></p>
                <p><a className="underline" href="tel:+33644807189">06 44 80 71 89</a></p>
                <p className="mt-2">Suivez-nous :</p>
                <p><a className="underline" href="https://www.instagram.com/chezleon_locationvelos" target="_blank" rel="noopener noreferrer">Instagram</a>{" · "}<a className="underline" href="https://www.tiktok.com/@chezleon_off" target="_blank" rel="noopener noreferrer">TikTok</a></p>
              </div>
              <ul className="flex flex-col gap-1 text-sm">
                <li><a className="underline" href="/conditions">Conditions de location</a></li>
                <li><a className="underline" href="/confidentialite">Confidentialité</a></li>
                <li><a className="underline" href="/mentions-legales">Mentions légales</a></li>
                <li><a className="underline" href="/login">Espace hébergeur et administration</a></li>
                <li><a className="underline" href="/hebergeurs">Pour les hébergeurs</a></li>
                <li><a className="underline" href="/demo">Démonstration</a></li>
              </ul>
            </div>
            <p className="mt-6 text-xs text-white/80">© 2026 Chez Léon</p>
          </footer>
  );
}
