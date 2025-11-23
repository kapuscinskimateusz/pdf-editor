import * as pdfjsLib from 'pdfjs-dist'
import pdfjsWorker from 'pdfjs-dist/build/pdf.worker.mjs?url'

import { pdfFiles, type PdfFile } from '../state'

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfjsWorker

async function renderSinglePdfPage(
    pdf: pdfjsLib.PDFDocumentProxy,
    pageNumber: number,
    pdfId: string
) {
    const page = await pdf.getPage(pageNumber)

    const viewport = page.getViewport({ scale: 0.25 })
    const canvas = document.createElement('canvas')
    canvas.width = viewport.width
    canvas.height = viewport.height
    const context = canvas.getContext('2d')
    if (!context) {
        throw new Error('2D context is not available')
    }

    await page.render({ canvas, canvasContext: context, viewport }).promise

    const tile = document.createElement('div')
    tile.className = 'pdf-tile'
    tile.dataset.id = `${pdfId}-${pageNumber}`

    canvas.className = 'pdf-tile__canvas'
    tile.appendChild(canvas)

    const pageNumberEl = document.createElement('div')
    pageNumberEl.className = 'pdf-tile__page-number'
    pageNumberEl.textContent = pageNumber.toString()
    tile.appendChild(pageNumberEl)

    return tile
}

async function renderSinglePdf(grid: HTMLDivElement, pdfFile: PdfFile) {
    const arrayBuffer = await pdfFile.file.arrayBuffer()
    const pdf = await pdfjsLib.getDocument(arrayBuffer).promise

    const pagePromises: Promise<HTMLDivElement>[] = []
    for (let i = 1; i <= pdf.numPages; i++) {
        pagePromises.push(renderSinglePdfPage(pdf, i, pdfFile.id))
    }

    const tiles = await Promise.all(pagePromises)
    tiles.forEach((tile) => grid.appendChild(tile))

    pdfFile.rendered = true
}

export async function renderPdfGrid(grid: HTMLDivElement) {
    for (const pdfFile of pdfFiles) {
        if (pdfFile.rendered) continue

        await renderSinglePdf(grid, pdfFile)
    }
}
