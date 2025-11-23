import { PDFDocument } from 'pdf-lib'
import { editorPages, pdfFiles, type EditorPage } from '../state'
import { BLANK_PAGE } from '../constants'

export function setupPdfSave(btn: HTMLButtonElement) {
    const handleSaveClick = async () => {
        const outDoc = await PDFDocument.create()

        for (const page of editorPages.get()) {
            await addPageToDocument(outDoc, page)
        }

        downloadPdf(await outDoc.save(), 'edited.pdf')
    }

    btn.addEventListener('click', handleSaveClick)

    editorPages.subscribe(() => {
        btn.style.display = editorPages.get().length ? 'inline-block' : 'none'
    })
}

async function addPageToDocument(pdfDoc: PDFDocument, page: EditorPage) {
    return page.pageNumber === 0
        ? addBlankPage(pdfDoc)
        : addCopiedPage(pdfDoc, page)
}

function addBlankPage(pdfDoc: PDFDocument) {
    pdfDoc.addPage([BLANK_PAGE.width, BLANK_PAGE.height])
}

async function addCopiedPage(pdfDoc: PDFDocument, page: EditorPage) {
    const sourcePdf = pdfFiles.find((file) => file.id === page.pdfId)
    if (!sourcePdf) return

    const arrayBuffer = await sourcePdf.file.arrayBuffer()
    const srcDoc = await PDFDocument.load(arrayBuffer)

    const [copiedPage] = await pdfDoc.copyPages(srcDoc, [page.pageNumber - 1])
    pdfDoc.addPage(copiedPage)
}

function downloadPdf(bytes: Uint8Array, filename: string) {
    const blob = new Blob([new Uint8Array(bytes)], { type: 'application/pdf' })
    const url = URL.createObjectURL(blob)

    const a = document.createElement('a')
    a.href = url
    a.download = filename
    a.click()

    URL.revokeObjectURL(url)
}
