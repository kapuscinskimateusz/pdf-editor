import pdfjsLib from './lib/pdfjs-config'

export interface PdfFile {
    id: string
    file: File
    pdfDoc: pdfjsLib.PDFDocumentProxy
    pageCount: number
}

export interface EditorPage {
    id: string
    pdfId: string
    pageNumber: number // 0 - Pusta strona
}

export const pdfFiles: PdfFile[] = []
export const editorPages: EditorPage[] = []

function createEditorPages(pdfId: string, pageCount: number): EditorPage[] {
    return Array.from({ length: pageCount }, (_, i) => ({
        id: crypto.randomUUID(),
        pdfId,
        pageNumber: i + 1,
    }))
}

export async function addPdfFiles(files: File[]) {
    for (const file of files) {
        const pdfId = crypto.randomUUID()

        try {
            const arrayBuffer = await file.arrayBuffer()
            const pdfDoc = await pdfjsLib.getDocument({ data: arrayBuffer })
                .promise

            pdfFiles.push({
                id: pdfId,
                file,
                pdfDoc,
                pageCount: pdfDoc.numPages,
            })

            editorPages.push(...createEditorPages(pdfId, pdfDoc.numPages))
        } catch (err) {
            console.error(`Failed to load PDF ${file.name}:`, err)
        }
    }
}

export function removeEditorPageById(pageId: string) {
    const index = editorPages.findIndex((p) => p.id === pageId)
    if (index !== -1) editorPages.splice(index, 1)
}

export function addNewEditorPage(
    referencePageId: string,
    position: 'left' | 'right'
) {
    const index = editorPages.findIndex(({ id }) => id === referencePageId)
    if (index === -1) throw new Error('Failed to add page')

    const referencePage = editorPages[index]

    const newPage = {
        id: crypto.randomUUID(),
        pdfId: referencePage.pdfId,
        pageNumber: 0,
    }

    if (position === 'left') {
        editorPages.splice(index, 0, newPage)
    } else {
        editorPages.splice(index + 1, 0, newPage)
    }
}
