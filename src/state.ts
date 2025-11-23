export interface PdfFile {
    file: File
    id: string
    rendered?: boolean
}

export const pdfFiles: PdfFile[] = []

export function addPdfFiles(files: File[]) {
    files.forEach((file) => {
        pdfFiles.push({
            file,
            id: crypto.randomUUID(),
        })
    })
}
