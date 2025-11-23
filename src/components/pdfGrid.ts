import Sortable from 'sortablejs'
import {
    addNewEditorPage,
    editorPages,
    pdfFiles,
    removeEditorPageById,
    type EditorPage,
} from '../state'

const DEFAULT_TILE_SCALE = 0.3

export function setupPdfGridSorting(grid: HTMLDivElement) {
    Sortable.create(grid, {
        animation: 150,
        ghostClass: 'sortable-ghost',
        onEnd: () => {
            const newOrder: EditorPage[] = []
            grid.querySelectorAll<HTMLDivElement>('.pdf-tile').forEach(
                (tile) => {
                    const pageId = tile.dataset.id
                    if (!pageId) return

                    const page = editorPages.find(({ id }) => id === pageId)
                    if (page) newOrder.push(page)
                }
            )
            editorPages.length = 0
            editorPages.push(...newOrder)
        },
    })
}

function createPdfPageTile(
    canvas: HTMLCanvasElement,
    pageNumber: number,
    id: string,
    grid: HTMLDivElement
) {
    const tile = document.createElement('div')

    tile.className = 'pdf-tile'
    tile.dataset.id = id

    canvas.className = 'pdf-tile__canvas'
    tile.appendChild(canvas)

    const pageNumberEl = document.createElement('div')
    pageNumberEl.className = 'pdf-tile__page-number'
    pageNumberEl.textContent =
        pageNumber === 0 ? 'Pusta strona' : pageNumber.toString()
    tile.appendChild(pageNumberEl)

    const removeBtn = document.createElement('button')
    removeBtn.textContent = '🗑️'
    removeBtn.className =
        'pdf-tile__remove btn btn--danger btn--small btn--icon'
    removeBtn.addEventListener('click', () => {
        tile.remove()
        removeEditorPageById(id)
    })
    tile.appendChild(removeBtn)

    const addLeftBtn = document.createElement('button')
    addLeftBtn.textContent = '➕'
    addLeftBtn.className =
        'pdf-tile__add pdf-tile__add--left btn btn--secondary btn--medium btn--icon'
    addLeftBtn.addEventListener('click', () => {
        addNewEditorPage(id, 'left')
        renderPdfGrid(grid)
    })
    tile.appendChild(addLeftBtn)

    const addRightBtn = document.createElement('button')
    addRightBtn.textContent = '➕'
    addRightBtn.className =
        'pdf-tile__add pdf-tile__add--right btn btn--secondary btn--medium btn--icon'
    addRightBtn.addEventListener('click', () => {
        addNewEditorPage(id, 'right')
        renderPdfGrid(grid)
    })
    tile.appendChild(addRightBtn)

    return tile
}

async function renderPdfPageTile(
    page: EditorPage,
    grid: HTMLDivElement,
    scale = DEFAULT_TILE_SCALE
) {
    if (page.pageNumber === 0) {
        const canvas = document.createElement('canvas')
        canvas.width = 595
        canvas.height = 842
        const ctx = canvas.getContext('2d')
        if (!ctx)
            throw new Error(`2D context not available for page ${page.id}`)

        ctx.fillStyle = '#fff'
        ctx.fillRect(0, 0, canvas.width, canvas.height)

        return createPdfPageTile(canvas, 0, page.id, grid)
    }

    const pdfFile = pdfFiles.find(({ id }) => id === page.pdfId)
    if (!pdfFile) throw new Error(`PDF file not found for page ${page.id}`)

    const pdfPage = await pdfFile.pdfDoc.getPage(page.pageNumber)

    const viewport = pdfPage.getViewport({ scale })
    const canvas = document.createElement('canvas')
    canvas.width = viewport.width
    canvas.height = viewport.height

    const ctx = canvas.getContext('2d')
    if (!ctx) throw new Error(`2D context not available for page ${page.id}`)

    await pdfPage.render({ canvas, canvasContext: ctx, viewport }).promise

    return createPdfPageTile(canvas, page.pageNumber, page.id, grid)
}

export async function renderPdfGrid(grid: HTMLDivElement, scale?: number) {
    grid.innerHTML = ''

    const pagePromises = editorPages.map((page) =>
        renderPdfPageTile(page, grid, scale)
    )
    const tiles = await Promise.all(pagePromises)

    tiles.forEach((tile) => grid.appendChild(tile))
}
