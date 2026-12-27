/* Bouton « Copier la lettre » des guides */
document.querySelectorAll('[data-copier]').forEach((b) => {
  const texte = document.getElementById(b.dataset.copier);
  b.hidden = false;
  b.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(texte.textContent.trim());
      b.textContent = 'Lettre copiée';
    } catch (e) {
      getSelection().selectAllChildren(texte);
      b.textContent = 'Lettre sélectionnée : copiez-la';
    }
    setTimeout(() => { b.textContent = 'Copier la lettre'; }, 4000);
  });
});
