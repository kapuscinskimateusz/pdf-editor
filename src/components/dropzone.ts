import { filterPdfFiles } from '../utils/files'

export function setupDropzone(
    dropzone: HTMLDivElement,
    onFiles: (files: File[]) => void
) {
    const setActive = (active: boolean) => {
        dropzone.classList.toggle('dropzone--active', active)
    }

    const handleDragOver = (event: DragEvent) => {
        event.preventDefault()
        setActive(true)
    }

    const handleDragLeave = () => setActive(false)

    const handleDrop = (event: DragEvent) => {
        event.preventDefault()
        setActive(false)

        const files = event.dataTransfer?.files
        if (!files || files.length === 0) return

        const pdfFiles = filterPdfFiles(files)
        if (pdfFiles.length > 0) onFiles(pdfFiles)
    }

    dropzone.addEventListener('dragover', handleDragOver)
    dropzone.addEventListener('dragleave', handleDragLeave)
    dropzone.addEventListener('drop', handleDrop)
}
