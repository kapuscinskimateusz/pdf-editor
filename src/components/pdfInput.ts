import { filterPdfFiles } from '../utils/files'

export function setupPdfInput(
    element: HTMLInputElement,
    onFiles: (files: File[]) => void
) {
    const handleChange = (event: Event) => {
        const target = event.target as HTMLInputElement
        if (!target.files || target.files.length === 0) return

        const pdfFiles = filterPdfFiles(target.files)

        if (pdfFiles.length > 0) onFiles(pdfFiles)

        target.value = ''
    }

    element.addEventListener('change', handleChange)
}
