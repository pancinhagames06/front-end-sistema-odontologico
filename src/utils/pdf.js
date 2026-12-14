// Abre a janela de impressão do navegador para um PDF local (blob:), sem sair da página.
// Se o navegador não permitir imprimir pelo quadro oculto, abre o PDF em uma nova aba para imprimir de lá.
export function printPdf(url) {
  if (!url) return;
  const frame = document.createElement('iframe');
  frame.setAttribute('aria-hidden', 'true');
  frame.title = 'Impressão do contrato';
  frame.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0;visibility:hidden;';
  frame.src = url;

  frame.onload = () => {
    try {
      frame.contentWindow.focus();
      frame.contentWindow.print();
    } catch {
      window.open(url, '_blank', 'noopener');
    }
    // Remove o quadro depois; a impressão já recebeu o documento.
    setTimeout(() => frame.remove(), 60_000);
  };
  document.body.appendChild(frame);
}

export function formatFileSize(bytes) {
  if (!Number.isFinite(bytes)) return '';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1).replace('.', ',')} MB`;
}
