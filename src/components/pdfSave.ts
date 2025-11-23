import { PDFDocument } from 'pdf-lib'
import { editorPages, pdfFiles } from '../state'

export function setupPdfSave(element: HTMLButtonElement) {
    element.addEventListener('click', () => savePdf())
}

export async function savePdf() {
    const pdfDoc = await PDFDocument.create()

    for (const page of editorPages) {
        if (page.pageNumber === 0) {
            pdfDoc.addPage([595, 842])
        } else {
            const sourcePdf = pdfFiles.find(({ id }) => id === page.pdfId)
            if (!sourcePdf) continue

            const sourcePdfArrayBuffer = await sourcePdf.file.arrayBuffer()
            const pdfLibDoc = await PDFDocument.load(sourcePdfArrayBuffer)

            const [copiedPage] = await pdfDoc.copyPages(pdfLibDoc, [
                page.pageNumber - 1,
            ])
            pdfDoc.addPage(copiedPage)
        }
    }

    const pdfBytes = await pdfDoc.save()
    const blob = new Blob([new Uint8Array(pdfBytes)], {
        type: 'application/pdf',
    })
    const url = URL.createObjectURL(blob)

    const link = document.createElement('a')
    link.href = url
    link.download = 'edited.pdf'
    link.click()

    URL.revokeObjectURL(url)
}
