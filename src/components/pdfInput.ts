import { filterPdfFiles } from '../utils/files'

export function setupPdfInput(
    element: HTMLInputElement,
    onFiles: (files: File[]) => void
) {
    element.addEventListener('change', (event) => {
        const target = event.target as HTMLInputElement
        if (!target.files || target.files.length === 0) return

        const pdfFiles = filterPdfFiles(target.files)

        if (pdfFiles.length > 0) onFiles(pdfFiles)

        target.value = ''
    })
}
