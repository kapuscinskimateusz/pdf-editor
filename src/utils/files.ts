export function filterPdfFiles(files: FileList | File[]) {
    const arr = Array.isArray(files) ? files : Array.from(files)

    return arr.filter((file) => file.type === 'application/pdf')
}
