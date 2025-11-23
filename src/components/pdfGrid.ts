import Sortable from 'sortablejs'
import {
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
    id: string
) {
    const tile = document.createElement('div')
    tile.className = 'pdf-tile'
    tile.dataset.id = id

    canvas.className = 'pdf-tile__canvas'
    tile.appendChild(canvas)

    const pageNumberEl = document.createElement('div')
    pageNumberEl.className = 'pdf-tile__page-number'
    pageNumberEl.textContent = pageNumber.toString()
    tile.appendChild(pageNumberEl)

    const removeBtn = document.createElement('button')
    removeBtn.textContent = '🗑️'
    removeBtn.className =
        'pdf-tile__remove btn btn--danger btn--small btn--icon'
    removeBtn.addEventListener('click', () => {
        tile.remove()
        removeEditorPageById(id)
    })
    tile.append(removeBtn)

    return tile
}

async function renderPdfPageTile(page: EditorPage, scale = DEFAULT_TILE_SCALE) {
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

    return createPdfPageTile(canvas, page.pageNumber, page.id)
}

export async function renderPdfGrid(grid: HTMLDivElement, scale?: number) {
    grid.innerHTML = ''

    const pagePromises = editorPages.map((page) =>
        renderPdfPageTile(page, scale)
    )
    const tiles = await Promise.all(pagePromises)

    tiles.forEach((tile) => grid.appendChild(tile))
}
