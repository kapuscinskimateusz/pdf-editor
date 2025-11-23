import Sortable from 'sortablejs'
import {
    addNewEditorPage,
    editorPages,
    pdfFiles,
    removeEditorPageById,
    type EditorPage,
} from '../state'
import { BLANK_PAGE, TILE } from '../constants'

export type AddButtonPosition = 'left' | 'right'

export function setupPdfGridSorting(grid: HTMLDivElement) {
    const handleSortEnd = (grid: HTMLDivElement) => {
        const newOrder: EditorPage[] = []
        grid.querySelectorAll<HTMLDivElement>('.pdf-tile').forEach((tile) => {
            const pageId = tile.dataset.id
            if (!pageId) return

            const page = editorPages.get().find(({ id }) => id === pageId)
            if (page) newOrder.push(page)
        })
        editorPages.get().length = 0
        editorPages.pushAll(newOrder)
    }

    Sortable.create(grid, {
        animation: 150,
        ghostClass: 'sortable-ghost',
        onEnd: () => handleSortEnd(grid),
    })
}

export async function renderPdfGrid(grid: HTMLDivElement, scale?: number) {
    grid.innerHTML = ''

    const tiles = await Promise.all(
        editorPages.get().map((page) => renderPageTile(page, grid, scale))
    )
    tiles.forEach((tile) => grid.appendChild(tile))
}

async function renderPageTile(
    page: EditorPage,
    grid: HTMLDivElement,
    scale: number = TILE.scale
) {
    if (page.pageNumber === 0) return renderEmptyPageTile(page, grid)

    const pdfFile = pdfFiles.find(({ id }) => id === page.pdfId)
    if (!pdfFile) throw new Error(`PDF file not found for page ${page.id}`)

    const pdfPage = await pdfFile.pdfDoc.getPage(page.pageNumber)

    const viewport = pdfPage.getViewport({ scale })
    const canvas = document.createElement('canvas')
    canvas.width = viewport.width
    canvas.height = viewport.height

    const ctx = get2dContext(canvas, page.id)

    await pdfPage.render({ canvas, canvasContext: ctx, viewport }).promise

    return createPdfPageTile(canvas, page.pageNumber, page.id, grid)
}

async function renderEmptyPageTile(page: EditorPage, grid: HTMLDivElement) {
    const canvas = document.createElement('canvas')
    canvas.width = BLANK_PAGE.width
    canvas.height = BLANK_PAGE.height

    const ctx = get2dContext(canvas, page.id)
    ctx.fillStyle = BLANK_PAGE.fillStyle
    ctx.fillRect(0, 0, canvas.width, canvas.height)

    return createPdfPageTile(canvas, 0, page.id, grid)
}

function get2dContext(canvas: HTMLCanvasElement, pageId: string) {
    const ctx = canvas.getContext('2d')
    if (!ctx) {
        throw new Error(`2D context not available for page ${pageId}`)
    }

    return ctx
}

function createPdfPageTile(
    canvas: HTMLCanvasElement,
    pageNumber: number,
    id: string,
    grid: HTMLDivElement
) {
    const tile = document.createElement('div')
    tile.dataset.id = id
    tile.className = 'pdf-tile'
    canvas.className = 'pdf-tile__canvas'

    tile.appendChild(canvas)
    tile.appendChild(createPageNumberEl(pageNumber))
    tile.appendChild(createRemoveButton(id, tile))
    tile.appendChild(createAddButton(id, 'left', grid))
    tile.appendChild(createAddButton(id, 'right', grid))

    return tile
}

function createPageNumberEl(pageNumber: number) {
    const el = document.createElement('div')
    el.className = 'pdf-tile__page-number'
    el.textContent = pageNumber === 0 ? 'Pusta strona' : pageNumber.toString()

    return el
}

function createRemoveButton(
    referencePageId: string,
    referenceTile: HTMLDivElement
) {
    const btn = document.createElement('button')
    btn.textContent = '🗑️'
    btn.className = 'pdf-tile__remove btn btn--danger btn--small btn--icon'
    btn.addEventListener('click', () => {
        referenceTile.remove()
        removeEditorPageById(referencePageId)
    })

    return btn
}

function createAddButton(
    referencePageId: string,
    position: AddButtonPosition,
    grid: HTMLDivElement
) {
    const btn = document.createElement('button')
    btn.textContent = '➕'
    btn.classList = [
        'pdf-tile__add btn btn--secondary btn--medium btn--icon',
        position === 'left' ? 'pdf-tile__add--left' : 'pdf-tile__add--right',
    ].join(' ')
    btn.addEventListener('click', () => {
        addNewEditorPage(referencePageId, position)
        renderPdfGrid(grid)
    })

    return btn
}
