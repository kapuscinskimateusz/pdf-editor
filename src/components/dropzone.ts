import { filterPdfFiles } from '../utils/files'

export function setupDropzone(
    element: HTMLDivElement,
    onFiles: (files: File[]) => void
) {
    element.addEventListener('dragover', (event) => {
        event.preventDefault()
        element.classList.add('dropzone--active')
    })

    element.addEventListener('dragleave', (_event) => {
        element.classList.remove('dropzone--active')
    })

    element.addEventListener('drop', (event) => {
        event.preventDefault()
        element.classList.remove('dropzone--active')

        const dt = event.dataTransfer
        if (!dt || !dt.files) return

        const pdfFiles = filterPdfFiles(dt.files)

        if (pdfFiles.length > 0) onFiles(pdfFiles)
    })
}
