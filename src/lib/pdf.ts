export interface Photo {
  id: string
  file: File
  preview: string
  rotation: number
}

export type PageSize = 'photo' | 'a4'

const MAX_SIDE = 2400
const A4 = { width: 595.28, height: 841.89 }

/** Passa pelo canvas: aceita o que o navegador abre, aplica o giro e reduz fotos enormes. */
async function toJpeg({ file, rotation }: Photo): Promise<ArrayBuffer> {
  const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' })
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height))
  const w = Math.round(bitmap.width * scale)
  const h = Math.round(bitmap.height * scale)
  const sideways = rotation % 180 !== 0

  const canvas = document.createElement('canvas')
  canvas.width = sideways ? h : w
  canvas.height = sideways ? w : h
  const context = canvas.getContext('2d')!
  context.fillStyle = '#fff' // fundo para PNG transparente
  context.fillRect(0, 0, canvas.width, canvas.height)
  context.translate(canvas.width / 2, canvas.height / 2)
  context.rotate((rotation * Math.PI) / 180)
  context.drawImage(bitmap, -w / 2, -h / 2, w, h)
  bitmap.close()

  const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, 'image/jpeg', 0.9))
  if (!blob) throw new Error('canvas')
  return blob.arrayBuffer()
}

/** Tudo acontece no navegador: nenhuma foto é enviada para servidor. */
export async function buildPdf(photos: Photo[], size: PageSize, onProgress: (percent: number) => void) {
  const { PDFDocument } = await import('pdf-lib') // só carrega quando for usar
  const pdf = await PDFDocument.create()

  for (const [index, photo] of photos.entries()) {
    const image = await pdf.embedJpg(await toJpeg(photo))
    if (size === 'photo') {
      const page = pdf.addPage([image.width, image.height])
      page.drawImage(image, { x: 0, y: 0, width: image.width, height: image.height })
    } else {
      const landscape = image.width > image.height
      const width = landscape ? A4.height : A4.width
      const height = landscape ? A4.width : A4.height
      const fit = Math.min((width - 40) / image.width, (height - 40) / image.height)
      const w = image.width * fit
      const h = image.height * fit
      pdf.addPage([width, height]).drawImage(image, { x: (width - w) / 2, y: (height - h) / 2, width: w, height: h })
    }
    onProgress(Math.round(((index + 1) / photos.length) * 100))
  }

  return new Blob([new Uint8Array(await pdf.save())], { type: 'application/pdf' })
}
