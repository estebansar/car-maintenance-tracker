export async function resizePhoto(file) {
  const image = await createImageBitmap(file);

  const maxSize = 600;
  const scale = Math.min(1, maxSize / Math.max(image.width, image.height));

  const canvas = document.createElement("canvas");

  canvas.width = Math.round(image.width * scale);
  canvas.height = Math.round(image.height * scale);

  const context = canvas.getContext("2d");
  context.fillStyle = "#f1f5f9";
  context.fillRect(0, 0, canvas.width, canvas.height);

  context.drawImage(image, 0, 0, canvas.width, canvas.height);

  image.close();

  return canvas.toDataURL("image/jpeg", 0.7);
}
