const MAX_FILE_BYTES = 5 * 1024 * 1024;

// Reduz a imagem escolhida para um quadrado pequeno (JPEG) antes de guardar no localStorage demonstrativo.
export function resizeImageToDataUrl(file, size = 256) {
  return new Promise((resolve, reject) => {
    if (!file || !file.type?.startsWith('image/')) {
      reject(new Error('Escolha um arquivo de imagem (JPG, PNG ou WebP).'));
      return;
    }
    if (file.size > MAX_FILE_BYTES) {
      reject(new Error('A imagem deve ter no máximo 5 MB.'));
      return;
    }
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      const side = Math.min(img.width, img.height);
      const canvas = document.createElement('canvas');
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, size, size);
      resolve(canvas.toDataURL('image/jpeg', 0.85));
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Não foi possível ler esta imagem.'));
    };
    img.src = url;
  });
}
