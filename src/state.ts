import type { AddButtonPosition } from './components/pdfGrid'
import pdfjsLib from './lib/pdfjs-config'
import { generateId } from './utils/generateId'

export interface PdfFile {
    id: string
    file: File
    pdfDoc: pdfjsLib.PDFDocumentProxy
    pageCount: number
    arrayBuffer: ArrayBuffer
}

export interface EditorPage {
    id: string
    pdfId: string
    pageNumber: number // 0 - Pusta strona
    isEmptyPage: boolean
}

export const pdfFiles: PdfFile[] = [] // Pliki dodane przez użytkownika
let _editorPages: EditorPage[] = [] // Strony wyświetlane w edytorze

const listeners: (() => void)[] = []

export const editorPages = {
    get: () => _editorPages,
    set: (pages: EditorPage[]) => {
        _editorPages = pages
        listeners.forEach((fn) => fn())
    },
    push: (page: EditorPage) => {
        _editorPages.push(page)
        listeners.forEach((fn) => fn())
    },
    pushAll: (pages: EditorPage[]) => {
        _editorPages.push(...pages)
        listeners.forEach((fn) => fn())
    },
    splice: (...args: Parameters<EditorPage[]['splice']>) => {
        _editorPages.splice(...args)
        listeners.forEach((fn) => fn())
    },
    subscribe: (fn: () => void) => {
        listeners.push(fn)
    },
}

export async function addPdfFiles(files: File[]) {
    for (const file of files) {
        try {
            const arrayBuffer = await file.arrayBuffer()
            const pdfDoc = await pdfjsLib.getDocument({ data: arrayBuffer })
                .promise
            const pdfId = generateId()

            pdfFiles.push({
                id: pdfId,
                file,
                pdfDoc,
                pageCount: pdfDoc.numPages,
                arrayBuffer,
            })

            editorPages.pushAll(createEditorPages(pdfId, pdfDoc.numPages))
        } catch (err) {
            console.error(`Failed to load PDF ${file.name}:`, err)
        }
    }
}

function createEditorPage(pdfId: string, pageNumber: number, isEmpty = false) {
    return {
        id: generateId(),
        pdfId,
        pageNumber,
        isEmptyPage: isEmpty,
    }
}

function createEditorPages(pdfId: string, pageCount: number): EditorPage[] {
    return Array.from({ length: pageCount }, (_, i) =>
        createEditorPage(pdfId, i + 1)
    )
}

export function removeEditorPageById(pageId: string) {
    const index = editorPages.get().findIndex((p) => p.id === pageId)
    if (index !== -1) editorPages.splice(index, 1)
}

export function addNewEditorPage(
    referencePageId: string,
    position: AddButtonPosition
) {
    const index = editorPages
        .get()
        .findIndex(({ id }) => id === referencePageId)
    if (index === -1) throw new Error('Failed to add page')

    const referencePage = editorPages.get()[index]

    const newPage = {
        id: generateId(),
        pdfId: referencePage.pdfId,
        pageNumber: 0,
        isEmptyPage: true,
    }

    if (position === 'left') {
        editorPages.splice(index, 0, newPage)
    } else {
        editorPages.splice(index + 1, 0, newPage)
    }
}
